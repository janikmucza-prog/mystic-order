// Wegsuche, Sichtlinie und Bewegung des Helden.
import { zustand } from './zustand.js';
import { werte } from './werte.js';
import { istBoden } from './karte.js';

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
  return glaette(von, punkte);
}

// Lässt Wegpunkte aus, die man in gerader Linie überspringen kann, sonst liefe der Held in Treppenstufen
function glaette(von, punkte) {
  const kurz = [];
  let hier = von;
  for (let k = 0; k < punkte.length; k++) {
    const [x, y] = punkte[k + 1] ?? [];
    if (k + 1 < punkte.length && freieSicht(hier, { x, y })) continue;
    kurz.push(punkte[k]);
    hier = { x: punkte[k][0], y: punkte[k][1] };
  }
  return kurz;
}

// Liegt zwischen a und b nur Boden?
export function freieSicht(a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 5);
  for (let k = 1; k < n; k++) if (!istBoden(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n)) return false;
  return true;
}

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
  if (!pfad.length || held.fest > 0) return;
  const [px, py] = pfad[0];
  const dx = px - held.x;
  const dy = py - held.y;
  const l = Math.hypot(dx, dy);
  const s = 3.4 * (held.langsam > 0 ? 0.5 : 1) * dt;
  if (l <= s) {
    Object.assign(held, { x: px, y: py });
    pfad.shift();
  } else {
    held.x += (dx / l) * s;
    held.y += (dy / l) * s;
  }
}

export function erhole(dt) {
  const w = werte();
  zustand.mana = Math.min(w.maxMana, zustand.mana + 4 * dt);
  zustand.leben = Math.min(w.maxLeben, zustand.leben + dt);
}
