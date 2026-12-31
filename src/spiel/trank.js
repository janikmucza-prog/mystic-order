// Tränke wirken nach und nach. Ein zweiter Trank kommt zum Rest des ersten dazu und lässt es schneller fließen.
import { zustand } from './zustand.js';
import { werte } from './werte.js';

export const DAUER = 4; // Sekunden, bis ein Trank ganz gewirkt hat
export const TRANK = {
  heal: { wert: 'leben', voll: 'maxLeben', menge: 60 },
  mana: { wert: 'mana', voll: 'maxMana', menge: 50 },
};

export function trinke(use) {
  const { wert, menge } = TRANK[use];
  const rest = (zustand.traenke[wert]?.rest || 0) + menge;
  zustand.traenke[wert] = { rest, jeSekunde: rest / DAUER };
}

export const wirktTrank = (wert) => !!zustand.traenke[wert];

// Auch bei vollem Leben läuft die Wirkung weiter und fängt den nächsten Treffer auf
export function lasseTraenkeWirken(dt) {
  const w = werte();
  for (const { wert, voll } of Object.values(TRANK)) {
    const t = zustand.traenke[wert];
    if (!t) continue;
    const menge = Math.min(t.rest, t.jeSekunde * dt);
    zustand[wert] = Math.min(w[voll], zustand[wert] + menge);
    t.rest -= menge;
    if (t.rest <= 1e-6) delete zustand.traenke[wert];
  }
}
