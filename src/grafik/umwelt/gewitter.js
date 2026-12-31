// Zeigt das Gewitter: Warnkreise am Boden, Blitze vom Himmel und den Schein, der alles kurz enthüllt.
import { iso, oval } from '../../kern/leinwand.js';
import { rnd } from '../../kern/mathe.js';
import { zustand } from '../../spiel/zustand.js';
import { WARNUNG, RADIUS } from '../../spiel/umwelt/gewitter.js';
import { FELD } from '../figurenzeichner.js';

function zeichneBlitz(g, f) {
  const [x, y] = iso(f.x, f.y);
  const samen = Math.floor(f.x * 97 + f.y * 31 + Math.floor(f.t * 14));
  for (const [breite, farbe] of [
    [9, 'rgba(120,150,255,.35)'],
    [3, 'rgba(235,240,255,.95)'],
  ]) {
    g.strokeStyle = farbe;
    g.lineWidth = breite * (1 - f.t);
    g.beginPath();
    g.moveTo(x + 60, y - 700);
    for (let k = 1; k <= 12; k++) {
      const p = k / 12;
      const weg = k < 12 ? (rnd(samen, k) - 0.5) * 70 : 0;
      g.lineTo(x + 60 * (1 - p) + weg, y - 700 * (1 - p));
    }
    g.stroke();
  }
}

export const gewitter = {
  boden(g, s) {
    for (const z of s.ziele) {
      const [x, y] = iso(z.x, z.y);
      const wie = Math.max(0, 1 - z.t / WARNUNG);
      const r = RADIUS * FELD;
      oval(g, x, y, r, r / 2, 'rgba(120,150,255,.13)');
      oval(g, x, y, r * wie, (r * wie) / 2, 'rgba(190,205,255,.3)');
      g.strokeStyle = 'rgba(200,215,255,.8)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(x, y, r, r / 2, 0, 0, 7);
      g.stroke();
    }
  },
  luft(g) {
    for (const f of zustand.effekte) if (f.k === 'blitz' && f.t < 0.45) zeichneBlitz(g, f);
  },
  licht: (s) => ({ hell: s.schein * (0.6 + 0.4 * Math.sin(s.schein * 40)) }),
};
