// Was gebundene und befreite Wesen dem Helden geben. boni.js zählt es mit.
import { zustand } from './zustand.js';
import { WESEN } from '../daten/wesen.js';

const JE_GRAD = 0.12; // Wesen aus gefährlicheren Orten geben mehr
const DANK = 0.4; // Anteil, der nach dem Freilassen für immer bleibt

const mal = (gabe, faktor) => Object.fromEntries(Object.entries(gabe).map(([k, v]) => [k, Math.round(v * faktor)]));

export const gabeVon = (w) => mal(WESEN[w.art].gabe, (1 + (w.grad - 1) * JE_GRAD) * (w.elite ? 1.5 : 1));

// Jede Art dankt nur einmal
export const dankVon = (art) => mal(WESEN[art].gabe, DANK);

export const alleGaben = () => [...zustand.gebunden.map(gabeVon), ...[...zustand.befreit].map(dankVon)];
