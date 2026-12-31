// Bewegung des Helden, Fluchtpunkte und Erholung.
import { vergeheRuck } from './treffer.js';
import { lasseTraenkeWirken } from './trank.js';
import { zustand } from './zustand.js';
import { werte } from './werte.js';
import { istBoden } from './karte.js';
import { wegInDieNaehe } from './wegsuche.js';

const TEMPO = 3.4; // Felder je Sekunde

// Der Punkt in gerader Linie bis weite Felder, der am weitesten von allen Gegnern entfernt ist
export function fluchtpunkt(von, gegner, weite) {
  let bester = { x: von.x, y: von.y, gut: -1 };
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * 2 * Math.PI;
    let l = 0;
    while (l < weite && istBoden(von.x + Math.cos(a) * (l + 0.5), von.y + Math.sin(a) * (l + 0.5))) l += 0.25;
    const p = { x: von.x + Math.cos(a) * l, y: von.y + Math.sin(a) * l };
    const gut = Math.min(20, ...gegner.map((m) => Math.hypot(m.x - p.x, m.y - p.y))) + l * 0.1;
    if (gut > bester.gut) bester = { ...p, gut };
  }
  return { x: bester.x, y: bester.y };
}

export function bewegeHeld(dt) {
  const { held, pfad } = zustand;
  held.langsam -= dt;
  held.fest -= dt;
  held.hit -= dt;
  vergeheRuck(held, dt);
  held.standfest -= dt;
  if (held.fest > 0 || held.schlaegt) return;
  let strecke = TEMPO * (1 + werte().boni.tempo / 100) * (held.langsam > 0 ? 0.5 : 1) * dt;
  // Was an einem Wegpunkt übrig bleibt, geht gleich in die nächste Richtung weiter, sonst ruckelt es an jeder Ecke
  while (pfad.length && strecke > 0) {
    const [px, py] = pfad[0];
    const l = Math.hypot(px - held.x, py - held.y);
    if (l > strecke) {
      held.x += ((px - held.x) / l) * strecke;
      held.y += ((py - held.y) / l) * strecke;
      return;
    }
    Object.assign(held, { x: px, y: py });
    strecke -= l;
    pfad.shift();
  }
}

const NEU_SUCHEN = 0.2; // Sekunden
let seitSuche = 0;

// Läuft dem angegriffenen Gegner nach, auch wenn er sich bewegt
export function verfolge(dt) {
  const { held, ziel } = zustand;
  seitSuche += dt;
  if (!ziel || held.schlaegt || seitSuche < NEU_SUCHEN) return;
  seitSuche = 0;
  zustand.pfad = wegInDieNaehe(held, ziel.x, ziel.y);
}

export function erhole(dt) {
  const w = werte();
  zustand.mana = Math.min(w.maxMana, zustand.mana + (4 + w.boni.manaquell) * dt);
  zustand.leben = Math.min(w.maxLeben, zustand.leben + (1 + w.boni.heilt) * dt);
  lasseTraenkeWirken(dt);
}
