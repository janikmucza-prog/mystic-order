// Gespräch mit einem Bewohner: Bild, ein Satz und was es bei ihm gibt (Handel, Fluten, Truhe).
import { LEUTE } from '../daten/leute.js';
import { handelt } from '../spiel/handel.js';
import { flutwahl } from './fluten.js';
import { handelsansicht, vergissWahl } from './handel.js';
import { truhenansicht } from './truhe.js';
import { el } from './bausteine.js';
import { oeffne, kopfzeile } from './tafel.js';

const gesagt = {}; // wie viele Sätze jemand schon gesagt hat

function begruessung(p, satz) {
  const teil = el('div', 'rede', `<img src="bilder/objekte/${p.bild}.webp" alt=""><p></p>`);
  teil.lastChild.textContent = `„${satz}“`;
  if (p.heilt) teil.append(el('small', null, 'Leben und Mana sind wieder voll.'));
  return teil;
}

export function besuche(id) {
  const p = LEUTE[id];
  const satz = p.reden && p.reden[(gesagt[id] = (gesagt[id] ?? -1) + 1) % p.reden.length];
  vergissWahl();
  oeffne(() => {
    const teile = [kopfzeile(p.amt ? `${p.name} · ${p.amt}` : p.name)];
    if (satz) teile.push(begruessung(p, satz));
    if (handelt(id)) teile.push(handelsansicht(id));
    if (p.fluten) teile.push(flutwahl());
    if (p.lagert) teile.push(...truhenansicht());
    return teile;
  });
}
