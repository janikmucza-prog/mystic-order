// Zeichnet, was Fähigkeiten für eine Weile an einen Ort legen. Neue Zone: Zeichner schreiben und unter STEHT, BODEN oder LUFT eintragen.
import { zustand } from '../spiel/zustand.js';
import { ISO_B, iso, oval, vieleck } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';
import { bild } from './bilder.js';

const FELD = ISO_B * Math.SQRT1_2; // Radius eines Feldes auf dem Bildschirm

const leuchte = (g, farbe, x, y, r) => g.drawImage(glanz(farbe), x - r, y - r, 2 * r, 2 * r);

function ring(g, r, farbe, breite = 2) {
  g.strokeStyle = farbe;
  g.lineWidth = breite;
  g.beginPath();
  g.ellipse(0, 0, Math.max(1, r), Math.max(1, r) / 2, 0, 0, 7);
  g.stroke();
}

// Fester Platz des k-ten Stücks innerhalb des Kreises
const platz = (k, r) => {
  const [a, d] = [k * 2.4, Math.sqrt(rnd(k, 3)) * r * 0.92];
  return [Math.cos(a) * d, (Math.sin(a) * d) / 2];
};

// Aufsteigende Schwaden
const schwaden = (farbe, anzahl, kraft) => (g, r, t) => {
  oval(g, 0, 0, r, r / 2, `rgba(${farbe},.1)`);
  for (let k = 0; k < anzahl; k++) {
    const p = (t * 0.4 + k / anzahl) % 1;
    const [x, y] = platz(k, r);
    const vorher = g.globalAlpha;
    g.globalAlpha = vorher * kraft * Math.sin(p * Math.PI);
    leuchte(g, farbe, x + Math.sin(t + k) * 8, y - p * 46, 26 + p * 22);
    g.globalAlpha = vorher;
  }
};

// Spitzen, die aus dem Boden ragen
const spitzen = (hell, dunkel, hoch, anzahl) => (g, r, t) => {
  oval(g, 0, 0, r, r / 2, 'rgba(0,0,0,.28)');
  const alle = Array.from({ length: anzahl }, (_, k) => platz(k, r)).sort((a, b) => a[1] - b[1]);
  alle.forEach(([x, y], k) => {
    const h = hoch * (0.6 + rnd(k, 8) * 0.7);
    const schief = (rnd(k, 5) - 0.5) * h * 0.7 + Math.sin(t * 2 + k) * 1.5;
    vieleck(
      g,
      [
        [x - 5, y],
        [x + schief, y - h],
        [x + 5, y + 2],
      ],
      dunkel,
    );
    vieleck(
      g,
      [
        [x - 1, y + 1],
        [x + schief, y - h],
        [x + 5, y + 2],
      ],
      hell,
    );
  });
};

function strudel(g, r, t) {
  oval(g, 0, 0, r, r / 2, 'rgba(10,50,66,.6)');
  g.save();
  g.scale(1, 0.5);
  g.rotate(t * 3);
  g.strokeStyle = 'rgba(140,215,230,.75)';
  g.lineWidth = 4;
  for (let arm = 0; arm < 4; arm++) {
    g.beginPath();
    for (let k = 0; k <= 16; k++) {
      const [a, d] = [(arm / 4) * 6.283 + k * 0.17, r * (1 - k / 17)];
      g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    g.stroke();
  }
  g.restore();
}

function warnung(g, r, t) {
  oval(g, 0, 0, r, r / 2, 'rgba(220,235,235,.14)');
  ring(g, r * (0.4 + ((t * 2) % 1) * 0.6), 'rgba(235,245,245,.8)', 2.5);
}

function glutregen(g, r, t) {
  oval(g, 0, 0, r, r / 2, 'rgba(120,40,10,.22)');
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 14; k++) {
    const p = (t * 1.6 + k / 14) % 1;
    const [x, y] = platz(k + Math.floor(t * 1.6 + k / 14) * 5, r);
    if (p < 0.8) leuchte(g, '255,130,50', x, y - (0.8 - p) * 260, 9);
    else leuchte(g, '255,150,70', x, y, 26 * (1.1 - p) * 4);
  }
  g.globalCompositeOperation = 'source-over';
}

function schwere(g, r, t) {
  oval(g, 0, 0, r, r / 2, 'rgba(40,24,90,.4)');
  for (let k = 0; k < 3; k++) ring(g, r * (1 - ((t * 0.7 + k / 3) % 1)), 'rgba(165,140,255,.6)', 3);
}

function stern(g, r, t) {
  for (let k = 0; k < 4; k++) ring(g, r * 1.4 * (1 - ((t * 1.8 + k / 4) % 1)), 'rgba(190,150,255,.7)', 3);
  g.globalCompositeOperation = 'lighter';
  leuchte(g, '190,140,255', 0, -40, 60 + Math.sin(t * 20) * 8);
  g.globalCompositeOperation = 'source-over';
}

