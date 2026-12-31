// Was am Boden liegt: fallen lassen und einsammeln.
import { zustand, sage } from './zustand.js';
import { zufallsGegenstand, besonderer, erzeuge } from './gegenstand.js';
import { nimmAuf } from './inventar.js';
import { urteil } from './vergleich.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { FARBE_GOLD, FARBE_SELTENHEIT } from '../daten/gegenstaende.js';
import { flutHier } from './flut.js';
import { karte, istBoden } from './karte.js';
import { wuerfle, abstand } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

const GLUECK = 2.2; // so viel öfter lassen starke Gegner Besonderes fallen
const GREIFT = { gold: 2.2, use: 1.3, sonst: 0.8, wunsch: 1 }; // Felder, aus denen der Held etwas an sich nimmt

export const lege = (x, y, it, dazu) =>
  zustand.beute.push({ x, y, n: it.n, c: FARBE_SELTENHEIT[it.q], item: it, ...dazu });

// Etwas fällt gerade heraus: fliegt im Bogen von (von.x, von.y) auf seinen Platz und klingt nach seiner Seltenheit
let gefallen = 0;
export function wirf(x, y, it, von) {
  const [a, b] = istBoden(x, y) ? [x, y] : [von.x, von.y];
  lege(a, b, it, { von: { x: von.x, y: von.y }, frisch: true });
  melde('beute', { q: it.q, nr: gefallen++ % 3 });
}

export function lasseFallen(m) {
  const art = GEGNER[m.art];
  if (m.elite) return beschenke(m);
  if (Math.random() < (art.beuteChance ?? 1))
    wirf(m.x, m.y, zufallsGegenstand(flutHier().glueck * (art.bonusBeute ? GLUECK : 1), karte.grad), m);
  if (Math.random() >= art.goldChance) return;
  legeGold(m, wuerfle(5, art.beuteChance ? 18 : 45));
}

export function legeGold(m, gold) {
  const x = istBoden(m.x + 0.35, m.y) ? m.x + 0.35 : m.x;
  zustand.beute.push({ x, y: m.y, n: gold + ' Gold', c: FARBE_GOLD, gold });
}

// Elite-Gegner lassen immer mehrere gute Stücke fallen, eines davon ist oft selten und manchmal einzigartig
function beschenke(m) {
  const r = Math.random();
  const guete = [r < 0.07 * flutHier().glueck ? 3 : r < 0.55 ? 2 : 1, 1];
  guete.forEach((q, k) => {
    wirf(m.x - 0.4 + k * 0.2, m.y + 0.5 - k, besonderer(q, karte.grad), m);
  });
  wirf(m.x, m.y, erzeuge('trank'), m);
  legeGold(m, Math.round(wuerfle(60, 110) * m.kraft));
}

function nimm(l) {
  let besser = false;
  if (l.gold) zustand.gold += l.gold;
  else {
    besser = urteil(l.item) > 0;
    if (!nimmAuf(l.item)) {
      if (!l.full) sage('Beutel voll');
      l.full = true;
      return;
    }
  }
  sage(`+ ${l.n}${besser ? ' ▲' : ''}`);
  melde('aufgehoben', l);
  zustand.beute.splice(zustand.beute.indexOf(l), 1);
  if (zustand.wunsch === l) zustand.wunsch = null;
  melde('geaendert');
}

// Gold und Tränke fliegen ihm zu, Besonderes nimmt er im Vorbeigehen mit. Gewöhnliches hebt er nur auf, wenn man es antippt,
// sonst wäre der Beutel im Nu voll
function reichweite(l) {
  if (l === zustand.wunsch) return GREIFT.wunsch;
  if (l.gold) return GREIFT.gold;
  if (l.item.use) return GREIFT.use;
  return l.item.slot && !l.item.q ? 0 : GREIFT.sonst;
}

export function sammleEin() {
  for (const l of [...zustand.beute]) {
    const d = abstand(l, zustand.held);
    if (l.hold) {
      if (d > 1.3 || l === zustand.wunsch) l.hold = false;
      else continue;
    }
    if (d < reichweite(l)) nimm(l);
  }
}
