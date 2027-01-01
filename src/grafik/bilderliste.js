// Welche Bilder das Spiel braucht: abgeleitet aus Themen und Objekten. Die Gegner lädt figuren/bogen.js je Level.
import { THEMEN } from './themen/verzeichnis.js';
import { masse } from './masse.js';
import { texturnamen } from './texturen.js';
import { bogenpfad } from './figuren/bogen.js';

export const bilderliste = (figuren = []) => [
  ...Object.values(THEMEN).flatMap((t) => texturnamen(t).map((n) => `texturen/${n}`)),
  ...Object.keys(masse.objekte).map((o) => `objekte/${o}`),
  ...figuren.map(bogenpfad),
  'figuren/bildnis/kokon', // liegt als Falle auch ohne Gegner am Boden, siehe zonen.js
];
