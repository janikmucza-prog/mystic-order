// Welches Bild welchen Ablaufs gerade dran ist: Stand, Schritt, Schlag, Zucken oder Sturz. Ergebnis: { was, nr }
import { TREFFPUNKT } from '../../spiel/schlag.js';
import { bilderzahl, trefferbild } from './bogen.js';

const ZUCKT = 0.3; // Sekunden, die ein Treffer im Körper zu sehen ist
const ATEM = 2.8; // Sekunden für einen Atemzug

const bis = (n, p) => Math.max(0, Math.min(n - 1, Math.floor(p * n)));

// Der Treffer liegt immer auf seinem Bild, gleich wie lange der Schlag dauert
function schlag(name, o) {
  const [n, trifft] = [bilderzahl(name, 'schlag'), trefferbild(name)];
  if (!o.schlaegt) return trifft; // besondere Taten ohne Ausholen
  const q = 1 - o.atk / o.schlaegt;
  if (q < TREFFPUNKT) return bis(trifft, q / TREFFPUNKT);
  return trifft + bis(n - trifft, (q - TREFFPUNKT) / (1 - TREFFPUNKT));
}

// phase: 0 bis 1 im Doppelschritt oder null, wenn die Figur nicht läuft
export function ablaufVon(name, o, { phase, t }) {
  if (o.atk > 0) return { was: 'schlag', nr: schlag(name, o) };
  if (o.ruck && o.ruck.t < ZUCKT) return { was: 'zuckt', nr: bis(bilderzahl(name, 'zuckt'), o.ruck.t / ZUCKT) };
  if (phase != null) return { was: 'geht', nr: bis(bilderzahl(name, 'geht'), phase) };
  return { was: 'steht', nr: bis(bilderzahl(name, 'steht'), (t / ATEM) % 1) };
}

// p: 0 aufrecht bis 1 am Boden
export const sturz = (name, p) => ({ was: 'faellt', nr: bis(bilderzahl(name, 'faellt'), p) });
