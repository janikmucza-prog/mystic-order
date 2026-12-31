// Belohnungsmomente: Stufenaufstieg, Siege und die gedehnte Zeit danach.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete } from '../src/spiel/level.js';
import { schade } from '../src/spiel/kampf.js';
import { dehneZeit } from '../src/spiel/wucht.js';
import { bei } from '../src/kern/ereignisse.js';

const siege = [];
bei('sieg', (s) => siege.push(s));

beforeEach(() => {
  starteSpiel();
  betrete('arena');
  siege.length = 0;
  zustand.gegner = [neuerGegner([9, 4, 'skelett']), neuerGegner([9, 5, 'skelett'])];
  Object.assign(zustand, { effekte: [], zeitlupe: 0, erfahrung: 0 });
});

test('Ein Aufstieg bringt Licht, das dem Helden folgt', () => {
  zustand.erfahrung = zustand.stufe * 100 - 1;
  schade(zustand.gegner[0], 1e6);
  const licht = zustand.effekte.find((f) => f.k === 'aufstieg');
  assert.equal(licht.an, zustand.held);
});

test('Nur nach großen Siegen läuft die Zeit langsam und findet von selbst zurück', () => {
  schade(zustand.gegner[0], 1e6);
  assert.equal(siege.length, 0);
  assert.equal(dehneZeit(0.05), 0.05);
  Object.assign(zustand.gegner[0], { elite: { name: 'Grimm', zug: 'flink' } });
  schade(zustand.gegner[0], 1e6);
  assert.deepEqual(siege, [{ name: 'Grimm', ende: false }]);
  assert.ok(dehneZeit(0.05) < 0.03);
  let n = 0;
  while (zustand.zeitlupe > 0 && n < 100) (dehneZeit(0.05), n++);
  assert.ok(n < 40);
  assert.equal(dehneZeit(0.05), 0.05);
});
