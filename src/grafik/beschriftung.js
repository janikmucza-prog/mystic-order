// Namen der Beute, Ziele der Ausgänge und aufsteigende Zahlen. Merkt sich die Kästen für das Antippen.
import { iso } from '../kern/leinwand.js';
import { zeichneStueck } from './beutestuecke.js';
import { LEVEL } from '../daten/level/verzeichnis.js';

export const kaesten = new Map(); // Beute -> [x, y, Breite, Höhe] in Weltpunkten

let namenBis = 0; // so lange stehen die Namen der Beute im Bild
// nurWennAn: verlängert nur, was gerade zu sehen ist
export function zeigeBeutenamen(bis, nurWennAn = false) {
  if (!nurWennAn || namenBis === Infinity) namenBis = bis;
}

export function zeichneBeute(g, beute, t) {
  kaesten.clear();
  const mitNamen = performance.now() < namenBis;
  g.textAlign = 'center';
  g.font = 'bold 15px Palatino,Georgia';
  for (const l of beute) {
    const [x, y] = iso(l.x, l.y);
    zeichneStueck(g, l, x, y, t);
    // Seltenes zeigt seinen Namen immer
    if (!mitNamen && !(l.item?.q > 1 && !l.frisch)) {
      kaesten.set(l, [x - 20, y - 22, 40, 34]);
      continue;
    }
    const w = g.measureText(l.n).width + 14;
    let ly = y - 31;
    const belegt = () =>
      [...kaesten.values()].some(
        (p) => x - w / 2 < p[0] + p[2] && x + w / 2 > p[0] && ly < p[1] + 23 && ly + 23 > p[1],
      );
    while (belegt()) ly -= 23;
    const kasten = [x - w / 2, ly, w, 21];
    kaesten.set(l, kasten);
    g.fillStyle = '#000c';
    g.fillRect(...kasten);
    g.fillStyle = l.c;
    g.fillText(l.n, x, ly + 16);
  }
}

export function zeichneTexte(g, texte) {
  g.textAlign = 'center';
  g.font = 'bold 20px Georgia';
  for (const n of texte) {
    const [x, y] = iso(n.x, n.y);
    g.fillStyle = `rgba(255,225,140,${Math.max(0, n.t)})`;
    g.fillText(n.s, x, y - 70 - (1 - n.t) * 30);
  }
}

// orte: [{ x, y, name, hoehe }], Namen von Personen und Leichnamen
export function zeichneNamen(g, orte) {
  g.textAlign = 'center';
  g.font = 'bold 14px Palatino,Georgia';
  for (const o of orte) {
    const [x, y] = iso(o.x, o.y);
    g.fillStyle = '#000b';
    g.fillText(o.name, x + 1, y - o.hoehe - 7);
    g.fillStyle = '#e4d3a8';
    g.fillText(o.name, x, y - o.hoehe - 8);
  }
}

export function zeichneWegweiser(g, ausgaenge) {
  g.textAlign = 'center';
  g.font = 'bold 15px Palatino,Georgia';
  for (const a of ausgaenge) {
    const [x, ganz] = iso(...a.ort);
    const y = ganz - (a.portal ? 72 : 0);
    g.fillStyle = '#000a';
    g.fillText(LEVEL[a.nach].name, x + 1, y - 57);
    g.fillStyle = '#d9c48a';
    g.fillText(LEVEL[a.nach].name, x, y - 58);
  }
}
