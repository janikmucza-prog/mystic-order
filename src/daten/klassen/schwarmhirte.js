// Schwarmhirte: Beschwörer, dessen Schwarm für ihn kämpft. Werte, und welche Fähigkeitenbäume dazugehören.
import { schwarm } from '../koennen/schwarmhirte/schwarm.js';
import { koenigin } from '../koennen/schwarmhirte/koenigin.js';
import { chitin } from '../koennen/schwarmhirte/chitin.js';

export const schwarmhirte = {
  id: 'schwarmhirte',
  name: 'Schwarmhirte',
  rolle: 'Beschwörung',
  anspruch: 'Leicht zu spielen',
  amt: 'Pfleger der gefangenen Kleinwesen.',
  geheimnis: 'Sein Schwarm ist in Wahrheit ein geflohenes Wesen.',
  werte: [15, 20, 22, 28, 48, 32],
  start: { weapon: 'stab' },
  haut: 0,
  tuch: 5,
  hoehe: 130, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
  baeume: [schwarm, koenigin, chitin], // je Baum die erste Fähigkeit kann der Held von Anfang an, die allererste ist sein Grundangriff
};
