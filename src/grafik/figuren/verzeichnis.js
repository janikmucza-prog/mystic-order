// Anmeldung aller Figuren. Neue Figur: Bauplan schreiben und hier eintragen.
import { zustand } from '../../spiel/zustand.js';
import { baue } from './geruest.js';
import { held } from './held.js';
import { skelett } from './skelett.js';
import { brocken, kobold } from './daemonen.js';
import { baueKlasse } from './klassen/verzeichnis.js';

const plaene = { held, skelett, brocken, kobold };
const fertig = {};

// Der Held trägt die Gestalt der gewählten Klasse
export const modell = (art) =>
  (fertig[art] ||= art === 'held' && zustand.klasse ? baueKlasse(zustand.klasse) : baue(plaene[art]));
