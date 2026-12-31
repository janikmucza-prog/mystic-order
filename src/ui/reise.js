// Reisehilfe zum Ansehen aller Orte, nur für den Entwurf. Im fertigen Spiel reist man über Wegsteine.
import { LEVEL } from '../daten/level/verzeichnis.js';
import { karte } from '../spiel/karte.js';
import { betrete } from '../spiel/level.js';
import { el, knopf } from './bausteine.js';

export function reise(danach) {
  const teil = el('section', 'reise');
  teil.append(el('h3', null, 'Direkt hin (nur zum Ansehen im Entwurf)'));
  for (const id in LEVEL) {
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
