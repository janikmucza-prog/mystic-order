// Das betretene Level als Kachelkarte. Einzige Stelle, die weiß, wo Boden ist.
import { LEVEL } from '../daten/level/verzeichnis.js';

export const karte = { id: null, felder: [] }; // dazu alle Felder des Levels aus daten/level/

export function ladeKarte(id) {
  const l = LEVEL[id];
  const felder = Array.from({ length: l.groesse }, () => Array(l.groesse).fill(0));
  for (const [x, y, b, h] of l.raeume) for (let j = y; j < y + h; j++) felder[j].fill(1, x, x + b);
  for (const [x, y] of l.bloecke) felder[y][x] = 0;
  Object.assign(karte, l, { id, felder });
}

export const istBoden = (x, y) => karte.felder[Math.floor(y)]?.[Math.floor(x)] === 1;
