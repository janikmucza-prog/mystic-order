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
  weich(g, x + 60, y + 60, 60, 'rgba(58,4,2,.85)');
  for (let k = 0; k < 14; k++) weich(g, x + rnd(i, k) * 150, y + rnd(k, j) * 150, 4 + rnd(k, i) * 9, 'rgba(52,3,2,.9)');
}

function dunkel(g, x, y) {
  weich(g, x + 64, y + 64, 110, 'rgba(0,0,0,.45)');
}

function riss(g, x, y, i, j) {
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
  for (let k = 0; k < 9; k++)
    weich(g, x + rnd(i, k) * 128, y + rnd(k, j) * 128, 10 + rnd(k, i) * 26, 'rgba(190,192,186,.28)');
}

// Stehendes Wasser: mehrere Flächen fließen zu einer Lache zusammen, darauf blasser Himmelsschein
function pfuetze(g, x, y, i, j) {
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

// Angewehte Asche, fast weiß, mit ein paar glimmenden Resten
function aschehaufen(g, x, y, i, j) {
  for (let k = 0; k < 16; k++) {
    const [a, d] = [rnd(k, i) * 6.3, rnd(j, k) ** 0.8 * 95];
    weich(g, x + 64 + Math.cos(a) * d, y + 64 + Math.sin(a) * d * 0.8, 22 + rnd(k, j) * 34, 'rgba(186,181,174,.3)');
  }
  for (let k = 0; k < 5; k++) {
    const [gx, gy] = [x + 24 + rnd(k, i + 3) * 80, y + 24 + rnd(j + 3, k) * 80];
    weich(g, gx, gy, 13, 'rgba(255,92,20,.5)');
    weich(g, gx, gy, 4, 'rgba(255,190,110,.95)');
  }
}

// Verästelte Linie, von der Mitte nach beiden Seiten dünner
function spalte(g, x, y, i, j, stufen) {
  const arm = (px, py, a, l, dick, s) => {
    const punkte = [[px, py]];
    for (let k = 0; k < l; k++) {
      a += (rnd(s + k, i) - 0.5) * 1.1;
      px += Math.cos(a) * 15;
      py += Math.sin(a) * 15;
      punkte.push([px, py]);
      if (l > 5 && rnd(k + s, j) > 0.66) arme.push([px, py, a + (rnd(k, s) > 0.5 ? 1 : -1), 3, dick * 0.5, s + k + 9]);
    }
    return { punkte, dick };
  };
  const arme = [];
  const start = rnd(i, j) * 6.3;
  const fertig = [0, Math.PI].map((d, s) => arm(x + 64, y + 64, start + d, 8, 1, s * 20));
  for (const a of arme.slice(0, 6)) fertig.push(arm(...a));
  g.lineCap = g.lineJoin = 'round';
  for (const [breite, farbe] of stufen)
    for (const { punkte, dick } of fertig)
      for (let k = 1; k < punkte.length; k++) {
        g.beginPath();
        g.moveTo(...punkte[k - 1]);
        g.lineTo(...punkte[k]);
        g.lineWidth = Math.max(1, breite * dick * (1 - (k / punkte.length) * 0.75));
        g.strokeStyle = farbe;
        g.stroke();
      }
}

// Riss im Boden, aus dem Glut leuchtet
function glutriss(g, x, y, i, j) {
  weich(g, x + 64, y + 64, 190, 'rgba(120,28,4,.55)');
  spalte(g, x, y, i, j, [
    [30, 'rgba(18,8,5,.55)'],
    [20, '#1c0a06'],
    [13, '#a82a06'],
    [8, '#ff6a18'],
    [3.5, '#ffd27a'],
  ]);
}

function schimmel(g, x, y, i, j) {
  for (let k = 0; k < 13; k++)
    weich(g, x + rnd(i, k) * 128, y + rnd(k, j) * 128, 12 + rnd(k, i) * 30, 'rgba(56,98,56,.34)');
  for (let k = 0; k < 22; k++)
    weich(g, x + rnd(j, k) * 128, y + rnd(k, i + 5) * 128, 3 + rnd(k, 8) * 5, 'rgba(120,170,96,.5)');
}

// Heller Fleck unter einem Riss in der Decke
const deckenriss = (g, x, y) => weich(g, x + 64, y + 64, 170, 'rgba(128,150,190,.26)');

// Fest gesetzte Spuren eines Levels, gezeichnet um die Mitte des Feldes, i und j geben nur den Zufall vor
export const SPUR = { blut, knochen, geroell, pfuetze, aschehaufen, glutriss, schimmel, deckenriss, riss };

// Über den ganzen Boden gestreut: auf welchen Feldern
const STREUE = {
  blut: (i, j) => rnd(i, j) < 0.09,
  riss: (i, j) => rnd(i * 5, j) > 0.85,
  knochen: (i, j) => rnd(i, j * 7) > 0.88,
  salz: (i, j) => rnd(i * 2, j * 3) > 0.8,
  pfuetze: (i, j) => rnd(i * 7, j * 2) > 0.9,
  geroell: (i, j) => rnd(i * 3, j * 11) > 0.9,
  dunkel: (i, j) => rnd(j, i * 3) > 0.9,
};
const MALER = { geroell, blut, dunkel, riss, knochen, salz, pfuetze };
export const FLECKEN = Object.fromEntries(
  Object.entries(MALER).map(([name, male]) => [
    name,
    (g, x, y, i, j) => {
      if (STREUE[name](i, j)) male(g, x, y, i, j);
    },
  ]),
);
