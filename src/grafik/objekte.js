// Gemalte Gegenstände der Landschaft. Neues Objekt: Bild nach bilder/objekte/, hier Größe und Standpunkt eintragen.
import { bild } from './bilder.js';

// hoehe in Bildpunkten der Welt, unten: Anteil der Höhe, der vor dem Standpunkt liegt
export const OBJEKTE = {
  fass: { hoehe: 56, unten: 0.18 },
  saeule: { hoehe: 124, unten: 0.17 },
  salzhaufen: { hoehe: 88, unten: 0.17 },
  reuse: { hoehe: 92, unten: 0.25 },
  wrack: { hoehe: 88, unten: 0.4 },
  siegelstein: { hoehe: 100, unten: 0.1 },
  treppe: { hoehe: 92, unten: 0.42 },
  fackel: { hoehe: 60, unten: 0.07 },
};

export function zeichneObjekt(g, art, x, y) {
  const b = bild(`objekte/${art}`);
  if (!b) return;
  const { hoehe, unten } = OBJEKTE[art];
  const breite = (hoehe * b.width) / b.height;
  g.drawImage(b, x - breite / 2, y - hoehe * (1 - unten), breite, hoehe);
}
