// Was der Spieler will. Eingabe ruft nur diese Funktionen auf.
import klassen from '../../data/klassen.json';
import daten from '../../data/fertigkeiten.json';
import { abstand, type Punkt } from '../core/mathe';
import { werte } from '../entities/held';
import type { Beute, Monster, Spielstand } from '../entities/typen';
import { begehbarVor, findeWeg, sichtfrei } from '../mapgen/weg';
import { wirke, type FertigkeitId } from '../skills/fertigkeiten';

export const ZIELSUCHE = 7;

export function laufe(s: Spielstand, ziel: Punkt): boolean {
  if (s.tot) return false;
  const pfad = findeWeg(s.karte, s.held, begehbarVor(s.karte, ziel, s.held));
  if (!pfad.length) return false;
  s.held.pfad = pfad;
  s.befehl = { art: 'laufe' };
  return true;
}

export function greifeAn(s: Spielstand, ziel: Monster): void {
  if (!s.tot) s.befehl = { art: 'angriff', ziel };
}

export function hole(s: Spielstand, beute: Beute): void {
  if (s.tot) return;
  s.held.pfad = findeWeg(s.karte, s.held, beute);
  s.befehl = { art: 'hebe', beute };
}

// Automatisches Zielen: der nächste Gegner, den man sieht.
export function naechsterGegner(s: Spielstand, um: Punkt = s.held, radius = ZIELSUCHE): Monster | null {
  let bester: Monster | null = null;
  for (const m of s.monster) {
    if (abstand(m, um) >= radius || !sichtfrei(s.karte, s.held, m, 0.05)) continue;
    if (!bester || abstand(m, um) < abstand(bester, um)) bester = m;
  }
  return bester;
}

export function angriffNaechster(s: Spielstand): void {
  const m = naechsterGegner(s);
  if (m) greifeAn(s, m);
}

// Fertigkeit auslösen. Ohne Punkt wird selbst gezielt, mit Punkt genau dorthin (auf Reichweite gekürzt).
export function benutze(s: Spielstand, id: FertigkeitId, punkt?: Punkt): void {
  const f = daten.liste[id];
  if (f.ziel !== 'flaeche') {
    wirke(s, id, s.held);
    return;
  }
  const reichweite = daten.liste.droehnhieb.reichweite;
  let p = punkt ?? naechsterGegner(s) ?? { x: s.held.x + Math.sin(s.held.blick), y: s.held.y + Math.cos(s.held.blick) };
  const d = abstand(p, s.held);
  if (d > reichweite) {
    if (!punkt) {
      s.befehl = { art: 'fertigkeit', id, punkt: { x: p.x, y: p.y } };
      return;
    }
    p = { x: s.held.x + ((p.x - s.held.x) / d) * reichweite, y: s.held.y + ((p.y - s.held.y) / d) * reichweite };
  }
  s.held.blick = Math.atan2(p.x - s.held.x, p.y - s.held.y);
  wirke(s, id, { x: p.x, y: p.y });
}

export function stehAuf(s: Spielstand): void {
  if (!s.tot) return;
  const { x, y } = s.karte.start;
  Object.assign(s.held, { x, y, vx: x, vy: y, pfad: [], starr: 0, pause: 0 });
  s.tot = false;
  s.leben = werte(s).maxLeben;
  s.mana = werte(s).maxMana;
  s.geschosse = [];
  for (const m of s.monster)
    Object.assign(m, { ...m.heim, vx: m.heim.x, vy: m.heim.y, wach: false, pfad: [], ausholen: 0 });
  s.meldungen.push('geaendert');
}

export const angriffsDaten = (s: Spielstand) => klassen[s.klasse].angriff;
