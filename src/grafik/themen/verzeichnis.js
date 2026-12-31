// Anmeldung der Levelthemen. Neues Thema: eigene Datei schreiben, hier eintragen, im Level unter thema nennen.
// Felder: boden, mauer (Bilder in bilder/texturen/), mauerhoehe, flecken (grafik/flecken.js), dunkel (Farbe der Dunkelheit),
//   glut (Fackelschein 'r,g,b'), nebel { farbe, kraft } (darf fehlen)
import { marsch } from './marsch.js';
import { stollen } from './stollen.js';
import { gruft } from './gruft.js';

export const THEMEN = { marsch, stollen, gruft };
