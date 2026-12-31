// Prüft Blickrichtung und Ablauf der Figuren: acht Richtungen ohne Zappeln, der Treffer auf seinem Bild, Zucken und Sturz.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { masse } from '../src/grafik/masse.js';
import { drehe, richtungVon } from '../src/grafik/figuren/richtung.js';
import { ablaufVon, sturz } from '../src/grafik/figuren/ablauf.js';
import { TREFFPUNKT } from '../src/spiel/schlag.js';

masse.figuren = JSON.parse(readFileSync('bilder/figuren/masse.json', 'utf8'));

test('Jede der acht Laufrichtungen hat ihr eigenes Bild', () => {
  const alle = [
    [1, 1],
    [1, 0],
    [1, -1],
    [0, -1],
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, 1],
  ].map(richtungVon);
  assert.deepEqual(alle, [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('Eine Kehrtwende geht zügig über die Richtungen dazwischen', () => {
  const b = {};
  drehe(b, [1, 0], 0.016);
  const folge = [];
  for (let k = 0; k < 10; k++) folge.push(drehe(b, [-1, 0], 0.016));
  assert.equal(folge.at(-1), 5);
  assert.ok(new Set(folge).size >= 3, 'mit Zwischenbildern');
  assert.ok(folge.indexOf(5) <= 7, 'nach gut einer Zehntelsekunde fertig');
});

test('Kleine Schwankungen um eine Grenze lassen die Figur nicht zappeln', () => {
  const b = {};
  const grenze = Math.PI / 8;
  const auf = (w) => [Math.sin(w) + Math.cos(w), Math.cos(w) - Math.sin(w)];
  const erst = drehe(b, auf(grenze - 0.05), 0.016);
  for (let k = 0; k < 60; k++) assert.equal(drehe(b, auf(grenze + (k % 2 ? 0.08 : -0.08)), 0.016), erst);
});

test('Zum Schlag dreht sich die Figur sofort', () => {
  const b = {};
  drehe(b, [1, 0], 0.016);
  assert.equal(drehe(b, [-1, 0], 0.016, true), 5);
});

test('Der Treffer liegt bei jeder Schlagdauer auf seinem Bild', () => {
  const { bilder, trifft } = masse.figuren.skelett.ablaeufe.schlag;
  for (const dauer of [0.25, 0.54]) {
    const bei = (q) => ablaufVon('skelett', { atk: dauer * (1 - q), schlaegt: dauer }, { phase: null, t: 0 });
    assert.deepEqual(bei(0), { was: 'schlag', nr: 0 });
    assert.equal(bei(TREFFPUNKT - 0.01).nr, trifft - 1);
    assert.equal(bei(TREFFPUNKT + 0.01).nr, trifft);
    assert.equal(bei(0.99).nr, bilder - 1);
  }
});

test('Ein frischer Treffer geht vor Laufen, danach läuft die Figur weiter', () => {
  const o = { ruck: { t: 0.06, weg: [1, 0], kraft: 1 } };
  assert.equal(ablaufVon('skelett', o, { phase: 0.5, t: 0 }).was, 'zuckt');
  o.ruck.t = 0.5;
  assert.equal(ablaufVon('skelett', o, { phase: 0.5, t: 0 }).was, 'geht');
  assert.equal(ablaufVon('skelett', {}, { phase: null, t: 1 }).was, 'steht');
});

test('Der Sturz endet auf dem letzten Bild und bleibt dort', () => {
  const { bilder } = masse.figuren.skelett.ablaeufe.faellt;
  assert.equal(sturz('skelett', 0).nr, 0);
  assert.equal(sturz('skelett', 9).nr, bilder - 1);
});
