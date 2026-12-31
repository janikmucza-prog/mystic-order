// Welche Bilder das Spiel braucht: abgeleitet aus Themen, Objekten, Gegnern und dem gewählten Helden.
import { THEMEN } from './themen/verzeichnis.js';
import { masse } from './masse.js';
import { texturnamen } from './texturen.js';
import { ANSICHTEN } from './figuren/gemalt.js';
import { gangpfade } from './figuren/gangbilder.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';

export const bilderliste = (heldenbild) => [
  ...Object.values(THEMEN).flatMap((t) => texturnamen(t).map((n) => `texturen/${n}`)),
  ...Object.keys(masse.objekte).map((o) => `objekte/${o}`),
  ...[heldenbild, ...Object.entries(GEGNER).map(([art, g]) => g.bild || art)].flatMap((f) =>
    ANSICHTEN.map((a) => `figuren/${f}-${a}`),
  ),
  ...gangpfade(heldenbild),
];
