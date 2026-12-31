// Spielbeginn: gewählte Figur, dazu ihr Spielstand oder die Anfangsausrüstung, und die Siedlung.
import { zustand } from './zustand.js';
import { erzeuge } from './gegenstand.js';
import { heileGanz } from './werte.js';
import { nimmAuf } from './inventar.js';
import { waehleHeld, startwaffen } from './held.js';
import { betrete } from './level.js';
import { stelleHer } from './spielstand.js';
import { bringeLeichenHeim } from './tod.js';
import { beginneEinstieg } from './einstieg.js';
import { wuerfle } from '../kern/mathe.js';
import { SIEDLUNG } from '../daten/level/verzeichnis.js';

function statteAus() {
  for (const [platz, art] of Object.entries(startwaffen())) zustand.angelegt[platz] = erzeuge(art);
  for (const art of ['trank', 'trank', 'mana', 'rolle']) nimmAuf(erzeuge(art));
}

// stand: aus spiel/spielstand.js oder null für eine neue Figur
export function starteSpiel(figur, stand = null) {
  waehleHeld(figur);
  zustand.saat = wuerfle(1, 2 ** 31); // bei jedem Spiel neue Höhlen
  if (stand?.gefallen)
    Object.assign(zustand, { stufe: stand.stufe, hardcore: true, tot: { ort: '', verloren: 0, t: 9 } });
  else if (stand) {
    stelleHer(stand);
    bringeLeichenHeim();
  } else {
    statteAus();
    beginneEinstieg();
  }
  betrete(SIEDLUNG);
  heileGanz();
}
