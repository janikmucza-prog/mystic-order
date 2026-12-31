// Zeichnet eine gemalte Figur: Ansicht, Spiegelung, Tönung und Beinbewegung. Gleicher Anschluss für Helden und Gegner.
import { bild } from '../bilder.js';
import { masse } from '../masse.js';
import { backe } from '../../kern/leinwand.js';

export const ANSICHTEN = ['vorn', 'hinten', 'schlag'];
const HUEFTE = 0.56; // Anteil der Höhe über den Beinen
const STREIFEN = 14;
const TOENUNG = {
  treffer: 'rgba(255,190,170,.55)',
  kalt: 'rgba(60,130,230,.45)',
  gift: 'rgba(110,170,40,.42)',
  fluch: 'rgba(130,60,190,.42)',
};

export const blickseite = (name) => masse.figuren[name]?.blick ?? 1;

const getoente = new Map();
function hole(name, ansicht, toenung, ton) {
  const pfad = `figuren/${name}-${ansicht}`;
  const b = bild(pfad);
  if (!b || (!toenung && !ton)) return b;
  const key = pfad + toenung + ton;
  if (!getoente.has(key))
    getoente.set(
      key,
      backe(
        b.width,
        b.height,
        (g) => {
          g.drawImage(b, 0, 0);
          if (ton) {
            g.globalCompositeOperation = 'multiply';
            g.fillStyle = ton;
            g.fillRect(0, 0, b.width, b.height);
            g.globalCompositeOperation = 'destination-in';
            g.drawImage(b, 0, 0);
          }
          if (!toenung) return;
          g.globalCompositeOperation = 'source-atop';
          g.fillStyle = TOENUNG[toenung];
          g.fillRect(0, 0, b.width, b.height);
        },
        1,
      ),
    );
  return getoente.get(key);
}

// Beine in schmalen Streifen: das vordere Bein wird länger, das hintere kürzer, dazwischen geht es weich über
function zeichneBeine(g, b, x, y, w, h, fuss, schritt) {
  const oben = h * HUEFTE;
  g.drawImage(b, 0, 0, b.width, b.height * HUEFTE, x, y, w, oben + 0.5);
  for (let k = 0; k < STREIFEN; k++) {
    const mitte = ((k + 0.5) / STREIFEN) * w - fuss;
    const seite = Math.max(-1, Math.min(1, mitte / (w * 0.12)));
    const laenge = 1 + seite * schritt * 0.11 - Math.abs(schritt) * 0.05;
    const [sx, sb] = [(k / STREIFEN) * b.width, b.width / STREIFEN];
    const [zx, zb] = [x + (k / STREIFEN) * w, w / STREIFEN];
    g.drawImage(b, sx, b.height * HUEFTE, sb, b.height * (1 - HUEFTE), zx, y + oben, zb + 0.4, (h - oben) * laenge);
  }
}

// lage: { ansicht, gespiegelt, toenung, ton, hub, neigung, schritt, atem, tauche (Bildpunkte unter Wasser) }
export function zeichneGemalt(g, name, hoehe, lage, x, y) {
  const b = hole(name, lage.ansicht, lage.toenung, lage.ton);
  const m = masse.figuren[name]?.[lage.ansicht];
  if (!b || !m) return;
  const [breite, hoch, fuss] = m.map((v) => v * hoehe);
  const unten = (m[3] ?? 0.04) * hoehe; // so weit reicht das Bild unter den Standpunkt
  g.save();
  if (lage.tauche) {
    g.beginPath();
    g.rect(x - 200, y - 400, 400, 400 + unten);
    g.clip();
  }
  g.translate(x, y + unten - lage.hub + (lage.tauche || 0));
  g.scale(lage.gespiegelt ? -1 : 1, lage.atem);
  g.rotate(lage.neigung);
  if (lage.schritt) zeichneBeine(g, b, -fuss, -hoch, breite, hoch, fuss, lage.schritt);
  else g.drawImage(b, -fuss, -hoch, breite, hoch);
  g.restore();
}
