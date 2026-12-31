// Prüft, dass Tränke nach und nach wirken, sich ergänzen und mit dem Tod enden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zustand } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { erzeuge } from '../src/spiel/gegenstand.js';
import { benutzen } from '../src/spiel/inventar.js';
import { erhole } from '../src/spiel/bewegung.js';
import { lasseTraenkeWirken, wirktTrank, DAUER, TRANK } from '../src/spiel/trank.js';
import { stirb, erwache } from '../src/spiel/tod.js';
import { werte } from '../src/spiel/werte.js';

starteSpiel();
const trinke = (art) => {
  const it = erzeuge(art);
  zustand.beutel.push(it);
  benutzen(it);
};
const warte = (s, tue = lasseTraenkeWirken) => {
  for (let k = 0; k < Math.round(s / 0.05); k++) tue(0.05);
};
const nahe = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} statt ${b}`);

test('Ein Heiltrank füllt das Leben über mehrere Sekunden, nicht sofort', () => {
  zustand.leben = 10;
  trinke('trank');
  assert.equal(zustand.leben, 10);
  warte(DAUER / 2);
  nahe(zustand.leben, 10 + TRANK.heal.menge / 2);
  warte(DAUER);
  nahe(zustand.leben, 10 + TRANK.heal.menge);
  assert.ok(!wirktTrank('leben'));
});

test('Ein zweiter Trank geht nicht verloren und beschleunigt', () => {
  zustand.leben = 1;
  trinke('trank');
  warte(1);
  const vorher = zustand.leben;
  trinke('trank');
  warte(1);
  assert.ok(zustand.leben - vorher > TRANK.heal.menge / DAUER);
  zustand.leben = 1;
  const rest = zustand.traenke.leben.rest;
  warte(DAUER);
  nahe(zustand.leben, Math.min(werte().maxLeben, 1 + rest));
});

test('Manatrank wirkt ebenso und beides läuft in erhole mit', () => {
  Object.assign(zustand, { mana: 0, leben: 10 });
  trinke('mana');
  trinke('trank');
  warte(DAUER, erhole);
  assert.ok(zustand.mana >= 50 && zustand.leben >= 70);
});

test('Mit dem Tod endet die Wirkung', () => {
  trinke('trank');
  stirb();
  assert.ok(!wirktTrank('leben'));
  erwache();
  assert.ok(!wirktTrank('leben') && zustand.leben > 0);
});
