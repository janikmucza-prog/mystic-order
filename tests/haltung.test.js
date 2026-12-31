// Prüft Drehen und Körperhaltung der Figuren: ruhige Wechsel der Ansicht, Ausholen, Zucken, Stand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wende } from '../src/grafik/figuren/wende.js';
import { pose } from '../src/grafik/figuren/pose.js';

const lage = { vorn: [0.8, 0.6], richtung: [1, 0], lauf: 0, antritt: 0, ruht: 1, t: 0 };

test('Beim Drehen wird die Figur erst schmal, dann wechselt das Bild', () => {
  const b = {};
  assert.equal(wende(b, [1, 0], 0.016), 1);
  assert.deepEqual([b.rechts, b.weg], [true, false]);
  const breiten = [];
  let bei = null;
  for (let k = 0; k < 14; k++) {
    breiten.push(wende(b, [-1, 0], 0.016));
    if (bei == null && !b.rechts) bei = k;
  }
  assert.ok(Math.min(...breiten) < 0.65 && breiten.at(-1) === 1);
  assert.ok(bei >= 3 && bei <= 6, 'Wechsel in der Mitte der Drehung');
});

test('Kleine Schwankungen um eine Grenze lassen die Figur nicht zappeln', () => {
  const b = {};
  wende(b, [1, 0.8], 0.016);
  const { rechts, weg } = b;
  for (let k = 0; k < 60; k++) {
    wende(b, k % 2 ? [1, 0.8] : [0.8, 1], 0.016);
    assert.deepEqual([b.rechts, b.weg], [rechts, weg]);
  }
});

test('Zum Schlag dreht sich die Figur sofort', () => {
  const b = {};
  wende(b, [1, 0], 0.016);
  assert.equal(wende(b, [-1, 0], 0.016, true), 1);
  assert.equal(b.rechts, false);
});

test('Ausholen lehnt zurück, der Treffer wirft den Körper nach vorn', () => {
  const bei = (q) => pose({ schlaegt: 0.54, atk: 0.54 * (1 - q) }, lage);
  assert.ok(bei(0.35).lehnen[0] < -0.6 && bei(0.35).ausgeholt);
  assert.ok(bei(0.6).lehnen[0] > 0.6 && !bei(0.6).ausgeholt);
});

test('Ein Treffer reißt den Oberkörper mit, im Stand wandert das Gewicht', () => {
  const zuckt = pose({ ruck: { t: 0.06, weg: [1, 0], kraft: 1 } }, { ...lage, ruht: 0 });
  assert.ok(zuckt.lehnen[0] > 0.7);
  const hueften = [...Array(80)].map((_, k) => pose({}, { ...lage, t: k / 10 }).huefte);
  assert.ok(Math.max(...hueften) > 0.02 && Math.min(...hueften) < -0.02);
});
