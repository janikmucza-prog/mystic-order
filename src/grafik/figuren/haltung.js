// Leitet aus der Bewegung einer Figur ab, wohin sie schaut, wie weit sie im Schritt ist und ob sie gerade zuschlägt.
import { zustand } from '../../spiel/zustand.js';
import { blickseite, schrittweite } from './gemalt.js';
import { GANG } from './gang.js';
import { ISO_B } from '../../kern/leinwand.js';

const FELD = ISO_B * Math.SQRT1_2; // Bildpunkte je Feld
const gemerkt = new WeakMap(); // Figur -> letzte Haltung

function wohin(o, istHeld, dx, dy, laeuft) {
  const { held } = zustand;
  const ziel = o.diener ? o.ziel : zustand.ziel;
  istHeld ||= !!o.diener; // Diener schauen wie der Held auf ihr eigenes Ziel
  if (istHeld && o.atk > 0 && ziel) return [ziel.x - o.x, ziel.y - o.y];
  if (laeuft) return [dx, dy];
  if (istHeld) return ziel ? [ziel.x - o.x, ziel.y - o.y] : null;
  return Math.hypot(held.x - o.x, held.y - o.y) < 6 ? [held.x - o.x, held.y - o.y] : null;
}

// Anteil des Schlags, der nach dem Treffer noch bleibt: 1 im Augenblick des Treffers, 0 am Ende
const nachschwung = (o) => (o.schlaegt ? Math.max(0, Math.min(1, o.atk / (o.schlaegt / 2))) : 1);

// Neigung nach vorn: beim Ausholen zurück, im Treffer nach vorn, beim Taumeln nach hinten.
// Von hinten gibt es kein Angriffsbild, dort trägt die Neigung den ganzen Schlag.
function neige(o, schlaegt, holtAus, weg) {
  if (o.taumelt > 0) return -0.16;
  if (o.zuckt > 0) return -0.09;
  if (holtAus) return weg ? -0.14 : -0.1;
  return schlaegt ? 0.2 * nachschwung(o) : 0;
}

// Bildpunkte, die sich die Figur in Blickrichtung schiebt
const wucht = (o, schlaegt, holtAus) => (holtAus ? -4 : schlaegt ? 11 * nachschwung(o) : 0);

export function haltung(o, istHeld, figur, t) {
  const b = gemerkt.get(o) || {
    x: o.x,
    y: o.y,
    strecke: 0,
    lauf: 0,
    rechts: true,
    weg: false,
    versatz: (o.x * 7.3 + o.y * 3.7) % 1,
  };
  const [dx, dy] = [o.x - b.x, o.y - b.y];
  const weite = Math.hypot(dx, dy);
  const laeuft = weite > 0.001;
  if (weite < 1) b.strecke += weite; // größere Sprünge sind Levelwechsel oder Zauber
  b.lauf += ((laeuft ? 1 : 0) - b.lauf) * 0.25;
  const w = wohin(o, istHeld, dx, dy, laeuft);
  if (w) {
    const quer = w[0] - w[1]; // Bildschirm: rechts positiv
    const tief = w[0] + w[1]; // Bildschirm: unten positiv
    if (Math.abs(quer) > 0.12 * Math.abs(tief)) b.rechts = quer > 0;
    if (Math.abs(tief) > 0.12 * Math.abs(quer)) b.weg = tief < 0;
  }
  Object.assign(b, { x: o.x, y: o.y });
  gemerkt.set(o, b);

  const schlaegt = o.atk > 0;
  const holtAus = !!o.hieb;
  const blick = blickseite(figur.bild);
  // Der Fuß am Boden bleibt liegen: so viel Strecke, wie die Figur in ihrer Größe je Doppelschritt schafft
  const runden = (b.strecke * FELD) / (schrittweite(figur.bild) * figur.hoehe) + b.versatz;
  const gang = GANG[figur.gang]({ runden, t: t + b.versatz * 9 });
  // Das Schlagbild zeigt die erhobene Waffe, gehört also vor den Treffer
  const ansicht = b.weg ? 'hinten' : schlaegt && (holtAus || !o.schlaegt) ? 'schlag' : 'vorn';
  return {
    ansicht,
    gespiegelt: b.rechts !== blick > 0,
    hub: (gang.schwebe || 0) + (o.sprung ? Math.sin(o.sprung.t * Math.PI) * 46 : 0),
    neigung: neige(o, schlaegt, holtAus, b.weg) * blick,
    phase: !schlaegt && (gang.immer || b.lauf > 0.3) ? gang.phase : null,
    atem: 1 + Math.sin(t * 2.2 + b.strecke) * 0.008 * (1 - b.lauf) + (gang.puls || 0),
    vor: [(b.rechts ? 1 : -1) * wucht(o, schlaegt, holtAus), wucht(o, schlaegt, holtAus) * (b.weg ? -0.5 : 0.5)],
  };
}
