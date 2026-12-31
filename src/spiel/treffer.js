// Was ein harter Treffer auslöst: Gegner taumeln zurück und verlieren ihren Schlag, der Held stockt kurz.
import { istBoden } from './karte.js';
import { brichAb } from './schlag.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';

const HART = 1 / 12; // Anteil des vollen Lebens, ab dem ein Treffer erschüttert
const SPUERBAR = 1 / 40; // darunter (Wasser, Sole) gibt es kein Aufblitzen
const TAUMELN = 0.26; // Sekunden
const WEITE = 0.32; // Felder Rückstoß
const PAUSE = 1.1; // so lange danach steht die Figur fest, sonst käme sie nie zum Zug
const STANDHAFT = ['boss', 'herz', 'nest'];

export function erschuettere(m, menge, von) {
  if (menge < m.max * HART || m.standfest > 0 || m.sprung || STANDHAFT.includes(GEGNER[m.art].verhalten)) return;
  const l = Math.hypot(m.x - von.x, m.y - von.y) || 1;
  const v = WEITE / TAUMELN / l;
  Object.assign(brichAb(m), {
    taumelt: TAUMELN,
    standfest: TAUMELN + PAUSE,
    stoss: [(m.x - von.x) * v, (m.y - von.y) * v],
  });
}

// Gibt zurück, ob der Gegner noch taumelt
export function taumle(m, dt) {
  m.standfest -= dt;
  if (!(m.taumelt > 0)) return false;
  m.taumelt -= dt;
  const [x, y] = [m.x + m.stoss[0] * dt, m.y + m.stoss[1] * dt];
  if (istBoden(x, y)) Object.assign(m, { x, y });
  return true;
}

export function spuere(held, menge, maxLeben) {
  if (menge < maxLeben * SPUERBAR) return;
  held.hit = 0.18;
  if (menge < maxLeben * HART || held.standfest > 0) return;
  Object.assign(held, { fest: Math.max(held.fest, 0.14), standfest: PAUSE + 0.4 });
}
