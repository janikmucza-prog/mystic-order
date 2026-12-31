// Der Anschluss k, mit dem Fähigkeiten in daten/koennen/ auf das Spiel wirken. Neue Wirkung: hier als Funktion ergänzen.
import { zustand, sage } from './zustand.js';
import { werte } from './werte.js';
import { schade } from './kampf.js';
import { rang, machtVon, verstaerkung, zahlenVon } from './koennen.js';
import { bonusVon, segne } from './boni.js';
import { fluchtpunkt } from './bewegung.js';
import { benutzen } from './inventar.js';
import { istBoden } from './karte.js';
import { sichtbar, koerperabstand, imUmkreis, endpunkt, aufLinie } from './ziele.js';
import { freieSicht } from './wegsuche.js';
import { lege, spaeter } from './zonen.js';
import { stelle, platzNeben } from './diener.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { wuerfle, abstand } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

const ENDGEGNER = ['boss', 'herz'];

// Lähmungen wirken auf Elite-Gegner kürzer und auf Endgegner nur kurz
const zaehigkeit = (m) => (ENDGEGNER.includes(GEGNER[m.art].verhalten) ? 0.3 : m.elite ? 0.6 : 1);

const heile = (menge) => (zustand.leben = Math.min(werte().maxLeben, zustand.leben + menge));

// Verschiebt einen Gegner auf einen Punkt zu (weite > 0) oder von ihm weg, soweit Boden da ist
function schiebe(m, ort, weite) {
  if (!GEGNER[m.art].tempo || zaehigkeit(m) < 0.5 || m.sprung) return;
  const l = abstand(m, ort);
  if (l < 0.3) return;
  const s = Math.min(weite, l - 0.5) / l;
  for (let k = 0; k < 6; k++) {
    const [x, y] = [m.x + ((ort.x - m.x) * s) / 6, m.y + ((ort.y - m.y) * s) / 6];
    if (istBoden(x, y)) Object.assign(m, { x, y });
  }
}

function treffen(f, w) {
  const [quelle, menge] = f.macht || ['waffe', 1];
  const macht = machtVon(f.id);
  const z = f.macht || f.zahlen ? zahlenVon(f) : {};
  const doppelt = () => (Math.random() * 100 < w.boni.krit + (z.krit || 0) ? 2 : 1);
  const wurf = (anteil = 1) => wuerfle(...w[quelle]) * menge * macht * anteil * doppelt();
  const giftwurf = (anteil = 1) =>
    ((w.zauber[0] + w.zauber[1]) / 2) * (z.gift || 0) * macht * (1 + w.boni.gift / 100) * anteil;
  return { z, wurf, giftwurf };
}

const aufGegner = (z, giftwurf) => ({
  vergifte: (m, sekunden = z.dauer) => (m.gift = { jeSekunde: giftwurf(), rest: sekunden, takt: 0.5 }),
  kuehle: (m, s) => (m.cold = Math.max(m.cold, s * zaehigkeit(m))),
  halte: (m, s) => (m.fest = Math.max(m.fest, s * zaehigkeit(m))),
  verfluche: (m, s, mehr = 50) => Object.assign(m, { fluch: s, fluchkraft: 1 + mehr / 100 }),
  schwaeche: (m, s, prozent) => Object.assign(m, { schwach: s, schwachkraft: 1 - prozent / 100 }),
  // Nimmt einen Anteil des jetzigen Lebens, zähen Gegnern weniger
  entreisse: (m, prozent) => schade(m, (m.hp * prozent * zaehigkeit(m)) / 100, true),
  ziehe: (m, ort, weite) => schiebe(m, ort, weite),
  stosse: (m, weite) => schiebe(m, zustand.held, -weite),
});

