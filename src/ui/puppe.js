// Der Held mit seiner Ausrüstung: groß in der Mitte, die Felder stehen um ihn herum, wo er die Stücke trägt.
import { zustand } from '../spiel/zustand.js';
import { PLAETZE, PLATZNAME } from '../daten/gegenstaende.js';
import { el } from './bausteine.js';
import { fach } from './stuecke.js';

// Was ein leeres Feld als Schatten zeigt
const UMRISS = {
  helm: 'helm',
  amulet: 'amulett',
  weapon: 'schwert',
  armor: 'harnisch',
  shield: 'eisen',
  gloves: 'hand',
  ring1: 'ring',
  boots: 'stiefel',
  ring2: 'ring',
};

// waehle(it, platz) beim Antippen, gewaehlt: Platzname
export function puppe(gewaehlt, waehle) {
  const p = el('div', 'puppe');
  if (zustand.klasse) p.style.backgroundImage = `url(bilder/klassen/${zustand.klasse}.webp)`;
  for (const platz of PLAETZE) {
    const it = zustand.angelegt[platz];
    const f = fach(it, PLATZNAME[platz], () => waehle(it, platz), gewaehlt === platz, UMRISS[platz]);
    f.style.gridArea = platz;
    f.dataset.platz = platz;
    p.append(f);
  }
  return p;
}
