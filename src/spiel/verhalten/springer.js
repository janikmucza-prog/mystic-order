// Springer: krabbelt heran und überbrückt das letzte Stück mit einem Satz.
import { nahkampf } from './nahkampf.js';

const PAUSE = 3.5;
export const FLUG = 0.45;

export function springer(m, art, k) {
  if (m.sprung) {
    const s = m.sprung;
    s.t = Math.min(1, s.t + k.dt / FLUG);
    Object.assign(m, { x: s.von[0] + (s.nach[0] - s.von[0]) * s.t, y: s.von[1] + (s.nach[1] - s.von[1]) * s.t });
    if (s.t < 1) return;
    m.sprung = null;
    if (k.abstand < 1.1) k.verletze(art.schaden * 1.5);
    return;
  }
  m.takt -= k.dt;
  if (m.takt <= 0 && k.abstand > 1.8 && k.abstand < 4.5 && m.cold <= 0 && k.sieht()) {
    m.takt = PAUSE;
    m.atk = FLUG;
    m.sprung = { von: [m.x, m.y], nach: [k.held.x, k.held.y], t: 0 };
  } else nahkampf(m, art, k);
}
