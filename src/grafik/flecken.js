// Spuren auf dem Boden, je Feld zufällig gestreut. Neue Spur: Funktion (g, x, y, i, j) schreiben und im Thema nennen.
// Gezeichnet wird auf der flachen Karte, ein Feld ist 128 Punkte groß.
import { rnd } from '../kern/mathe.js';

export function weich(g, x, y, r, farbe) {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, farbe);
  q.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = q;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function blut(g, x, y, i, j) {
  if (rnd(i, j) > 0.09) return;
  weich(g, x + 60, y + 60, 60, 'rgba(58,4,2,.85)');
  for (let k = 0; k < 14; k++) weich(g, x + rnd(i, k) * 150, y + rnd(k, j) * 150, 4 + rnd(k, i) * 9, 'rgba(52,3,2,.9)');
}

function dunkel(g, x, y, i, j) {
  if (rnd(j, i * 3) > 0.9) weich(g, x + 64, y + 64, 110, 'rgba(0,0,0,.45)');
}

function riss(g, x, y, i, j) {
  if (rnd(i * 5, j) < 0.85) return;
  g.strokeStyle = 'rgba(8,6,4,.8)';
  g.lineWidth = 2.5;
  g.beginPath();
  let px = x + 20;
  let py = y + rnd(i, j * 2) * 100;
  g.moveTo(px, py);
  for (let k = 0; k < 7; k++) {
    px += 8 + rnd(k, i) * 10;
    py += rnd(j, k) * 34 - 15;
    g.lineTo(px, py);
  }
  g.stroke();
}

function knochen(g, x, y, i, j) {
  if (rnd(i, j * 7) < 0.88) return;
  const strich = (px, py, a, len, farbe) => {
    g.strokeStyle = farbe;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
    g.stroke();
  };
  g.lineCap = 'round';
  for (let k = 0; k < 12; k++) {
    const px = x + 30 + rnd(i + k, j) * 70;
    const py = y + 30 + rnd(j + k, i) * 70;
    const a = rnd(k, i + j) * 6.3;
    const len = k % 4 ? 4 : 18;
    g.lineWidth = k % 4 ? 5 : 4;
    strich(px + 3, py + 3, a, len, 'rgba(0,0,0,.6)');
    strich(px, py, a, len, '#8d8169');
  }
}

function salz(g, x, y, i, j) {
  if (rnd(i * 2, j * 3) < 0.8) return;
  for (let k = 0; k < 9; k++)
    weich(g, x + rnd(i, k) * 128, y + rnd(k, j) * 128, 10 + rnd(k, i) * 26, 'rgba(190,192,186,.28)');
}

// Stehendes Wasser: mehrere Flächen fließen zu einer Lache zusammen, darauf blasser Himmelsschein
function pfuetze(g, x, y, i, j) {
  if (rnd(i * 7, j * 2) < 0.9) return;
  const lache = (kleiner, farbe) => {
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const r = 26 + rnd(k, i) * 40 - kleiner;
      const [px, py] = [x + 64 + (rnd(i, k) - 0.5) * 120, y + 64 + (rnd(k, j) - 0.5) * 90];
      g.moveTo(px + r, py);
      g.ellipse(px, py, r, r * 0.7, 0, 0, 7);
    }
    g.fillStyle = farbe;
    g.fill();
  };
  lache(0, 'rgba(14,17,15,.6)');
  lache(5, 'rgba(38,52,52,.85)');
  weich(g, x + 50, y + 50, 70, 'rgba(150,172,168,.16)');
}

// Kleine Steine, dichter in der Mitte des Haufens
function geroell(g, x, y, i, j) {
  if (rnd(i * 3, j * 11) < 0.9) return;
  weich(g, x + 64, y + 64, 90, 'rgba(12,10,8,.4)');
  for (let k = 0; k < 26; k++) {
    const [a, d] = [rnd(k, i) * 6.3, rnd(j, k) ** 1.4 * 92];
    const [px, py, r] = [x + 64 + Math.cos(a) * d, y + 64 + Math.sin(a) * d, 3 + rnd(k, j) * 9];
    const hell = 62 + rnd(i + k, j) * 46;
    for (const [versatz, farbe] of [
      [3, 'rgba(0,0,0,.6)'],
      [0, `rgb(${hell},${hell * 0.95},${hell * 0.86})`],
    ]) {
      g.beginPath();
      for (let e = 0; e < 6; e++) {
        const [w, q] = [(e / 6) * 6.3 + a, r * (0.75 + rnd(e, k) * 0.5)];
        g.lineTo(px + versatz + Math.cos(w) * q, py + versatz + Math.sin(w) * q);
      }
      g.fillStyle = farbe;
      g.fill();
    }
  }
}

export const FLECKEN = { geroell, blut, dunkel, riss, knochen, salz, pfuetze };
