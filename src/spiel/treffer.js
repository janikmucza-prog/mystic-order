// Was ein Treffer auslöst: Gegner werden zurückgerissen und spritzen, bei harten Treffern taumeln sie und verlieren ihren Schlag,
// der letzte wirft sie zu Boden. Der Held stockt nur bei harten.
import { zustand } from './zustand.js';
import { istBoden } from './karte.js';
import { brichAb } from './schlag.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { merkeEinschlag, bebe } from './wucht.js';
import { melde } from '../kern/ereignisse.js';

const HART = 1 / 12; // Anteil des vollen Lebens, ab dem ein Treffer erschüttert
const SPUERBAR = 1 / 40; // darunter (Wasser, Sole) gibt es kein Aufblitzen
const ZUCKEN = { dauer: 0.17, weite: 0.09 }; // Sekunden Stillstand und Felder zurück bei jedem Treffer, der Schlag geht danach weiter
const TAUMELN = { dauer: 0.34, weite: 0.26 };
const VOLLE_WUCHT = 1 / 3; // Anteil des vollen Lebens, ab dem es nicht mehr heftiger spritzt
const PAUSE = 1.1; // so lange danach steht die Figur fest, sonst käme sie nie zum Zug
const FLIEGT = [0.3, 0.6]; // Felder, die ein Gefallener fliegt: mindestens, bei voller Wucht dazu
const STANDHAFT = ['boss', 'herz', 'nest'];
const FRISCH = 0.06; // der Ruck beginnt mitten in der Bewegung, damit er schon im Stillstand des Hiebs zu sehen ist

const richtung = (von, zu) => {
  const [dx, dy] = [zu.x - von.x, zu.y - von.y];
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};

const reisse = (o, weg, kraft) => (o.ruck = { t: FRISCH, weg, kraft });

function spritze(m, wucht, weg) {
  const { stoff, hoehe } = GEGNER[m.art];
  const saat = Math.floor(Math.random() * 1000);
  zustand.effekte.push({ k: 'spritzer', x: m.x, y: m.y, t: 0, stoff, wucht, hoehe, von: weg, saat });
}

export function erschuettere(m, menge, von) {
  const weg = richtung(von, m);
  const wucht = Math.min(1, menge / (m.max * VOLLE_WUCHT));
  spritze(m, wucht, weg);
  merkeEinschlag(wucht, weg, m.hp <= 0);
  melde('treffer', { m, wucht });
  const standhaft = STANDHAFT.includes(GEGNER[m.art].verhalten);
  reisse(m, weg, standhaft ? 0.25 : 0.55 + wucht * 0.45);
  if (standhaft || m.sprung) return;
  m.zuckt = ZUCKEN.dauer;
  const hart = menge >= m.max * HART && !(m.standfest > 0);
  if (hart) Object.assign(brichAb(m), { taumelt: TAUMELN.dauer, standfest: TAUMELN.dauer + PAUSE });
  if (hart || !(m.taumelt > 0)) m.stoss = { weg, ...(hart ? TAUMELN : ZUCKEN) };
}

// Gibt zurück, ob der Gegner noch zuckt oder taumelt
export function taumle(m, dt) {
  vergeheRuck(m, dt);
  m.standfest -= dt;
  m.zuckt -= dt;
  m.taumelt -= dt;
  const rest = Math.max(m.zuckt, m.taumelt);
  if (!(rest > 0)) return false;
  // Der Stoß ist am Anfang am schnellsten und läuft aus
  const { weg, dauer, weite } = m.stoss;
  const s = (2 * weite * Math.min(1, rest / dauer) * dt) / dauer;
  const [x, y] = [m.x + weg[0] * s, m.y + weg[1] * s];
  if (istBoden(x, y) && !(m.fest > 0)) Object.assign(m, { x, y });
  return true;
}

export function vergeheRuck(o, dt) {
  if (o.ruck && (o.ruck.t += dt) > 0.6) o.ruck = null;
}

// Wohin ein Besiegter fällt: Ein frischer Treffer wirft ihn zurück, bis eine Wand kommt. Wer am Gift stirbt, sackt zusammen.
export function wirfNieder(m) {
  const { ruck } = m;
  const frisch = ruck?.t <= FRISCH;
  const weg = frisch ? ruck.weg : [0, 0];
  const wucht = frisch ? ruck.kraft : 0;
  if (frisch) spritze(m, 1.2 + wucht * 0.5, weg);
  let [x, y] = [m.x, m.y];
  for (let s = 0; s < FLIEGT[0] + FLIEGT[1] * wucht && frisch; s += 0.1) {
    const [nx, ny] = [x + weg[0] * 0.1, y + weg[1] * 0.1];
    if (!istBoden(nx, ny)) break;
    [x, y] = [nx, ny];
  }
  return { x, y, art: m.art, elite: m.elite, t: 0, her: [m.x, m.y], weg, wucht };
}

// von: der Gegner, der getroffen hat, oder nichts bei Gefahren des Ortes
export function spuere(held, menge, maxLeben, von) {
  if (menge < maxLeben * SPUERBAR) return;
  const wucht = Math.min(1, menge / (maxLeben * VOLLE_WUCHT));
  held.hit = 0.18;
  if (von) reisse(held, richtung(von, held), 0.3 + wucht * 0.5);
  melde('getroffen', wucht);
  if (menge < maxLeben * HART || held.standfest > 0) return;
  Object.assign(held, { fest: Math.max(held.fest, 0.14), standfest: PAUSE + 0.4 });
  bebe(1.5 + wucht * 2.5, held.ruck?.weg || [0, 1]);
}
