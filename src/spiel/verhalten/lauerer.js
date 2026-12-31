// Lauerer: bleibt verborgen, bis der Held nahe ist oder ihn trifft, und kämpft dann im Nahkampf.
import { nahkampf } from './nahkampf.js';

export function lauerer(m, art, k) {
  if (!m.aufgetaucht) {
    if (k.abstand > 2.2 && !m.wach) return;
    m.aufgetaucht = m.wach = true;
    k.effekt('schlamm');
  }
  nahkampf(m, art, k);
}
