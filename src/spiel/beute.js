// Was am Boden liegt: fallen lassen und einsammeln.
import { zustand, sage } from './zustand.js';
import { zufallsGegenstand, besonderer, erzeuge } from './gegenstand.js';
import { BEUTEL_GROESSE } from './inventar.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { FARBE_GOLD, FARBE_SELTENHEIT } from '../daten/gegenstaende.js';
import { istBoden } from './karte.js';
import { wuerfle, abstand } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

export const lege = (x, y, it) => zustand.beute.push({ x, y, n: it.n, c: FARBE_SELTENHEIT[it.q], item: it });

export function lasseFallen(m) {
  const art = GEGNER[m.art];
  if (m.elite) return beschenke(m);
  if (Math.random() < (art.beuteChance ?? 1)) lege(m.x, m.y, zufallsGegenstand(art.bonusBeute));
  if (Math.random() >= art.goldChance) return;
  legeGold(m, wuerfle(5, art.beuteChance ? 18 : 45));
}

export function legeGold(m, gold) {
  const x = istBoden(m.x + 0.35, m.y) ? m.x + 0.35 : m.x;
  zustand.beute.push({ x, y: m.y, n: gold + ' Gold', c: FARBE_GOLD, gold });
}

// Elite-Gegner lassen immer mehrere gute Stücke fallen, eines davon ist oft selten
function beschenke(m) {
  const guete = [Math.random() < 0.5 ? 2 : 1, 1];
  guete.forEach((q, k) => {
    const [x, y] = [m.x - 0.4 + k * 0.2, m.y + 0.5 - k];
    lege(...(istBoden(x, y) ? [x, y] : [m.x, m.y]), besonderer(q));
  });
  lege(m.x, m.y, erzeuge('trank'));
  legeGold(m, Math.round(wuerfle(60, 110) * m.kraft));
}

function nimm(l) {
  if (l.gold) zustand.gold += l.gold;
  else {
    if (zustand.beutel.length >= BEUTEL_GROESSE) {
      if (!l.full) sage('Beutel voll');
      l.full = true;
      return;
    }
    zustand.beutel.push(l.item);
  }
  sage('+ ' + l.n);
  melde('aufgehoben', l);
  zustand.beute.splice(zustand.beute.indexOf(l), 1);
  if (zustand.wunsch === l) zustand.wunsch = null;
  melde('geaendert');
}

export function sammleEin() {
  for (const l of [...zustand.beute]) {
    const d = abstand(l, zustand.held);
    if (l.hold) {
      if (d > 1.3 || l === zustand.wunsch) l.hold = false;
      else continue;
    }
    if (d < (l === zustand.wunsch ? 1 : 0.8)) nimm(l);
  }
}
