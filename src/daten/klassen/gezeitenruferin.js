// Gezeitenruferin: Magierin aus Kälte, Dampf und Mond. Werte, und welche Fähigkeitenbäume dazugehören.
import { flut } from '../koennen/gezeitenruferin/flut.js';
import { dampf } from '../koennen/gezeitenruferin/dampf.js';
import { mond } from '../koennen/gezeitenruferin/mond.js';

export const gezeitenruferin = {
  id: 'gezeitenruferin',
  name: 'Gezeitenruferin',
  rolle: 'Magie und Kontrolle',
  anspruch: 'Anspruchsvoll',
  amt: 'Quellwächterin des Salzkonvents.',
  geheimnis: 'Sie vergiftete auf Befehl ihr eigenes Heimatdorf.',
  werte: [12, 20, 18, 35, 42, 40],
  start: { weapon: 'stab' },
  haut: 3,
  tuch: 0,
  hoehe: 118, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
  baeume: [flut, dampf, mond], // je Baum die erste Fähigkeit kann der Held von Anfang an, die allererste ist sein Grundangriff
};
