// Gegenstände der Landschaft. Neues Objekt: Modell oder Bild nach bilder/objekte/, Maße in masse.json, Licht hier.
import { bild } from './bilder.js';
import { masse } from './masse.js';

// Objekte, die leuchten: Farbe, Radius, Höhe der Flamme über dem Boden (Bildpunkte der Welt)
export const LEUCHTEN = {
  fackel: { farbe: '255,140,50', r: 170, hoch: 50 },
  laterne: { farbe: '110,235,130', r: 150, hoch: 84, seite: 32 },
  kerzen: { farbe: '255,170,80', r: 130, hoch: 30 },
  altar: { farbe: '255,170,80', r: 140, hoch: 70 },
  leuchtfeuer: { farbe: '255,225,160', r: 260, hoch: 105 },
  knolle: { farbe: '255,70,25', r: 125, hoch: 20 },
  pfahlhaus: { farbe: '255,150,60', r: 120, hoch: 80 },
};

// wie: { spiegel, gross } für abwechslungsreiche Ränder, deckung 0 bis 1
export function zeichneObjekt(g, art, x, y, wie = {}) {
  const b = bild(`objekte/${art}`);
  if (!b) return;
  const m = masse.objekte[art];
  const h = m.hoehe * (wie.gross || 1);
  g.save();
  g.translate(x, y);
  if (wie.spiegel) g.scale(-1, 1);
  if (wie.deckung != null) g.globalAlpha = wie.deckung;
  g.drawImage(b, -m.fuss * h, -h * (1 - m.unten), m.breite * h, h);
  g.restore();
}

// Verdeckt ein hohes Objekt an (x, y) die Figur an (fx, fy)?
export function verdeckt(art, x, y, fx, fy, gross = 1) {
  const m = masse.objekte[art];
  const h = m.hoehe * gross;
  if (h < 80 || y <= fy) return false;
  return Math.abs(fx - x) < Math.max(30, m.breite * h * 0.45) && fy - 60 > y - h && fy - 40 < y;
}
