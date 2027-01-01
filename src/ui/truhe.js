// Truhenansicht: links die Truhe, rechts der Beutel. Antippen zeigt das Stück, noch einmal antippen legt es um.
import { zustand } from '../spiel/zustand.js';
import { lagereEin, nimmHeraus, raeumeTruheAuf } from '../spiel/truhe.js';
import { raeumeAuf } from '../spiel/inventar.js';
import { BEUTEL, TRUHE } from '../spiel/fachwerk.js';
import { el, knopf } from './bausteine.js';
import { raster } from './stuecke.js';
import { infofenster } from './infofenster.js';
import { zeige } from './tafel.js';

let wahl = null; // { it, bewege, wohin }
export const vergissWahl = () => (wahl = null);

function waehle(neue) {
  wahl = neue;
  zeige();
}

function legeUm({ it, bewege }) {
  wahl = null;
  bewege(it);
}

function spalte(name, liste, kasten, bewege, wohin, ordne) {
  const teil = el('section');
  const tippe = (it) => (it === wahl?.it ? legeUm(wahl) : waehle({ it, bewege, wohin }));
  const kopf = el('h3', 'mitknopf', name);
  kopf.append(knopf('Aufräumen', 'act', ordne));
  teil.append(kopf, raster(liste, kasten, wahl?.it, tippe, { mindestens: BEUTEL.h }));
  return teil;
}

export function truhenansicht() {
  const spalten = el('div', 'cols');
  spalten.append(
    spalte('Truhe', zustand.truhe, TRUHE, nimmHeraus, 'In den Beutel', raeumeTruheAuf),
    spalte('Beutel', zustand.beutel, BEUTEL, lagereEin, 'In die Truhe', raeumeAuf),
  );
  const hinweis = el('p', 'hinweis', 'Zweimal antippen legt ein Stück sofort um.');
  if (!wahl) return [spalten, hinweis];
  const taten = [knopf(wahl.wohin, 'act', () => legeUm(wahl))];
  return [spalten, hinweis, infofenster({ it: wahl.it, taten, zu: () => waehle(null) })];
}
