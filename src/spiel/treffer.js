// Was ein Treffer auslöst: Gegner zucken und spritzen, bei harten Treffern taumeln sie und verlieren ihren Schlag. Der Held stockt nur bei harten.
import { zustand } from './zustand.js';
import { istBoden } from './karte.js';
import { brichAb } from './schlag.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { melde } from '../kern/ereignisse.js';

const HART = 1 / 12; // Anteil des vollen Lebens, ab dem ein Treffer erschüttert
const SPUERBAR = 1 / 40; // darunter (Wasser, Sole) gibt es kein Aufblitzen
const TAUMELN = 0.26; // Sekunden
const WEITE = 0.12; // Felder, die er dabei zurückweicht
const ZUCKEN = 0.13; // Sekunden Stillstand bei jedem Treffer, der Schlag geht danach weiter
const VOLLE_WUCHT = 1 / 3; // Anteil des vollen Lebens, ab dem es nicht mehr heftiger spritzt
const PAUSE = 1.1; // so lange danach steht die Figur fest, sonst käme sie nie zum Zug
const STANDHAFT = ['boss', 'herz', 'nest'];

export function erschuettere(m, menge, von) {
  const [dx, dy] = [m.x - von.x, m.y - von.y];
  const l = Math.hypot(dx, dy) || 1;
  const { stoff, hoehe, verhalten } = GEGNER[m.art];
  const wucht = Math.min(1, menge / (m.max * VOLLE_WUCHT));
  const saat = Math.floor(Math.random() * 1000);
  zustand.effekte.push({ k: 'spritzer', x: m.x, y: m.y, t: 0, stoff, wucht, hoehe, von: [dx / l, dy / l], saat });
  melde('treffer', { m, wucht });
  if (STANDHAFT.includes(verhalten) || m.sprung) return;
  m.zuckt = ZUCKEN;
  if (menge < m.max * HART || m.standfest > 0) return;
  const v = WEITE / TAUMELN / l;
  Object.assign(brichAb(m), {
    taumelt: TAUMELN,
    standfest: TAUMELN + PAUSE,
    stoss: [dx * v, dy * v],
  });
}

// Gibt zurück, ob der Gegner noch zuckt oder taumelt
export function taumle(m, dt) {
  m.standfest -= dt;
  m.zuckt -= dt;
  if (!(m.taumelt > 0)) return m.zuckt > 0;
  m.taumelt -= dt;
  const [x, y] = [m.x + m.stoss[0] * dt, m.y + m.stoss[1] * dt];
  if (istBoden(x, y)) Object.assign(m, { x, y });
  return true;
}

export function spuere(held, menge, maxLeben) {
  if (menge < maxLeben * SPUERBAR) return;
  held.hit = 0.18;
  melde('getroffen', Math.min(1, menge / (maxLeben * VOLLE_WUCHT)));
  if (menge < maxLeben * HART || held.standfest > 0) return;
  Object.assign(held, { fest: Math.max(held.fest, 0.14), standfest: PAUSE + 0.4 });
}
