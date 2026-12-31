// Brechende Kruste: Stege reißen unter den Füßen und geben für einige Sekunden ätzende Sole frei.
import { STEG } from '../grundriss.js';

const HAELT = 1.1; // Sekunden vom ersten Schritt bis zum Bruch
const OFFEN = 6;

export const bruch = {
  beginne: () => ({ felder: new Map() }), // 'x,y' -> { x, y, t, offen }
  rechne(s, k) {
    const { held, karte } = k;
    const [x, y] = [Math.floor(held.x), Math.floor(held.y)];
    const key = `${x},${y}`;
    if (karte.felder[y]?.[x] === STEG && !s.felder.has(key)) s.felder.set(key, { x, y, t: HAELT, offen: false });
    for (const [name, f] of s.felder) {
      f.t -= k.dt;
      if (f.t > 0) continue;
      if (f.offen) s.felder.delete(name);
      else {
        Object.assign(f, { offen: true, t: OFFEN });
        k.effekt('bruch', x + 0.5, y + 0.5);
      }
    }
    if (!s.felder.get(key)?.offen) return;
    held.langsam = Math.max(held.langsam, 0.15);
    k.verletze(8 * k.dt);
  },
};
