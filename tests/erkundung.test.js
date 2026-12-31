// Prüft, was die Übersichtskarte aufdeckt und dass es den Spielstand übersteht.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL } from '../src/daten/level/verzeichnis.js';
import { zustand } from '../src/spiel/zustand.js';
import { karte } from '../src/spiel/karte.js';
import { betrete } from '../src/spiel/level.js';
import { starteSpiel } from '../src/spiel/start.js';
import { packe, stelleHer } from '../src/spiel/spielstand.js';
import { erkunde, gesehen, nummer } from '../src/spiel/erkundung.js';

starteSpiel();

test('Beim Laufen deckt sich nur auf, was in der Nähe und begehbar ist', () => {
  zustand.erkundet = {};
  for (const id of Object.keys(LEVEL)) {
    betrete(id);
    assert.ok(erkunde(), id);
    assert.equal(erkunde(), false, 'gleiches Feld, nichts Neues');
    const boden = karte.felder.flat().filter(Boolean).length;
    assert.ok(gesehen().size > 5 && gesehen().size < boden, `${id}: ${gesehen().size} von ${boden}`);
    for (const n of gesehen()) assert.ok(karte.felder[Math.floor(n / karte.groesse)][n % karte.groesse], id);
  }
});

test('Jedes Level merkt sich seine Karte, auch im Spielstand', () => {
  zustand.erkundet = {};
  betrete('krustenpfad');
  erkunde();
  const feld = nummer(Math.floor(zustand.held.x), Math.floor(zustand.held.y));
  const vorher = [...gesehen()].sort((a, b) => a - b);
  betrete('brackwiesen');
  erkunde();
  const stand = JSON.parse(JSON.stringify(packe()));
  assert.ok(JSON.stringify(stand.erkundet).length < 1500);
  zustand.erkundet = {};
  stelleHer(stand);
  betrete('krustenpfad');
  assert.ok(gesehen().has(feld));
  assert.deepEqual(
    [...gesehen()].sort((a, b) => a - b),
    vorher,
  );
  betrete('aschegruft');
  erkunde();
  assert.ok(gesehen().size > 5 && !packe().erkundet.aschegruft, 'sieht beim nächsten Spiel anders aus');
  stelleHer({ fassung: 1 });
  assert.deepEqual(zustand.erkundet, {}, 'alte Spielstände ohne Karte');
});
