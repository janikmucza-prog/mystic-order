import { describe, expect, test } from 'vitest';
import * as f from '../src/combat/formeln';
import { schlageMonster, trifftHeld } from '../src/combat/treffer';
import { werte } from '../src/entities/held';
import { neuesMonster } from '../src/entities/monster';
import { neuesSpiel } from '../src/spiel/neu';

describe('Formeln aus dem Konzept', () => {
  test('Monsterwerte und Erfahrung je Stufe', () => {
    expect(Math.round(f.monsterWerte(1).leben)).toBe(17);
    expect(Math.round(f.monsterWerte(10).leben)).toBe(107);
    expect(Math.round(f.monsterWerte(85).erfahrung)).toBe(4598);
    expect(f.erfahrungBisNaechste(1)).toBe(267);
    expect(f.erfahrungBisNaechste(10)).toBe(4998);
  });
  test('Trefferchance bleibt zwischen 5 und 95 Prozent', () => {
    expect(f.trefferchance(1, 100000, 1, 1)).toBe(0.05);
    expect(f.trefferchance(100000, 1, 1, 1)).toBe(0.95);
    expect(f.trefferchance(100, 100, 5, 5)).toBeCloseTo(0.5);
  });
  test('Schadensreihenfolge', () => {
    expect(f.rechneSchaden({ wuerfel: 10, prozent: 0.3, element: 2, kritisch: true })).toBe(30);
    expect(f.rechneSchaden({ wuerfel: 100, prozent: 0 }, { widerstand: 0.99, fest: 5 })).toBe(20);
    expect(f.rechneSchaden({ wuerfel: 1, prozent: 0 }, { fest: 50 })).toBe(1);
    expect(f.rechneSchaden({ wuerfel: 50, prozent: 0 }, { geblockt: true })).toBe(0);
  });
  test('Block beim Laufen nur ein Drittel, höchstens 75 Prozent', () => {
    expect(f.blockchance(0.9, false)).toBe(0.75);
    expect(f.blockchance(0.3, true)).toBeCloseTo(0.1, 2);
  });
  test('Erfahrung sinkt bei großem Stufenabstand', () => {
    expect(f.erfahrungsFaktor(6, 1)).toBe(1);
    expect(f.erfahrungsFaktor(8, 1)).toBeCloseTo(0.8);
    expect(f.erfahrungsFaktor(40, 1)).toBe(0.05);
  });
});

describe('Kampf am Spielstand', () => {
  test('Tod kostet ein Zehntel des Goldes', () => {
    const s = neuesSpiel(2);
    s.gold = 100;
    s.leben = 1;
    for (let i = 0; i < 200 && !s.tot; i++) trifftHeld(s, s.monster[0]);
    expect(s.tot).toBe(true);
    expect(s.gold).toBe(90);
  });
  test('Glockenschmied startet mit den Werten aus dem Konzept', () => {
    const w = werte(neuesSpiel(1));
    expect([w.str, w.ges, w.vit, w.ene]).toEqual([30, 15, 30, 10]);
    expect([w.maxLeben, w.maxMana]).toEqual([65, 12]);
  });
  test('Gegen gleiche Stufe treffen Waffen zu 70 bis 85 Prozent', () => {
    const c = f.trefferchance(werte(neuesSpiel(1)).angriffswert, f.monsterWerte(1).verteidigung, 1, 1);
    expect(c).toBeGreaterThan(0.7);
    expect(c).toBeLessThan(0.85);
  });
  test('Schläge töten ein Monster und geben Erfahrung', () => {
    const s = neuesSpiel(2);
    const m = neuesMonster(999, 'solekriecher', 1, s.held.x + 1, s.held.y);
    s.monster = [m];
    for (let i = 0; i < 30 && s.monster.length; i++) schlageMonster(s, m);
    expect(s.monster).toHaveLength(0);
    expect(s.erfahrung).toBe(12);
  });
  test('Der Held fällt und verliert ein Zehntel Gold', () => {
    const s = neuesSpiel(3);
    s.gold = 100;
    s.leben = 1;
    const m = neuesMonster(1, 'krustentraeger', 1, s.held.x, s.held.y);
    for (let i = 0; i < 100 && !s.tot; i++) trifftHeld(s, m);
    expect(s.tot).toBe(true);
    expect(s.gold).toBe(90);
  });
});
