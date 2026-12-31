// Anmeldung aller Gegner. Neuer Gegner: eigene Datei schreiben, hier eintragen, Bilder nach bilder/figuren/.
// Felder: name, verhalten (spiel/verhalten/), leben, erfahrung, tempo (Felder je Sekunde), schaden, goldChance,
//   bonusBeute, hoehe (Bildpunkte in der Welt), gang (grafik/figuren/gang.js), nah (Reichweite im Nahkampf, sonst 1),
//   sinne (Sichtweite, sonst 4.5), ruft (Gegnerart), bild (Dateiname, wenn anders als der Eintrag)
import { krustling } from './krustling.js';
import { salzbrecher } from './salzbrecher.js';
import { netzfischer } from './netzfischer.js';
import { siegelbinder } from './siegelbinder.js';
import { schlickkriecher } from './schlickkriecher.js';
import { skelett } from './skelett.js';
import { kobold } from './kobold.js';
import { brocken } from './brocken.js';
import { mutterlauge } from './mutterlauge.js';

export const GEGNER = {
  krustling,
  salzbrecher,
  netzfischer,
  siegelbinder,
  schlickkriecher,
  skelett,
  kobold,
  brocken,
  mutterlauge,
};
