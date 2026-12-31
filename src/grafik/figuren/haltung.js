// Leitet aus der Bewegung einer Figur ab, wohin sie schaut, wie weit sie im Schritt ist und ob sie gerade zuschlägt.
import { zustand } from '../../spiel/zustand.js';
import { blickseite } from './gemalt.js';
import { GANG } from './gang.js';

const SCHRITTWEITE = 1.5; // Felder je Doppelschritt
const gemerkt = new WeakMap(); // Figur -> letzte Haltung

function wohin(o, istHeld, dx, dy, laeuft) {
  const { held, ziel } = zustand;
  if (istHeld && o.atk > 0 && ziel) return [ziel.x - o.x, ziel.y - o.y];
  if (laeuft) return [dx, dy];
  if (istHeld) return ziel ? [ziel.x - o.x, ziel.y - o.y] : null;
  return Math.hypot(held.x - o.x, held.y - o.y) < 6 ? [held.x - o.x, held.y - o.y] : null;
}

export function haltung(o, istHeld, figur, t) {
  const b = gemerkt.get(o) || { x: o.x, y: o.y, strecke: 0, lauf: 0, rechts: true, weg: false };
  const [dx, dy] = [o.x - b.x, o.y - b.y];
  const weite = Math.hypot(dx, dy);
  const laeuft = weite > 0.001;
  if (weite < 1) b.strecke += weite; // größere Sprünge sind Levelwechsel oder Zauber
  b.lauf += ((laeuft ? 1 : 0) - b.lauf) * 0.25;
  const w = wohin(o, istHeld, dx, dy, laeuft);
  if (w) {
    const quer = w[0] - w[1]; // Bildschirm: rechts positiv
    const tief = w[0] + w[1]; // Bildschirm: unten positiv
    if (Math.abs(quer) > 0.12 * Math.abs(tief)) b.rechts = quer > 0;
    if (Math.abs(tief) > 0.12 * Math.abs(quer)) b.weg = tief < 0;
  }
  Object.assign(b, { x: o.x, y: o.y });
  gemerkt.set(o, b);

  const schlaegt = o.atk > 0;
  const gang = GANG[figur.gang]((b.strecke / SCHRITTWEITE) * 6.283, t);
  const ansicht = b.weg ? 'hinten' : schlaegt ? 'schlag' : 'vorn';
  return {
    ansicht,
    gespiegelt: b.rechts !== blickseite(figur.bild) > 0,
    hub: gang.hub * b.lauf + (gang.schwebe || 0) + (o.sprung ? Math.sin(o.sprung.t * Math.PI) * 46 : 0),
    // Von hinten gibt es kein Angriffsbild, da lehnt sich die Figur in den Schlag
    neigung: gang.neigung * b.lauf + (schlaegt && b.weg ? 0.16 : 0),
    schritt: schlaegt || b.lauf < 0.05 ? 0 : gang.schritt * b.lauf,
    atem: 1 + Math.sin(t * 2.2 + b.strecke) * 0.008 * (1 - b.lauf) + (gang.puls || 0),
    vor: schlaegt ? [(b.rechts ? 1 : -1) * 6, b.weg ? -3 : 3] : [0, 0],
  };
}
