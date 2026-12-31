// Zeigt die Reusenfallen: gespannt nur ein blinkendes Seil im Laub, zugeschnappt eine Reuse aus Dornen.
import { iso } from '../../kern/leinwand.js';
import { zeichneObjekt } from '../objekte.js';

export const fallen = {
  boden(g, s, t) {
    for (const f of s.fallen) {
      const [x, y] = iso(f.x, f.y);
      if (f.zu) {
        zeichneObjekt(g, 'dornen', x, y + 6, { gross: 0.75 });
        continue;
      }
      g.strokeStyle = `rgba(196,182,130,${0.34 + 0.3 * Math.max(0, Math.sin(t * 1.7 + f.x)) ** 4})`;
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(x, y, 20, 10, 0, 0, 7);
      g.moveTo(x + 20, y);
      g.quadraticCurveTo(x + 36, y - 3, x + 50, y + 9);
      g.stroke();
    }
  },
};
