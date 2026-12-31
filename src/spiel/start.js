// Spielbeginn: gewählte Figur, Anfangsausrüstung und erste Beute.
import { zustand } from './zustand.js';
import { erzeuge } from './gegenstand.js';
import { lege } from './beute.js';
import { werte } from './werte.js';
import { waehleHeld, startwaffen } from './held.js';
import { BEUTE_START } from '../daten/karte.js';

export function starteSpiel(figur) {
  waehleHeld(figur);
  for (const [platz, art] of Object.entries(startwaffen())) zustand.angelegt[platz] = erzeuge(art);
  zustand.beutel.push(...['trank', 'trank', 'mana', 'rolle'].map((a) => erzeuge(a)));
  for (const [x, y, art, q] of BEUTE_START) lege(x, y, erzeuge(art, q));
  zustand.leben = werte().maxLeben;
  zustand.mana = werte().maxMana;
}
