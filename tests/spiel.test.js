import { test } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { werte } from '../src/spiel/werte.js';
import * as inventar from '../src/spiel/inventar.js';
import { erzeuge } from '../src/spiel/gegenstand.js';
import { sammleEin } from '../src/spiel/beute.js';
import { wirke } from '../src/spiel/faehigkeit.js';
import { schade } from '../src/spiel/kampf.js';
import { betrete } from '../src/spiel/level.js';
import { weg } from '../src/spiel/wegsuche.js';

starteSpiel();
betrete('arena');

test('Anlegen tauscht die Waffe und erhöht den Schaden', () => {
  const vorher = werte().dmg[1];
  const axt = erzeuge('axt');
  zustand.beutel.push(axt);
  inventar.anlegen(axt);
  assert.equal(zustand.angelegt.weapon, axt);
  assert.ok(werte().dmg[1] > vorher);
  assert.ok(zustand.beutel.some((i) => i.n === 'Kurzschwert'));
});

test('Beute unter den Füßen landet im Beutel', () => {
  const vorher = zustand.beutel.length;
  zustand.beute.push({ ...zustand.held, n: 'Probe', c: '#fff', item: erzeuge('helm', 1) });
  sammleEin();
  assert.equal(zustand.beutel.length, vorher + 1);
});

test('Weggeworfenes wird nicht sofort wieder aufgehoben', () => {
  const it = zustand.beutel[0];
  inventar.wegwerfen(it);
  sammleEin();
  assert.ok(!zustand.beutel.includes(it));
});

test('Besiegte Gegner lassen Beute fallen und geben Erfahrung', () => {
  const beute = zustand.beute.length;
  schade(
    zustand.gegner.find((m) => m.art === 'brocken' && !m.elite),
    999,
  );
  assert.ok(zustand.beute.length > beute);
  assert.ok(zustand.erfahrung > 0);
});

test('Feuerring kostet Mana und hat eine Abklingzeit', () => {
  zustand.mana = 50;
  assert.equal(wirke('feuer', 1000), 2500);
  assert.equal(zustand.mana, 30);
  assert.equal(wirke('feuer', 1100), 0);
});

test('Die Wegsuche endet am Ziel', () => {
  assert.deepEqual(weg(zustand.held, 9.5, 8.5).at(-1), [9.5, 8.5]);
});
