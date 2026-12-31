// Listen von Orten zum Antippen: die Fähre in der Siedlung und die Reisehilfe im Menü (nur für den Entwurf).
import { LEVEL } from '../daten/level/verzeichnis.js';
import { karte } from '../spiel/karte.js';
import { betrete } from '../spiel/level.js';
import { el, knopf } from './bausteine.js';

export function orte(ueberschrift, liste, danach) {
  const teil = el('section', 'reise');
  teil.append(el('h3', null, ueberschrift));
  for (const id of liste) {
    if (id === karte.id) continue;
    teil.append(
      knopf(LEVEL[id].name, 'act', () => {
        betrete(id);
        danach();
      }),
    );
  }
  return teil;
}

export const reise = (danach) => orte('Reise (zum Ansehen im Entwurf)', Object.keys(LEVEL), danach);
