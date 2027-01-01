// Jede Art und jedes einzigartige Stück hat sein gemaltes Bild und einen Bildauftrag.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GRUND } from '../src/daten/gegenstaende.js';
import { EINZIGARTIG } from '../src/daten/einzigartig.js';

const auftraege = readFileSync('entwuerfe/bildauftraege.md', 'utf8');

test('Zu jedem Gegenstand gibt es ein Bild und einen Auftrag', () => {
  for (const name of [...Object.keys(GRUND), ...Object.keys(EINZIGARTIG)]) {
    assert.ok(existsSync(`bilder/gegenstaende/${name}.webp`), `Bild fehlt: ${name}`);
    assert.ok(auftraege.includes(`| \`${name}.png\` |`), `Auftrag fehlt: ${name}`);
  }
});

test('Kein Name ist zugleich Art und einzigartiges Stück', () => {
  assert.deepEqual(
    Object.keys(EINZIGARTIG).filter((id) => GRUND[id]),
    [],
  );
});
