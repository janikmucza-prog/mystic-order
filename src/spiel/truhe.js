// Die Truhe in der Siedlung: Gegenstände einlagern und herausnehmen.
import { zustand, sage } from './zustand.js';
import { BEUTEL, TRUHE, nimmAus, platzFrei, verstaue, ordne } from './fachwerk.js';
import { melde } from '../kern/ereignisse.js';

function verlege(it, von, nach, kasten) {
  if (!von.includes(it)) return;
  if (!platzFrei(nach, kasten, it)) return sage('Kein Platz');
  nimmAus(von, it);
  verstaue(nach, kasten, it);
  melde('geaendert');
}
export const lagereEin = (it) => verlege(it, zustand.beutel, zustand.truhe, TRUHE);
export const nimmHeraus = (it) => verlege(it, zustand.truhe, zustand.beutel, BEUTEL);

export function raeumeTruheAuf() {
  ordne(zustand.truhe, TRUHE);
  melde('geaendert');
}
