// Zeichnet eine gemalte Figur: stehend, zuschlagend oder im Schritt, gespiegelt und getönt. Gleicher Anschluss für Helden und Gegner.
import { bild } from '../bilder.js';
import { masse } from '../masse.js';
import { sicht } from '../sicht.js';
import { gangbild } from './gangbilder.js';
import { biege } from './biegen.js';

export const ANSICHTEN = ['vorn', 'hinten', 'schlag'];
const [BILDER, SPALTEN] = [16, 8]; // Aufteilung der Schrittraster aus werkzeuge/gehe.py
const TOENUNG = {
  blitz: 'rgba(255,226,196,.4)', // im Augenblick des Einschlags
  treffer: 'rgba(255,170,140,.3)',
  kalt: 'rgba(60,130,230,.45)',
  gift: 'rgba(110,170,40,.42)',
  fluch: 'rgba(130,60,190,.42)',
};

export const blickseite = (name) => masse.figuren[name]?.blick ?? 1;
export const schrittweite = (name) => masse.figuren[name]?.geht?.weite || 1.2; // in Körperhöhen je Doppelschritt

// Welcher Ausschnitt welchen Bildes gerade dran ist: { b, sx, sy, sw, sh, m }
function ausschnitt(name, { ansicht, phase }) {
  const geht = masse.figuren[name]?.geht;
  const raster = phase != null && geht && gangbild(name, ansicht);
  if (raster) {
    const k = Math.floor(phase * BILDER) % BILDER;
    const [sw, sh] = [raster.width / SPALTEN, raster.height / (BILDER / SPALTEN)];
    return { b: raster, sx: (k % SPALTEN) * sw, sy: Math.floor(k / SPALTEN) * sh, sw, sh, m: geht[ansicht] };
  }
  const b = bild(`figuren/${name}-${ansicht}`);
  const m = masse.figuren[name]?.[ansicht];
  return b && m && { b, sx: 0, sy: 0, sw: b.width, sh: b.height, m };
}

const farbtopf = document.createElement('canvas');
const f = farbtopf.getContext('2d');

// Färbt den Ausschnitt in einer kleinen Hilfsfläche ein, in der Größe, in der er gleich erscheint
function faerbe(a, breite, hoch, toenung, ton) {
  const k = Math.min(sicht.Z * sicht.feinheit, a.sh / hoch);
  const [w, h] = [Math.ceil(breite * k), Math.ceil(hoch * k)];
  if (farbtopf.width < w || farbtopf.height < h)
    Object.assign(farbtopf, { width: Math.max(w, farbtopf.width), height: Math.max(h, farbtopf.height) });
  const male = () => f.drawImage(a.b, a.sx, a.sy, a.sw, a.sh, 0, 0, w, h);
  const fuelle = (art, farbe) => {
    f.globalCompositeOperation = art;
    f.fillStyle = farbe;
    f.fillRect(0, 0, w, h);
  };
  f.globalCompositeOperation = 'source-over';
  f.clearRect(0, 0, farbtopf.width, farbtopf.height);
  male();
  if (ton) {
    fuelle('multiply', ton);
    f.globalCompositeOperation = 'destination-in';
    male();
  }
  if (toenung) fuelle('source-atop', TOENUNG[toenung]);
  return { b: farbtopf, sx: 0, sy: 0, sw: w, sh: h };
}

// lage: { ansicht, phase (0 bis 1 oder null im Stand), gespiegelt, toenung, ton, hub, atem, schmal (Breite beim Drehen), tauche (Bildpunkte unter Wasser),
//   bieg (wie der Körper gebogen ist, siehe biegen.js) }
export function zeichneGemalt(g, name, hoehe, lage, x, y) {
  let a = ausschnitt(name, lage);
  if (!a) return;
  const [breite, hoch, fuss] = a.m.map((v) => v * hoehe);
  const unten = (a.m[3] ?? 0.04) * hoehe; // so weit reicht das Bild unter den Standpunkt
  if (lage.toenung || lage.ton) a = faerbe(a, breite, hoch, lage.toenung, lage.ton);
  g.save();
  if (lage.tauche) {
    g.beginPath();
    g.rect(x - 200, y - 400, 400, 400 + 0.04 * hoehe);
    g.clip();
  }
  g.translate(x, y + unten - lage.hub + (lage.tauche || 0));
  g.scale((lage.gespiegelt ? -1 : 1) * lage.schmal, lage.atem);
  biege(g, a, { breite, hoch, fuss, hoehe }, lage.bieg, lage.gespiegelt ? -1 : 1);
  g.restore();
}

const zwischen = (a, b, p) => a + (b - a) * p;

// Eine fallende Figur. kippt: 0 aufrecht bis 1 flach am Boden, der Kopf zeigt am Ende nach hinten und zur seite (-1 oder 1)
export function zeichneStuerzend(g, { bild: name, hoehe, ton }, x, y, { kippt: p, seite, bieg, toenung }) {
  let a = ausschnitt(name, { ansicht: 'vorn' });
  if (!a) return;
  const [breite, hoch] = a.m.map((v) => v * hoehe);
  if (toenung || ton) a = faerbe(a, breite, hoch, toenung, ton);
  g.save();
  g.translate(x, y);
  // Bildachsen von aufrecht zu flach auf dem Boden
  g.transform(
    seite * zwischen(1, 0.61, p),
    zwischen(0, 0.37, p),
    seite * zwischen(0, -0.79, p),
    zwischen(1, 0.37, p),
    0,
    0,
  );
  g.translate(0, zwischen(0, hoch / 2, p));
  biege(g, a, { breite, hoch, fuss: breite / 2, hoehe }, bieg, seite);
  g.restore();
}
