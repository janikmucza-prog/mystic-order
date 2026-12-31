// Wie Beute am Boden liegt: Goldstücke oder ein Bündel. Schimmer und Lichtsäule zeigen die Seltenheit, Frisches fliegt im Bogen heran.
import { iso, oval, vieleck } from '../kern/leinwand.js';
import { glanz } from './effekte.js';

const SCHIMMER = [null, '110,140,255', '255,215,90', '255,130,45']; // je Seltenheit
const SAEULE = [0, 0, 150, 260]; // Höhe des Lichts über seltener Beute
const FLUG = 0.3; // Sekunden, siehe FALLZEIT in klang/anschluss.js
const WURF = 46; // Bildpunkte, so hoch fliegt sie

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

// Senkrechtes Licht, das man über den halben Bildschirm sieht
function zeichneSaeule(g, x, y, farbe, hoch, atem) {
  for (const [breite, kraft] of [
    [26, 0.16],
    [9, 0.42],
  ]) {
    const v = g.createLinearGradient(0, y, 0, y - hoch);
    v.addColorStop(0, `rgba(${farbe},${kraft * atem})`);
    v.addColorStop(1, `rgba(${farbe},0)`);
    g.fillStyle = v;
    g.beginPath();
    g.moveTo(x - breite / 2, y);
    g.lineTo(x - breite / 5, y - hoch);
    g.lineTo(x + breite / 5, y - hoch);
    g.lineTo(x + breite / 2, y);
    g.fill();
  }
}

function zeichneSchein(g, q, x, y, t, phase) {
  const atem = 0.85 + Math.sin(t * 2.6 + phase) * 0.15;
  const r = (26 + q * 6) * atem;
  g.globalCompositeOperation = 'lighter';
  if (SAEULE[q]) zeichneSaeule(g, x, y, SCHIMMER[q], SAEULE[q], atem);
  g.globalAlpha = 0.35 + q * 0.12;
  g.drawImage(glanz(SCHIMMER[q]), x - r, y - r * 0.6, r * 2, r * 1.2);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

const seit = new WeakMap(); // frische Beute -> seit wann sie fliegt

// Wie weit der Flug schon ist, 0 bis 1
function flug(l, t) {
  if (!l.frisch) return 1;
  if (!seit.has(l)) seit.set(l, t);
  const p = (t - seit.get(l)) / FLUG;
  if (p >= 1) l.frisch = false;
  return Math.min(1, p);
}

export function zeichneStueck(g, l, x, y, t) {
  if (l.gold) return zeichneGold(g, x, y);
  const p = flug(l, t);
  if (p < 1) {
    const [a, b] = iso(l.von.x, l.von.y);
    return zeichneBuendel(g, a + (x - a) * p, b + (y - b) * p - Math.sin(p * Math.PI) * WURF, l.c);
  }
  const { q } = l.item;
  if (q) zeichneSchein(g, q, x, y, t, l.x * 5);
  zeichneBuendel(g, x, y, l.c);
}
