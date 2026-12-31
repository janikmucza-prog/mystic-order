// Lässt die Gefahren des Ortes wirken. Welche es gibt, steht im Level unter umwelt, was sie tun in spiel/umwelt/.
import { zustand } from './zustand.js';
import { karte } from './karte.js';
import { verletzeHeld, schade } from './kampf.js';
import { staerkeVon } from './werte.js';
import { UMWELT } from './umwelt/verzeichnis.js';

export function beginneUmwelt() {
  zustand.umwelt = Object.fromEntries(karte.umwelt.map((name) => [name, UMWELT[name].beginne(karte)]));
}

// Der Anschluss k, mit dem eine Gefahr auf das Spiel wirkt
const anschluss = (dt) => ({
  dt,
  held: zustand.held,
  gegner: zustand.gegner,
  karte,
  verletze: (menge) => verletzeHeld(menge * staerkeVon(karte.grad)),
  schade,
  effekt: (k, x, y) => zustand.effekte.push({ k, x, y, t: 0 }),
  halteAn: () => (zustand.pfad = []),
});

export function rechneUmwelt(dt) {
  const k = anschluss(dt);
  for (const [name, s] of Object.entries(zustand.umwelt)) UMWELT[name].rechne(s, k);
}
