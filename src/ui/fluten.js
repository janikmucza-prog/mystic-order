// Beim Fährmann: die Fluten zur Wahl. Verschlossene zeigen, was dafür noch fehlt.
import { zustand } from '../spiel/zustand.js';
import { istOffen, waehleFlut } from '../spiel/flut.js';
import { FLUTEN } from '../daten/fluten.js';
import { el, knopf } from './bausteine.js';
import { schliesse } from './tafel.js';

const fehlt = (nr) => `Verschlossen. Bezwinge das Herz der Lauge bei ${FLUTEN[nr - 1].name}.`;

export function flutwahl() {
  const teil = el('section', 'fluten');
  FLUTEN.forEach((f, nr) => {
    const da = nr === zustand.flut;
    const text = `<b>${f.name}${da ? ' · jetzt' : ''}</b><small>${istOffen(nr) ? f.satz : fehlt(nr)}</small>`;
    const b = knopf(text, da ? 'act da' : 'act', () => {
      if (waehleFlut(nr)) schliesse();
    });
    b.disabled = da || !istOffen(nr);
    teil.append(b);
  });
  return teil;
}
