// Glockenschmied: massiger Nahkämpfer mit Hammer, Klang und Glut. Werte, und welche Fähigkeitenbäume dazugehören.
import { hammer } from '../koennen/glockenschmied/hammer.js';
import { klang } from '../koennen/glockenschmied/klang.js';
import { schmiede } from '../koennen/glockenschmied/schmiede.js';

export const glockenschmied = {
  id: 'glockenschmied',
  name: 'Glockenschmied',
  rolle: 'Nahkampf und Schutz',
  anspruch: 'Leicht zu spielen',
  amt: 'Goss Siegelglocken für die Kettengilde.',
  geheimnis: 'Eine seiner Glocken hält noch immer ein Wesen gefangen.',
  werte: [30, 15, 30, 10, 65, 12],
  start: { weapon: 'hammer' },
  haut: 2,
  tuch: 3,
  hoehe: 126, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
  baeume: [hammer, klang, schmiede], // je Baum die erste Fähigkeit kann der Held von Anfang an, die allererste ist sein Grundangriff
};
