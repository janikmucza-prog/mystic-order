// Zeichnet fliegende Geschosse: Bolzen und Scherben als Form, Zauber als leuchtende Spur.
import { iso, vieleck } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';

const FARBE = {
  wasser: '120,200,235',
  dampf: '235,225,205',
  funke: '165,150,255',
  schwarm: '190,160,60',
  larve: '205,200,150',
};
const FORM = {
  bolzen: [
    '#c9b48a',
    [
      [-15, -1.2],
      [9, -1.2],
      [9, -3.5],
      [16, 0],
      [9, 3.5],
      [9, 1.2],
      [-15, 1.2],
    ],
  ],
  scherbe: [
    '#d5e4ea',
    [
      [-9, -3],
      [3, -5],
      [13, 0],
      [-2, 4],
    ],
  ],
};

export function zeichneGeschoss(g, s, t) {
  const [x, y] = iso(s.x, s.y);
  g.save();
  g.translate(x, y - 46);
  if (FORM[s.art]) {
    g.rotate(s.winkel);
    vieleck(g, FORM[s.art][1], FORM[s.art][0]);
  } else if (s.art === 'schwarm' || s.art === 'larve') {
    for (let k = 0; k < 16; k++) {
      const a = t * (6 + rnd(k, 1) * 6) + k;
      g.fillStyle = k % 3 ? '#191208' : `rgb(${FARBE[s.art]})`;
      g.fillRect(Math.cos(a) * (4 + rnd(k, 2) * 13), Math.sin(a * 1.3) * (3 + rnd(k, 3) * 10), 3, 2);
    }
  } else {
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) {
      const r = 15 - k * 2;
      g.globalAlpha = 1 - k / 6;
      g.drawImage(glanz(FARBE[s.art]), -Math.cos(s.winkel) * k * 9 - r, -Math.sin(s.winkel) * k * 9 - r, 2 * r, 2 * r);
    }
  }
  g.restore();
}