// f: die Fähigkeit, ziel: wen sie treffen soll. Alle Zahlen gelten für den Rang, den der Held gerade hat
export function anschluss(f, ziel) {
  const { held } = zustand;
  const w = werte();
  const { z, wurf, giftwurf } = treffen(f, w);
  return {
    z, // zahlen(rang) der Fähigkeit
    werte: w,
    ziel,
    held,
    wuerfle,
    rang,
    wurf,
    waffe: () => wuerfle(...w.dmg),
    naheGegner: (r) => zustand.gegner.filter((m) => koerperabstand(m) < r),
    naechste: (anzahl, r) => sichtbar(r).slice(0, anzahl),
    umZiel: (r) => imUmkreis(ziel, r),
    um: imUmkreis,
    // Die nächsten Gegner zu einem beliebigen Ort, ohne einen bestimmten
    naechsteZu: (ort, anzahl, r, ohne) =>
      imUmkreis(ort, r)
        .filter((m) => m !== ohne && freieSicht(ort, m))
        .sort((a, b) => abstand(a, ort) - abstand(b, ort))
        .slice(0, anzahl),
    linie: (laenge, breite) => aufLinie(held, endpunkt(held, ziel, laenge), breite),
    treffe: (liste, anteil = 1) => liste.forEach((m) => schade(m, wurf(anteil))),
    zehre: (liste, anteil = 1) => liste.forEach((m) => schade(m, wurf(anteil), true)), // ohne Taumeln, für Zonen
    schaden: schade,
    schiesse(m, art, danach, anteil = 1, von = held) {
      zustand.geschosse.push({ x: von.x, y: von.y, ziel: m, art, menge: wurf(anteil), danach, winkel: 0 });
      melde('schuss', art);
    },
    ...aufGegner(z, giftwurf),
    effekt(k, ort = held) {
      zustand.effekte.push({ k, x: ort.x, y: ort.y, t: 0 });
      melde('zauber', k);
    },
    schwinge: (m) => zustand.effekte.push({ k: 'schwung', x: held.x, y: held.y, zu: { x: m.x, y: m.y }, t: 0 }),
    // Leuchtende Bahn vom Helden in Richtung des Ziels
    strahl(laenge, farbe, von = held, bis = endpunkt(held, ziel, laenge)) {
      zustand.effekte.push({ k: 'strahl', x: von.x, y: von.y, zu: { x: bis.x, y: bis.y }, farbe, t: 0 });
    },
    zone: (ort, o) => lege({ x: ort.x, y: ort.y, r: z.radius, dauer: z.dauer, takt: 0.5, ...o }),
    spaeter,
    neben: () => platzNeben(held),
    // Zeitweiliger Bonus aus dem Feld segen der Fähigkeit
    segne: (farbe) => segne(f.id, z.dauer, bonusVon(f, Math.max(1, rang(f.id))), farbe),
    rufe(was) {
      const mehr = 1 + w.boni.diener / 100;
      const leben = Math.round(z.dienerleben * verstaerkung(f.id) * mehr);
      const eigen = { gruppe: f.id, name: f.name, dauer: z.dauer, leben, wurf: () => wurf(mehr), trifft: schade };
      stelle({ tempo: 2.6, ...eigen, ...was }, z.diener);
    },
    weiche(weite) {
      Object.assign(held, fluchtpunkt(held, zustand.gegner, weite));
      Object.assign(zustand, { pfad: [], ziel: null });
    },
    // Läuft in Richtung des Ziels so weit wie frei ist, auch an ihm vorbei
    weiter(weite) {
      Object.assign(held, endpunkt(held, ziel, weite));
      zustand.pfad = [];
    },
    // Springt bis kurz vor einen Punkt
    springe(ort, weite) {
      Object.assign(held, endpunkt(held, ort, Math.min(weite, Math.max(0, abstand(held, ort) - 0.7))));
      zustand.pfad = [];
    },
    tausche(m) {
      const hier = { x: held.x, y: held.y };
      if (!GEGNER[m.art].tempo || zaehigkeit(m) < 0.5) return;
      Object.assign(held, { x: m.x, y: m.y });
      Object.assign(m, hier);
      zustand.pfad = [];
    },
    heile: (prozent) => heile((w.maxLeben * prozent) / 100),
    labe: (menge) => (zustand.mana = Math.min(w.maxMana, zustand.mana + menge)),
    befreie: () => Object.assign(held, { langsam: 0, fest: 0 }),
    stehe: (s) => (held.fest = s),
    sage,
    trank: () => benutzen(zustand.beutel.find((i) => i.use === 'heal')),
  };
}
