// Zeichnet fliegende Geschosse: Bolzen und Scherben als Form, Zauber als leuchtende Spur.
import { iso, linie, vieleck } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';

const FARBE = {
  wasser: '120,200,235',
  dampf: '235,225,205',
  funke: '165,150,255',
  schwarm: '190,160,60',
  lauge: '90,230,190',
  blut: '220,40,30',
  larve: '205,200,150',
  glut: '255,130,40',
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
  stein: [
    '#77708a',
    [
      [-14, -5],
      [-4, -14],
      [10, -11],
      [15, 2],
      [5, 13],
      [-10, 10],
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

// Kreisendes Wurfnetz mit Bleigewichten am Rand
function zeichneNetz(g, t) {
  g.rotate(t * 7);
  g.scale(1, 0.75);
  for (let k = 0; k < 8; k++) {
    const [a, b] = [(k / 8) * 6.283, ((k + 1) / 8) * 6.283];
    linie(g, 0, 0, Math.cos(a) * 19, Math.sin(a) * 19, '#8d8a70', 1);
    for (const r of [7, 13, 19])
      linie(g, Math.cos(a) * r, Math.sin(a) * r, Math.cos(b) * r, Math.sin(b) * r, '#8d8a70', 1);
    g.fillStyle = '#3c4044';
    g.fillRect(Math.cos(a) * 19 - 2, Math.sin(a) * 19 - 2, 4, 4);
  }
}

export function zeichneGeschoss(g, s, t) {
  const [x, y] = iso(s.x, s.y);
  g.save();
  g.translate(x, y - 46);
  if (FORM[s.art]) {
    g.rotate(s.winkel);
    vieleck(g, FORM[s.art][1], FORM[s.art][0]);
  } else if (s.art === 'netz') zeichneNetz(g, t);
  else if (s.art === 'schwarm' || s.art === 'larve') {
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
