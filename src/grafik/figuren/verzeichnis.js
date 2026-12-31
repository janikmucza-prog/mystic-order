// Anmeldung aller Figuren. Neue Figur: Bauplan schreiben und hier eintragen.
import { baue } from './geruest.js';
import { held } from './held.js';
import { skelett } from './skelett.js';
import { brocken, kobold } from './daemonen.js';

export const modelle = Object.fromEntries(
  Object.entries({ held, skelett, brocken, kobold }).map(([name, plan]) => [name, baue(plan)]),
);
