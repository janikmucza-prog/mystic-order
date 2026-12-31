// Prüft den Ablauf der Schläge: Treffer in der Mitte, Stehenbleiben, Taumeln, Verfolgen, einzelne Gegnerschläge.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete } from '../src/spiel/level.js';
import { werte } from '../src/spiel/werte.js';
import { wirke } from '../src/spiel/faehigkeit.js';
import { schade } from '../src/spiel/kampf.js';
import { halteInne } from '../src/spiel/wucht.js';
import { istBoden } from '../src/spiel/karte.js';
import { rechneSchlag } from '../src/spiel/schlag.js';
import { bewegeHeld, verfolge } from '../src/spiel/bewegung.js';
import { bewegeGegner } from '../src/spiel/gegner.js';

let uhr = 5e9;
const gegner = (x, y, art = 'skelett', hp = 1000) => {
  const m = Object.assign(neuerGegner([x, y, art]), { hp, max: hp, wach: true });
  zustand.gegner = [m];
  return m;
};
beforeEach(() => {
  uhr += 1e6;
  starteSpiel();
  betrete('arena');
  Object.assign(zustand, {
    tot: null,
    beutel: [],
    ziel: null,
    halt: 0,
    zeitlupe: 0,
    beben: null,
    leben: werte().maxLeben,
  });
  Object.assign(zustand.held, { x: 6, y: 6 });
});

test('Der Schlag trifft erst nach dem Ausholen, und zwar einmal', () => {
  const m = gegner(7, 6);
  assert.equal(wirke('hieb', uhr), 600);
  assert.equal(m.hp, 1000);
  assert.equal(wirke('hieb', uhr + 600), 0, 'kein zweiter Schlag im laufenden');
  rechneSchlag(zustand.held, 0.2);
  assert.equal(m.hp, 1000);
  rechneSchlag(zustand.held, 0.1);
  const nachher = m.hp;
  assert.ok(nachher < 1000);
  rechneSchlag(zustand.held, 0.1);
  assert.equal(m.hp, nachher);
  assert.equal(rechneSchlag(zustand.held, 0.2), false);
});

test('Beim Zuschlagen steht der Held, danach läuft er weiter', () => {
  gegner(7, 6);
  wirke('hieb', uhr);
  zustand.pfad = [[5, 6]];
  bewegeHeld(0.1);
  assert.equal(zustand.held.x, 6);
  for (let k = 0; k < 7; k++) rechneSchlag(zustand.held, 0.1);
  bewegeHeld(0.1);
  assert.ok(zustand.held.x < 6);
});

test('Der Held läuft einem Ziel nach, das sich bewegt', () => {
  const m = gegner(8, 6);
  zustand.ziel = m;
  verfolge(1);
  Object.assign(m, { x: 6, y: 8 });
  verfolge(1);
  assert.deepEqual(zustand.pfad.at(-1), [6, 8]);
});

test('Harte Treffer stoßen zurück und brechen den Schlag ab, leichte und Gift nicht', () => {
  const m = gegner(7, 6);
  schade(m, 20);
  schade(m, 200, true);
  assert.ok(!(m.taumelt > 0));
  bewegeGegner(0.18); // zuckt noch
  bewegeGegner(0.05);
  assert.ok(m.hieb, 'holt aus');
  schade(m, 200);
  assert.ok(m.taumelt > 0 && !m.hieb);
  bewegeGegner(0.1);
  assert.ok(m.x > 7);
  while (m.taumelt > 0) bewegeGegner(0.1);
  schade(m, 200);
  assert.ok(!(m.taumelt > 0), 'taumelt nicht ohne Pause wieder');
});

test('Endgegner taumeln nicht', () => {
  const m = gegner(7, 6, 'mutterlauge');
  schade(m, 500);
  assert.ok(!(m.taumelt > 0));
});

test('Gegner treffen in einzelnen Schlägen, denen man ausweichen kann', () => {
  gegner(6.9, 6);
  const voll = zustand.leben;
  bewegeGegner(0.05);
  bewegeGegner(0.1);
  assert.equal(zustand.leben, voll, 'holt noch aus');
  bewegeGegner(0.3);
  assert.ok(zustand.leben < voll);
  zustand.leben = voll;
  const m = gegner(6.9, 6);
  bewegeGegner(0.05);
  assert.ok(m.hieb);
  zustand.held.x = 4.6;
  bewegeGegner(0.4);
  assert.equal(zustand.leben, voll);
});

test('Besiegte Gegner bleiben liegen', () => {
  const m = gegner(7, 6);
  schade(m, 5000);
  assert.equal(zustand.gefallene.at(-1).art, 'skelett');
  assert.equal(zustand.gegner.length, 0);
});

test('Ein Hieb, der trifft, hält die Welt 55 bis 100 Millisekunden an, einer ins Leere nicht', () => {
  gegner(7, 6);
  wirke('hieb', uhr);
  rechneSchlag(zustand.held, 0.35);
  assert.ok(zustand.halt >= 0.055 && zustand.halt <= 0.1);
  assert.ok(zustand.beben.staerke > 0);
  let still = 0;
  while (halteInne(0.01)) still++;
  assert.ok(still >= 5 && still <= 10);
  for (let k = 0; k < 40; k++) halteInne(0.01);
  assert.equal(zustand.beben, null);
  rechneSchlag(zustand.held, 1);
  gegner(11, 11);
  wirke('hieb', uhr + 1000);
  rechneSchlag(zustand.held, 0.35);
  assert.ok(!(zustand.halt > 0));
});

test('Jeder Treffer schiebt ein Stück zurück, Endgegner und Festgehaltene bleiben stehen', () => {
  const nachTreffer = (art, mehr) => {
    const m = Object.assign(gegner(7, 6, art), mehr);
    schade(m, 20);
    assert.ok(m.ruck, 'der Ruck ist zu sehen');
    bewegeGegner(0.08);
    return m;
  };
  const { x } = nachTreffer('skelett');
  assert.ok(x > 7.02 && x < 7.15);
  assert.ok(!nachTreffer('mutterlauge').stoss);
  assert.equal(nachTreffer('skelett', { fest: 1 }).x, 7);
});

test('Gefallene fliegen vom Hieb weg und nie in die Wand, am Gift sacken sie zusammen', () => {
  schade(gegner(7, 6), 5000);
  const weit = zustand.gefallene.at(-1);
  assert.ok(weit.x > 7.5 && weit.wucht > 0);
  let wand = 7;
  while (istBoden(wand + 0.1, 6)) wand += 0.1;
  schade(gegner(wand, 6), 5000);
  assert.ok(istBoden(zustand.gefallene.at(-1).x, 6));
  schade(gegner(7, 6), 5000, true);
  assert.deepEqual([zustand.gefallene.at(-1).x, zustand.gefallene.at(-1).wucht], [7, 0]);
});
