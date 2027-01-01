// Zeichen der Fähigkeiten für Knöpfe und Bäume. Gegenstände haben gemalte Bilder, siehe gegenstandsbild.js.
import { maleZeichen } from './klassensymbole.js';

export function male(cv, k) {
  if (maleZeichen(cv.getContext('2d'), k)) return;
  const x = cv.getContext('2d'),
    G = (a, b, c, d, ...s) => {
      const q = x.createLinearGradient(a, b, c, d);
      s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v));
      return q;
    },
    P = (f, ...p) => {
      x.beginPath();
      p.forEach((v, i) => (i ? x.lineTo(...v) : x.moveTo(...v)));
      x.closePath();
      x.fillStyle = f;
      x.fill();
      x.strokeStyle = '#000b';
      x.lineWidth = 2;
      x.stroke();
    };
  x.lineCap = 'round';
  x.shadowColor = '#000';
  x.shadowBlur = 6;
  if (k == 'hieb') {
    P(G(30, 20, 60, 60, '#f2f4f8', '#4d535e'), [84, 10], [80, 28], [38, 68], [28, 58], [68, 16]);
    P(G(20, 50, 50, 80, '#c9a45a', '#4a3510'), [18, 52], [24, 46], [52, 74], [46, 80]);
    P('#3a2414', [26, 62], [36, 72], [20, 88], [10, 78]);
  } else if (k == 'feuer') {
    P(
      G(48, 8, 48, 88, '#ffe9a0', '#ff7a10', '#6a0c02'),
      [50, 6],
      [60, 30],
      [72, 26],
      [80, 56],
      [68, 84],
      [48, 92],
      [26, 82],
      [18, 56],
      [30, 34],
      [36, 48],
    );
    P(G(48, 40, 48, 88, '#fff6d0', '#ffa020'), [50, 40], [64, 66], [48, 86], [34, 68]);
  } else if (k == 'frost') {
    x.shadowColor = '#3a8cff';
    x.shadowBlur = 14;
    x.strokeStyle = '#cfe6ff';
    for (let a = 0; a < 6; a++) {
      x.save();
      x.translate(48, 48);
      x.rotate(a * 1.047);
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(0, -38);
      x.moveTo(0, -22);
      x.lineTo(-10, -32);
      x.moveTo(0, -22);
      x.lineTo(10, -32);
      x.stroke();
      x.restore();
    }
  }
}
