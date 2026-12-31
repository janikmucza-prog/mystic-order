// Verhalten der Monster: aufwachen, heranlaufen, ankündigen, zuschlagen, schießen, fliehen.
import daten from '../../data/monster.json';
import { trifftHeld, verletzeMonster } from '../combat/treffer';
import { abstand } from '../core/mathe';
import { artVon } from '../entities/monster';
import type { Monster, Spielstand } from '../entities/typen';
import { findeWeg, sichtfrei } from '../mapgen/weg';
import { draenge } from './draengen';
import { folge } from './laufen';

interface Angriff {
  reichweite: number;
  ausholen: number;
  pause: number;
  flaeche?: number;
  geschoss?: number;
  flieht?: number;
}

function schlageZu(s: Spielstand, m: Monster, a: Angriff): void {
  if (a.geschoss) {
    const dx = m.angriffsPunkt.x - m.x,
      dy = m.angriffsPunkt.y - m.y;
    const l = Math.hypot(dx, dy) || 1;
    s.geschosse.push({
      x: m.x,
      y: m.y,
      vx: m.x,
      vy: m.y,
      dx: (dx / l) * a.geschoss,
      dy: (dy / l) * a.geschoss,
      rest: (a.reichweite + 1) / a.geschoss,
      von: m,
    });
  } else if (a.flaeche) {
    // Der schwere Schlag trifft die angekündigte Stelle: Weglaufen hilft.
    s.effekte.push({ art: 'staub', ...m.angriffsPunkt, t: 0 });
    if (abstand(s.held, m.angriffsPunkt) <= a.flaeche) trifftHeld(s, m);
  } else if (abstand(s.held, m) <= a.reichweite + 0.3) trifftHeld(s, m);
}

function laufeZu(s: Spielstand, m: Monster, ziel: { x: number; y: number }, tempo: number, dt: number): void {
  // Wege nur ab und zu neu suchen, versetzt je Monster
  if (!m.pfad.length || s.zufall.chance(dt * 2)) m.pfad = findeWeg(s.karte, m, ziel);
  folge(m, tempo, dt);
}

function fliehe(s: Spielstand, m: Monster, tempo: number, dt: number): boolean {
  const l = abstand(m, s.held) || 1;
  const x = m.x + ((m.x - s.held.x) / l) * tempo * dt;
  const y = m.y + ((m.y - s.held.y) / l) * tempo * dt;
  if (!s.karte.frei(Math.floor(x), Math.floor(y))) return false;
  m.blick = Math.atan2(x - m.x, y - m.y);
  Object.assign(m, { x, y, pfad: [] });
  return true;
}

function handle(s: Spielstand, m: Monster, dt: number): void {
  const art = artVon(m);
  const a: Angriff = art.angriff;
  const d = abstand(m, s.held);
  if (!m.wach) m.wach = d < daten.weckRadius && !s.tot;
  if (!m.wach || s.tot) return;
  if (m.ausholen > 0) {
    m.ausholen -= dt;
    if (m.ausholen <= 0) schlageZu(s, m, a);
    return;
  }
  if (a.flieht && d < a.flieht && m.pause > 0 && fliehe(s, m, art.tempo, dt)) return;
  if (d <= a.reichweite && (!a.geschoss || sichtfrei(s.karte, m, s.held, 0.1))) {
    m.pfad = [];
    m.blick = Math.atan2(s.held.x - m.x, s.held.y - m.y);
    if (m.pause > 0) return;
    m.ausholen = a.ausholen;
    m.pause = a.pause;
    m.angriffsPunkt = { x: s.held.x, y: s.held.y };
  } else if (d > daten.weckRadius * 2) {
    m.wach = false;
    m.pfad = [];
  } else laufeZu(s, m, s.held, art.tempo, dt);
}

export function bewegeMonster(s: Spielstand, dt: number): void {
  for (const m of [...s.monster]) {
    m.vx = m.x;
    m.vy = m.y;
    m.pause -= dt;
    m.blitzt -= dt;
    if (m.brand) {
      m.brand.rest -= dt;
      verletzeMonster(s, m, m.brand.proSekunde * dt);
      if (m.brand.rest <= 0) m.brand = null;
    }
    if (m.leben <= 0) continue;
    if (m.starr > 0) {
      m.starr -= dt;
      m.ausholen = 0;
      continue;
    }
    handle(s, m, dt);
  }
  draenge(s);
}

export function bewegeGeschosse(s: Spielstand, dt: number): void {
  for (const g of s.geschosse) {
    g.vx = g.x;
    g.vy = g.y;
    g.x += g.dx * dt;
    g.y += g.dy * dt;
    g.rest -= dt;
    if (!s.karte.frei(Math.floor(g.x), Math.floor(g.y))) g.rest = 0;
    else if (abstand(g, s.held) < 0.45) {
      trifftHeld(s, g.von);
      g.rest = 0;
    }
  }
  s.geschosse = s.geschosse.filter((g) => g.rest > 0);
}
