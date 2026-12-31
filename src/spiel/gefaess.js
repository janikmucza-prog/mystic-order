// Das Gefäß mit den gebundenen Wesen: rufen, befehlen, heimholen, freilassen.
// Wer dient, sammelt Groll. Er macht stärker, doch wer zu viel davon hat, reißt sich los und wendet sich gegen den Helden.
import { zustand, neuerGegner, sage } from './zustand.js';
import { karte, istBoden } from './karte.js';
import { werte, staerkeVon } from './werte.js';
import { schade } from './kampf.js';
import { stelle } from './diener.js';
import { TUE } from './taten.js';
import { dankVon } from './gaben.js';
import { WESEN, GEFAESSE, KETTE, RUFNAMEN } from '../daten/wesen.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { wuerfle } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

export const PLAETZE = 3;
const GROLL = { anfang: 15, wieder: 45, kampf: 0.9, wache: 0.15, rast: -0.7, tat: 13, gefallen: 18, freude: -35 };
const RUHE = 14; // Sekunden, die ein gefallenes Wesen im Gefäß braucht
const PAUSE = 7; // Sekunden zwischen zwei Taten
const ZORN = 0.6; // so viel mehr Schaden macht es bei vollem Groll
const LOSGERISSEN = 1.25; // so viel stärker ist es, wenn es sich befreit hat

export const gefaess = () => GEFAESSE[zustand.klasse] || KETTE;
export const istVoll = () => zustand.gebunden.length >= PLAETZE;
export const begleiter = () => zustand.gebunden[zustand.begleiter] ?? null;
export const gestalt = (w) => zustand.diener.find((d) => d.wesen === w);

const grolle = (w, menge) => (w.groll = Math.max(0, Math.min(100, w.groll + menge)));

// m: der gebannte Gegner. War er schon einmal gebunden, kommt dasselbe Wesen zurück, und es hat nichts vergessen
export function nimmGefangen(m) {
  const frei = RUFNAMEN.filter((n) => !zustand.gebunden.some((w) => w.name === n));
  const w = m.wesen ?? {
    art: m.art,
    name: m.elite?.name ?? frei[wuerfle(0, frei.length - 1)],
    grad: karte.grad,
    elite: m.elite ?? null,
  };
  Object.assign(w, { groll: m.wesen ? GROLL.wieder : GROLL.anfang, ruhe: 0, pause: 0, draussen: false });
  zustand.gebunden.push(w);
  if (!begleiter() || !begleiter().draussen) zustand.begleiter = zustand.gebunden.length - 1;
  melde('gebunden', w);
  melde('geaendert');
}

function rufe(w) {
  if (karte.sicher) return sage('Hier fürchten sich die Leute vor ihm');
  if (w.ruhe > 0) return sage(`${w.name} ruht noch`);
  const art = GEGNER[w.art];
  const held = werte();
  const mehr = (1 + held.boni.diener / 100) * (w.elite ? 1.3 : 1);
  const mitte = ([von, bis]) => (von + bis) / 2;
  const wurf = () => Math.max(mitte(held.dmg), mitte(held.zauber)) * 0.6 * mehr * (1 + (w.groll / 100) * ZORN);
  stelle(
    {
      art: w.art,
      gruppe: 'wesen',
      wesen: w,
      name: w.name,
      hoehe: art.hoehe * (w.elite ? 1.2 : 1),
      tempo: Math.max(2.4, art.tempo * 1.4),
      leben: Math.round(held.maxLeben * (0.6 + Math.min(1, art.leben / 60) * 0.6) * mehr),
      dauer: Infinity,
      fern: art.wurf,
      wurf,
      trifft: schade,
    },
    1,
  );
  w.draussen = true;
  melde('gerufen', w);
  melde('geaendert');
}

export function holeHeim(w) {
  zustand.diener = zustand.diener.filter((d) => d.wesen !== w);
  w.draussen = false;
  melde('geaendert');
}

// Der eine Knopf am Daumen: ruft den Begleiter, und wenn er da ist, gibt er ihm seinen Befehl. Zurück kommt, ob etwas geschah
export function befiehl() {
  const w = begleiter();
  if (!w || zustand.tot || zustand.pause) return false;
  const d = gestalt(w);
  if (!d) return !!rufe(w);
  if (w.pause > 0) return false;
  if (!TUE[WESEN[w.art].tat](d, d.wurf)) return !!sage('Kein Gegner in seiner Nähe');
  w.pause = PAUSE;
  grolle(w, GROLL.tat);
  melde('befehl', w);
  return true;
}

export function waehle(w) {
  for (const o of zustand.gebunden) if (o !== w && o.draussen) holeHeim(o);
  zustand.begleiter = zustand.gebunden.indexOf(w);
  melde('geaendert');
}

function entferne(w) {
  const vorher = begleiter();
  if (w.draussen) holeHeim(w);
  zustand.gebunden = zustand.gebunden.filter((o) => o !== w);
  zustand.begleiter = Math.max(0, zustand.gebunden.indexOf(vorher));
}

// Die anderen sehen, dass man Wort hält, und grollen weniger. Beim ersten Mal je Art bleibt ein Teil der Gabe für immer
export function lasseFrei(w) {
  entferne(w);
  zustand.gebunden.forEach((o) => grolle(o, GROLL.freude));
  const neu = !zustand.befreit.has(w.art);
  zustand.befreit.add(w.art);
  melde('befreit', { w, neu, dank: dankVon(w.art) });
  melde('geaendert');
}

function reisseLos(w) {
  const d = gestalt(w);
  entferne(w);
  const [x, y] = istBoden(d.x, d.y) ? [d.x, d.y] : [zustand.held.x, zustand.held.y];
  const m = neuerGegner([x, y, w.art, w.elite], staerkeVon(karte.grad) * LOSGERISSEN);
  zustand.gegner.push(Object.assign(m, { wesen: w, wach: true }));
  zustand.effekte.push({ k: 'bruch', x, y, t: 0 });
  melde('losgerissen', w);
  melde('geaendert');
}

export function rechneGefaess(dt) {
  for (const w of [...zustand.gebunden]) {
    w.ruhe = Math.max(0, w.ruhe - dt);
    w.pause = Math.max(0, w.pause - dt);
    const d = gestalt(w);
    if (w.draussen && !d) {
      Object.assign(w, { draussen: false, ruhe: RUHE });
      grolle(w, GROLL.gefallen);
      melde('geaendert');
    }
    grolle(w, dt * (!d ? GROLL.rast : d.ziel ? GROLL.kampf : GROLL.wache));
    if (d && karte.sicher) holeHeim(w);
    else if (d && w.groll >= 100) reisseLos(w);
  }
}
