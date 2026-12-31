// Gegenstände der Landschaft. Neues Objekt: Modell oder Bild nach bilder/objekte/, Maße in masse.json, Licht hier.
import { oval } from '../kern/leinwand.js';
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
  langhaus: { farbe: '255,150,60', r: 190, hoch: 80 },
  esse: { farbe: '255,110,30', r: 190, hoch: 60 },
  faehrboot: { farbe: '255,160,70', r: 110, hoch: 60, seite: -85 },
  truhe: { farbe: '255,160,70', r: 60, hoch: 20 },
  heilerin: { farbe: '255,140,60', r: 95, hoch: 60 },
  faehrmann: { farbe: '255,170,80', r: 105, hoch: 40 },
  pfahlhaus: { farbe: '255,150,60', r: 120, hoch: 80 },
};

// wie: { schatten (weicher Fleck unter Personen), spiegel, gross } für abwechslungsreiche Ränder, deckung 0 bis 1
export function zeichneObjekt(g, art, x, y, wie = {}) {
  const b = bild(`objekte/${art}`);
  if (!b) return;
  const m = masse.objekte[art];
  const h = m.hoehe * (wie.gross || 1);
  if (wie.schatten) oval(g, x, y, m.breite * h * 0.42, m.breite * h * 0.18, 'rgba(0,0,0,.5)');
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
