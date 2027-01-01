// Das gemalte Bild eines Gegenstands aus bilder/gegenstaende/. Einzigartige Stücke haben ihr eigenes.
import { el } from './bausteine.js';

const PFAD = 'bilder/gegenstaende/';

export function gegenstandsbild(it) {
  const b = el('img');
  b.alt = '';
  b.decoding = 'sync'; // sonst blinken die Bilder bei jedem Antippen
  b.draggable = false;
  b.src = `${PFAD}${it.einzig || it.art}.webp`;
  return b;
}
