// Welches Bild, welche Größe und welcher Gang zu einer Figur gehören. Die Angaben stehen in daten/klassen/ und daten/gegner/.
import { zustand } from '../../spiel/zustand.js';
import { klasseVon } from '../../spiel/held.js';
import { GEGNER } from '../../daten/gegner/verzeichnis.js';

const RITTER = { bild: 'ritter', name: 'Ritter', hoehe: 120, gang: 'laufen' };

export function figurVon(art) {
  if (art !== 'held') return { bild: art, ...GEGNER[art] };
  const k = klasseVon(zustand.klasse);
  return k ? { ...k, bild: k.id } : RITTER;
}
