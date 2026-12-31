// Beutel und Ausrüstung: anlegen, ablegen, benutzen, wegwerfen.
import { trinke, TRANK } from './trank.js';
import { zustand, sage } from './zustand.js';
import { begrenze } from './werte.js';
import { melde } from '../kern/ereignisse.js';
import { karte } from './karte.js';
import { oeffnePortal } from './portal.js';
import { BEUTEL, platzFrei, verstaue, nimmAus, ruecke, ordne } from './fachwerk.js';
import { FARBE_SELTENHEIT } from '../daten/gegenstaende.js';

export const passt = (it) => !!platzFrei(zustand.beutel, BEUTEL, it);
export const nimmAuf = (it) => verstaue(zustand.beutel, BEUTEL, it);

export const platzFuer = (it) =>
  it.slot !== 'ring' ? it.slot : zustand.angelegt.ring1 && !zustand.angelegt.ring2 ? 'ring2' : 'ring1';

function geaendert() {
  begrenze();
  melde('geaendert');
}

// Das Abgelegte kommt möglichst dorthin, wo das Neue lag. Fehlt dafür der Platz, bleibt alles, wie es war
export function anlegen(it) {
  const platz = platzFuer(it);
  const alt = zustand.angelegt[platz];
  const { ort } = it;
  nimmAus(zustand.beutel, it);
  if (alt && !nimmAuf(alt)) {
    zustand.beutel.push(Object.assign(it, { ort }));
    return sage('Kein Platz für ' + alt.n);
  }
  if (alt && ort) ruecke(zustand.beutel, BEUTEL, alt, ...ort);
  zustand.angelegt[platz] = it;
  melde('angelegt', it);
  geaendert();
}

export function ablegen(platz) {
  if (!nimmAuf(zustand.angelegt[platz])) return sage('Beutel voll');
  zustand.angelegt[platz] = null;
  geaendert();
}

export function verschiebe(it, x, y) {
  if (ruecke(zustand.beutel, BEUTEL, it, x, y)) melde('geaendert');
}

export function raeumeAuf() {
  ordne(zustand.beutel, BEUTEL);
  melde('geaendert');
}

export function benutzen(it) {
  if (TRANK[it.use]) {
    trinke(it.use);
    melde('getrunken');
  } else {
    melde('portal');
    if (karte.sicher) return sage('Du bist schon in Sicherheit');
    oeffnePortal();
  }
  nimmAus(zustand.beutel, it);
  geaendert();
}

export function wegwerfen(it) {
  nimmAus(zustand.beutel, it);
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
