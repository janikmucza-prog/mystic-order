// Wen der Held treffen kann: Sicht, Reichweite und die Flächen der Fähigkeiten.
import { zustand } from './zustand.js';
import { freieSicht } from './wegsuche.js';
import { istBoden } from './karte.js';
import { istVerborgen } from './verhalten/verzeichnis.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { abstand } from '../kern/mathe.js';

export const sichtbar = (radius) =>
  zustand.gegner
    .filter((m) => abstand(m, zustand.held) < radius && !istVerborgen(m, GEGNER[m.art]) && freieSicht(zustand.held, m))
    .sort((a, b) => abstand(a, zustand.held) - abstand(b, zustand.held));

export const naechsterGegner = (radius) => sichtbar(radius)[0] || null;

// Das angetippte Ziel, wenn es erreichbar ist, sonst der nächste sichtbare Gegner
export function zielIn(radius) {
  const alle = sichtbar(radius);
  return alle.includes(zustand.ziel) ? zustand.ziel : alle[0];
}

// Abstand des Helden zum Körper eines Gegners: große Gegner erreicht man schon an ihrem Rand
export const koerperabstand = (m) => abstand(m, zustand.held) - ((GEGNER[m.art].nah || 1) - 1);

// Steht das angetippte Ziel so, dass der Angriff trifft?
export const kannAngreifen = (f) =>
  !!zustand.ziel && (f.reichweite ? sichtbar(f.reichweite).includes(zustand.ziel) : koerperabstand(zustand.ziel) < 1.2);

export const imUmkreis = (ort, r) => zustand.gegner.filter((m) => abstand(m, ort) < r);

// Der letzte freie Punkt auf der Linie von a in Richtung b
export function endpunkt(a, b, laenge) {
  const l = abstand(a, b) || 1;
  const [dx, dy] = [(b.x - a.x) / l, (b.y - a.y) / l];
  let p = { x: a.x, y: a.y };
  for (let s = 0.2; s <= laenge; s += 0.2) {
    const q = { x: a.x + dx * s, y: a.y + dy * s };
    if (!istBoden(q.x, q.y)) break;
    p = q;
  }
  return p;
}

// Alle, die höchstens breite Felder neben der Strecke von a nach b stehen
export function aufLinie(a, b, breite) {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const ll = dx * dx + dy * dy || 1;
  return zustand.gegner.filter((m) => {
    const t = Math.max(0, Math.min(1, ((m.x - a.x) * dx + (m.y - a.y) * dy) / ll));
    return Math.hypot(m.x - a.x - dx * t, m.y - a.y - dy * t) < breite;
  });
}
