// Leitet aus der Bewegung einer Figur ab, wohin sie schaut, wie weit sie im Schritt ist und ob sie gerade zuschlägt.
import { zustand } from '../../spiel/zustand.js';
import { blickseite, schrittweite } from './gemalt.js';
import { GANG } from './gang.js';
import { pose } from './pose.js';
import { wende } from './wende.js';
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

// Schritt und Tempo seit dem letzten Bild. lauf springt schnell um und schaltet das Schrittraster,
// schwung hinkt hinterher: aus dem Abstand der beiden wird das Vorlegen beim Antritt und das Abfangen beim Halt
function merke(o, b, t) {
  if (zustand.halt > 0) return { dx: 0, dy: 0, laeuft: b.lauf > 0.5, dt: 0 }; // Stillstand beim Einschlag
  const [dx, dy] = [o.x - b.x, o.y - b.y];
  const weite = Math.hypot(dx, dy);
  const laeuft = weite > 0.001;
  const dt = Math.min(0.1, Math.max(0, t - b.t));
  if (weite < 1) b.strecke += weite; // größere Sprünge sind Levelwechsel oder Zauber
  b.lauf += ((laeuft ? 1 : 0) - b.lauf) * 0.25;
  b.schwung += (b.lauf - b.schwung) * Math.min(1, dt * 7);
  Object.assign(b, { x: o.x, y: o.y, t });
  return { dx, dy, laeuft, dt };
}

const neu = (o, t) => ({
  x: o.x,
  y: o.y,
  t,
  strecke: 0,
  lauf: 0,
  schwung: 0,
  versatz: (o.x * 7.3 + o.y * 3.7) % 1,
});

export function haltung(o, istHeld, figur, t) {
  const b = gemerkt.get(o) || neu(o, t);
  gemerkt.set(o, b);
  const { dx, dy, laeuft, dt } = merke(o, b, t);
  // Taumelnde und Zuckende werden geschoben und behalten ihren Blick
  const geschoben = o.zuckt > 0 || o.taumelt > 0;
  const dreht = wende(b, geschoben ? null : wohin(o, istHeld, dx, dy, laeuft), dt, o.atk > 0);

  const blick = blickseite(figur.bild);
  // Der Fuß am Boden bleibt liegen: so viel Strecke, wie die Figur in ihrer Größe je Doppelschritt schafft
  const runden = (b.strecke * FELD) / (schrittweite(figur.bild) * figur.hoehe) + b.versatz;
  const gang = GANG[figur.gang]({ runden, t: t + b.versatz * 9 });
  // Wohin die Figur schaut: Anteil zur Seite und in die Tiefe des Bildes
  const vorn = [b.rechts ? 0.8 : -0.8, b.weg ? -0.6 : 0.6];
  const beine = figur.gang === 'laufen';
  const {
    ausgeholt,
    vor = 0,
    ...bieg
  } = pose(o, {
    vorn,
    richtung: b.richtung,
    lauf: b.lauf,
    antritt: b.lauf - b.schwung,
    ruht: beine ? 1 - b.lauf : 0,
    t: t + b.versatz * 20,
  });
  return {
    // Das Schlagbild zeigt die erhobene Waffe, von hinten gibt es keins
    ansicht: b.weg ? 'hinten' : ausgeholt ? 'schlag' : 'vorn',
    gespiegelt: b.rechts !== blick > 0,
    schmal: dreht,
    hub: (gang.schwebe || 0) + (o.sprung ? Math.sin(o.sprung.t * Math.PI) * 46 : 0),
    phase: !(o.atk > 0) && !geschoben && (gang.immer || b.lauf > 0.3) ? gang.phase : null,
    atem: 1 + (gang.puls || 0),
    bieg,
    vor: [vorn[0] * vor, (vorn[1] * vor) / 2],
  };
}
