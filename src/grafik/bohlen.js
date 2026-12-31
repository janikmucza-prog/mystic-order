// Macht Bohlenböden lebendig: jeder Platz ist anders verlegt und verwittert, dazu geflickte, fehlende und nasse Bretter.
// Gezeichnet wird auf der flachen Karte, ein Feld ist 128 Punkte groß.
import { rnd } from '../kern/mathe.js';
import { weich } from './flecken.js';

const TOENE = ['#ffffff', '#b7a48c', '#9fb0a4', '#c9c2b4', '#a08c7a']; // frisch, warm, bemoost, ausgeblichen, dunkel
const BRETT = 32; // Breite eines Bretts, wie in der Textur

function verlege(g, [x, y, b, h], nr, textur) {
  g.save();
  g.beginPath();
  g.rect(x * 128, y * 128, b * 128, h * 128);
  g.clip();
  if (nr % 2) {
    g.translate(x * 128, y * 128);
    g.rotate(Math.PI / 2);
    g.fillStyle = g.createPattern(textur, 'repeat');
    g.fillRect(0, -b * 128, h * 128, b * 128);
    g.rotate(-Math.PI / 2);
    g.translate(-x * 128, -y * 128);
  }
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = TOENE[nr % TOENE.length];
  g.fillRect(x * 128, y * 128, b * 128, h * 128);
  g.globalCompositeOperation = 'source-over';
  // Rahmenbalken, damit jeder Platz einen eigenen Rand hat
  for (const [breite, farbe] of [
    [26, 'rgba(10,8,6,.75)'],
    [17, '#4a4036'],
    [3, 'rgba(160,146,124,.35)'],
  ]) {
    g.lineWidth = breite;
    g.strokeStyle = farbe;
    g.strokeRect(x * 128 + 9, y * 128 + 9, b * 128 - 18, h * 128 - 18);
  }
  g.restore();
}

// Ein einzelnes Brett: geflickt (heller oder dunkler) oder herausgebrochen, dann schimmert das Wasser durch
function flicke(g, i, j, laengs) {
  const art = rnd(i * 3, j * 7);
  const [l, k] = [90 + rnd(i, j * 2) * 110, Math.floor(rnd(j, i) * 4) * BRETT];
  const [x, y, b, h] = laengs ? [i * 128 + k, j * 128, BRETT, l] : [i * 128, j * 128 + k, l, BRETT];
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(x - 2, y - 2, b + 5, h + 5);
  g.fillStyle = art > 0.6 ? '#0a1a1c' : art > 0.3 ? '#8a7a62' : '#3a322a';
  g.fillRect(x, y, b, h);
  if (art > 0.6) {
    weich(g, x + b / 2, y + h / 2, 44, 'rgba(60,170,160,.35)');
    return;
  }
  g.strokeStyle = 'rgba(20,14,8,.35)';
  g.lineWidth = 1.5;
  for (let s = 1; s < 5; s++) {
    const q = (s / 5) * BRETT + rnd(s, i) * 3;
    g.beginPath();
    g.moveTo(...(laengs ? [x + q, y] : [x, y + q]));
    g.lineTo(...(laengs ? [x + q, y + h] : [x + b, y + q]));
    g.stroke();
  }
}

// raeume: die Plätze des Levels, zellen: alle Felder mit Boden
export function maleBohlen(g, { raeume }, zellen, textur) {
  raeume.forEach((r, nr) => verlege(g, r, nr, textur));
  const platz = (i, j) => raeume.findIndex(([x, y, b, h]) => i >= x && i < x + b && j >= y && j < y + h);
  for (const [i, j] of zellen) {
    if (rnd(i * 13, j * 5) > 0.84) flicke(g, i, j, platz(i, j) % 2 !== 1);
    if (rnd(i, j * 13) > 0.8) weich(g, i * 128 + 64, j * 128 + 64, 100, 'rgba(8,14,14,.5)'); // nass
    if (rnd(i * 11, j) > 0.86) weich(g, i * 128 + 50, j * 128 + 70, 80, 'rgba(60,82,40,.4)'); // Moos
  }
}
