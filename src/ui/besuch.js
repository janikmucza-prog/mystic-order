// Gespräch mit einem Bewohner: Bild, ein Satz und was es bei ihm gibt (Handel, Fähre, Truhe).
import { LEUTE } from '../daten/leute.js';
import { handelt } from '../spiel/handel.js';
import { zustand } from '../spiel/zustand.js';
import { orte } from './reise.js';
import { handelsansicht, vergissWahl } from './handel.js';
import { truhenansicht } from './truhe.js';
import { el } from './bausteine.js';
import { oeffne, schliesse, kopfzeile } from './tafel.js';

const gesagt = {}; // wie viele Sätze jemand schon gesagt hat

function begruessung(p, satz) {
  const teil = el('div', 'rede', `<img src="bilder/objekte/${p.bild}.webp" alt=""><p></p>`);
  teil.lastChild.textContent = `„${satz}“`;
  if (p.heilt) teil.append(el('small', null, 'Leben und Mana sind wieder voll.'));
  return teil;
}

function faehre() {
  const bekannt = [...zustand.entdeckt];
  return orte(
    bekannt.length > 1 ? 'Wohin?' : 'Du kennst noch keinen anderen Ort. Geh zuerst zu Fuß los.',
    bekannt,
    schliesse,
  );
}

export function besuche(id) {
  const p = LEUTE[id];
  const satz = p.reden && p.reden[(gesagt[id] = (gesagt[id] ?? -1) + 1) % p.reden.length];
  vergissWahl();
  oeffne(() => {
    const teile = [kopfzeile(p.amt ? `${p.name} · ${p.amt}` : p.name)];
    if (satz) teile.push(begruessung(p, satz));
    if (handelt(id)) teile.push(handelsansicht(id));
    if (p.faehrt) teile.push(faehre());
    if (p.lagert) teile.push(...truhenansicht());
    return teile;
  });
}
