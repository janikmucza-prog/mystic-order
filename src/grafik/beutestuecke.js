// Wie Beute am Boden liegt: Goldstücke oder ein Bündel, dessen Schimmer die Seltenheit zeigt.
import { oval, vieleck } from '../kern/leinwand.js';
import { glanz } from './effekte.js';

const SCHIMMER = { '#7f9cff': '110,140,255', '#e8d26a': '255,215,90' }; // magisch, selten

function zeichneGold(g, x, y) {
  oval(g, x, y + 2, 15, 7, 'rgba(0,0,0,.5)');
  for (const [a, b] of [
    [-7, 1],
    [6, 2],
    [-1, 4],
    [1, -2],
    [-3, 0],
    [5, -1],
  ]) {
    oval(g, x + a, y + b, 5.5, 3.2, '#5e4714');
    oval(g, x + a, y + b - 1.4, 5, 2.8, '#e0bd52');
  }
}

function zeichneBuendel(g, x, y, farbe) {
  oval(g, x, y + 3, 17, 8, 'rgba(0,0,0,.5)');
  vieleck(
    g,
    [
      [x - 13, y + 3],
      [x - 9, y - 7],
      [x + 2, y - 10],
      [x + 12, y - 5],
      [x + 14, y + 4],
      [x, y + 8],
    ],
    '#3d2f20',
  );
  vieleck(
    g,
    [
      [x - 9, y - 7],
      [x + 2, y - 10],
      [x + 12, y - 5],
      [x + 1, y - 2],
    ],
    '#6b5437',
  );
  vieleck(
    g,
    [
      [x - 2, y - 9],
      [x + 3, y - 9.5],
      [x + 4, y + 7],
      [x - 1, y + 7.5],
    ],
    farbe,
  );
}

export function zeichneStueck(g, l, x, y, t) {
  const schein = SCHIMMER[l.c];
  if (schein) {
    const r = 30 + Math.sin(t * 3 + l.x * 5) * 4;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.5;
    g.drawImage(glanz(schein), x - r, y - r * 0.7, r * 2, r * 1.4);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  if (l.gold) zeichneGold(g, x, y);
  else zeichneBuendel(g, x, y, l.c);
}
