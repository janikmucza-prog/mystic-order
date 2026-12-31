// Wegsuche und Antippen nicht begehbarer Stellen.
import { expect, test } from 'vitest';
import { begehbarVor } from '../src/mapgen/weg';

const raster = { n: 10, frei: (i: number, j: number) => i >= 0 && j >= 0 && i < 5 && j < 10 };

test('Ziel im Wasser endet am Ufer davor', () => {
  const p = begehbarVor(raster, { x: 8.5, y: 2.5 }, { x: 1.5, y: 2.5 });
  expect(p.x).toBeGreaterThanOrEqual(4.5);
  expect(p.x).toBeLessThan(5);
});

test('Begehbares Ziel bleibt unverändert', () => {
  expect(begehbarVor(raster, { x: 3.5, y: 3.5 }, { x: 1.5, y: 1.5 })).toEqual({ x: 3.5, y: 3.5 });
});
