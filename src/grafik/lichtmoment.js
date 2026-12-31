// Große Augenblicke: goldenes Licht vom Himmel beim Stufenaufstieg, ein Ring aus Funken nach dem Sieg über einen Elite-Gegner.
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';

const GOLD = '255,205,95';
const HOCH = 620; // Bildpunkte, reicht über den oberen Bildrand

const auf = (p, von, bis) => Math.max(0, Math.min(1, (p - von) / (bis - von)));

function saeule(g, x, y, breit, kraft) {
  const v = g.createLinearGradient(x - breit, 0, x + breit, 0);
  v.addColorStop(0, `rgba(${GOLD},0)`);
  v.addColorStop(0.5, `rgba(255,236,180,${kraft})`);
  v.addColorStop(1, `rgba(${GOLD},0)`);
  g.fillStyle = v;
  g.beginPath();
  g.ellipse(x, y, breit, breit * 0.35, 0, 0, Math.PI); // unten rund, sonst steht das Licht wie ein Brett im Raum
  g.lineTo(x - breit, y - HOCH);
  g.lineTo(x + breit, y - HOCH);
  g.fill();
}

function ring(g, x, y, r, kraft, dick) {
  g.strokeStyle = `rgba(${GOLD},${kraft})`;
  g.lineWidth = dick;
  g.beginPath();
  g.ellipse(x, y, r, r / 2, 0, 0, 7);
  g.stroke();
}

function funken(g, anzahl, ort) {
  for (let k = 0; k < anzahl; k++) {
    const [x, y, r, kraft] = ort(k);
    g.globalAlpha = Math.max(0, kraft);
    g.drawImage(glanz(GOLD), x - r, y - r, r * 2, r * 2);
  }
  g.globalAlpha = 1;
}

// f.t läuft von 0 bis 1
export function zeichneAufstieg(g, f, x, y) {
  const da = auf(f.t, 0, 0.12) * (1 - auf(f.t, 0.55, 1));
  g.globalCompositeOperation = 'lighter';
  saeule(g, x, y + 6, 74 * (1.25 - f.t * 0.5), 0.34 * da);
  saeule(g, x, y + 6, 20 * (1.2 - f.t * 0.6), 0.75 * da);
  for (const spaeter of [0, 0.16]) {
    const p = auf(f.t, spaeter, spaeter + 0.5);
    if (p > 0 && p < 1) ring(g, x, y, 20 + p * 190, (1 - p) * 0.8, 7 * (1 - p) + 1);
  }
  // Funken steigen um den Helden herum auf
  funken(g, 34, (k) => {
    const p = (f.t * (1.1 + rnd(k, 1)) + rnd(k, 2)) % 1;
    const a = rnd(k, 3) * 6.283 + f.t * 3;
    return [x + Math.cos(a) * 46, y + Math.sin(a) * 20 - p * 170, 3 + rnd(k, 4) * 4, (1 - p) * da];
  });
  g.globalCompositeOperation = 'source-over';
}

export function zeichneSieg(g, f, x, y) {
  const raus = 1 - (1 - f.t) ** 3;
  g.globalCompositeOperation = 'lighter';
  ring(g, x, y, 30 + raus * 260, (1 - f.t) * 0.7, 9 * (1 - f.t) + 1);
  funken(g, 46, (k) => {
    const a = rnd(k, 1) * 6.283;
    const weit = raus * (70 + rnd(k, 2) * 170);
    const flug = Math.sin(Math.min(1, f.t * 1.5) * Math.PI) * (50 + rnd(k, 3) * 90);
    return [x + Math.cos(a) * weit, y + (Math.sin(a) * weit) / 2 - flug, 3 + rnd(k, 4) * 5, 1 - f.t];
  });
  g.globalCompositeOperation = 'source-over';
}
