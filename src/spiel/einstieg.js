// Die ersten fünf Minuten: was der Spieler schon getan hat und worauf ihn die Hand als Nächstes zeigt. Bilder in ui/einstieg.js.
import { zustand } from './zustand.js';
import { karte } from './karte.js';
import { offeneAusgaenge } from './level.js';
import { naechsterGegner } from './ziele.js';
import { bannziel } from './bannen.js';
import { urteil } from './vergleich.js';
import { erzeuge, faelltBei } from './gegenstand.js';
import { weg } from './wegsuche.js';
import { wirf } from './beute.js';
import { werte } from './werte.js';
import { leiste } from './leiste.js';
import { abstand } from '../kern/mathe.js';
import { GRUND } from '../daten/gegenstaende.js';
import { bei } from '../kern/ereignisse.js';

const NAH = 6; // Felder
const WENIG = 0.6; // Anteil des Lebens, ab dem ein Trank hilft
const ETAPPE = 2.6; // Felder, so weit voraus sieht man auch auf dem Telefon
const LAUFEN = 1.2; // so viele Felder weit, dann hat er es verstanden

const inBeutel = (gut) => zustand.beutel.find(gut);
const inRuhe = () => !naechsterGegner(NAH);
const naechsteBeute = () =>
  zustand.beute.filter((l) => l.item?.slot && abstand(l, zustand.held) < NAH).sort((a, b) => b.item.q - a.item.q)[0];

// Das Dringendste zuerst. wo(): Ort in der Welt { x, y } oder Knopf { knopf }, sonst null, solange es nicht passt
const SCHRITTE = [
  {
    id: 'trank',
    wort: 'Trink',
    wo: () => zustand.leben < werte().maxLeben * WENIG && inBeutel((i) => i.use === 'heal') && { knopf: 'trank' },
  },
  { id: 'bann', wort: 'Banne es', wo: () => !zustand.bann && bannziel() && { knopf: 'bannen' } },
  { id: 'gefallen', wort: 'Tippe es an', wo: () => naechsterGegner(NAH) },
  { id: 'zauber', wort: 'Stärkerer Schlag', wo: () => !inRuhe() && leiste().length > 1 && { knopf: 'platz' } },
  { id: 'fund', wort: 'Heb es auf', wo: () => inRuhe() && naechsteBeute() },
  { id: 'anlegen', wort: 'Leg es an', wo: () => inRuhe() && inBeutel((i) => urteil(i) > 0) && { knopf: 'beutel' } },
  { id: 'laufen', wort: 'Tippe auf den Boden', wo: () => vorDenFuessen() },
  { id: 'hinaus', wort: 'Hinaus in die Marsch', wo: () => karte.sicher && ausgang() },
];

// Ein Stück auf dem Weg dorthin, falls das Ziel selbst nicht im Bild ist
export function etappe(ziel) {
  let von = zustand.held;
  let rest = ETAPPE;
  for (const [x, y] of weg(von, ziel.x, ziel.y)) {
    const l = abstand(von, { x, y });
    if (l > rest) return { x: von.x + ((x - von.x) * rest) / l, y: von.y + ((y - von.y) * rest) / l };
    rest -= l;
    von = { x, y };
  }
  return ziel;
}

const ausgang = () => {
  const [x, y] = offeneAusgaenge().find((a) => !a.portal).ort;
  return { x, y };
};

function vorDenFuessen() {
  const { held } = zustand;
  zustand.einstieg.anfang ??= { x: held.x, y: held.y };
  const { x, y } = zustand.einstieg.anfang;
  return { x: x + 1.6, y: y - 1.6 };
}

export const beginneEinstieg = () => (zustand.einstieg = { gelernt: new Set() });

export function lerne(id) {
  zustand.einstieg?.gelernt.add(id);
}

// Worauf die Hand gerade zeigt: { id, wort, x, y } oder { id, wort, knopf }, sonst null
export function naechsterSchritt() {
  const e = zustand.einstieg;
  if (!e || zustand.pause || zustand.tot || zustand.uebergang) return null;
  if (e.anfang && abstand(e.anfang, zustand.held) > LAUFEN) lerne('laufen');
  if (!karte.sicher) lerne('hinaus');
  for (const { id, wort, wo } of SCHRITTE) {
    if (e.gelernt.has(id)) continue;
    const ort = wo();
    if (ort) return { id, wort, ...(ort.knopf ? ort : { x: ort.x, y: ort.y }) };
  }
  if (e.gelernt.size === SCHRITTE.length) zustand.einstieg = null;
  return null;
}

// Der allererste Gegner lässt ein magisches Stück fallen, das der Held sofort brauchen kann
function schenke(m) {
  if (!zustand.einstieg || zustand.einstieg.gelernt.has('gefallen')) return;
  const frei = Object.keys(GRUND).filter((a) => {
    const g = GRUND[a];
    return g.slot && g.slot !== 'weapon' && faelltBei(g, 1) && !zustand.angelegt[g.slot] && g.def;
  });
  if (frei.length) wirf(m.x, m.y, erzeuge(frei[Math.floor(Math.random() * frei.length)], 1, 1), m);
}

export function starteEinstieg() {
  bei('gefallen', (m) => (schenke(m), lerne('gefallen')));
  bei('getrunken', () => lerne('trank'));
  bei('bann', () => lerne('bann'));
  bei('aufgehoben', (l) => l.item?.slot && lerne('fund'));
  bei('angelegt', () => lerne('anlegen'));
}
