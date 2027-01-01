// Namensschilder der Beute weichen dem Helden und einander aus.
import test from 'node:test';
import assert from 'node:assert/strict';
import { schildplatz } from '../src/grafik/schildplatz.js';

const frei = (k, hindernisse) =>
  hindernisse.every((h) => k[0] >= h[0] + h[2] || k[0] + k[2] <= h[0] || k[1] >= h[1] + h[3] || k[1] + k[3] <= h[1]);

test('Ein Schild steht über der Beute, wenn nichts im Weg ist', () => {
  assert.deepEqual(schildplatz(100, 200, 80, []), [60, 169, 80, 21]);
});

test('Ein Schild verdeckt den Helden nie, egal wo er neben der Beute steht', () => {
  for (let dx = -60; dx <= 60; dx += 10)
    for (let dy = -60; dy <= 120; dy += 10) {
      const held = [[100 + dx - 30, 200 + dy - 126, 60, 130]];
      assert.ok(frei(schildplatz(100, 200, 160, held), held), `${dx}, ${dy}`);
    }
});

test('Viele Schilder an derselben Stelle überdecken sich nicht', () => {
  const alle = [];
  for (let k = 0; k < 12; k++) {
    const neu = schildplatz(0, 0, 120, alle);
    assert.ok(frei(neu, alle));
    alle.push(neu);
  }
});
