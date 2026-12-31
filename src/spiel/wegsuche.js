// Wegsuche und Sichtlinie auf der begehbaren Karte.
import { istBoden, karte } from './karte.js';

const SEITEN = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

// Breitensuche über alle erreichbaren Kacheln: für jede Kachelnummer die Kachel davor, sonst -1
function erreichbar(von, bis) {
  const n = karte.groesse;
  const vorher = new Int32Array(n * n).fill(-1);
  const start = Math.floor(von.y) * n + Math.floor(von.x);
  const offen = [start];
  vorher[start] = start;
  for (let k = 0; k < offen.length && !(vorher[bis] >= 0); k++) {
    const [x, y] = [offen[k] % n, Math.floor(offen[k] / n)];
    for (const [a, b] of SEITEN) {
      const nr = (y + b) * n + x + a;
      if (!istBoden(x + a, y + b) || vorher[nr] >= 0) continue;
      vorher[nr] = offen[k];
      offen.push(nr);
    }
  }
  return { n, start, vorher, offen };
}

function sammle(von, { n, start, vorher }, ende, ziel) {
  const punkte = [ziel];
  for (let p = vorher[ende]; p !== start && ende !== start; p = vorher[p])
    punkte.unshift([(p % n) + 0.5, Math.floor(p / n) + 0.5]);
  return glaette(von, punkte);
}

const nummer = (x, y) => Math.floor(y) * karte.groesse + Math.floor(x);

// Wegpunkte bis zum Ziel, leer, wenn es nicht erreichbar ist
export function weg(von, tx, ty) {
  if (!istBoden(tx, ty)) return [];
  if (freieSicht(von, { x: tx, y: ty })) return [[tx, ty]];
  const suche = erreichbar(von, nummer(tx, ty));
  return suche.vorher[nummer(tx, ty)] < 0 ? [] : sammle(von, suche, nummer(tx, ty), [tx, ty]);
}

// Wie weg, läuft aber zur nächstgelegenen erreichbaren Stelle, wenn das Ziel neben dem Boden liegt
export function wegInDieNaehe(von, tx, ty) {
  const direkt = weg(von, tx, ty);
  if (direkt.length) return direkt;
  const suche = erreichbar(von, -1);
  let [ende, nah] = [suche.start, Infinity];
  for (const nr of suche.offen) {
    const d = Math.hypot((nr % suche.n) + 0.5 - tx, Math.floor(nr / suche.n) + 0.5 - ty);
    if (d < nah) [ende, nah] = [nr, d];
  }
  return sammle(von, suche, ende, [(ende % suche.n) + 0.5, Math.floor(ende / suche.n) + 0.5]);
}

// Lässt Wegpunkte aus, die man in gerader Linie überspringen kann, sonst liefe der Held in Treppenstufen
function glaette(von, punkte) {
  const kurz = [];
  let hier = von;
  for (let k = 0; k < punkte.length; k++) {
    const [x, y] = punkte[k + 1] ?? [];
    if (k + 1 < punkte.length && freieSicht(hier, { x, y })) continue;
    kurz.push(punkte[k]);
    hier = { x: punkte[k][0], y: punkte[k][1] };
  }
  return kurz;
}

// Liegt zwischen a und b nur Boden?
export function freieSicht(a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 5);
  for (let k = 1; k < n; k++) if (!istBoden(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n)) return false;
  return true;
}
