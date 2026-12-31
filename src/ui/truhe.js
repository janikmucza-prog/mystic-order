// Truhenansicht: Antippen legt einen Gegenstand sofort von der einen auf die andere Seite.
import { zustand } from '../spiel/zustand.js';
import { lagereEin, nimmHeraus, TRUHE_GROESSE } from '../spiel/truhe.js';
import { BEUTEL_GROESSE } from '../spiel/inventar.js';
import { el, raster, beschreibung, titel } from './bausteine.js';

let zuletzt = null;

function spalte(name, liste, groesse, bewege) {
  const teil = el('section');
  const tippe = (it) => {
    if (!it) return;
    zuletzt = it;
    bewege(it);
  };
  teil.append(el('h3', null, `${name} ${liste.length} / ${groesse}`), raster(liste, groesse, zuletzt, tippe));
  return teil;
}

export function truhenansicht() {
  const text = zuletzt
    ? `<strong>${titel(zuletzt)}</strong><br>${beschreibung(zuletzt)}`
    : 'Tippe auf einen Gegenstand, um ihn umzulegen.';
  const spalten = el('div', 'cols');
  spalten.append(
    spalte('Truhe', zustand.truhe, TRUHE_GROESSE, nimmHeraus),
    spalte('Beutel', zustand.beutel, BEUTEL_GROESSE, lagereEin),
  );
  return [el('div', 'info schmal', text), spalten];
}
