// Fliegende Geschosse: folgen ihrem Ziel und wirken beim Treffer.
import { zustand } from './zustand.js';
import { schade, verletzeHeld } from './kampf.js';
import { verletzeDiener } from './diener.js';

const TEMPO = 13; // Felder je Sekunde

export function bewegeGeschosse(dt) {
  for (const s of [...zustand.geschosse]) {
    const amHelden = s.ziel === zustand.held;
    const dx = s.ziel.x - s.x;
    const dy = s.ziel.y - s.y;
    const l = Math.hypot(dx, dy);
    const weit = TEMPO * dt;
    s.winkel = Math.atan2(dx + dy, (dx - dy) * 2); // Flugrichtung im Bild
    if (l > weit && (amHelden || s.ziel.hp > 0)) {
      s.x += (dx / l) * weit;
      s.y += (dy / l) * weit;
      continue;
    }
    zustand.geschosse.splice(zustand.geschosse.indexOf(s), 1);
    if (amHelden) verletzeHeld(s.menge, s.von);
    else if (s.ziel.diener) verletzeDiener(s.ziel, s.menge);
    else schade(s.ziel, s.menge); // tut nichts, wenn das Ziel schon besiegt ist
    if (amHelden || s.ziel.hp > 0) s.danach?.(s.ziel);
  }
}
