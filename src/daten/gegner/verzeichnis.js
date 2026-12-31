// Anmeldung aller Gegner. Neuer Gegner: eigene Datei schreiben, hier eintragen, Bilder nach bilder/figuren/.
// Felder: name, verhalten (spiel/verhalten/), leben, erfahrung, tempo (Felder je Sekunde), schaden, goldChance,
//   beuteChance (sonst 1; Rudeltiere lassen selten etwas und wenig Gold fallen),
//   bonusBeute, hoehe (Bildpunkte in der Welt), gang (grafik/figuren/gang.js), nah (Reichweite im Nahkampf, sonst 1),
//   sinne (Sichtweite, sonst 4.5), ruft (Gegnerart), wurf (Geschoss), bremst (Sekunden, die der Wurf verlangsamt),
//   stoff (daten/stoffe.js: was bei Treffern spritzt und wie sie klingen), stimme (klang/stimmen.js),
//   bild (Dateiname, wenn anders als der Eintrag), ton (Farbe, die das Bild einfärbt)
import { krustling } from './krustling.js';
import { salzbrecher } from './salzbrecher.js';
import { netzfischer } from './netzfischer.js';
import { siegelbinder } from './siegelbinder.js';
import { schlickkriecher } from './schlickkriecher.js';
import { skelett } from './skelett.js';
import { kobold } from './kobold.js';
import { brocken } from './brocken.js';
import { matrose } from './matrose.js';
import { laternengeist } from './laternengeist.js';
import { rippenspinne } from './rippenspinne.js';
import { nebelqualle } from './nebelqualle.js';
import { kokon } from './kokon.js';
import { fleischbrocken } from './fleischbrocken.js';
import { mutterlauge } from './mutterlauge.js';
import { herz } from './herz.js';

export const GEGNER = {
  krustling,
  salzbrecher,
  netzfischer,
  siegelbinder,
  schlickkriecher,
  skelett,
  kobold,
  brocken,
  matrose,
  laternengeist,
  rippenspinne,
  nebelqualle,
  kokon,
  fleischbrocken,
  mutterlauge,
  herz,
};
