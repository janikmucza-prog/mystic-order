// Kaufen und Verkaufen: Preise und die Ware der Händler.
import { zustand } from './zustand.js';
import { erzeuge, faelltBei } from './gegenstand.js';
import { nimmAuf, passt } from './inventar.js';
import { AUSLAGE, nimmAus, richteEin } from './fachwerk.js';
import { LEUTE } from '../daten/leute.js';
import { GRUND } from '../daten/gegenstaende.js';
import { LEVEL } from '../daten/level/verzeichnis.js';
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

// Die Händler führen, was zu den gefährlichsten Orten passt, die man schon kennt
const erreichterGrad = () => Math.max(1, ...[...zustand.entdeckt].map((id) => LEVEL[id].grad || 1));

function wuerfleWare({ arten, anzahl }) {
  const grad = erreichterGrad();
  const moeglich = arten.filter((a) => faelltBei(GRUND[a], grad));
  return Array.from({ length: anzahl }, () => {
    const r = Math.random();
    return erzeuge(moeglich[wuerfle(0, moeglich.length - 1)], r > 0.94 ? 2 : r > 0.5 ? 1 : 0, grad);
  });
}

// Alles, was die Person verkauft. Was sie immer hat, steht vorn.
export function ware(id) {
  const { immer = [], auswahl } = LEUTE[id];
  if (!lager.has(id)) lager.set(id, { immer: immer.map((a) => erzeuge(a)), rest: auswahl ? wuerfleWare(auswahl) : [] });
  const { immer: stets, rest } = lager.get(id);
  const alles = [...stets, ...rest];
  richteEin(alles, AUSLAGE);
  return alles;
}

export const handelt = (id) => !!(LEUTE[id].immer || LEUTE[id].auswahl);

// Gibt den Grund zurück, warum der Kauf nicht geht, oder ''
export const kaufhindernis = (it) =>
  zustand.gold < preis(it)
    ? 'Dafür reicht dein Gold nicht.'
    : !passt(it)
      ? 'In deinem Beutel ist dafür kein Platz.'
      : '';

export function kaufe(id, it) {
  if (kaufhindernis(it)) return;
  const { immer, rest } = lager.get(id);
  zustand.gold -= preis(it);
  if (immer.includes(it)) nimmAuf(erzeuge(it.art));
  else if (nimmAus(rest, it)) nimmAuf(it);
  melde('geaendert');
}

export function verkaufe(it) {
  if (!nimmAus(zustand.beutel, it)) return;
  zustand.gold += erloes(it);
  melde('geaendert');
}
