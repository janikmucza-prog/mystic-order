// Gegner stehen nicht ineinander: wer zu nah ist, weicht sanft aus.
import { artVon } from '../entities/monster';
import type { Monster, Spielstand } from '../entities/typen';

function schiebe(s: Spielstand, m: Monster, dx: number, dy: number): void {
  if (!s.karte.frei(Math.floor(m.x + dx), Math.floor(m.y + dy))) return;
  m.x += dx;
  m.y += dy;
}

export function draenge(s: Spielstand): void {
  const wach = s.monster.filter((m) => m.wach);
  for (let i = 0; i < wach.length; i++)
    for (let j = i + 1; j < wach.length; j++) {
      const a = wach[i],
        b = wach[j];
      const platz = (artVon(a).breite + artVon(b).breite) / 2;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      if (Math.abs(dx) >= platz || Math.abs(dy) >= platz) continue;
      const d = Math.hypot(dx, dy);
      if (d >= platz) continue;
      // Genau übereinander: feste Richtung aus den Nummern, ohne Zufall
      const nx = d ? dx / d : Math.cos(a.id),
        ny = d ? dy / d : Math.sin(a.id);
      const weg = Math.min(0.08, (platz - d) / 2);
      schiebe(s, a, -nx * weg, -ny * weg);
      schiebe(s, b, nx * weg, ny * weg);
    }
}
