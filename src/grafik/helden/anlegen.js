// Setzt zusammen, was der Held trägt: aus jedem angelegten Gegenstand wird ein Stück, das an seinem Knochen hängt.
import { HANDSCHUHE, HELME, RUESTUNGEN, SCHILDE, STIEFEL, WAFFEN } from '../../daten/tracht.js';
import { ladeBildpunkte } from './bildpunkte.js';
import { huelle, rolleAuf } from './huelle.js';
import { ladeHelm } from './helm.js';
import { bildNr, knochenNr, lageVon } from './koerper.js';
import { kreuz, lege, minus, ohne, plus, richtung, zurueck } from './rechnen.js';
import { relief } from './relief.js';

const PLAETZE = ['weapon', 'shield', 'helm', 'armor', 'gloves', 'boots'];
const bildVon = (it) => it.einzig || it.art;

// Woran zu erkennen ist, ob sich am Aussehen etwas geändert hat
export const aussehen = (angelegt) => PLAETZE.map((p) => (angelegt[p] ? bildVon(angelegt[p]) : '')).join('|');

export function haltungVon(angelegt) {
  const h = WAFFEN[angelegt.weapon?.art]?.haltung || 'eine';
  if (!angelegt.shield) return h;
  return h === 'doppel' ? 'eine_schild' : h + '_schild'; // mit Schild bleibt nur eine der beiden Klingen in der Hand
}

// Hängt ein Stück fest an einen Knochen. Die Lage gilt in einem bestimmten Bild: ort und die Achsen x, y, z in der Welt des Körpers
function hefte(koerper, teil, name, { ort, achsen, lang }, lage) {
  const nr = knochenNr(koerper, name);
  const n = teil.orte.length / 3;
  const aus = { ...teil, orte: new Float32Array(n * 3), normalen: new Float32Array(n * 3) };
  const stelle = (p, k) => achsen.reduce((s, a, i) => plus(s, a, p[i] * k), [0, 0, 0]);
  for (let i = 0; i < n * 3; i += 3) {
    aus.orte.set(zurueck(lage, plus(ort, stelle(teil.orte.subarray(i, i + 3), lang))), i);
    aus.normalen.set(zurueck(lage, stelle(teil.normalen.subarray(i, i + 3), 1), 0), i);
  }
  aus.knochen = new Uint8Array(n * 4).fill(nr);
  aus.anteile = new Uint8Array(n * 4);
  for (let i = 0; i < n * 4; i += 4) aus.anteile[i] = 255;
  return aus;
}

// Waffen zeigen im Augenblick des Treffers mit der Schneide nach vorn unten, Armbrüste liegen dann flach
function hefteWaffe(koerper, haltung, teil, form, seite) {
  const nr = knochenNr(koerper, 'waffe_' + seite);
  const arm = koerper.knochen[knochenNr(koerper, 'unterarm_' + seite)];
  const k = koerper.knochen[nr] || { von: arm.bis, bis: plus(arm.bis, [0, -1, 0]) };
  const name = nr < 0 ? 'unterarm_' + seite : 'waffe_' + seite;
  const lage = lageVon(koerper, haltung, bildNr(koerper, 'schlag', koerper.trifft), knochenNr(koerper, name));
  const y = richtung(lege(lage, minus(k.bis, k.von), 0));
  const z = ohne(form.haltung === 'schuss' ? [0, 1, 0.01] : [1, 0, 0.02], y);
  const lang = form.lang * koerper.hoehe;
  const ort = plus(lege(lage, k.von), y, -form.griff * lang);
  return hefte(koerper, teil, name, { ort, achsen: [kreuz(y, z), y, z], lang }, lage);
}

async function waffe(koerper, haltung, it) {
  const form = WAFFEN[it.art];
  const bild = await ladeBildpunkte(bildVon(it));
  const masse = { dick: form.dick / form.lang, rund: form.rund };
  const seiten = !form.paar ? [['r', 0]] : haltung === 'doppel' ? [['r', 1], ['l', -1]] : [['r', 1]]; // prettier-ignore
  return seiten.map(([s, paar]) => ({
    ...hefteWaffe(koerper, haltung, relief(bild, masse, paar), form, s),
    bild: bild.punkte,
  }));
}

// Der Schild steht vor der linken Hand und deckt die Seite
async function schild(koerper, haltung, it) {
  const form = SCHILDE[it.art];
  const bild = await ladeBildpunkte(bildVon(it));
  const teil = relief(bild, { dick: form.dick / form.lang, woelbung: form.woelbung / form.lang });
  const nr = knochenNr(koerper, 'unterarm_l');
  const k = koerper.knochen[nr];
  const lage = lageVon(koerper, haltung, bildNr(koerper, 'steht', 0), nr);
  const z = richtung([0.6, 0.08, 0.8]);
  const y = ohne([0, 1, 0], z);
  const lang = form.lang * koerper.hoehe;
  const hand = lege(lage, plus(k.von, minus(k.bis, k.von), 0.9));
  const ort = plus(plus(hand, z, 0.045 * koerper.hoehe), y, -0.52 * lang);
  return [
    { ...hefte(koerper, teil, 'unterarm_l', { ort, achsen: [kreuz(y, z), y, z], lang }, lage), bild: bild.punkte },
  ];
}

const RUHE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

