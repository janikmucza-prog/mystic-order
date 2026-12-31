// Bewegt ein Wesen entlang seines Wegs.
import type { Wesen } from '../entities/typen';

export function folge(w: Wesen, tempo: number, dt: number): void {
  let strecke = tempo * dt;
  while (strecke > 0 && w.pfad.length) {
    const p = w.pfad[0];
    const dx = p.x - w.x,
      dy = p.y - w.y;
    const l = Math.hypot(dx, dy);
    if (l > 0.001) w.blick = Math.atan2(dx, dy);
    if (l <= strecke) {
      w.x = p.x;
      w.y = p.y;
      w.pfad.shift();
      strecke -= l;
    } else {
      w.x += (dx / l) * strecke;
      w.y += (dy / l) * strecke;
      strecke = 0;
    }
  }
}
