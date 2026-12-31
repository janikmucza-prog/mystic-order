// Zeigt die Flut: durchscheinendes Wasser in den Senken, das mit dem Pegel steigt.
import { iso, vieleck } from '../../kern/leinwand.js';
import { rnd } from '../../kern/mathe.js';

export const gezeiten = {
  boden(g, s, t) {
    if (s.pegel <= 0) return;
    const hoch = (1 - s.pegel) * 10; // das Wasser kommt von unten
    for (const [x, y, b, h] of s.senken) {
      const e = [iso(x, y), iso(x + b, y), iso(x + b, y + h), iso(x, y + h)].map(([a, c]) => [a, c + hoch]);
      vieleck(g, e, `rgba(14,44,46,${0.72 * s.pegel})`);
      g.strokeStyle = `rgba(150,205,195,${0.3 * s.pegel})`;
      g.lineWidth = 1.3;
      for (let k = 0; k < b * h * 0.5; k++) {
        const [px, py] = iso(x + rnd(k, x) * b, y + rnd(k, y + 7) * h);
        const w = 9 + Math.sin(t * 1.2 + k * 1.7) * 7;
        g.beginPath();
        g.moveTo(px - w, py + hoch);
        g.quadraticCurveTo(px, py + hoch - 3, px + w, py + hoch);
        g.stroke();
      }
    }
  },
};
