// Zeigt den Herzschlag: roter Schein im Takt und Knochendorne, deren Platz vorher aufglüht.
import { iso } from '../../kern/leinwand.js';
import { WARNZEIT, dorneDraussen } from '../../spiel/umwelt/herzschlag.js';
import { glanz } from '../effekte.js';
import { zeichneObjekt } from '../objekte.js';

export const herzschlag = {
  boden(g, s) {
    const wie = Math.max(0, 1 - s.t / WARNZEIT);
    for (const [i, j] of s.dornen) {
      const [x, y] = iso(i, j);
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.12 + wie * 0.75;
      g.drawImage(glanz('255,60,25'), x - 42, y - 21, 84, 42);
      g.restore();
    }
  },
  // Die stehenden Dorne gehören zwischen die Figuren
  dinge: (s) => (dorneDraussen(s) ? s.dornen.map(([x, y]) => ({ x, y, art: 'dorn', wie: { gross: 1.1 } })) : []),
  licht: (s) => ({ hell: Math.max(0, 0.4 - s.seit * 0.7) }),
};
