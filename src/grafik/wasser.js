// Leben auf dem Wasser: dunkle Tiefen und trübe Stellen, Spiegelungen der Lichter, sich weitende Ringe.
import { iso } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { rund } from './effekte.js';

const bilder = {};
const schein = (farbe) =>
  (bilder[farbe] ||= rund([
    [0, `rgba(${farbe},.8)`],
    [0.5, `rgba(${farbe},.28)`],
    [1, `rgba(${farbe},0)`],
  ]));

// Große Flecken an festen Stellen, einmal unter die Stege gemalt. w, h: Größe der Bodenleinwand
export function maleWasserflecken(g, w, h, farben) {
  for (let k = 0; k < 44; k++) {
    const b = 180 + rnd(k, 33) * 260;
    const [x, y] = [b + rnd(k, 31) * (w - 2 * b), b / 2.4 + rnd(k, 32) * (h - b / 1.2)];
    g.globalAlpha = 0.35 + rnd(k, 34) * 0.4;
    g.drawImage(schein(farben[k % farben.length]), x - b, y - b / 2.4, 2 * b, b / 1.2);
  }
  g.globalAlpha = 1;
}

// Ein Licht über dem Wasser zieht einen zitternden Streifen nach unten. Die Stege decken ihn später zu.
function zeichneSpiegelung(g, l, t) {
  const [x, y] = iso(l.x, l.y);
  for (let k = 0; k < 9; k++) {
    const breite = (26 - k * 1.3) * (0.7 + Math.sin(t * 2.1 + k * 1.7 + l.x) * 0.3);
    const wanken = Math.sin(t * 1.3 + k * 0.9 + l.y) * 5;
    g.globalAlpha = 0.5 * (1 - k / 10);
    g.drawImage(schein(l.farbe), x + (l.seite || 0) + wanken - breite, y + 14 + l.hoch * 0.4 + k * 13, 2 * breite, 9);
  }
  g.globalAlpha = 1;
}

function zeichneRinge(g, sicht, t, n) {
  g.lineWidth = 1;
  for (let k = 0; k < 26; k++) {
    const p = (t * 0.16 + rnd(k, 41)) % 1;
    const runde = Math.floor(t * 0.16 + rnd(k, 41)); // jedes Mal an anderer Stelle
    const [x, y] = iso(rnd(k, runde + 42) * n, rnd(runde + 43, k) * n);
    if (!sicht.sieht(x, y)) continue;
    g.strokeStyle = `rgba(150,205,200,${0.24 * (1 - p)})`;
    for (const r of [p * 30, p * 19]) {
      g.beginPath();
      g.ellipse(x, y, r, r / 2, 0, 0, 7);
      g.stroke();
    }
  }
}

// Nur bei Themen mit wasser. n: Größe der Karte. Innerhalb der Weltverschiebung, vor dem Boden.
export function zeichneWasser(g, sicht, t, { wasser }, lichter, n) {
  if (!wasser) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const l of lichter) if (sicht.sieht(...iso(l.x, l.y))) zeichneSpiegelung(g, l, t);
  zeichneRinge(g, sicht, t, n);
  g.restore();
}
