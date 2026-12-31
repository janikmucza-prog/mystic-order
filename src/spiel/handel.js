// Kaufen und Verkaufen: Preise und die Ware der Händler.
import { zustand } from './zustand.js';
import { erzeuge } from './gegenstand.js';
import { BEUTEL_GROESSE } from './inventar.js';
import { LEUTE } from '../daten/leute.js';
import { GRUND } from '../daten/gegenstaende.js';
import { wuerfle } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

const ERLOES = 0.2; // Anteil des Preises, den man beim Verkaufen bekommt
const JE_BONUSPUNKT = 7;

export function preis(it) {
  const bonus = Object.values(it.bonus).reduce((summe, wert) => summe + wert, 0);
  return Math.round(GRUND[it.art].preis * (1 + it.q * 0.4) + bonus * JE_BONUSPUNKT);
}
export const erloes = (it) => Math.max(1, Math.floor(preis(it) * ERLOES));

const lager = new Map(); // Händler -> gewürfelte Ware

// Neue Ware gibt es, sobald man von draußen zurückkommt (siehe level.js)
export const raeumeLager = () => lager.clear();

function wuerfleWare({ arten, anzahl }) {
  return Array.from({ length: anzahl }, () => {
    const r = Math.random();
    return erzeuge(arten[wuerfle(0, arten.length - 1)], r > 0.94 ? 2 : r > 0.5 ? 1 : 0);
  });
}

// Alles, was die Person verkauft. Was sie immer hat, steht vorn.
export function ware(id) {
  const { immer = [], auswahl } = LEUTE[id];
  if (!lager.has(id)) lager.set(id, { immer: immer.map((a) => erzeuge(a)), rest: auswahl ? wuerfleWare(auswahl) : [] });
  const { immer: stets, rest } = lager.get(id);
  return [...stets, ...rest];
}

export const handelt = (id) => !!(LEUTE[id].immer || LEUTE[id].auswahl);

// Gibt den Grund zurück, warum der Kauf nicht geht, oder ''
export const kaufhindernis = (it) =>
  zustand.gold < preis(it)
    ? 'Dafür reicht dein Gold nicht.'
    : zustand.beutel.length >= BEUTEL_GROESSE
      ? 'Dein Beutel ist voll.'
      : '';

export function kaufe(id, it) {
  if (kaufhindernis(it)) return;
  const { immer, rest } = lager.get(id);
  zustand.gold -= preis(it);
  if (immer.includes(it)) zustand.beutel.push(erzeuge(it.art));
  else zustand.beutel.push(...rest.splice(rest.indexOf(it), 1));
  melde('geaendert');
}

export function verkaufe(it) {
  const i = zustand.beutel.indexOf(it);
  if (i < 0) return;
  zustand.beutel.splice(i, 1);
  zustand.gold += erloes(it);
  melde('geaendert');
}
