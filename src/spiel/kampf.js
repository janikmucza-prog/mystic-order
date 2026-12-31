// Schaden an Gegnern und am Helden, Erfahrung und Belohnung.
import { zustand, sage } from './zustand.js';
import { werte, heileGanz, noetigeErfahrung, haerteVon, FLUCH } from './werte.js';
import { karte } from './karte.js';
import { stirb } from './tod.js';
import { oeffneNaechste } from './flut.js';
import { erschuettere, spuere, wirfNieder } from './treffer.js';
import { lasseFallen } from './beute.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { zugVon, ERFAHRUNG } from './elite.js';
import { melde } from '../kern/ereignisse.js';

const BESONDERE = ['boss', 'herz'];
const LIEGEN = 24; // so viele Gefallene bleiben höchstens liegen

// Ein Teil des angerichteten Schadens wird zu Leben
function raube(menge) {
  const w = werte();
  if (w.boni.raub) zustand.leben = Math.min(w.maxLeben, zustand.leben + (menge * w.boni.raub) / 100);
}

const istEndgegner = (m) => BESONDERE.includes(GEGNER[m.art].verhalten);

// Nach einem großen Sieg hält die Welt kurz den Atem an
function feiere(m) {
  if (!m.elite && !istEndgegner(m)) return;
  zustand.zeitlupe = istEndgegner(m) ? 1.6 : 0.8;
  zustand.effekte.push({ k: 'sieg', x: m.x, y: m.y, t: 0, lang: 2.2 });
  melde('sieg', { name: m.elite?.name ?? GEGNER[m.art].name, ende: istEndgegner(m) });
}

// Der erste Sieg über einen Elite-Gegner oder Endgegner bringt einen Punkt für den Fähigkeitenbaum
function belohne(m) {
  const name = m.elite?.name ?? (istEndgegner(m) && m.art);
  const wer = name && (zustand.flut ? `${zustand.flut}-${name}` : name); // jede Flut belohnt noch einmal
  if (!wer || zustand.bezwungen.has(wer)) return;
  zustand.bezwungen.add(wer);
  zustand.koennenpunkte++;
  sage('Ein Fähigkeitspunkt!', 2.5);
}

// schleichend: Gift und Ähnliches, das niemanden taumeln lässt
export function schade(m, menge, schleichend = false) {
  if (m.hp <= 0 || zustand.bann?.m === m) return; // wer an der Kette hängt, ist nicht mehr zu treffen
  const s = Math.max(1, Math.round(menge * (m.fluch > 0 ? m.fluchkraft || FLUCH : 1) * (zugVon(m)?.panzer || 1)));
  if (!schleichend) raube(Math.min(s, m.hp));
  m.hp -= s;
  m.wach = true;
  m.hit = 0.25;
  zustand.texte.push({ x: m.x, y: m.y, s, t: 1 });
  if (!schleichend) erschuettere(m, s, zustand.held);
  if (m.hp <= 0) besiege(m);
}

// Der Kampf gegen m ist gewonnen. gebannt: er liegt nicht am Boden, sondern im Gefäß des Helden, siehe bannen.js
export function besiege(m, gebannt = false) {
  zustand.gegner.splice(zustand.gegner.indexOf(m), 1);
  if (!gebannt) melde('gefallen', m);
  belohne(m);
  if (GEGNER[m.art].verhalten === 'herz') oeffneNaechste();
  feiere(m);
  if (!m.gerufen && !m.wesen) lasseFallen(m);
  if (zustand.ziel === m) zustand.ziel = null;
  // Wer Beine hat, stürzt und bleibt liegen, alles andere zerstiebt
  if (gebannt) zustand.effekte.push({ k: 'klang', x: m.x, y: m.y, t: 0 });
  else if (GEGNER[m.art].gang !== 'laufen') zustand.effekte.push({ k: 'staub', x: m.x, y: m.y, t: 0 });
  else zustand.gefallene = [...zustand.gefallene, wirfNieder(m)].slice(-LIEGEN);
  gibErfahrung(Math.round(GEGNER[m.art].erfahrung * m.kraft * (m.elite ? ERFAHRUNG : 1)));
  melde('geaendert');
}

// Schaden am Helden, gibt den verlorenen Anteil seines vollen Lebens zurück. Ohne Leben fällt er, siehe spiel/tod.js
// von: der Gegner, der zugeschlagen hat, nah: mit der Hand und nicht aus der Ferne
export function verletzeHeld(menge, von = null, nah = false) {
  if (zustand.tot) return 0;
  const w = werte();
  if (von && Math.random() * 100 < w.boni.ausweichen) return 0;
  if (nah && w.boni.dornen) schade(von, (menge * w.boni.dornen) / 100, true);
  let s = menge * w.durchlass * haerteVon(karte.grad);
  const mana = Math.min(zustand.mana, (s * w.boni.manaschild) / 100);
  zustand.mana -= mana;
  s -= mana;
  zustand.leben = Math.max(0, zustand.leben - s);
  spuere(zustand.held, s, w.maxLeben, von);
  if (!zustand.leben) stirb();
  return s / w.maxLeben;
}

function gibErfahrung(menge) {
  zustand.erfahrung += menge;
  while (zustand.erfahrung >= noetigeErfahrung(zustand.stufe)) {
    zustand.erfahrung -= noetigeErfahrung(zustand.stufe);
    zustand.stufe++;
    zustand.punkte += 5;
    zustand.koennenpunkte++;
    heileGanz();
    zustand.effekte.push({ k: 'aufstieg', an: zustand.held, x: 0, y: 0, t: 0, lang: 3.2 });
    melde('stufe');
  }
}
