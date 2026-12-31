// Einzige Stelle, an der Charakterwerte gerechnet werden. Anzeige und Kampf lesen nur hier.
import { zustand } from './zustand.js';
import { boni } from './boni.js';
import { ATTRIBUTE } from '../daten/gegenstaende.js';

export function berechne(z) {
  const b = boni(z.angelegt);
  const w = { ...z.attribute, def: b.def, life: 0, boni: b };
  const mehr = (prozent) => 1 + prozent / 100;
  for (const it of Object.values(z.angelegt)) {
    if (!it) continue;
    if (it.def) w.def += it.def;
    for (const k in it.bonus) if (ATTRIBUTE[k]) w[k] += it.bonus[k];
  }
  const waffe = z.angelegt.weapon;
  const [von, bis] = waffe?.dmg || [1, 3];
  const faktor = mehr(w[waffe?.skala || 'str']) * mehr(b.schaden + b.waffe);
  w.dmg = [Math.round(von * faktor), Math.round(bis * faktor)];
  w.waffe = w.dmg;
  const kraft = mehr(b.schaden + b.zauber);
  w.zauber = [Math.round((6 + w.ene * 0.35) * kraft), Math.round((11 + w.ene * 0.55) * kraft)];
  w.def += Math.floor(w.dex / 4);
  w.def = Math.round(w.def);
  w.maxLeben = Math.round((z.grund.leben + (w.vit - z.grund.vit) * 3 + w.life + (z.stufe - 1) * 8) * mehr(b.leben));
  w.maxMana = Math.round((z.grund.mana + (w.ene - z.grund.ene) * 3 + (z.stufe - 1) * 3) * mehr(b.mana));
  w.block = z.angelegt.shield ? Math.min(60, 15 + Math.floor(w.dex / 3)) : 0;
  // Anteil des Gegnerschadens, der durchkommt
  w.durchlass = (1 - w.block / 100) * (60 / (60 + w.def)) * (1 - b.schutz / 100);
  return w;
}

export const FLUCH = 1.5; // Schaden an verfluchten Gegnern
export const noetigeErfahrung = (stufe) => stufe * 100;
export const werte = () => berechne(zustand);

export function heileGanz() {
  const w = werte();
  Object.assign(zustand, { leben: w.maxLeben, mana: w.maxMana });
}

// Nach Änderungen an Ausrüstung oder Attributen: Leben und Mana begrenzen.
export function begrenze() {
  const w = werte();
  zustand.leben = Math.min(zustand.leben, w.maxLeben);
  zustand.mana = Math.min(zustand.mana, w.maxMana);
}

// Wie viel stärker Gegner und Gefahren in einem Level des Schwierigkeitsgrads sind
export const staerkeVon = (grad) => 1 + (grad - 1) * 0.3;

// Womit jeder Schaden am Helden zusätzlich malgenommen wird, denn seine Rüstung wächst schneller als die Gegner
export const haerteVon = (grad) => 1.3 + (grad - 1) * 0.68;
