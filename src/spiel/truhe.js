// Die Truhe in der Siedlung: Gegenstände einlagern und herausnehmen.
import { zustand } from './zustand.js';
import { BEUTEL_GROESSE } from './inventar.js';
import { melde } from '../kern/ereignisse.js';

export const TRUHE_GROESSE = 80;

function verschiebe(it, von, nach, groesse) {
  const i = von.indexOf(it);
  if (i < 0 || nach.length >= groesse) return;
  nach.push(...von.splice(i, 1));
  melde('geaendert');
}
export const lagereEin = (it) => verschiebe(it, zustand.beutel, zustand.truhe, TRUHE_GROESSE);
export const nimmHeraus = (it) => verschiebe(it, zustand.truhe, zustand.beutel, BEUTEL_GROESSE);
