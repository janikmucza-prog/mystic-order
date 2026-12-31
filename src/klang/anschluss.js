// Verbindet, was die Spiellogik meldet, mit den Klängen. Hier steht, wann etwas zu hören ist, nicht wie es klingt.
import { zustand } from '../spiel/zustand.js';
import { karte } from '../spiel/karte.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { bei } from '../kern/ereignisse.js';
import { abstand } from '../kern/mathe.js';
import { spiele, starteAusgabe } from './ausgabe.js';
import { GERAEUSCHE } from './geraeusche.js';
import { TREFFER } from './stoffe.js';
import { STIMMEN } from './stimmen.js';
import { PEGEL } from './pegel.js';
import { lausche } from './hintergrund.js';

const VORLAUF = 0.13; // so lange vor dem Treffer beginnt das Zischen der Waffe
const HOERWEITE = 11; // Felder
const SCHRITT = 0.85; // Felder von Tritt zu Tritt
const MITTELGROSS = 115; // Bildpunkte, Größe mit unveränderter Stimme

const spieleGeraeusch = (name, wert, o) =>
  GERAEUSCHE[name] && spiele(name, (k) => GERAEUSCHE[name](k, wert), { ...o, laut: PEGEL.geraeusche[name] });
const naehe = (m) => Math.max(0, 1 - abstand(m, zustand.held) / HOERWEITE);

// Große Wesen klingen tiefer, und kein Laut gleicht genau dem vorigen
function stimme(m, tod) {
  const { stimme: art, hoehe } = GEGNER[m.art];
  const hoch = Math.sqrt(MITTELGROSS / hoehe) * (0.92 + Math.random() * 0.16);
  spiele(`stimme-${m.art}-${tod}`, (k) => STIMMEN[art](k, { hoch, tod }), {
    laut: naehe(m) * (tod ? 1 : 0.6) * PEGEL.stimmen[art],
  });
}

let strecke = 0;
let vorher = null;

// Je Bild aufgerufen: Tritte nach der gelaufenen Strecke
export function hoereSchritte() {
  const { x, y } = zustand.held;
  const weite = vorher ? Math.hypot(x - vorher.x, y - vorher.y) : 0;
  vorher = { x, y };
  if (weite < 1) strecke += weite; // größere Sprünge sind Levelwechsel oder Zauber
  if (strecke < SCHRITT) return;
  strecke = 0;
  spieleGeraeusch('schritt', karte.thema === 'dorf');
}

// Je Bild aufgerufen: was am Ort im Hintergrund zu hören ist
export const hoereOrt = (jetzt) => lausche(karte.thema, jetzt);

export function starteKlang() {
  starteAusgabe();
  bei('schlag', ({ nah, bis }) => nah && spieleGeraeusch('schwung', null, { spaeter: Math.max(0, bis - VORLAUF) }));
  bei('schuss', (art) => spieleGeraeusch(art));
  bei('zauber', (art) => spieleGeraeusch(art));
  bei('treffer', ({ m, wucht }) => {
    const { stoff } = GEGNER[m.art];
    spiele('treffer-' + stoff, (k) => TREFFER[stoff](k, wucht), {
      laut: (0.65 + wucht * 0.5) * PEGEL.treffer[stoff],
    });
  });
  bei('gefallen', (m) => stimme(m, true));
  bei('gegnerschlag', (m) => stimme(m, false));
  bei('getroffen', (wucht) => spieleGeraeusch('getroffen', wucht));
  bei('tod', () => spieleGeraeusch('tod'));
  bei('stufe', () => spieleGeraeusch('stufe'));
  bei('aufgehoben', (l) => spieleGeraeusch(l.gold ? 'gold' : 'fund'));
  bei('schatz', () => spieleGeraeusch('schatz'));
  bei('getrunken', () => spieleGeraeusch('trank'));
  bei('portal', () => karte.sicher || spieleGeraeusch('portal'));
}
