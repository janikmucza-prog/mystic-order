// Die Rechenregeln aus dem Konzept. Reine Funktionen, jede Formel steht nur hier.
import kampf from '../../data/kampf.json';
import monster from '../../data/monster.json';
import fertigkeiten from '../../data/fertigkeiten.json';
import { klemme } from '../core/mathe';

export function trefferchance(aw: number, vw: number, angreiferStufe: number, zielStufe: number): number {
  const roh = (aw / (aw + vw)) * 2 * (angreiferStufe / (angreiferStufe + zielStufe));
  return klemme(roh, kampf.treffer.min, kampf.treffer.max);
}

export interface Angriff {
  wuerfel: number; // gewürfelter Waffenschaden
  prozent: number; // Summe aller Prozentboni, 0.15 = +15 %
  element?: number;
  kritisch?: boolean;
}

export interface Abwehr {
  geblockt?: boolean;
  widerstand?: number; // 0..1
  fest?: number;
}

// Reihenfolge: Waffe und Prozentboni, Element, kritisch, Block, Widerstand, feste Reduktion, Minimum 1.
export function rechneSchaden(a: Angriff, v: Abwehr = {}): number {
  let s = a.wuerfel * (1 + a.prozent) + (a.element ?? 0);
  if (a.kritisch) s *= kampf.kritisch.faktor;
  if (v.geblockt) return 0;
  s *= 1 - Math.min(v.widerstand ?? 0, kampf.widerstandMax);
  s -= v.fest ?? 0;
  return Math.max(1, Math.round(s));
}

export function blockchance(grund: number, laeuft: boolean): number {
  const c = Math.min(grund, kampf.block.max);
  return laeuft ? c * kampf.block.anteilBeimLaufen : c;
}

const quadratisch = ([a, b, c = 0]: number[], m: number): number => a + b * m + c * m * m;

export function monsterWerte(stufe: number) {
  const b = monster.basis;
  return {
    leben: quadratisch(b.leben, stufe),
    schaden: quadratisch(b.schaden, stufe),
    verteidigung: quadratisch(b.verteidigung, stufe),
    angriffswert: quadratisch(b.angriffswert, stufe),
    erfahrung: quadratisch(b.erfahrung, stufe),
  };
}

export function erfahrungBisNaechste(stufe: number): number {
  const grund = 20 + 3 * stufe + 0.01 * stufe * stufe;
  return Math.round(grund * 1.09 ** Math.max(0, stufe - 70) * monsterWerte(stufe).erfahrung);
}

export function erfahrungsFaktor(spielerStufe: number, monsterStufe: number): number {
  const e = kampf.erfahrung;
  const zuviel = Math.max(0, Math.abs(spielerStufe - monsterStufe) - e.freieStufen);
  return Math.max(e.minimum, 1 - zuviel * e.abzugJeStufe);
}

export const schadenNachPunkten = (basis: number, punkte: number): number =>
  basis * (1 + fertigkeiten.wachstum.schadenJePunkt * (punkte - 1));

export const manaNachPunkten = (basis: number, punkte: number): number =>
  basis * (1 + fertigkeiten.wachstum.manaJePunkt * (punkte - 1));
