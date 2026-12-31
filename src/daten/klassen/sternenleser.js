// Sternenleser: Zauberer aus Blitz, Schwerkraft und Omen. Werte, und welche Fähigkeitenbäume dazugehören.
import { blitz } from '../koennen/sternenleser/blitz.js';
import { gravitation } from '../koennen/sternenleser/gravitation.js';
import { omen } from '../koennen/sternenleser/omen.js';

export const sternenleser = {
  id: 'sternenleser',
  name: 'Sternenleser',
  rolle: 'Zauber und Flüche',
  anspruch: 'Mittel',
  amt: 'Sterndeuter der Lichtwacht.',
  geheimnis: 'Er sagte seine eigene Auslöschung voraus.',
  werte: [18, 20, 20, 27, 46, 32],
  start: { weapon: 'stab' },
  haut: 4,
  tuch: 4,
  hoehe: 128, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
  baeume: [blitz, gravitation, omen], // je Baum die erste Fähigkeit kann der Held von Anfang an, die allererste ist sein Grundangriff
};
