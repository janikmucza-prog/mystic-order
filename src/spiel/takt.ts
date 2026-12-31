// Ein Logiktakt (25 je Sekunde): führt Befehl, Monster, Geschosse, Erholung und Beute aus.
import klassen from '../../data/klassen.json';
import gegenstaende from '../../data/gegenstaende.json';
import fertigkeiten from '../../data/fertigkeiten.json';
import { folge } from '../ai/laufen';
import { bewegeGeschosse, bewegeMonster } from '../ai/monster';
import { schlageMonster } from '../combat/treffer';
import { abstand } from '../core/mathe';
import { werte } from '../entities/held';
import type { Spielstand } from '../entities/typen';
import { AUFHEBEN_REICHWEITE, hebeAuf, sammleGold } from '../loot/boden';
import { findeWeg, sichtfrei } from '../mapgen/weg';
import { angriffsDaten, benutze } from './befehle';
import { betreteGebiet } from './neu';

function fuehreBefehl(s: Spielstand, dt: number): void {
  const { held, befehl } = s;
  const tempo = klassen[s.klasse].tempo;
  if (befehl.art === 'angriff') {
    const m = befehl.ziel;
    const a = angriffsDaten(s);
    if (m.leben <= 0) s.befehl = { art: 'nichts' };
    else if (abstand(held, m) > a.reichweite) {
      const ende = held.pfad[held.pfad.length - 1];
      if (!ende || abstand(ende, m) > 0.6) held.pfad = findeWeg(s.karte, held, m);
      folge(held, tempo, dt);
    } else {
      held.pfad = [];
      held.blick = Math.atan2(m.x - held.x, m.y - held.y);
      if (held.pause > 0) return;
      held.pause = a.pause;
      held.schlag = a.animation;
      schlageMonster(s, m);
    }
  } else if (befehl.art === 'fertigkeit') {
    const reichweite = fertigkeiten.liste.droehnhieb.reichweite;
    if (abstand(held, befehl.punkt) > reichweite || !sichtfrei(s.karte, held, befehl.punkt, 0.05)) {
      if (!held.pfad.length) held.pfad = findeWeg(s.karte, held, befehl.punkt);
      folge(held, tempo, dt);
    } else {
      held.pfad = [];
      s.befehl = { art: 'nichts' };
      benutze(s, befehl.id as keyof typeof fertigkeiten.liste, befehl.punkt);
    }
  } else {
    folge(held, tempo, dt);
    if (befehl.art === 'hebe' && abstand(held, befehl.beute) <= AUFHEBEN_REICHWEITE) {
      hebeAuf(s, befehl.beute);
      held.pfad = [];
      s.befehl = { art: 'nichts' };
    } else if (!held.pfad.length) s.befehl = { art: 'nichts' };
  }
}

function erhole(s: Spielstand, dt: number): void {
  const w = werte(s);
  const k = klassen[s.klasse];
  const t = gegenstaende.traenke;
  for (const art of ['leben', 'mana'] as const) {
    if (s.heilt[art] <= 0) continue;
    s[art] += (t[art] / t.sekunden) * Math.min(dt, s.heilt[art]);
    s.heilt[art] -= dt;
  }
  s.leben = Math.min(w.maxLeben, s.leben + k.lebenRegen * dt);
  s.mana = Math.min(w.maxMana, s.mana + k.manaRegen * dt);
  if (s.glut > 0) s.glut -= dt;
}

function erkunde(s: Spielstand): void {
  const { n } = s.karte;
  const R = 9;
  for (let j = Math.max(0, (s.held.y - R) | 0); j < Math.min(n, s.held.y + R); j++)
    for (let i = Math.max(0, (s.held.x - R) | 0); i < Math.min(n, s.held.x + R); i++)
      if (Math.hypot(i - s.held.x, j - s.held.y) < R) s.erkundet[j * n + i] = 1;
}

export function takt(s: Spielstand, dt: number): void {
  for (const f of s.effekte) f.t += dt * 1.6;
  for (const t of s.texte) t.t -= dt;
  s.effekte = s.effekte.filter((f) => f.t < 1);
  s.texte = s.texte.filter((t) => t.t > 0);
  const { held } = s;
  held.vx = held.x;
  held.vy = held.y;
  held.pause -= dt;
  held.schlag -= dt;
  if (s.tot) return;
  if (held.starr > 0) held.starr -= dt;
  else fuehreBefehl(s, dt);
  bewegeMonster(s, dt);
  bewegeGeschosse(s, dt);
  if (s.tot) return;
  erhole(s, dt);
  sammleGold(s);
  erkunde(s);
  if (abstand(held, s.karte.ausgang) < 1) betreteGebiet(s, s.seed + 1);
}
