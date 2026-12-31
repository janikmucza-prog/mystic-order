import { describe, expect, test } from 'vitest';
import { Zufall } from '../src/core/zufall';
import { erzeuge } from '../src/items/gegenstand';
import { anlegen, trinke } from '../src/items/inventar';
import { hebeAuf, sammleGold } from '../src/loot/boden';
import { wuerfleBeute } from '../src/loot/wurf';
import { werte } from '../src/entities/held';
import { neuesSpiel } from '../src/spiel/neu';

describe('Beutewurf', () => {
  test('100.000 Würfe treffen die Kontrollwerte aus dem Konzept', () => {
    const z = new Zufall(7);
    let ausruestung = 0,
      selten = 0,
      gold = 0;
    for (let i = 0; i < 100_000; i++) {
      const fund = wuerfleBeute(z, 1);
      if (!fund) continue;
      if ('gold' in fund) gold++;
      else if (fund.item.platz) {
        ausruestung++;
        if (fund.item.qualitaet === 'selten') selten++;
      }
    }
    expect(ausruestung / 100).toBeGreaterThan(200); // Ziel 209 je 1.000
    expect(ausruestung / 100).toBeLessThan(218);
    expect(gold / 100).toBeCloseTo(95, -1);
    expect(selten / 100).toBeGreaterThan(3.6); // Ziel 4,2 je 1.000, Ringe und Amulette sind nie normal
    expect(selten / 100).toBeLessThan(4.8);
  });
  test('Gleicher Seed, gleiche Beute', () => {
    const wurf = () => {
      const z = new Zufall(42);
      return Array.from({ length: 200 }, () => wuerfleBeute(z, 3));
    };
    expect(wurf()).toEqual(wurf());
  });
  test('Seltene Gegenstände haben 3 bis 6 Affixe', () => {
    const z = new Zufall(1);
    for (let i = 0; i < 100; i++) {
      const n = Object.keys(erzeuge('bronzeplatten', z, 'selten').bonus).length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(6);
    }
  });
});

describe('Aufheben und Ausrüsten', () => {
  test('Nur Gold sammelt sich von selbst ein', () => {
    const s = neuesSpiel(1);
    const item = erzeuge('lederkappe', s.zufall);
    s.beute = [
      { x: s.held.x, y: s.held.y, gold: 7 },
      { x: s.held.x, y: s.held.y, item },
    ];
    sammleGold(s);
    expect(s.gold).toBe(7);
    expect(s.beute).toHaveLength(1);
    expect(hebeAuf(s, s.beute[0])).toBe(true);
    expect(s.beutel).toContain(item);
  });
  test('Anlegen ändert die Verteidigung', () => {
    const s = neuesSpiel(1);
    const vorher = werte(s).verteidigung;
    const platten = erzeuge('bronzeplatten', s.zufall);
    s.beutel.push(platten);
    anlegen(s, platten);
    expect(werte(s).verteidigung).toBeGreaterThan(vorher);
    expect(s.beutel.some((i) => i.art === 'lederschuerze')).toBe(true);
  });
  test('Trank wirkt über Zeit und nicht doppelt', () => {
    const s = neuesSpiel(1);
    expect(trinke(s, 'leben')).toBe(true);
    expect(trinke(s, 'leben')).toBe(false);
  });
});
