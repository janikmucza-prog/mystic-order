import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { leseAuftraege } from '../werkzeuge/erzeuge-bilder.js';
import { klassen } from '../src/daten/klassen/verzeichnis.js';

test('Für jede Klasse gibt es einen Bildauftrag, dazu 7 Texturen und die Halle', () => {
  const a = leseAuftraege(readFileSync('entwuerfe/bildauftraege.md', 'utf8'));
  klassen.forEach((k) =>
    assert.ok(
      a.some((x) => x.datei === `${k.id}.png`),
      k.id,
    ),
  );
  assert.equal(a.length, klassen.length + 8);
});
