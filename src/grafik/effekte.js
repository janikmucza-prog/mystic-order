// Feuer, Frost, Staub und Fackelflammen.
import { backe } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';

export const rund = (stopps) =>
  backe(128, 128, (g) => {
    const q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stopps.forEach((s) => q.addColorStop(...s));
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
  });

// Weicher Lichtpunkt in einer Farbe 'r,g,b', je Farbe einmal vorgezeichnet
const punkte = {};
export const glanz = (farbe) =>
  (punkte[farbe] ||= rund([
    [0, 'rgba(255,250,240,.95)'],
    [0.3, `rgba(${farbe},.6)`],
    [1, `rgba(${farbe},0)`],
  ]));

// Funken ohne weißen Kern. Je dichter sie liegen, desto schwächer jeder einzelne, sonst brennt der Haufen weiß aus
const funkeln = (farbe, weite, anzahl = 60, groesse = 18) => ({
  bild: rund([
    [0, `rgba(${farbe},.9)`],
    [0.3, `rgba(${farbe},.5)`],
    [1, `rgba(${farbe},0)`],
  ]),
  weite,
  anzahl,
  groesse,
  modus: 'lighter',
  kraft: Math.min(0.6, (0.6 * weite) / (groesse * Math.sqrt(anzahl))),
});

const ART = {
  klang: funkeln('235,180,80', 260, 90, 13),
  glut: funkeln('255,120,25', 70, 40, 20),
  welle: funkeln('90,190,200', 190, 60, 20),
  ranke: funkeln('110,160,50', 150, 60, 15),
  panzer: funkeln('190,150,80', 65, 36, 20),
  spiegel: funkeln('190,210,235', 280, 60, 13),
  schwere: funkeln('130,100,235', 170, 80, 22),
  omen: funkeln('160,80,210', 340, 90, 16),
  bruch: funkeln('110,240,205', 55, 30, 13),
  ring: funkeln('215,205,185', 135, 44, 8),
  gift: funkeln('140,190,50', 130, 60, 17),
  schwarm: funkeln('200,160,60', 150, 70, 8),
  scherben: funkeln('190,220,240', 130, 60, 9),
  dampf: funkeln('225,220,210', 110, 50, 24),
  blut: funkeln('190,25,15', 60, 34, 11),
  feuerstoss: funkeln('255,110,25', 130, 60, 21),
  blitz: funkeln('95,125,255', 105, 40, 15),
  kaltlicht: funkeln('90,255,200', 125, 90, 22),
  siegel: funkeln('235,195,110', 150, 60, 14),
  sole: funkeln('110,220,195', 200, 120, 20),
  feuer: {
    bild: rund([
      [0, 'rgba(255,196,96,.8)'],
      [0.16, 'rgba(255,112,22,.55)'],
      [0.5, 'rgba(190,38,6,.28)'],
      [1, 'rgba(110,10,0,0)'],
    ]),
    weite: 250,
    anzahl: 64,
    groesse: 26,
    modus: 'lighter',
    kraft: 0.62,
  },
  frost: {
    bild: rund([
      [0, 'rgba(190,225,255,.8)'],
      [0.2, 'rgba(70,140,255,.45)'],
      [1, 'rgba(0,20,120,0)'],
    ]),
    weite: 250,
    anzahl: 70,
    groesse: 18,
    modus: 'lighter',
    kraft: 0.6,
  },
  schlamm: {
    bild: rund([
      [0, 'rgba(52,56,40,.95)'],
      [1, 'rgba(30,32,24,0)'],
    ]),
    weite: 60,
    anzahl: 26,
    groesse: 13,
    modus: 'source-over',
  },
  wucht: {
    bild: rund([
      [0, 'rgba(120,108,92,.7)'],
      [1, 'rgba(60,52,44,0)'],
    ]),
    weite: 150,
    anzahl: 40,
    groesse: 20,
    modus: 'source-over',
    kraft: 0.5,
  },
  staub: {
    bild: rund([
      [0, 'rgba(150,135,115,.8)'],
      [1, 'rgba(60,50,40,0)'],
    ]),
    weite: 45,
    anzahl: 16,
    groesse: 18,
    modus: 'source-over',
    kraft: 0.4,
  },
};

export function zeichneEffekt(g, f, x, y) {
  const art = ART[f.k];
  g.globalCompositeOperation = art.modus;
  g.globalAlpha = Math.max(0, 1 - f.t * f.t) * (art.kraft || 1);
  for (let k = 0; k < art.anzahl; k++) {
    const a = (k / art.anzahl) * 6.283 + rnd(k, 1);
    const m = art.weite * (0.16 + f.t * 0.84) * (0.75 + rnd(k, 2) * 0.35);
    const R = art.groesse * (1 - f.t * 0.4) * (0.6 + rnd(k, 3));
    g.drawImage(art.bild, x + Math.cos(a) * m - R, y - 16 + (Math.sin(a) * m) / 2 - R * 1.2, 2 * R, 2.4 * R);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// Fackeln brennen heller als der Feuerring, hier liegen nur wenige Flammen übereinander
const flamme = rund([
  [0, 'rgba(255,240,190,.95)'],
  [0.3, 'rgba(255,140,30,.6)'],
  [1, 'rgba(150,20,0,0)'],
]);

// Offenes Feuer an (x, y). wie: { gross, farbe (sonst Feuer), same (damit nicht alle im Takt flackern) }
export function zeichneFlamme(g, x, y, t, { gross = 1, farbe, same = 0 } = {}) {
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) {
    const p = (t * 1.5 + k / 9 + same * 0.37) % 1;
    const r = (13 * (1 - p) + 3) * gross;
    g.globalAlpha = 1 - p * p;
    g.drawImage(
      farbe ? glanz(farbe) : flamme,
      x + Math.sin(t * 7 + k * 2.1 + same) * 5 * p * gross - r,
      y - p * 30 * gross - r,
      2 * r,
      2 * r,
    );
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
