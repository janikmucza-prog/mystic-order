// Truhenansicht: Antippen legt einen Gegenstand sofort von der einen auf die andere Seite.
import { zustand } from '../spiel/zustand.js';
import { lagereEin, nimmHeraus, raeumeTruheAuf } from '../spiel/truhe.js';
import { raeumeAuf } from '../spiel/inventar.js';
import { BEUTEL, TRUHE } from '../spiel/fachwerk.js';
import { el, knopf } from './bausteine.js';
import { raster, beschreibung, titel, vergleich } from './stuecke.js';

let zuletzt = null;

function spalte(name, liste, kasten, bewege, ordne) {
  const teil = el('section');
  const tippe = (it) => {
    zuletzt = it;
    bewege(it);
  };
  const kopf = el('h3', 'mitknopf', name);
  kopf.append(knopf('Aufräumen', 'act', ordne));
  teil.append(kopf, raster(liste, kasten, zuletzt, tippe, { mindestens: BEUTEL.h }));
  return teil;
}

export function truhenansicht() {
  const text = zuletzt
    ? `<strong>${titel(zuletzt)}</strong><br>${beschreibung(zuletzt)}${vergleich(zuletzt)}`
    : 'Tippe auf einen Gegenstand, um ihn umzulegen.';
  const spalten = el('div', 'cols');
  spalten.append(
    spalte('Truhe', zustand.truhe, TRUHE, nimmHeraus, raeumeTruheAuf),
    spalte('Beutel', zustand.beutel, BEUTEL, lagereEin, raeumeAuf),
  );
  return [el('div', 'info schmal', text), spalten];
}
