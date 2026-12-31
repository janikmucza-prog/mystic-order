// Zeigt brechende Stege: erst glühende Risse, dann ein Loch mit Sole.
import { iso, vieleck } from '../../kern/leinwand.js';
import { rnd } from '../../kern/mathe.js';
import { flach } from '../boden.js';
import { glanz } from '../effekte.js';
import { aktuelleWelt } from '../welt.js';

const ecken = (f, r) =>
  Array.from({ length: 11 }, (_, k) => {
    const a = (k / 11) * 6.283;
    const w = r * (0.75 + rnd(f.x * 5 + k, f.y) * 0.4);
    return iso(f.x + 0.5 + Math.cos(a) * w, f.y + 0.5 + Math.sin(a) * w);
  });

// Loch in der Scholle: dunkle Bruchkante, darunter die fließende Sole des Levels
function maleLoch(g, f, t) {
  const rand = ecken(f, 0.7 * Math.min(1, f.t * 1.5));
  vieleck(g, rand, 'rgba(4,16,17,.96)');
  g.save();
  g.beginPath();
  rand.forEach(([x, y]) => g.lineTo(x, y + 7)); // die Kante hat Dicke
  g.clip();
  g.beginPath();
  rand.forEach((p) => g.lineTo(...p));
  g.clip();
  flach(g);
  g.fillStyle = aktuelleWelt().muster;
  g.globalCompositeOperation = 'lighter';
  g.translate(t * 9, t * 4);
  for (let k = 0; k < 2; k++) g.fillRect(f.x * 128 - 128 - t * 9, f.y * 128 - 128 - t * 4, 384, 384);
  g.restore();
  const [x, y] = iso(f.x + 0.5, f.y + 0.5);
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.4 + Math.sin(t * 4 + f.x) * 0.12;
  g.drawImage(glanz('60,220,180'), x - 60, y - 26, 120, 60);
  g.restore();
}

export const bruch = {
  boden(g, s, t) {
    for (const f of s.felder.values()) {
      if (f.offen) {
        maleLoch(g, f, t);
        continue;
      }
      const wie = 1 - f.t / 1.1;
      g.strokeStyle = `rgba(90,245,205,${0.3 + wie * 0.7})`;
      g.lineWidth = 1 + wie * 2.5;
      const mitte = iso(f.x + 0.5, f.y + 0.5);
      g.beginPath();
      ecken(f, 0.25 + wie * 0.4).forEach((p, k) => {
        if (k % 2) return;
        g.moveTo(...mitte);
        g.lineTo((mitte[0] + p[0]) / 2 + rnd(k, f.x) * 8 - 4, (mitte[1] + p[1]) / 2 + rnd(k, f.y) * 5 - 2);
        g.lineTo(...p);
      });
      g.stroke();
    }
  },
};
