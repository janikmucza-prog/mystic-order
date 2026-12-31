// Setzt eine Figur an ihren Platz: Schatten, Blickrichtung, Bild, Lebensbalken.
import { zustand } from '../spiel/zustand.js';
import { iso } from '../kern/leinwand.js';
import { sprite } from './figuren/sprites.js';

const blick = new WeakMap();

function richtungUndSchritt(o, istHeld, t) {
  const b = blick.get(o) || { x: o.x, y: o.y, winkel: 0.8 };
  const dx = o.x - b.x;
  const dy = o.y - b.y;
  const laeuft = Math.hypot(dx, dy) > 0.001;
  const { held, ziel } = zustand;
  if (laeuft) b.winkel = Math.atan2(dx, dy);
  else if (!istHeld && Math.hypot(held.x - o.x, held.y - o.y) < 4.5) b.winkel = Math.atan2(held.x - o.x, held.y - o.y);
  else if (istHeld && ziel) b.winkel = Math.atan2(ziel.x - o.x, ziel.y - o.y);
  Object.assign(b, { x: o.x, y: o.y });
  blick.set(o, b);
  const richtung = ((Math.round((b.winkel / 6.283) * 8) % 8) + 8) % 8;
  return [richtung, laeuft ? Math.floor(t * 11 + o.x) % 8 : -1];
}

export function zeichneFigur(g, o, art, t) {
  const [x, y] = iso(o.x, o.y);
  const istHeld = art === 'held';
  const [richtung, schritt] = richtungUndSchritt(o, istHeld, t);
  const schlag = istHeld && o.atk > 0 ? Math.min(6, Math.ceil(o.atk * 20)) : 0;

  const schatten = g.createRadialGradient(x, y, 0, x, y, 28);
  schatten.addColorStop(0, 'rgba(0,0,0,.75)');
  schatten.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = schatten;
  g.save();
  g.translate(x, y);
  g.scale(1, 0.5);
  g.translate(-x, -y);
  g.fillRect(x - 28, y - 28, 56, 56);
  g.restore();

  if (zustand.ziel === o) {
    g.strokeStyle = '#a3231a';
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(x, y, 24, 12, 0, 0, 7);
    g.stroke();
  }
  g.drawImage(sprite(art, richtung, schritt, schlag, o.cold > 0, o.hit > 0), x - 94, y - 140, 188, 188);
  if (o.max && o.hp < o.max) {
    g.fillStyle = '#000c';
    g.fillRect(x - 21, y - 116, 42, 6);
    g.fillStyle = '#8e160f';
    g.fillRect(x - 20, y - 115, (40 * o.hp) / o.max, 4);
  }
}
