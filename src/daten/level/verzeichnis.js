// Anmeldung aller Level in der Reihenfolge der Reise. Neues Level: eigene Datei schreiben, hier eintragen, einen Ausgang dorthin legen.
// Felder: name, thema (grafik/themen/), grad (Schwierigkeit, sonst 1), groesse, start [x, y], wegstein [x, y] (Reisepunkt, braucht 1,5 Felder Platz),
//   Gelände (Formen siehe spiel/grundriss.js): raeume [x, y, breite, hoehe], kreise [x, y, r], ringe [x, y, r, breite],
//   wege [breite, [x, y], [x, y], ...], loecher [x, y, r], bloecke [x, y] (Mauer im Raum),
//   fackeln [x, y], objekte [x, y, art, sperrradius], kulisse [x, y, art] (außerhalb des Geländes),
//   gegner [x, y, art], rudel [x, y, art, anzahl (sonst 5 bis 8)] für kleine Gegner,
//   elite [x, y, art, eigenschaft (daten/elite.js), name], gehört zum Rudel in seiner Nähe, beute [x, y, art, seltenheit],
//   umwelt [name] (spiel/umwelt/), dazu senken, fallen, dornen, mitte je nach Gefahr,
//   leute [x, y, name] (daten/leute.js), sicher (kein Kampf), portal { ort, an } und ruhe [x, y] (Leichname) nur in der Siedlung,
//   bauplan statt Gelände und Inhalt: wird bei jedem Spiel neu aus Teilstücken gebaut (spiel/hoehle/). groesse, teile (daten/teilstuecke/),
//     anfang, ende, raeume, sackgassen (Namen der Teilstücke), schleifen (zusätzliche Gänge), elite [art, eigenschaft, name],
//     gaenge ('gemauert' oder halbe Breite [eng, weit]), ausgang { nach, bild } im ersten Raum, abstieg { nach, bild } im letzten,
//   ausgaenge { ort, nach (Level), bild (Objekt), nachSieg (Gegner, der erst fallen muss),
//     an (Ankunft dort, sonst vor der Öffnung, die zurückführt, sonst dessen start), spiegel (schaut nach rechts unten) }.
//     Steht das Bild in daten/eingaenge.js, geht der Held hindurch, und der Name erscheint erst beim Draufzeigen
import { pfahlheim } from './pfahlheim.js';
import { brackwiesen } from './brackwiesen.js';
import { aschegruft } from './aschegruft.js';
import { hoehle } from './hoehle.js';
import { hoehlengrund } from './hoehlengrund.js';
import { krustenpfad } from './krustenpfad.js';
import { ertrunkenerhof } from './ertrunkenerhof.js';
import { salzstollen } from './salzstollen.js';
import { reusenwald } from './reusenwald.js';
import { wrackfeld } from './wrackfeld.js';
import { leuchtturmkeller } from './leuchtturmkeller.js';
import { laugenkammer } from './laugenkammer.js';
import { leib } from './leib.js';

export const LEVEL = {
  pfahlheim,
  brackwiesen,
  hoehle,
  hoehlengrund,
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
export const SIEDLUNG = 'pfahlheim'; // hier beginnt das Spiel, hier erwacht, wer gefallen ist

// Alle Orte, zu denen ein Level führt
export const zieleVon = ({ ausgaenge, bauplan: b }) =>
  (ausgaenge ?? [b.ausgang, b.abstieg].filter(Boolean)).map((a) => a.nach);
