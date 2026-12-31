// Welches Bild, welche Größe und welcher Gang zu einer Figur gehören. Die Angaben stehen in daten/klassen/ und daten/gegner/.
import { zustand } from '../../spiel/zustand.js';
import { klasseVon } from '../../spiel/held.js';
import { ELITE } from '../../daten/elite.js';
import { GROESSE } from '../../spiel/elite.js';
import { GEGNER } from '../../daten/gegner/verzeichnis.js';

const RITTER = { bild: 'ritter', name: 'Ritter', hoehe: 120, gang: 'laufen' };

// elite: { zug, name } eines Elite-Gegners, er ist größer, getönt und trägt seinen eigenen Namen
// diener: ein Diener des Helden in der Gestalt eines Gegners oder des Helden selbst
export function figurVon(art, elite, diener) {
  if (diener) {
    const { name, ton, hoehe } = diener;
    return { ...figurVon(art), name, ton, hoehe, verhalten: null };
  }
  if (art !== 'held') {
    const figur = { bild: art, ...GEGNER[art] };
    if (!elite) return figur;
    return { ...figur, name: elite.name, hoehe: figur.hoehe * GROESSE, ton: ELITE[elite.zug].ton };
  }
  const k = klasseVon(zustand.klasse);
  return k ? { ...k, bild: k.id } : RITTER;
}
