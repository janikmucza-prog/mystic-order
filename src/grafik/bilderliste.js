// Welche Bilder das Spiel braucht: abgeleitet aus Themen, Objekten, Gegnern und dem gewählten Helden.
import { THEMEN } from './themen/verzeichnis.js';
import { OBJEKTE } from './objekte.js';
import { ANSICHTEN } from './figuren/gemalt.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';

export const bilderliste = (heldenbild) => [
  ...Object.values(THEMEN).flatMap((t) => [`texturen/${t.boden}`, `texturen/${t.mauer}`]),
  ...Object.keys(OBJEKTE).map((o) => `objekte/${o}`),
  ...[heldenbild, ...Object.entries(GEGNER).map(([art, g]) => g.bild || art)].flatMap((f) =>
    ANSICHTEN.map((a) => `figuren/${f}-${a}`),
  ),
];