async function helm(koerper, _, it) {
  const { mitte, breit, dreh, neig = 0 } = koerper.kopf;
  const teil = await ladeHelm(bildVon(it));
  const [c, s] = [Math.cos(dreh), Math.sin(dreh)];
  const z = [s * Math.cos(neig), -Math.sin(neig), c * Math.cos(neig)];
  const x = [c, 0, -s];
  const lang = breit * HELME[it.art].gross;
  return [{ ...hefte(koerper, teil, 'hals', { ort: mitte, achsen: [x, kreuz(z, x), z], lang }, RUHE), scheitel: true }];
}

const knochenVon = (koerper, name) => koerper.knochen[knochenNr(koerper, name)];
const entlang = ({ von, bis }, k) => plus(von, minus(bis, von), k);

async function ruestung(koerper, _, it) {
  const form = RUESTUNGEN[it.art];
  const [hals, becken] = [knochenVon(koerper, 'hals').von, knochenVon(koerper, 'becken').von];
  const arme = ['r', 'l'].map((s) => knochenVon(koerper, 'oberarm_' + s));
  const quer = ohne(minus(arme[1].von, arme[0].von), [0, 1, 0]);
  const rumpf = {
    knochen: ['becken', 'bauch', 'brust'],
    von: plus(hals, [0, 0.01 * koerper.hoehe, 0]),
    bis: [becken[0], becken[1] - form.saum * koerper.hoehe, becken[2]],
    quer,
    bild: [0, 1, 0, 1],
  };
  const aermel = arme.map((a, i) => ({
    knochen: [a.name],
    von: entlang(a, -0.35),
    bis: entlang(a, form.aermel),
    quer: [0, 0, 1],
    bild: i ? [0.45, 1, 0.02, 0.4] : [0, 0.55, 0.02, 0.4],
  }));
  const bild = rolleAuf(await ladeBildpunkte(bildVon(it)), form);
  return [{ ...huelle(koerper, [rumpf, ...aermel], form), bild }];
}

async function handschuhe(koerper, _, it) {
  const form = HANDSCHUHE[it.art];
  const bild = rolleAuf(await ladeBildpunkte(bildVon(it)), form, true);
  const ab = koerper.robe ? 0.85 : form.ab; // weite Ärmel bleiben frei
  const zonen = ['r', 'l'].map((s) => {
    const a = knochenVon(koerper, 'unterarm_' + s);
    return {
      knochen: [a.name],
      von: entlang(a, 1.45),
      bis: entlang(a, ab),
      quer: [1, 0, 0.3],
      weit: 0.07,
      bild: [0, 1, 0, 1],
    };
  });
  return [{ ...huelle(koerper, zonen, form), bild }];
}

async function stiefel(koerper, _, it) {
  const form = STIEFEL[it.art];
  const bild = rolleAuf(await ladeBildpunkte(bildVon(it)), form, true);
  const zonen = ['r', 'l'].flatMap((s) => {
    const [w, f] = [knochenVon(koerper, 'wade_' + s), knochenVon(koerper, 'fuss_' + s)];
    const schaft = {
      knochen: [w.name],
      von: entlang(w, form.ab),
      bis: entlang(w, 1.15),
      quer: [1, 0, 0],
      weit: 0.075,
      bild: [0, 1, 0, 0.72],
    };
    const fuss = {
      knochen: [f.name],
      von: entlang(f, -0.8),
      bis: entlang(f, 1.7),
      quer: [1, 0, 0],
      weit: koerper.robe ? 0.05 : 0.09,
      bild: [0, 1, 0.72, 0.98],
    };
    return koerper.robe ? [fuss] : [schaft, fuss];
  });
  return [{ ...huelle(koerper, zonen, form), bild }];
}

const MACHER = { weapon: waffe, shield: schild, helm, armor: ruestung, gloves: handschuhe, boots: stiefel };

// Die Haut ohne das, was unter Rüstung, Handschuhen und Stiefeln liegt. Unter dem Helm verschwinden Haare und Hüte
function sichtbareHaut({ haut, kopf, ...koerper }, stuecke, behelmt) {
  const nr = knochenNr(koerper, 'hals');
  const farben = haut.farben.slice();
  const weg = (i) => stuecke.some((t) => t.verdeckt?.[i]);
  // Über der Stirn und rundum, was weiter absteht als der Helm breit ist
  const scheitel = (i) => {
    if (!behelmt || haut.knochen[i * 4] !== nr) return false;
    const [x, y, z] = haut.orte.subarray(i * 3, i * 3 + 3);
    const weit = Math.hypot(x - kopf.mitte[0], z - kopf.mitte[2]) > kopf.breit * 0.5;
    return y > kopf.ab || (weit && y > kopf.mitte[1] - 0.08);
  };
  for (let i = 0; i < farben.length / 4; i++) if (weg(i) || scheitel(i)) farben[i * 4 + 3] = 0;
  return { ...haut, farben };
}

// Alle Stücke samt Körper, fertig zum Malen. Fehlt ein Bild, bleibt das Stück unsichtbar, der Held erscheint trotzdem
export async function legeAn(koerper, angelegt) {
  const haltung = haltungVon(angelegt);
  const plaetze = PLAETZE.filter((p) => angelegt[p] && !koerper.verhuellt.includes(p));
  const stuecke = await Promise.all(
    plaetze.map((p) => MACHER[p](koerper, haltung, angelegt[p]).catch((e) => (console.warn(e.message), []))),
  );
  const alle = stuecke.flat();
  return {
    haltung,
    teile: [
      sichtbareHaut(
        koerper,
        alle,
        alle.some((t) => t.scheitel),
      ),
      ...alle,
    ],
  };
}
