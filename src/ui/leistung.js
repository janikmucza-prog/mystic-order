// Bilder je Sekunde anzeigen und unter Last messen, denn nur auf dem echten Gerät zeigt sich, ob das Spiel flüssig läuft.
import { zustand, neuerGegner } from '../spiel/zustand.js';
import { istBoden } from '../spiel/karte.js';
import { sicht } from '../grafik/sicht.js';
import { melde } from './einstellungen.js';

const GEGNER = 40;
const LAEUFT = 15; // Sekunden
const FEUER = 1.2; // Sekunden von einem Feuerring zum nächsten
const ARTEN = ['krustling', 'skelett', 'kobold', 'salzbrecher'];
const anzeige = document.getElementById('messer');
let zeiten = [];
let probe = null; // { seit, feuer, gegner: die vorher da waren, danach }
let vorher = 0;

// Mittel und langsamstes Zwanzigstel, in Bildern je Sekunde
function rechne(liste) {
  const s = [...liste].sort((a, b) => b - a);
  const langsam = s.slice(0, Math.max(1, Math.floor(s.length / 20)));
  const mittel = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  return { schnitt: Math.round(1000 / mittel(s)), tief: Math.round(1000 / mittel(langsam)) };
}

// Unverwundbar und harmlos, damit die Messung nichts verändert
function stelleMenge() {
  const { x, y } = zustand.held;
  const menge = [];
  for (let k = 0; menge.length < GEGNER && k < 2000; k++) {
    const [a, r] = [k * 2.4, 1.5 + (k % 60) / 12];
    const [i, j] = [x + Math.cos(a) * r, y + Math.sin(a) * r];
    if (!istBoden(i, j)) continue;
    const m = neuerGegner([i, j, ARTEN[k % ARTEN.length]]);
    menge.push(Object.assign(m, { hp: 1e9, max: 1e9, kraft: 0, wach: true, gerufen: true }));
  }
  return menge;
}

// danach({ schnitt, tief, feinheit }) bekommt das Ergebnis
export function starteProbe(danach) {
  probe = { seit: performance.now(), feuer: 0, gegner: zustand.gegner, danach };
  zustand.gegner = stelleMenge();
  zeiten = [];
}

function beendeProbe() {
  const { gegner, danach } = probe;
  probe = null;
  Object.assign(zustand, { gegner, ziel: null });
  danach({ ...rechne(zeiten), feinheit: sicht.feinheit });
}

function belaste(jetzt) {
  const seit = (jetzt - probe.seit) / 1000;
  if (seit > probe.feuer) {
    probe.feuer = seit + FEUER;
    zustand.effekte.push({ k: 'feuer', x: zustand.held.x, y: zustand.held.y, t: 0 });
  }
  if (seit > LAEUFT) beendeProbe();
}

// Je Bild aufgerufen
export function missBild(jetzt) {
  if (vorher) zeiten.push(jetzt - vorher);
  vorher = jetzt;
  if (probe) return belaste(jetzt);
  if (zeiten.length < 60) return;
  if (!anzeige.hidden) {
    const { schnitt, tief } = rechne(zeiten);
    anzeige.textContent = `${schnitt} Bilder/s · tief ${tief}`;
  }
  zeiten = [];
}

export const starteMesser = () => melde('messer', false, (an) => (anzeige.hidden = !an));
