// Prüft Laufen und Wegsuche: kein Stocken an Wegpunkten, Tippen neben den Weg, Schrittbilder für jede Figur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { zustand } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { istBoden } from '../src/spiel/karte.js';
import { bewegeHeld } from '../src/spiel/bewegung.js';
import { weg, wegInDieNaehe } from '../src/spiel/wegsuche.js';
import { klassen } from '../src/daten/klassen/verzeichnis.js';
import { GEGNER } from '../src/daten/gegner/verzeichnis.js';

test('An einem Wegpunkt geht keine Strecke verloren', () => {
  starteSpiel();
  const { held } = zustand;
  const [x, y] = [held.x, held.y];
  held.langsam = held.fest = 0;
  zustand.pfad = [
    [x + 0.1, y],
    [x + 0.1, y + 0.1],
    [x + 5, y + 0.1],
  ];
  bewegeHeld(0.1); // 0,34 Felder: 0,1 nach rechts, 0,1 nach unten, 0,14 nach rechts
  assert.ok(Math.abs(held.x - (x + 0.24)) < 1e-9 && Math.abs(held.y - (y + 0.1)) < 1e-9);
  assert.equal(zustand.pfad.length, 1);
});

test('Tippen neben den Weg führt zur nächsten erreichbaren Stelle', () => {
  starteSpiel();
  const { held } = zustand;
  for (const [tx, ty] of [
    [-20, held.y],
    [held.x, 400],
    [held.x + 0.2, held.y],
  ]) {
    const ende = wegInDieNaehe(held, tx, ty).at(-1);
    assert.ok(istBoden(...ende));
    assert.ok(Math.hypot(ende[0] - tx, ende[1] - ty) <= Math.hypot(held.x - tx, held.y - ty) + 1);
  }
  assert.deepEqual(weg(held, -20, held.y), []);
  assert.ok(wegInDieNaehe(held, -20, held.y).at(-1)[0] < held.x);
});

test('Jede laufende oder schwebende Figur hat Schrittbilder mit Maßen', () => {
  const masse = JSON.parse(readFileSync('bilder/figuren/masse.json', 'utf8'));
  const gegner = Object.entries(GEGNER).filter(([, g]) => g.gang !== 'pochen');
  for (const name of ['ritter', ...klassen.map((k) => k.id), ...gegner.map(([art, g]) => g.bild || art)])
    for (const a of ['vorn', 'hinten']) {
      assert.ok(existsSync(`bilder/figuren/${name}-geht-${a}.webp`), `${name} ${a}`);
      assert.equal(masse[name].geht[a]?.length, 4, `${name} ${a}`);
    }
});
