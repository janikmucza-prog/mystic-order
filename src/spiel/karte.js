// Das betretene Level als Kachelkarte. Einzige Stelle, die weiß, wo man gehen kann.
import { LEVEL } from '../daten/level/verzeichnis.js';
import { grundriss, BODEN, STEG } from './grundriss.js';

export const karte = { id: null, felder: [] }; // dazu alle Felder des Levels aus daten/level/

// Reste des vorigen Levels verschwinden, damit weggelassene Felder wirklich leer sind
const LEERES_LEVEL = {
  grad: 1,
  fackeln: [],
  kulisse: [],
  senken: [],
  fallen: [],
  dornen: [],
  umwelt: [],
  mitte: null,
  leute: [],
  rudel: [],
  elite: [],
  sicher: false,
};

export function ladeKarte(id) {
  Object.assign(karte, LEERES_LEVEL, LEVEL[id], { id, felder: grundriss(LEVEL[id]) });
}

export const feldBei = (x, y) => karte.felder[Math.floor(y)]?.[Math.floor(x)];
export const istBoden = (x, y) => feldBei(x, y) === BODEN || feldBei(x, y) === STEG;
