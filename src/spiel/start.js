// Spielbeginn: gewählte Figur, Anfangsausrüstung und erstes Level.
import { zustand } from './zustand.js';
import { erzeuge } from './gegenstand.js';
import { werte } from './werte.js';
import { waehleHeld, startwaffen } from './held.js';
import { betrete } from './level.js';
import { ERSTES_LEVEL } from '../daten/level/verzeichnis.js';

export function starteSpiel(figur) {
  waehleHeld(figur);
  for (const [platz, art] of Object.entries(startwaffen())) zustand.angelegt[platz] = erzeuge(art);
  zustand.beutel.push(...['trank', 'trank', 'mana', 'rolle'].map((a) => erzeuge(a)));
  betrete(ERSTES_LEVEL);
  zustand.leben = werte().maxLeben;
  zustand.mana = werte().maxMana;
}
