// Boden und Mauern: einmal vorgezeichnet, danach nur noch eingesetzt.
import { N, karte } from '../daten/karte.js';
import { ISO_B, ISO_H, iso, backe } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { bodenTex, mauerTex } from './texturen.js';

function mauer(g, i, j, fade) {
  const [x, y] = iso(i, j),
    h = fade ? 12 : 96;
  const face = (x0, y0, dir, shade, off) => {
    g.save();
    g.transform(ISO_B / 2 / 128, (dir * ISO_H) / 2 / 128, 0, 1, x0, y0);
    const p = g.createPattern(mauerTex, 'repeat');
    g.translate(-off, 0);
    g.fillStyle = p;
    g.fillRect(off, 0, 129, h);
    g.fillStyle = `rgba(0,0,0,${shade})`;
    g.fillRect(off, 0, 129, h);
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, 'rgba(0,0,0,.35)');
    q.addColorStop(0.3, 'rgba(0,0,0,0)');
    q.addColorStop(1, 'rgba(0,0,0,.75)');
    g.fillStyle = q;
    if (!fade) g.fillRect(off, 0, 129, h);
    g.restore();
  };
  face(x - ISO_B / 2, y + ISO_H / 2 - h, 1, 0.08, (i * 128) % 512);
  face(x, y + ISO_H - h, -1, 0.45, (j * 128) % 512);
  g.save();
  g.beginPath();
  g.moveTo(x, y - h);
  g.lineTo(x + ISO_B / 2 + 0.5, y + ISO_H / 2 - h);
  g.lineTo(x, y + ISO_H - h + 0.5);
  g.lineTo(x - ISO_B / 2 - 0.5, y + ISO_H / 2 - h);
  g.clip();
  g.transform(ISO_B / 2 / 128, ISO_H / 2 / 128, -ISO_B / 2 / 128, ISO_H / 2 / 128, 0, -h);
  g.fillStyle = g.createPattern(bodenTex, 'repeat');
  const gx = i * 128,
    gy = j * 128;
  g.fillRect(gx - 2, gy - 2, 132, 132);
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.fillRect(gx - 2, gy - 2, 132, 132);
  g.restore();
}
function maleBoden(g) {
  const cells = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (karte[j][i]) cells.push([i, j]);
  g.save();
  g.transform(ISO_B / 2 / 128, ISO_H / 2 / 128, -ISO_B / 2 / 128, ISO_H / 2 / 128, 0, 0);
  g.beginPath();
  cells.forEach(([i, j]) => g.rect(i * 128 - 1, j * 128 - 1, 130, 130));
  g.fillStyle = g.createPattern(bodenTex, 'repeat');
  g.fill();
  g.clip();
  const soft = (x, y, r, col) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, col);
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  // Schatten am Mauerfuß
  cells.forEach(([i, j]) => {
    const x = i * 128,
      y = j * 128;
    [
      [-1, 0, x, y, x + 60, y, x, y, 60, 128],
      [0, -1, x, y, x, y + 60, x, y, 128, 60],
      [1, 0, x + 128, y, x + 68, y, x + 68, y, 60, 128],
      [0, 1, x, y + 128, x, y + 68, x, y + 68, 128, 60],
    ].forEach(([a, b, x0, y0, x1, y1, rx, ry, w, h]) => {
      if (!karte[j + b]?.[i + a]) {
        const q = g.createLinearGradient(x0, y0, x1, y1);
        q.addColorStop(0, 'rgba(0,0,0,.7)');
        q.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = q;
        g.fillRect(rx, ry, w, h);
      }
    });
  });
  cells.forEach(([i, j]) => {
    const x = i * 128,
      y = j * 128;
    if (rnd(i, j) < 0.09) {
      soft(x + 60, y + 60, 60, 'rgba(58,4,2,.85)');
      for (let k = 0; k < 14; k++) soft(x + rnd(i, k) * 150, y + rnd(k, j) * 150, 4 + rnd(k, i) * 9, 'rgba(52,3,2,.9)');
    }
    if (rnd(j, i * 3) > 0.9) soft(x + 64, y + 64, 110, 'rgba(0,0,0,.45)');
    if (rnd(i * 5, j) > 0.85) {
      g.strokeStyle = 'rgba(8,6,4,.8)';
      g.lineWidth = 2.5;
      g.beginPath();
      let px = x + 20,
        py = y + rnd(i, j * 2) * 100;
      g.moveTo(px, py);
      for (let k = 0; k < 7; k++) {
        px += 8 + rnd(k, i) * 10;
        py += rnd(j, k) * 34 - 15;
        g.lineTo(px, py);
      }
      g.stroke();
    }
    if (rnd(i, j * 7) > 0.88)
      for (let k = 0; k < 12; k++) {
        const px = x + 30 + rnd(i + k, j) * 70,
          py = y + 30 + rnd(j + k, i) * 70,
          a = rnd(k, i + j) * 6.3,
          len = k % 4 ? 4 : 18;
        g.lineCap = 'round';
        g.lineWidth = k % 4 ? 5 : 4;
        g.strokeStyle = 'rgba(0,0,0,.6)';
        g.beginPath();
        g.moveTo(px + 3, py + 3);
        g.lineTo(px + 3 + Math.cos(a) * len, py + 3 + Math.sin(a) * len);
        g.stroke();
        g.strokeStyle = '#8d8169';
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
        g.stroke();
      }
  });
  g.restore();
}

export const BODEN = { x: (-N * ISO_B) / 2, y: 0, w: N * ISO_B, h: N * ISO_H + 8 };
export const bodenBild = backe(BODEN.w, BODEN.h, (g) => {
  g.translate(-BODEN.x, 0);
  maleBoden(g);
});

function nebenBoden(i, j) {
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (karte[j + a]?.[i + b]) return true;
  return false;
}

export const mauern = [];
for (let j = 0; j < N; j++)
  for (let i = 0; i < N; i++) {
    if (karte[j][i] || !nebenBoden(i, j)) continue;
    // Mauern vor einem Raum werden niedrig gezeichnet, damit sie nichts verdecken.
    const niedrig = karte[j - 1]?.[i] || karte[j]?.[i - 1] || karte[j - 1]?.[i - 1];
    const [x, y] = iso(i, j);
    const bild = backe(ISO_B + 4, ISO_H + 100, (g) => {
      g.translate(ISO_B / 2 + 2 - x, 98 - y);
      mauer(g, i, j, niedrig);
    });
    mauern.push({ tiefe: i + j + 1, x: x - ISO_B / 2 - 2, y: y - 98, w: ISO_B + 4, h: ISO_H + 100, bild });
  }