function amboss(g, r, t) {
  oval(g, 0, 4, 34, 14, 'rgba(0,0,0,.55)');
  vieleck(
    g,
    [
      [-20, 4],
      [-14, -14],
      [14, -14],
      [20, 4],
    ],
    '#2c2a2c',
  );
  vieleck(
    g,
    [
      [-36, -34],
      [30, -34],
      [26, -24],
      [12, -14],
      [-12, -14],
      [-20, -22],
    ],
    '#56514f',
  );
  vieleck(
    g,
    [
      [-36, -34],
      [30, -34],
      [28, -30],
      [-30, -30],
    ],
    '#a88868',
  );
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 7; k++) {
    const p = (t * 1.3 + k / 7) % 1;
    leuchte(g, '255,140,40', (rnd(k, 2) - 0.5) * 70 * p, -34 - p * 44 + p * p * 30, 8 * (1 - p) + 2);
  }
  g.globalCompositeOperation = 'source-over';
}

function mine(g, r, t) {
  oval(g, 0, 2, 17, 8, 'rgba(0,0,0,.5)');
  oval(g, 0, -4, 13, 10, '#4c5a24');
  oval(g, -3, -7, 6, 5, '#93a344');
  g.globalAlpha *= 0.4 + Math.sin(t * 4) * 0.25;
  leuchte(g, '180,220,70', 0, -5, 24);
}

function stock(g, r, t) {
  const b = bild('figuren/bildnis/kokon');
  oval(g, 0, 2, 42, 18, 'rgba(0,0,0,.55)');
  if (!b) return;
  const h = 118 + Math.sin(t * 4) * 3;
  g.drawImage(b, (-h * b.width) / b.height / 2, 12 - h, (h * b.width) / b.height, h);
}

function schwarm(g, r, t) {
  for (let k = 0; k < 90; k++) {
    const a = t * (1.4 + rnd(k, 1) * 2.2) + k * 2.4;
    const d = r * (0.25 + rnd(k, 2) * 0.75);
    g.fillStyle = k % 3 ? '#1c140a' : '#c9a040';
    g.fillRect(Math.cos(a) * d, (Math.sin(a) * d) / 2 - 22 - rnd(k, 4) * 60 + Math.sin(t * 9 + k) * 5, 4, 3);
  }
}

function sturm(g, r, t) {
  for (let k = 0; k < 9; k++) {
    const a = t * 0.5 + k * 0.7;
    const vorher = g.globalAlpha;
    g.globalAlpha = vorher * 0.35;
    leuchte(g, '90,100,170', Math.cos(a) * 60, Math.sin(a) * 18 - 175, 46);
    g.globalAlpha = vorher;
  }
  ring(g, r, 'rgba(150,170,255,.18)', 2);
}

// Stücke, die um den Helden kreisen
const kreisend = (anzahl, tempo, male) => (g, r, t) => {
  for (let k = 0; k < anzahl; k++) {
    const a = t * tempo + (k / anzahl) * 6.283;
    g.save();
    g.translate(Math.cos(a) * r * 0.85, (Math.sin(a) * r * 0.85) / 2 - 44);
    male(g, a, k);
    g.restore();
  }
};

const STEIN = [
  [-13, -4],
  [-4, -13],
  [9, -10],
  [14, 2],
  [4, 12],
  [-9, 9],
];
const SCHERBE = [
  [-4, -12],
  [5, -5],
  [2, 13],
  [-6, 4],
];

// Was steht, wird mit den Figuren nach Tiefe sortiert
const STEHT = { amboss, mine, stock };
const BODEN = {
  strudel,
  warnung,
  glutregen,
  schwere,
  stern,
  eis: spitzen('#c8efff', '#4f8fb0', 30, 26),
  dornen: spitzen('#8f9a58', '#3a3a1c', 26, 34),
  ranken: spitzen('#7fa348', '#26361a', 58, 40),
  glas: spitzen('#e6f4fa', '#6f94a8', 22, 32),
  dampf: schwaden('235,228,214', 14, 0.5),
  gift: schwaden('140,190,50', 14, 0.5),
  duft: schwaden('225,130,170', 14, 0.42),
};
const LUFT = {
  schwarm,
  sturm,
  splitter: kreisend(7, 3.4, (g, a) => (g.rotate(a * 2), vieleck(g, SCHERBE, '#d8e8f0'))),
  umlauf: kreisend(5, 2.6, (g, a, k) => {
    leuchte(g, '150,120,240', 0, 0, 15);
    g.rotate(a + k);
    vieleck(g, STEIN, '#8d84a0');
  }),
};

function zeichneZone(g, z, t, male) {
  g.save();
  g.translate(...iso(z.x, z.y));
  g.globalAlpha = Math.max(0, Math.min(1, z.rest * 2, (z.dauer - z.rest) * 5));
  male(g, z.r * FELD, t);
  g.restore();
}

// schicht: 'boden' unter den Figuren, 'luft' darüber
export function zeichneZonen(g, t, schicht) {
  const zeichner = schicht === 'boden' ? BODEN : LUFT;
  for (const z of zustand.zonen) if (zeichner[z.bild]) zeichneZone(g, z, t, zeichner[z.bild]);
}

// [[Tiefe, Zeichner]] für die Liste der Figuren
export const stehendeZonen = (g, t) =>
  zustand.zonen.filter((z) => STEHT[z.bild]).map((z) => [z.x + z.y, () => zeichneZone(g, z, t, STEHT[z.bild])]);
