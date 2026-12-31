// Prüft, dass jeder Ort einen Hintergrundklang hat und jeder Laut darin gebaut und eingepegelt ist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL } from '../src/daten/level/verzeichnis.js';
import { ORTE } from '../src/klang/orte.js';
import { UMGEBUNG } from '../src/klang/umgebung.js';
import { GERAEUSCHE } from '../src/klang/geraeusche.js';
import { PEGEL } from '../src/klang/pegel.js';

test('Jeder Ort hat einen leisen Hintergrund aus vorhandenen Lauten', () => {
  for (const { thema } of Object.values(LEVEL)) {
    const ort = ORTE[thema];
    assert.ok(ort?.dauernd.length && ort.laute.length, thema);
    for (const d of ort.dauernd) assert.ok(d.laut < 0.08 && d.wogen[1] < 1 && (d.zug || 0) < d.von, thema);
    for (const [name, von, bis, laut] of ort.laute)
      assert.ok(UMGEBUNG[name] && PEGEL.umgebung[name] && von > 1 && bis > von && laut <= 0.5, `${thema}: ${name}`);
  }
});

test('Jedes Geräusch ist eingepegelt', () => {
  for (const name of Object.keys(GERAEUSCHE)) assert.ok(PEGEL.geraeusche[name], name);
});
