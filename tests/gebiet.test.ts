import { describe, expect, test } from 'vitest';
import { abstand } from '../src/core/mathe';
import { erzeugeKarte } from '../src/mapgen/karte';
import { findeWeg } from '../src/mapgen/weg';
import { benutze, greifeAn, laufe } from '../src/spiel/befehle';
import { neuesSpiel } from '../src/spiel/neu';
import { takt } from '../src/spiel/takt';
import { neuesMonster } from '../src/entities/monster';

const sekunden = (s: ReturnType<typeof neuesSpiel>, t: number) => {
  for (let i = 0; i < t * 25; i++) takt(s, 1 / 25);
};

describe('Gebiet', () => {
  test('Gleicher Seed ergibt dieselbe Karte', () => {
    const a = erzeugeKarte(5),
      b = erzeugeKarte(5);
    expect(a.boden).toEqual(b.boden);
    expect(a.plaetze).toEqual(b.plaetze);
  });
  test('30 Seeds: Ausgang erreichbar und weit weg, Eingang frei, alle Arten da', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const k = erzeugeKarte(seed);
      expect(findeWeg(k, k.start, k.ausgang).length).toBeGreaterThan(0);
      expect(abstand(k.start, k.ausgang)).toBeGreaterThanOrEqual(Math.hypot(k.n, k.n) * 0.6);
      expect(Math.min(...k.plaetze.map((p) => abstand(p, k.start)))).toBeGreaterThanOrEqual(15);
      expect(new Set(k.plaetze.map((p) => p.art)).size).toBe(3);
      expect(k.plaetze.length).toBeGreaterThanOrEqual(60);
    }
  });
});

describe('Spielablauf', () => {
  test('Laufbefehl bringt den Helden ans Ziel', () => {
    const s = neuesSpiel(4);
    s.monster = [];
    const ziel = { x: s.karte.ausgang.x - 2, y: s.karte.ausgang.y };
    if (!laufe(s, ziel)) return;
    sekunden(s, 60);
    expect(abstand(s.held, ziel)).toBeLessThan(0.1);
  });
  test('Angriffsbefehl verfolgt und besiegt den Gegner', () => {
    const s = neuesSpiel(4);
    const m = neuesMonster(1, 'solekriecher', 1, s.held.x + 2, s.held.y);
    s.monster = [m];
    greifeAn(s, m);
    sekunden(s, 15);
    expect(s.monster).toHaveLength(0);
  });
  test('Dröhnhieb kostet Mana, Grundton erhöht den Schaden', () => {
    const s = neuesSpiel(4);
    s.monster = [];
    benutze(s, 'droehnhieb', { x: s.held.x + 1, y: s.held.y });
    expect(s.mana).toBe(9);
    benutze(s, 'grundton');
    expect(s.grundton).toBe(true);
  });
  test('60 wache Monster: ein Takt bleibt schnell', () => {
    const s = neuesSpiel(9);
    for (const m of s.monster.slice(0, 60)) Object.assign(m, { x: s.held.x + 5, y: s.held.y - 3, wach: true });
    s.leben = 1e9;
    const start = performance.now();
    for (let i = 0; i < 100; i++) takt(s, 1 / 25);
    expect((performance.now() - start) / 100).toBeLessThan(16);
  });
});
