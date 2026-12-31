// Anmeldung aller Level in der Reihenfolge der Reise. Neues Level: eigene Datei schreiben, hier eintragen, einen Ausgang dorthin legen.
// Felder: name, thema (grafik/themen/), grad (Schwierigkeit, sonst 1), groesse, start [x, y],
//   Gelände (Formen siehe spiel/grundriss.js): raeume [x, y, breite, hoehe], kreise [x, y, r], ringe [x, y, r, breite],
//   wege [breite, [x, y], [x, y], ...], loecher [x, y, r], bloecke [x, y] (Mauer im Raum),
//   fackeln [x, y], objekte [x, y, art, sperrradius], kulisse [x, y, art] (außerhalb des Geländes),
//   gegner [x, y, art], beute [x, y, art, seltenheit],
//   umwelt [name] (spiel/umwelt/), dazu senken, fallen, dornen, mitte je nach Gefahr,
//   ausgaenge { ort, nach (Level), an (Ankunft dort), bild (Objekt, sonst treppe), nachSieg (Gegner, der erst fallen muss) }
import { brackwiesen } from './brackwiesen.js';
import { aschegruft } from './aschegruft.js';
import { krustenpfad } from './krustenpfad.js';
import { ertrunkenerhof } from './ertrunkenerhof.js';
import { salzstollen } from './salzstollen.js';
import { reusenwald } from './reusenwald.js';
import { wrackfeld } from './wrackfeld.js';
import { leuchtturmkeller } from './leuchtturmkeller.js';
import { laugenkammer } from './laugenkammer.js';
import { leib } from './leib.js';

export const LEVEL = {
  brackwiesen,
  aschegruft,
  krustenpfad,
  ertrunkenerhof,
  salzstollen,
  reusenwald,
  wrackfeld,
  leuchtturmkeller,
  laugenkammer,
  leib,
};
export const ERSTES_LEVEL = 'brackwiesen';
