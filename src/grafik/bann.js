// Bannen: der Ring unter einem Gegner, der sich bannen lässt, die Kette aus Licht und der Schein gebundener Wesen.
import { zustand } from '../spiel/zustand.js';
import { reife } from '../spiel/bannen.js';
import { gefaess } from '../spiel/gefaess.js';
import { iso } from '../kern/leinwand.js';
import { glanz } from './effekte.js';
import { sicht } from './sicht.js';

const GLIED = 13; // Bildpunkte je Kettenglied
const HOCH = 46; // so hoch über dem Boden hängt die Kette

function ring(g, x, y, r, farbe, kraft, dick) {
  g.strokeStyle = `rgba(${farbe},${kraft})`;
  g.lineWidth = dick;
  g.beginPath();
  g.ellipse(x, y, r, r / 2, 0, 0, 7);
  g.stroke();
}

function zeichneReife(g, m, farbe, t) {
  const [x, y] = iso(m.x, m.y);
  if (!sicht.sieht(x, y)) return;
  const p = (t * 0.9) % 1;
  ring(g, x, y, 44 - p * 20, farbe, Math.sin(p * Math.PI) * 0.9, 3);
  ring(g, x, y, 24, farbe, 0.5, 1.5);
}

// Glieder abwechselnd flach und hochkant, sie wandern zum Helden
function zeichneKette(g, { m, t: seit, dauer }, farbe, t) {
  const [a, b] = iso(zustand.held.x, zustand.held.y);
  const [x, y] = iso(m.x, m.y);
  const [dx, dy] = [x - a, y - b];
  const lang = Math.hypot(dx, dy) || 1;
  const winkel = Math.atan2(dy, dx);
  const da = Math.min(1, seit / 0.18); // erst fliegt sie hinaus
  const anteil = seit / dauer;
  g.globalCompositeOperation = 'lighter';
  g.lineWidth = 2.6;
  for (let s = GLIED - ((t * 60) % GLIED), n = Math.floor((t * 60) / GLIED); s < lang * da; s += GLIED, n++) {
    const p = s / lang;
    const [px, py] = [a + dx * p, b - HOCH + dy * p + Math.sin(p * Math.PI) * 14 * (1 - anteil)];
    g.strokeStyle = `rgba(${farbe},${0.55 + anteil * 0.45})`;
    g.beginPath();
    g.ellipse(px, py, 8, n % 2 ? 4.6 : 1.6, winkel, 0, 7);
    g.stroke();
  }
  const r = 40 + anteil * 40;
  g.globalAlpha = 0.35 + anteil * 0.5;
  g.drawImage(glanz(farbe), x - r, y - HOCH - r, r * 2, r * 2);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // Wie weit es ist
  g.lineWidth = 5;
  g.strokeStyle = '#000a';
  g.beginPath();
  g.ellipse(x, y, 34, 17, 0, 0, 7);
  g.stroke();
  g.strokeStyle = `rgb(${farbe})`;
  g.beginPath();
  g.ellipse(x, y, 34, 17, 0, -Math.PI / 2, -Math.PI / 2 + anteil * 2 * Math.PI);
  g.stroke();
}

// Mit dem Groll schlägt der Schein von der Farbe des Gefäßes in Rot um
function zeichneWesen(g, d, farbe, t) {
  const [x, y] = iso(d.x, d.y);
  const zorn = d.wesen.groll / 100;
  ring(g, x, y, 28, farbe, 0.8 * (1 - zorn), 2);
  if (zorn > 0.35) ring(g, x, y, 28 + Math.sin(t * (4 + zorn * 9)) * 4, '240,80,50', zorn, 1.5 + zorn * 2);
}

export function zeichneBann(g, t) {
  const { farbe } = gefaess();
  for (const d of zustand.diener) if (d.wesen) zeichneWesen(g, d, farbe, t);
  if (zustand.bann) return zeichneKette(g, zustand.bann, farbe, t);
  for (const m of reife()) zeichneReife(g, m, farbe, t);
}
