// Anmeldung der Verhaltensweisen. Neue: Datei mit Funktion (m, art, k) schreiben und hier eintragen, k siehe spiel/gegner.js.
import { nahkampf } from './nahkampf.js';
import { schuetze } from './schuetze.js';
import { rufer } from './rufer.js';
import { lauerer } from './lauerer.js';
import { boss } from './boss.js';
import { sprenger } from './sprenger.js';
import { springer } from './springer.js';
import { nest } from './nest.js';
import { herz } from './herz.js';

export const VERHALTEN = { nahkampf, schuetze, rufer, lauerer, boss, sprenger, springer, nest, herz };

// Ein Lauerer, der noch nicht aufgetaucht ist, lässt sich weder sehen noch anvisieren
export const istVerborgen = (m, art) => art.verhalten === 'lauerer' && !m.aufgetaucht;
