// Anmeldung aller Level. Neues Level: eigene Datei schreiben, hier eintragen, einen Ausgang dorthin legen.
// Felder: name, thema (grafik/themen/), groesse, start [x, y], raeume [x, y, breite, hoehe], bloecke [x, y] (Mauer im Raum),
//   fackeln [x, y], objekte [x, y, art], gegner [x, y, art], beute [x, y, art, seltenheit],
//   ausgaenge { ort, nach (Level), an (Ankunft dort) }
import { brackwiesen } from './brackwiesen.js';
import { salzstollen } from './salzstollen.js';
import { laugenkammer } from './laugenkammer.js';
import { aschegruft } from './aschegruft.js';

export const LEVEL = { brackwiesen, salzstollen, laugenkammer, aschegruft };
export const ERSTES_LEVEL = 'brackwiesen';
