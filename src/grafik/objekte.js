// Gegenstände der Landschaft. Neues Objekt: Modell oder Bild nach bilder/objekte/, Maße in masse.json, Licht hier.
import { oval } from '../kern/leinwand.js';
import { bild } from './bilder.js';
import { masse } from './masse.js';

// Was leuchtet: Farbe (ohne Angabe die Glut des Themas), Radius, Höhe des Lichts über dem Boden (Bildpunkte der Welt), seite,
//   feuer (Größe einer gezeichneten Flamme mit Funken), kalt (ruhiges Licht ohne Flackern), strahl (Lichtsäule von der Decke)
export const LEUCHTEN = {
  fackel: { farbe: '255,140,50', r: 170, hoch: 50, feuer: 1 },
  wandfackel: { r: 150, hoch: 62, seite: -12, feuer: 0.62 },
  lagerfeuer: { farbe: '255,120,40', r: 215, hoch: 10, feuer: 1.25 },
  kerzenreihe: { farbe: '255,185,100', r: 85, hoch: 16 },
  schaedelhaufen: { farbe: '255,185,100', r: 80, hoch: 42 },
  pilze: { farbe: '50,215,185', r: 115, hoch: 18, kalt: true },
  glutriss: { farbe: '255,80,20', r: 130, hoch: 0 },
  deckenriss: { farbe: '125,170,255', r: 235, hoch: 20, kalt: true, strahl: true },
  haengelaterne: { farbe: '255,170,80', r: 145, hoch: 80, seite: 32 },
  windlicht: { farbe: '255,170,80', r: 85, hoch: 12 },
  lichtleine: { farbe: '255,185,95', r: 170, hoch: 74 },
  laterne: { farbe: '110,235,130', r: 150, hoch: 84, seite: 32, kalt: true },
  kerzen: { farbe: '255,170,80', r: 130, hoch: 30 },
  altar: { farbe: '255,170,80', r: 140, hoch: 70 },
  leuchtfeuer: { farbe: '255,225,160', r: 260, hoch: 105 },
  knolle: { farbe: '255,70,25', r: 125, hoch: 20 },
  hoehlenausgang: { farbe: '165,200,255', r: 235, hoch: 45, kalt: true }, // Tageslicht
  gruftaufgang: { farbe: '165,200,255', r: 220, hoch: 45, kalt: true },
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
