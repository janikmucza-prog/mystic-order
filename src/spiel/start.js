// Spielbeginn: gewählte Figur, dazu ihr Spielstand oder die Anfangsausrüstung, und die Siedlung.
import { zustand } from './zustand.js';
import { erzeuge } from './gegenstand.js';
import { heileGanz } from './werte.js';
import { waehleHeld, startwaffen } from './held.js';
import { betrete } from './level.js';
import { stelleHer } from './spielstand.js';
import { bringeLeichenHeim } from './tod.js';
import { LEVEL, SIEDLUNG } from '../daten/level/verzeichnis.js';

function statteAus() {
  for (const [platz, art] of Object.entries(startwaffen())) zustand.angelegt[platz] = erzeuge(art);
  zustand.beutel.push(...['trank', 'trank', 'mana', 'rolle'].map((a) => erzeuge(a)));
}

// stand: aus spiel/spielstand.js oder null für eine neue Figur
export function starteSpiel(figur, stand = null) {
  waehleHeld(figur);
  if (stand?.gefallen)
    Object.assign(zustand, { stufe: stand.stufe, hardcore: true, tot: { ort: '', verloren: 0, t: 9 } });
  else if (stand) {
    stelleHer(stand);
    bringeLeichenHeim(LEVEL[SIEDLUNG].ruhe);
  } else statteAus();
  betrete(SIEDLUNG);
  heileGanz();
}
