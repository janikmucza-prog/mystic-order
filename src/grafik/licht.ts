// Dunkelheit in Petrol mit warmem Lichtkreis um den Helden.
import { iso } from '../core/iso';
import type { Punkt } from '../core/mathe';
import type { Spielstand } from '../entities/typen';
import { fleck } from './leinwand';
import { sicht } from './sicht';

const dunkel = document.createElement('canvas');
const d = dunkel.getContext('2d')!;
const loch = fleck([
  [0, '#000'],
  [0.5, '#000d'],
  [1, '#0000'],
]);
const warm = fleck([
  [0, 'rgba(255,190,110,.16)'],
  [1, 'rgba(0,0,0,0)'],
]);
const bernstein = fleck([
  [0, 'rgba(240,165,49,.4)'],
  [1, 'rgba(0,0,0,0)'],
]);

export function zeichneLicht(g: CanvasRenderingContext2D, s: Spielstand, held: Punkt, t: number) {
  const { W, H, Z, cx, cy } = sicht;
  const LW = Math.ceil(W / 4),
    LH = Math.ceil(H / 4);
  if (dunkel.width !== LW || dunkel.height !== LH) Object.assign(dunkel, { width: LW, height: LH });
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, LW, LH);
  d.fillStyle = 'rgba(11,21,24,.9)';
  d.fillRect(0, 0, LW, LH);
  d.globalCompositeOperation = 'destination-out';
  const kreis = (p: Punkt, r: number) => {
    const [x, y] = iso(p.x, p.y);
    const R = (r * Z) / 4;
    d.drawImage(loch, (cx + x * Z) / 4 - R, (cy + (y - 30) * Z) / 4 - R, 2 * R, 2 * R);
  };
  kreis(held, 470);
  kreis(s.karte.ausgang, 210 + Math.sin(t * 2) * 12);
  for (const o of s.karte.objekte) if (o.art === 'pfahlhaus' && sicht.sieht(...iso(o.x, o.y))) kreis(o, 120);
  for (const f of s.effekte) if (f.art === 'hall' || f.art === 'glut') kreis(f, 280 * (1 - f.t));
  g.drawImage(dunkel, 0, 0, LW * 4, LH * 4);

  g.save();
  g.translate(cx, cy);
  g.scale(Z, Z);
  g.globalCompositeOperation = 'lighter';
  const schein = (bild: HTMLCanvasElement, p: Punkt, r: number) => {
    const [x, y] = iso(p.x, p.y);
    g.drawImage(bild, x - r, y - 30 - r, 2 * r, 2 * r);
  };
  schein(warm, held, 260);
  schein(bernstein, s.karte.ausgang, 120);
  g.restore();
}
