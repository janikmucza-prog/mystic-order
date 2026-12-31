// Spiegeltänzerin: schnelle Klingenkämpferin mit Trugbildern und Scherben. Werte, und welche Fähigkeitenbäume dazugehören.
import { klingen } from '../koennen/spiegeltaenzer/klingen.js';
import { spiegelbilder } from '../koennen/spiegeltaenzer/spiegelbilder.js';
import { scherben } from '../koennen/spiegeltaenzer/scherben.js';

export const spiegeltaenzer = {
  id: 'spiegeltaenzer',
  name: 'Spiegeltänzerin',
  rolle: 'Tempo und kritische Treffer',
  anspruch: 'Anspruchsvoll',
  amt: 'Spionin des Stillen Kollegiums.',
  geheimnis: 'Sie trägt das Gesicht eines ausgelöschten Menschen.',
  werte: [22, 30, 22, 11, 54, 15],
  start: { weapon: 'klingen' },
  haut: 0,
  tuch: 4,
  hoehe: 118, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
  baeume: [klingen, spiegelbilder, scherben], // je Baum die erste Fähigkeit kann der Held von Anfang an, die allererste ist sein Grundangriff
};
