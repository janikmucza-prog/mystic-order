// Wegsuche, Bewegung von Held und Gegnern, Gegnerangriffe.
import { zustand } from './zustand.js';
import { werte } from './werte.js';
import { GEGNER } from '../daten/gegner.js';
import { istBoden } from '../daten/karte.js';

// Breitensuche über die Kacheln, Ergebnis sind Wegpunkte bis zum Ziel.
export function weg(von, tx, ty) {
  const s = [Math.floor(von.x), Math.floor(von.y)];
  const e = [Math.floor(tx), Math.floor(ty)];
  const vorher = { [s]: null };
  const offen = [s];
  while (offen.length) {
    const p = offen.shift();
    if (p + '' === e + '') break;
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const n = [p[0] + a, p[1] + b];
      if (istBoden(...n) && !(n + '' in vorher)) {
        vorher[n] = p;
        offen.push(n);
      }
    }
  }
  if (!(e + '' in vorher)) return [];
  const punkte = [[tx, ty]];
  for (let p = vorher[e]; p && vorher[p]; p = vorher[p]) punkte.unshift([p[0] + 0.5, p[1] + 0.5]);
  return punkte;
}

export function bewegeHeld(dt) {
  const { held, pfad } = zustand;
  if (!pfad.length) return;
  const [px, py] = pfad[0];
  const dx = px - held.x;
  const dy = py - held.y;
  const l = Math.hypot(dx, dy);
  const s = 3.4 * dt;
  if (l <= s) {
    Object.assign(held, { x: px, y: py });
    pfad.shift();
  } else {
    held.x += (dx / l) * s;
    held.y += (dy / l) * s;
  }
}

export function bewegeGegner(dt) {
  const { held } = zustand;
  const w = werte();
  for (const m of zustand.gegner) {
    m.hit -= dt;
    m.cold -= dt;
    const art = GEGNER[m.art];
    const dx = held.x - m.x;
    const dy = held.y - m.y;
    const l = Math.hypot(dx, dy);
    if (l < 4.5 && l > 1) {
      const s = art.tempo * (m.cold > 0 ? 0.3 : 1) * dt;
      if (istBoden(m.x + (dx / l) * s, m.y)) m.x += (dx / l) * s;
      if (istBoden(m.x, m.y + (dy / l) * s)) m.y += (dy / l) * s;
    } else if (l <= 1 && m.cold <= 0) {
      const treffer = art.schaden * dt * (1 - w.block / 100) * (60 / (60 + w.def));
      zustand.leben = Math.max(w.maxLeben * 0.1, zustand.leben - treffer);
    }
  }
}

export function erhole(dt) {
  const w = werte();
  zustand.mana = Math.min(w.maxMana, zustand.mana + 4 * dt);
  zustand.leben = Math.min(w.maxLeben, zustand.leben + dt);
}
