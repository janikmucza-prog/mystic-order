// Zählt zusammen, was Fähigkeiten, Ausrüstung und Wesen dem Helden gerade geben: dauerhafte, die laufende Aura, zeitweilige Segen.
import { zustand } from './zustand.js';
import { BONI } from '../daten/boni.js';
import { ATTRIBUTE } from '../daten/gegenstaende.js';
import { alleGaben } from './gaben.js';
import { gelernte, rang, verstaerkung } from './koennen.js';

const GESTEIGERT = (id, bonus) => Object.entries(bonus).map(([k, v]) => [k, v * verstaerkung(id)]);

// Der Bonus einer Fähigkeit auf einem Rang, samt Verstärkung durch andere
export const bonusVon = (f, r = rang(f.id)) => Object.fromEntries(GESTEIGERT(f.id, (f.bonus || f.segen)(r)));

// Attribute, Leben und Verteidigung eines Gegenstands zählt werte.js
const ausStueck = (it) => Object.fromEntries(Object.entries(it.bonus).filter(([k]) => !ATTRIBUTE[k]));

export function boni(angelegt = zustand.angelegt) {
  const summe = Object.fromEntries(Object.keys(BONI).map((k) => [k, 0]));
  const dazu = (bonus) => {
    for (const k in bonus) summe[k] += bonus[k];
  };
  for (const f of gelernte()) if (f.bonus && (f.art === 'passiv' || zustand.aura === f.id)) dazu(bonusVon(f));
  for (const s of Object.values(zustand.segen)) dazu(s.bonus);
  for (const it of Object.values(angelegt)) if (it) dazu(ausStueck(it));
  alleGaben().forEach(dazu);
  for (const [k, [, , hoechstens]] of Object.entries(BONI)) if (hoechstens) summe[k] = Math.min(hoechstens, summe[k]);
  return summe;
}

// Zeitweiliger Bonus. Derselbe Segen erneuert sich, statt sich zu stapeln
export const segne = (id, dauer, bonus, farbe) => (zustand.segen[id] = { rest: dauer, bonus, farbe });

export function lasseSegenVergehen(dt) {
  for (const [id, s] of Object.entries(zustand.segen)) if ((s.rest -= dt) <= 0) delete zustand.segen[id];
}
