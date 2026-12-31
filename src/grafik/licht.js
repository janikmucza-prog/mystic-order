// Dunkelheit mit Lichtkreisen um Held, Fackeln und Zauber.
import { iso } from '../kern/leinwand.js';
import { karte } from '../spiel/karte.js';
import { rund } from './effekte.js';

const dunkel = document.createElement('canvas');
const d = dunkel.getContext('2d');
const loch = rund([
  [0, '#000'],
  [0.45, '#000c'],
  [1, '#0000'],
]);
const scheine = {};
const schein = (farbe) =>
  (scheine[farbe] ||= rund([
    [0, `rgba(${farbe},.33)`],
    [1, `rgba(${farbe},0)`],
  ]));

export function zeichneLicht(g, sicht, t, held, effekte, thema) {
  const { W, H, Z, cx, cy } = sicht;
  const LW = Math.ceil(W / 4);
  const LH = Math.ceil(H / 4);
  if (dunkel.width !== LW || dunkel.height !== LH) Object.assign(dunkel, { width: LW, height: LH });
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, LW, LH);
  d.fillStyle = thema.dunkel;
  d.fillRect(0, 0, LW, LH);
  d.globalCompositeOperation = 'destination-out';
  const kreis = (wx, wy, r) => {
    const [x, y] = iso(wx, wy);
    const sx = (cx + x * Z) / 4;
    const sy = (cy + (y - 24) * Z) / 4;
    const R = (r * Z) / 4;
    d.drawImage(loch, sx - R, sy - R, 2 * R, 2 * R);
  };
  kreis(held.x, held.y, 310);
  karte.fackeln.forEach(([i, j]) => kreis(i + 0.5, j + 0.5, 170 + Math.sin(t * 9 + i * j) * 9));
  effekte.forEach((f) => kreis(f.x, f.y, 360 * (1 - f.t)));
  g.drawImage(dunkel, 0, 0, LW * 4, LH * 4);

  g.save();
  g.translate(cx, cy);
  g.scale(Z, Z);
  g.globalCompositeOperation = 'lighter';
  karte.fackeln.forEach(([i, j]) => {
    const [x, y] = iso(i + 0.5, j + 0.5);
    if (sicht.sieht(x, y)) g.drawImage(schein(thema.glut), x - 80, y - 114, 160, 160);
  });
  g.restore();
}
