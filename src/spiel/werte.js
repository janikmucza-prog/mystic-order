// Einzige Stelle, an der Charakterwerte gerechnet werden. Anzeige und Kampf lesen nur hier.
import { zustand } from './zustand.js';

export function berechne(z) {
  const w = { ...z.attribute, def: 0, life: 0 };
  for (const it of Object.values(z.angelegt)) {
    if (!it) continue;
    if (it.def) w.def += it.def;
    for (const k in it.bonus) w[k] += it.bonus[k];
  }
  const [von, bis] = z.angelegt.weapon?.dmg || [1, 3];
  const faktor = 1 + w.str / 100;
  w.dmg = [Math.round(von * faktor), Math.round(bis * faktor)];
  w.def += Math.floor(w.dex / 4);
  w.maxLeben = 40 + w.vit * 3 + w.life + (z.stufe - 1) * 8;
  w.maxMana = 20 + w.ene * 3 + (z.stufe - 1) * 3;
  w.block = z.angelegt.shield ? Math.min(60, 15 + Math.floor(w.dex / 3)) : 0;
  return w;
}

export const noetigeErfahrung = (stufe) => stufe * 100;
export const werte = () => berechne(zustand);

// Nach Änderungen an Ausrüstung oder Attributen: Leben und Mana begrenzen.
export function begrenze() {
  const w = werte();
  zustand.leben = Math.min(zustand.leben, w.maxLeben);
  zustand.mana = Math.min(zustand.mana, w.maxMana);
}
