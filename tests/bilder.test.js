import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { leseAuftraege } from '../werkzeuge/auftraege.js';
import { klassen } from '../src/daten/klassen/verzeichnis.js';

test('Für jede Klasse gibt es einen Bildauftrag, Texturen und die Halle sind dabei', () => {
  const a = leseAuftraege(readFileSync('entwuerfe/bildauftraege.md', 'utf8'));
  klassen.forEach((k) =>
    assert.ok(
      a.some((x) => x.datei === `${k.id}.png`),
      k.id,
    ),
  );
  assert.ok(['krustling.png', 'boden-stollen.png', 'halle.png'].every((d) => a.some((x) => x.datei === d)));
});
