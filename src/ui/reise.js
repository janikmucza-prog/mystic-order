// Reiseliste im Menü: springt zum Ansehen direkt an jeden Ort. Hilfe für den Entwurf, nicht für das fertige Spiel.
import { LEVEL } from '../daten/level/verzeichnis.js';
import { karte } from '../spiel/karte.js';
import { betrete } from '../spiel/level.js';
import { el, knopf } from './bausteine.js';

export function reise(danach) {
  const teil = el('section', 'reise');
  teil.append(el('h3', null, 'Reise (zum Ansehen im Entwurf)'));
  for (const [id, l] of Object.entries(LEVEL)) {
    const k = knopf(l.name, 'act', () => {
      betrete(id);
      danach();
    });
    k.disabled = id === karte.id;
    teil.append(k);
  }
  return teil;
}
