// Schwierigkeitsgrade: Wer das Herz der Lauge bezwingt, dem öffnet der Fährmann die nächste Flut.
import { zustand } from './zustand.js';
import { karte } from './karte.js';
import { betrete, vergissLevel } from './level.js';
import { FLUTEN } from '../daten/fluten.js';
import { LEVEL, SIEDLUNG } from '../daten/level/verzeichnis.js';
import { melde } from '../kern/ereignisse.js';

export const flutHier = () => FLUTEN[zustand.flut];
export const istOffen = (nr) => nr >= 0 && nr <= zustand.flutFrei;
export const gradVon = (id) => (LEVEL[id].grad || 1) + flutHier().aufschlag;

// Nach dem Sieg über den letzten Gegner der laufenden Flut
export function oeffneNaechste() {
  const nr = zustand.flut + 1;
  if (nr >= FLUTEN.length || istOffen(nr)) return;
  zustand.flutFrei = nr;
  melde('flut', FLUTEN[nr]);
}

// Dieselbe Reise von vorn, mit neuen Gegnern und neuen Höhlen. Was der Held hat und kann, bleibt ihm
export function waehleFlut(nr) {
  if (!istOffen(nr) || nr === zustand.flut || karte.id !== SIEDLUNG) return false;
  Object.assign(zustand, { flut: nr, portal: null, saat: zustand.saat + 1 });
  vergissLevel();
  betrete(SIEDLUNG);
  melde('geaendert');
  return true;
}
