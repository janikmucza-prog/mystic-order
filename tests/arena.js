// Kleiner fester Ort nur für Tests, damit Kämpfe nicht von einer zufällig gebauten Höhle abhängen.
import { LEVEL } from '../src/daten/level/verzeichnis.js';

LEVEL.arena = {
  name: 'Arena',
  thema: 'gruft',
  grad: 2,
  groesse: 22,
  start: [6, 6],
  raeume: [
    [2, 2, 9, 8],
    [11, 5, 5, 2],
    [14, 3, 6, 7],
  ],
  bloecke: [
    [5, 4],
    [8, 7],
  ],
  objekte: [],
  gegner: [
    [9, 4, 'skelett'],
    [18, 8, 'brocken'],
  ],
  beute: [[7.5, 4.5, 'helm', 1]],
  ausgaenge: [{ ort: [2.7, 8.7], nach: 'brackwiesen', an: [9, 26.5] }],
};
