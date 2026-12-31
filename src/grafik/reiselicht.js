// Zeigt den Übergang: Der Held wird schmal und steigt als Licht auf, eine Säule steht über ihm, das Bild wird kurz dunkel.
import { zustand } from '../spiel/zustand.js';
import { aufgeloest, HIN, AN } from '../spiel/uebergang.js';
import { iso } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';

const FARBE = { portal: '255,170,70', stein: '120,195,255' };
const HOCH = 230;

// Zeichnet den Helden mit male(), solange er sich auflöst schmaler und höher
export function imUebergang(g, male) {
  const p = aufgeloest();
  if (!p) return male();
  if (p > 0.97) return;
  const [x, y] = iso(zustand.held.x, zustand.held.y);
  g.save();
  g.translate(x, y - p * 26);
  g.scale(1 - p * 0.86, 1 + p * 0.55);
  g.translate(-x, -y);
  g.globalAlpha = 1 - p * 0.6;
  male();
  g.restore();
}

export function zeichneSaeule(g, t) {
  const u = zustand.uebergang;
  const farbe = FARBE[u?.art];
  if (!farbe) return; // durch eine Höhle geht man zu Fuß
  const p = aufgeloest();
  const [x, y] = iso(zustand.held.x, zustand.held.y);
  g.save();
  g.globalCompositeOperation = 'lighter';
  const breit = 14 + p * 34;
  g.globalAlpha = Math.min(1, p * 1.6);
  g.drawImage(glanz(farbe), x - breit, y - HOCH, breit * 2, HOCH + 30);
  g.drawImage(glanz('255,250,235'), x - breit * 0.4, y - HOCH * 0.8, breit * 0.8, HOCH * 0.8 + 16);
  g.drawImage(glanz(farbe), x - 90 * p, y - 45 * p, 180 * p, 90 * p);
  for (let k = 0; k < 22; k++) {
    const s = (t * (0.9 + rnd(k, 1)) + rnd(k, 2)) % 1;
    const a = rnd(k, 3) * 6.28 + t * 3;
    const r = (1 - s) * 40;
    g.globalAlpha = p * (1 - s);
    g.drawImage(glanz(farbe), x + Math.cos(a) * r - 5, y + Math.sin(a) * r * 0.5 - s * 150 - 5, 10, 10);
  }
  g.restore();
}

// Kurz schwarz, während der Ort wechselt
export function zeichneBlende(g, { W, H }) {
  const u = zustand.uebergang;
  if (!u) return;
  const dunkel = u.t < HIN ? Math.max(0, (u.t / HIN - 0.7) / 0.3) : Math.max(0, 1 - (u.t - HIN) / (AN * 0.7));
  if (!dunkel) return;
  g.fillStyle = `rgba(4,3,6,${dunkel})`;
  g.fillRect(0, 0, W, H);
}
