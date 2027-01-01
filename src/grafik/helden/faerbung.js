// Färbt Teile der Haut um: Handschuhe, Stiefel und einzigartige Rüstungen. Falten, Nähte und Nieten bleiben die gemalten,
// nur Leder wird zu Stahl oder Schwarz zu Braun. Ein wenig rückt die Haut dort auch nach außen, so entsteht ein Saum.
import { HANDSCHUHE, RUESTUNGEN, STIEFEL } from '../../daten/tracht.js';
import { ladeBildpunkte } from './bildpunkte.js';
import { knochenNr } from './koerper.js';
import { laenge, minus, plus, punkt } from './rechnen.js';

const RUMPF = ['becken', 'bauch', 'brust', 'oberarm_r', 'oberarm_l'];
const stufe = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));

const strecke = (koerper, name, ab, bis) => {
  const k = koerper.knochen[knochenNr(koerper, name)];
  const weg = minus(k.bis, k.von);
  return { knochen: [name], von: plus(k.von, weg, ab), bis: plus(k.von, weg, bis) };
};

// Zonen: welche Knochen, von wo bis wo und wie weit weg von dieser Linie
const ZONEN = {
  gloves: (k, { ab }) =>
    ['r', 'l'].map((s) => ({ ...strecke(k, 'unterarm_' + s, k.robe ? 0.85 : ab, 1.6), weit: 0.08 })),
  boots: (k, { ab }) =>
    ['r', 'l'].flatMap((s) => {
      const fuss = { ...strecke(k, 'fuss_' + s, -0.9, 2), weit: k.robe ? 0.06 : 0.1 };
      return k.robe ? [fuss] : [{ ...strecke(k, 'wade_' + s, ab, 1.2), weit: 0.085 }, fuss];
    }),
  armor: () => [{ knochen: RUMPF }],
};
const FORMEN = { gloves: HANDSCHUHE, boots: STIEFEL, armor: RUESTUNGEN };

// Wie sehr ein Punkt der Haut zu einer Zone gehört, 0 bis 1
export function zugehoerig({ haut, hoehe }, nummern, { von, bis, weit }, i) {
  let w = 0;
  for (let k = i * 4; k < i * 4 + 3; k++) if (nummern.includes(haut.knochen[k])) w += haut.anteile[k] / 255;
  if (!von || w < 0.3) return stufe(0.3, 0.6, w);
  const p = minus(haut.orte.subarray(i * 3, i * 3 + 3), von);
  const achse = minus(bis, von);
  const v = punkt(p, achse) / punkt(achse, achse);
  if (v > 1 || laenge(plus(p, achse, -v)) > weit * hoehe) return 0;
  return stufe(0.3, 0.6, w) * stufe(0, 0.04, v);
}

// Die mittlere Farbe des Gegenstands, 0 bis 255. grau: so viel Farbe verliert sie
function mittel({ data }, { hell = 1, grau = 0 }) {
  const s = [0, 0, 0, 0];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200) for (let k = 0; k < 4; k++) s[k] += data[i + k];
  const farbe = [0, 1, 2].map((k) => (s[k] / (s[3] || 1)) * 255 * hell);
  const mitte = (farbe[0] + farbe[1] + farbe[2]) / 3;
  return farbe.map((w) => w + (mitte - w) * grau);
}

function faerbe(koerper, aus, zonen, { dick = 0, kraft = 1 }, farbe) {
  const { normalen } = koerper.haut;
  for (const zone of zonen) {
    const nummern = zone.knochen.map((n) => knochenNr(koerper, n));
    for (let i = 0; i < aus.toenung.length / 4; i++) {
      const w = zugehoerig(koerper, nummern, zone, i);
      if (w * kraft * 255 <= aus.toenung[i * 4 + 3]) continue;
      for (let s = 0; s < 3; s++) {
        aus.orte[i * 3 + s] = koerper.haut.orte[i * 3 + s] + normalen[i * 3 + s] * dick * koerper.hoehe * w;
        aus.toenung[i * 4 + s] = farbe[s];
      }
      aus.toenung[i * 4 + 3] = w * kraft * 255;
    }
  }
}

// Die Haut mit allem, was sie umfärbt. Gewöhnliche Rüstungen sind schon auf den Körper gemalt
export async function faerbeHaut(koerper, angelegt) {
  const { orte } = koerper.haut;
  const aus = { orte: orte.slice(), toenung: new Uint8ClampedArray((orte.length / 3) * 4) };
  for (const platz of ['armor', 'boots', 'gloves']) {
    const it = angelegt[platz];
    const form = FORMEN[platz][it?.art];
    if (!form || koerper.verhuellt.includes(platz) || (platz === 'armor' && !it.einzig)) continue;
    try {
      const { punkte } = await ladeBildpunkte(it.einzig || it.art);
      faerbe(koerper, aus, ZONEN[platz](koerper, form), form, mittel(punkte, form));
    } catch (e) {
      console.warn(e.message); // fehlt ein Bild, bleibt die gemalte Farbe
    }
  }
  return { ...koerper.haut, orte: aus.orte, toenung: new Uint8Array(aus.toenung.buffer) };
}
