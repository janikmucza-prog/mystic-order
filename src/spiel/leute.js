// Bewohner der Siedlung ansprechen: hingehen, Dienst bekommen, Gespräch melden.
import { zustand } from './zustand.js';
import { karte } from './karte.js';
import { heileGanz } from './werte.js';
import { LEUTE } from '../daten/leute.js';
import { melde } from '../kern/ereignisse.js';

const NAH = 1.5; // Felder, ab denen man sich unterhält

export const anwesende = () => karte.leute.map(([x, y, id]) => ({ x, y, id, ...LEUTE[id] }));

// Steht der Held bei der Person, zu der er unterwegs war?
export function pruefeBesuch() {
  const { besuch, held } = zustand;
  if (!besuch || Math.hypot(besuch.x - held.x, besuch.y - held.y) > NAH) return;
  Object.assign(zustand, { besuch: null, pfad: [], marke: null });
  if (besuch.id === 'wegstein') return melde('wegstein');
  if (LEUTE[besuch.id].heilt) heileGanz();
  melde('besuch', besuch.id);
}
