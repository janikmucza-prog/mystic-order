// Zeichnet eine gemalte Figur: Ansicht, Spiegelung, Tönung und Beinbewegung. Gleicher Anschluss für Helden und Gegner.
import { bild } from '../bilder.js';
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

let masse = {}; // Figur -> { blick, Ansicht: [Breite, Höhe, Fußmitte] in Körperhöhen }
export async function ladeMasse() {
  masse = await (await fetch('bilder/figuren/masse.json')).json();
}
export const blickseite = (name) => masse[name]?.blick ?? 1;

const getoente = new Map();
function hole(name, ansicht, toenung) {
  const pfad = `figuren/${name}-${ansicht}`;
  const b = bild(pfad);
  if (!b || !toenung) return b;
  const key = pfad + toenung;
  if (!getoente.has(key))
    getoente.set(
      key,
      backe(
        b.width,
        b.height,
        (g) => {
          g.drawImage(b, 0, 0);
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

// lage: { ansicht, gespiegelt, toenung, hub, neigung, schritt, atem }
export function zeichneGemalt(g, name, hoehe, lage, x, y) {
  const b = hole(name, lage.ansicht, lage.toenung);
  if (!b || !masse[name]) return;
  const [breite, hoch, fuss] = masse[name][lage.ansicht].map((v) => v * hoehe);
  g.save();
  g.translate(x, y + hoehe * 0.04 - lage.hub);
  g.scale(lage.gespiegelt ? -1 : 1, lage.atem);
  g.rotate(lage.neigung);
  if (lage.schritt) zeichneBeine(g, b, -fuss, -hoch, breite, hoch, fuss, lage.schritt);
  else g.drawImage(b, -fuss, -hoch, breite, hoch);
  g.restore();
}
