// Prüft, dass Gegner, Geschosse und Zauber einen Klang und einen Stoff haben und Treffer gemeldet werden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import './arena.js';
import { GEGNER } from '../src/daten/gegner/verzeichnis.js';
import { STOFFE } from '../src/daten/stoffe.js';
import { TREFFER } from '../src/klang/stoffe.js';
import { STIMMEN } from '../src/klang/stimmen.js';
import { GERAEUSCHE } from '../src/klang/geraeusche.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete } from '../src/spiel/level.js';
import { schade } from '../src/spiel/kampf.js';
import { bewegeGegner } from '../src/spiel/gegner.js';
import { bei } from '../src/kern/ereignisse.js';

test('Jeder Gegner hat Stoff und Stimme, jeder Stoff einen Trefferklang', () => {
  for (const [art, g] of Object.entries(GEGNER)) assert.ok(STOFFE[g.stoff] && STIMMEN[g.stimme], art);
  assert.deepEqual(Object.keys(TREFFER).sort(), Object.keys(STOFFE).sort());
});

test('Jedes Geschoss und jeder Zauber der Helden hat ein Geräusch', () => {
  const ordner = 'src/daten/koennen/';
  const text = readdirSync(ordner, { recursive: true })
    .filter((n) => n.endsWith('.js'))
    .map((n) => readFileSync(ordner + n, 'utf8'))
    .join('\n');
  const namen = [...text.matchAll(/k\.(?:schiesse\(\s*\w+(?:\.\w+)?,\s*|effekt\()'(\w+)'/g)].map((t) => t[1]);
  assert.ok(namen.length > 100);
  for (const n of namen) assert.ok(GERAEUSCHE[n], n);
});

test('Jeder Treffer lässt zucken und wird gemeldet, Gift nicht', () => {
  starteSpiel();
  betrete('arena');
  Object.assign(zustand.held, { x: 6, y: 6 });
  const m = Object.assign(neuerGegner([8, 6, 'skelett']), { hp: 1000, max: 1000, wach: true });
  zustand.gegner = [m];
  zustand.effekte = [];
  const gehoert = [];
  bei('treffer', (t) => gehoert.push(t.wucht));
  bei('gefallen', (g) => gehoert.push(g.art));
  schade(m, 5, true);
  assert.equal(gehoert.length, 0);
  schade(m, 5);
  assert.equal(gehoert.length, 1);
  assert.equal(zustand.effekte.at(-1).stoff, 'knochen');
  bewegeGegner(0.05);
  assert.ok(m.x > 8, 'weicht im Zucken zurück');
  bewegeGegner(0.15);
  const { x } = m;
  bewegeGegner(0.1);
  assert.ok(m.x < x, 'läuft danach weiter');
  schade(m, 5000);
  assert.equal(gehoert.at(-1), 'skelett');
});
