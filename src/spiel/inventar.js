// Beutel und Ausrüstung: anlegen, ablegen, benutzen, wegwerfen.
import { zustand, sage } from './zustand.js';
import { werte, begrenze } from './werte.js';
import { melde } from '../kern/ereignisse.js';
import { karte } from './karte.js';
import { oeffnePortal } from './portal.js';
import { FARBE_SELTENHEIT } from '../daten/gegenstaende.js';

export const BEUTEL_GROESSE = 40;

export const platzFuer = (it) =>
  it.slot !== 'ring' ? it.slot : zustand.angelegt.ring1 && !zustand.angelegt.ring2 ? 'ring2' : 'ring1';

function geaendert() {
  begrenze();
  melde('geaendert');
}

export function anlegen(it) {
  const platz = platzFuer(it);
  const i = zustand.beutel.indexOf(it);
  const alt = zustand.angelegt[platz];
  zustand.angelegt[platz] = it;
  if (alt) zustand.beutel[i] = alt;
  else zustand.beutel.splice(i, 1);
  geaendert();
}

export function ablegen(platz) {
  if (zustand.beutel.length >= BEUTEL_GROESSE) return;
  zustand.beutel.push(zustand.angelegt[platz]);
  zustand.angelegt[platz] = null;
  geaendert();
}

export function benutzen(it) {
  const w = werte();
  if (it.use === 'heal') zustand.leben = Math.min(w.maxLeben, zustand.leben + 60);
  if (it.use === 'mana') zustand.mana = Math.min(w.maxMana, zustand.mana + 50);
  if (it.use !== 'portal') melde('getrunken');
  else {
    melde('portal');
    if (karte.sicher) return sage('Du bist schon in Sicherheit');
    oeffnePortal();
  }
  zustand.beutel.splice(zustand.beutel.indexOf(it), 1);
  geaendert();
}

export function wegwerfen(it) {
  zustand.beutel.splice(zustand.beutel.indexOf(it), 1);
  const { x, y } = zustand.held;
  zustand.beute.push({ x, y, n: it.n, c: FARBE_SELTENHEIT[it.q], item: it, hold: true });
  geaendert();
}

export function verteilePunkt(attribut) {
  if (!zustand.punkte) return;
  zustand.attribute[attribut]++;
  zustand.punkte--;
  geaendert();
}
