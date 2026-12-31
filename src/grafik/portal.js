// Das Rückkehrportal: ein aufgerissener Spalt in der Luft, aus dem Bernsteinlicht dringt.
import { oval } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';

const HOCH = 112;
const FARBE = '255,165,60';

// Linker und rechter Rand des Spalts auf der Höhe s (0 unten, 1 oben)
const rand = (s, t, seite) =>
  seite *
  Math.sin(s * Math.PI) ** 0.7 *
  (15 + rnd(Math.round(s * 9), seite + 2) * 9 + Math.sin(t * 3 + s * 9 + seite) * 1.6);

function spalt(g, t, weite) {
  g.beginPath();
  for (let k = 0; k <= 9; k++) g.lineTo(rand(k / 9, t, -1) * weite, (-k / 9) * HOCH);
  for (let k = 9; k >= 0; k--) g.lineTo(rand(k / 9, t, 1) * weite, (-k / 9) * HOCH);
  g.closePath();
}

// Erst ein senkrechter Riss, der dann aufspringt. seit: Sekunden seit dem Öffnen
function reisseAuf(g, seit) {
  const hoch = Math.min(1, seit / 0.35);
  const p = Math.max(0, Math.min(1, (seit - 0.3) / 0.55));
  g.scale(0.06 + 0.94 * (1 - (1 - p) ** 3) + Math.sin(p * Math.PI) * 0.22, hoch);
}

export function zeichnePortal(g, x, y, t, seit = 9) {
  g.save();
  g.translate(x, y - 6);
  if (seit < 1) reisseAuf(g, seit);
  oval(g, 0, 6, 34, 15, 'rgba(255,150,50,.16)');
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.5 + Math.sin(t * 4) * 0.06;
  g.drawImage(glanz(FARBE), -58, -HOCH - 22, 116, HOCH + 44);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  for (const [weite, farbe] of [
    [1.12, 'rgba(255,190,90,.9)'],
    [0.94, '#7a3208'],
    [0.72, '#160a06'],
  ]) {
    spalt(g, t, weite);
    g.fillStyle = farbe;
    g.fill();
  }
  // Glut wird in den Spalt gesogen
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 16; k++) {
    const p = (t * 0.5 + rnd(k, 1)) % 1;
    const a = rnd(k, 2) * 6.283;
    const r = 3 + 4 * (1 - p);
    g.globalAlpha = p * 0.9;
    g.drawImage(glanz(FARBE), Math.cos(a) * 52 * (1 - p) - r, -HOCH / 2 + Math.sin(a) * 62 * (1 - p) - r, 2 * r, 2 * r);
  }
  g.restore();
}

export const portalLicht = ({ ort: [x, y] }) => ({ x, y, r: 210, hoch: 70, farbe: FARBE });
