// Welche Bilder das Spiel braucht: abgeleitet aus Themen, Objekten und dem gewählten Helden. Die Gegner lädt figuren/bogen.js je Level.
import { THEMEN } from './themen/verzeichnis.js';
import { masse } from './masse.js';
import { texturnamen } from './texturen.js';
import { bogenpfad } from './figuren/bogen.js';

export const bilderliste = (heldenbild) => [
  ...Object.values(THEMEN).flatMap((t) => texturnamen(t).map((n) => `texturen/${n}`)),
  ...Object.keys(masse.objekte).map((o) => `objekte/${o}`),
  bogenpfad(heldenbild),
  'figuren/bildnis/kokon', // liegt als Falle auch ohne Gegner am Boden, siehe zonen.js
];
