// Boss: kämpft im Nahkampf, kündigt Flutwellen sichtbar an und ruft bei halbem Leben Hilfe.
import { nahkampf } from './nahkampf.js';

const PAUSE = 5;
const ANSAGE = 1; // Sekunden Warnung vor der Welle
const WELLE = 3; // Reichweite in Feldern

export function boss(m, art, k) {
  if (m.hp < m.max / 2 && !m.gerufenHat) {
    m.gerufenHat = true;
    for (let n = 0; n < 4; n++) k.rufe(art.ruft);
  }
  if (m.ansage > 0) {
    m.ansage -= k.dt;
    if (m.ansage > 0) return;
    m.takt = PAUSE;
    m.atk = 0.4;
    k.effekt('sole');
    if (k.abstand < WELLE) k.verletze(art.schaden * 3);
    return;
  }
  m.takt -= k.dt;
  if (m.takt <= 0 && k.abstand < WELLE) Object.assign(m, { ansage: ANSAGE, weite: WELLE });
  else nahkampf(m, art, k);
}
