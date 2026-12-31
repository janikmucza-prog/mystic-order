// Anmeldung der Levelthemen. Neues Thema: eigene Datei schreiben, hier eintragen, im Level unter thema nennen.
// Gelände: entweder mauer (Bild) und mauerhoehe, dazu fels (Bild, wo nicht gemauert ist), felsig (alles ist Fels), schimmel (grüne Stellen), oder insel { weich (runde Ränder), dicke, rand (Farbe der Seite) }.
//   tiefe { textur, ton, tempo }: was unter Inseln liegt. umland (0 bis 1): dunkler Boden auch neben den Wegen.
//   saum { hinten, vorn (Objekte am Rand), dichte, weit }. steg: Farbe über Stegen.
// Stimmung: boden (Bild in bilder/texturen/), dazu [{ textur, anteil, ton }] (weitere Böden in Flächen, grafik/uebergang.js), flecken (grafik/flecken.js), dunkel (Farbe der Dunkelheit), heldlicht (Radius),
//   glut (Fackelschein 'r,g,b'), nebel { farbe, kraft }, wassernebel (ebenso, unter den Inseln), gluehwuermchen (Anzahl), wasser { flecken (Farben) } (grafik/wasser.js), bohlen (grafik/bohlen.js), staub (im Schein der Lichter), teilchen (grafik/teilchen.js)
import { dorf } from './dorf.js';
import { marsch } from './marsch.js';
import { gruft } from './gruft.js';
import { kruste } from './kruste.js';
import { hof } from './hof.js';
import { stollen } from './stollen.js';
import { wald } from './wald.js';
import { strand } from './strand.js';
import { turm } from './turm.js';
import { lauge } from './lauge.js';
import { leib } from './leib.js';
import { hoehle } from './hoehle.js';

export const THEMEN = { dorf, marsch, gruft, kruste, hof, stollen, wald, strand, turm, lauge, leib, hoehle };
