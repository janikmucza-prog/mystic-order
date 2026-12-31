// Was auf der Leiste liegt: Platz 0 ist der Angriff beim Antippen eines Gegners, die übrigen löst man selbst aus.
import { zustand } from './zustand.js';
import { rang, manaVon, alleFaehigkeiten } from './koennen.js';
import { FAEHIGKEITEN, RITTER_LEISTE } from '../daten/faehigkeiten.js';
import { melde } from '../kern/ereignisse.js';

// Die Plätze der Reihe nach, leere als null
export const plaetze = () => (zustand.klasse ? zustand.belegung : RITTER_LEISTE).map((id) => id && FAEHIGKEITEN[id]);
export const leiste = () => plaetze().filter(Boolean);

export const darfAuf = (platz, f) => rang(f.id) > 0 && f.art !== 'passiv' && (platz > 0 || !!f.schlag);

// Liegt sie schon woanders, tauschen die beiden Plätze
export function belege(platz, id) {
  const { belegung } = zustand;
  if (!darfAuf(platz, FAEHIGKEITEN[id])) return false;
  const alt = belegung.indexOf(id);
  const verdraengt = belegung[platz];
  if (alt === 0 && !(verdraengt && darfAuf(0, FAEHIGKEITEN[verdraengt]))) return false; // Platz 0 bleibt nie leer
  if (alt >= 0) belegung[alt] = verdraengt;
  belegung[platz] = id;
  melde('belegt');
  melde('geaendert');
  return true;
}

// Der Angriff beim Antippen. Reicht das Mana nicht, springt der kostenlose Grundangriff ein
export function grundangriff() {
  const erste = plaetze()[0];
  if (!zustand.klasse || zustand.mana >= manaVon(erste)) return erste;
  return alleFaehigkeiten()[0];
}
