// Prüft Laufen und Wegsuche: kein Stocken an Wegpunkten, Tippen neben den Weg, ein Bilderbogen für jede Figur.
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

test('Jede Figur hat einen Bilderbogen mit allen Abläufen, laufende in acht Richtungen', () => {
  const masse = JSON.parse(readFileSync('bilder/figuren/masse.json', 'utf8'));
  const gegner = Object.entries(GEGNER).map(([art, g]) => [g.bild || art, g.gang]);
  for (const [name, gang] of [['ritter'], ...klassen.map((k) => [k.id]), ...gegner]) {
    assert.ok(existsSync(`bilder/figuren/${name}.webp`), name);
    const { hoehe, weite, ablaeufe } = masse[name];
    assert.ok(hoehe > 100 && weite > 0, name);
    for (const was of ['steht', 'geht', 'schlag', 'zuckt', 'faellt']) {
      const { bilder, felder } = ablaeufe[was];
      const richtungen = felder.length / bilder;
      assert.ok(gang === 'pochen' || was === 'faellt' ? richtungen >= 1 : richtungen === 8, `${name} ${was}`);
      assert.ok(
        felder.every((f) => f.length === 6 && f[2] > 0 && f[3] > 0),
        `${name} ${was}`,
      );
    }
    assert.ok(ablaeufe.schlag.trifft < ablaeufe.schlag.bilder, name);
  }
});
