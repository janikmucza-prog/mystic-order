// Zeichnet ein Bild aus dem Bilderbogen einer Figur, unverzerrt und nie gespiegelt. Gleicher Anschluss für Helden und Gegner.
import { sicht } from '../sicht.js';
import { ausschnitt } from './bogen.js';

const TOENUNG = {
  blitz: 'rgba(255,226,196,.4)', // im Augenblick des Einschlags
  treffer: 'rgba(255,170,140,.3)',
  kalt: 'rgba(60,130,230,.45)',
  gift: 'rgba(110,170,40,.42)',
  fluch: 'rgba(130,60,190,.42)',
};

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

// lage: { was, nr (siehe ablauf.js), blick (Richtung 0 bis 7), toenung, ton, hub (Bildpunkte über dem Boden),
//   gross (kurz größer, 1: normal), tauche (Bildpunkte unter Wasser) }
export function zeichneGemalt(g, name, hoehe, lage, x, y) {
  let a = ausschnitt(name, lage);
  if (!a) return;
  const { hub = 0, gross = 1, tauche = 0, toenung, ton } = lage;
  const k = (hoehe / a.hoehe) * gross;
  const [breite, hoch, fx, fy] = [a.sw * k, a.sh * k, a.fx * k, a.fy * k];
  if (toenung || ton) a = faerbe(a, breite, hoch, toenung, ton);
  g.save();
  if (tauche) {
    g.beginPath();
    g.rect(x - 200, y - 400, 400, 400 + 0.04 * hoehe);
    g.clip();
  }
  g.drawImage(a.b, a.sx, a.sy, a.sw, a.sh, x - fx, y - fy - hub + tauche, breite, hoch);
  g.restore();
}
