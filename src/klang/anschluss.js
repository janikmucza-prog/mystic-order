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

const FALLZEIT = 0.3; // so lange fliegt Beute, bis sie aufschlägt
const LAUT_JE_GUETE = [0.45, 0.8, 1.1, 1.5];

const spieleGeraeusch = (name, wert, { laut = 1, ...o } = {}) =>
  GERAEUSCHE[name] && spiele(name, (k) => GERAEUSCHE[name](k, wert), { ...o, laut: laut * PEGEL.geraeusche[name] });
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
  bei('sieg', ({ ende }) => spieleGeraeusch('sieg', ende));
  bei('bann', ({ dauer }) => spieleGeraeusch('kette', dauer));
  bei('gebunden', () => spieleGeraeusch('gebunden'));
  bei('losgerissen', () => spieleGeraeusch('losgerissen'));
  bei('befreit', () => spieleGeraeusch('befreit'));
  for (const ruf of ['gerufen', 'befehl']) bei(ruf, (w) => stimme({ ...zustand.held, art: w.art }, true));
  bei('steinwach', () => spieleGeraeusch('befreit'));
  // Durch Höhlen und Grüfte geht man zu Fuß, nur Tor und Stein singen
  bei('uebergang', (art) => {
    if (art !== 'gang') return spieleGeraeusch('portal');
    for (let k = 0; k < 4; k++) spieleGeraeusch('schritt', false, { spaeter: k * 0.32 });
  });
  bei('stufe', () => spieleGeraeusch('stufe'));
  bei('aufgehoben', (l) => spieleGeraeusch(l.gold ? 'gold' : 'fund'));
  // Fällt mehreres zugleich, klingt eines nach dem anderen
  bei('beute', ({ q, nr }) => spieleGeraeusch('beute', q, { spaeter: FALLZEIT + nr * 0.16, laut: LAUT_JE_GUETE[q] }));
  bei('schatz', () => spieleGeraeusch('schatz'));
  bei('getrunken', () => spieleGeraeusch('trank'));
  bei('portal', () => karte.sicher || spieleGeraeusch('portal'));
}
