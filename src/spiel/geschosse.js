// Fliegende Geschosse: folgen ihrem Ziel und wirken beim Treffer.
import { zustand } from './zustand.js';
import { schade } from './kampf.js';

const TEMPO = 13; // Felder je Sekunde

export function bewegeGeschosse(dt) {
  for (const s of [...zustand.geschosse]) {
    const dx = s.ziel.x - s.x;
    const dy = s.ziel.y - s.y;
    const l = Math.hypot(dx, dy);
    const weit = TEMPO * dt;
    s.winkel = Math.atan2(dx + dy, (dx - dy) * 2); // Flugrichtung im Bild
    if (l > weit && s.ziel.hp > 0) {
      s.x += (dx / l) * weit;
      s.y += (dy / l) * weit;
      continue;
    }
    zustand.geschosse.splice(zustand.geschosse.indexOf(s), 1);
    if (s.ziel.hp <= 0) continue;
    schade(s.ziel, s.menge);
    if (s.ziel.hp > 0) s.danach?.(s.ziel);
  }
}
