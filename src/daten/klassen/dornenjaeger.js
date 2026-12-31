// Dornenjäger: Fernkämpfer mit Bolzen, Ranken und Gift. Werte, und welche Fähigkeitenbäume dazugehören.
import { bolzen } from '../koennen/dornenjaeger/bolzen.js';
import { ranken } from '../koennen/dornenjaeger/ranken.js';
import { gift } from '../koennen/dornenjaeger/gift.js';

export const dornenjaeger = {
  id: 'dornenjaeger',
  name: 'Dornenjäger',
  rolle: 'Fernkampf und Fallen',
  anspruch: 'Mittel',
  amt: 'Kräuterjäger für den Bund der Lamelle.',
  geheimnis: 'Er lieferte Flüchtige als Opfer aus.',
  werte: [18, 32, 20, 15, 50, 18],
  start: { weapon: 'armbrust' },
  haut: 1,
  tuch: 2,
  hoehe: 120, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
  baeume: [bolzen, ranken, gift], // je Baum die erste Fähigkeit kann der Held von Anfang an, die allererste ist sein Grundangriff
};
