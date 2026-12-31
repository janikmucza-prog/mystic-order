// Das betretene Level als Kachelkarte. Einzige Stelle, die weiß, wo man gehen kann.
import { LEVEL } from '../daten/level/verzeichnis.js';
import { grundriss, BODEN, STEG } from './grundriss.js';
import { baueHoehle } from './hoehle/hoehlenbau.js';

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
  wegstein: null,
  leute: [],
  rudel: [],
  elite: [],
  sicher: false,
  gemauert: null, // nur in gebauten Höhlen: wo Mauerwerk steht statt Fels
  spuren: [], // [x, y, art, zufall] am Boden
  schaetze: [], // [x, y, güte] Schatztruhen
};

// saat entscheidet, wie ein Level mit Bauplan diesmal aussieht
// aufschlag: so viele Schwierigkeitsgrade mehr, siehe daten/fluten.js
export function ladeKarte(id, saat = 1, aufschlag = 0) {
  const l = LEVEL[id];
  const gebaut = l.bauplan ? baueHoehle(l, saat) : { felder: grundriss(l) };
  Object.assign(karte, LEERES_LEVEL, l, gebaut, { id, grad: (l.grad || 1) + aufschlag });
}

export const feldBei = (x, y) => karte.felder[Math.floor(y)]?.[Math.floor(x)];
export const istBoden = (x, y) => feldBei(x, y) === BODEN || feldBei(x, y) === STEG;
