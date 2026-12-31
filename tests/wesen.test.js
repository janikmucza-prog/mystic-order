// Gebundene Wesen: bannen, Groll, Losreißen, Freilassen, Speichern.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete } from '../src/spiel/level.js';
import { werte } from '../src/spiel/werte.js';
import { schade } from '../src/spiel/kampf.js';
import { bewegeDiener } from '../src/spiel/diener.js';
import { bannziel, beginneBann, rechneBann } from '../src/spiel/bannen.js';
import * as G from '../src/spiel/gefaess.js';
import { gabeVon } from '../src/spiel/gaben.js';
import { TUE } from '../src/spiel/taten.js';
import { packe } from '../src/spiel/spielstand.js';
import { WESEN, TATEN, GEFAESSE } from '../src/daten/wesen.js';
import { GEGNER } from '../src/daten/gegner/verzeichnis.js';
import { BONI } from '../src/daten/boni.js';
import { klassen } from '../src/daten/klassen/verzeichnis.js';

const FIGUR = { klasse: 'glockenschmied', name: 'Vael' };
const stelle = (art = 'skelett', anteil = 0.4, elite) => {
  const m = neuerGegner([8, 6, art, elite]);
  Object.assign(m, { hp: m.max * anteil });
  zustand.gegner = [m];
  return m;
};
const ziehe = (sekunden) => {
  for (let s = 0; s < sekunden; s += 0.05) rechneBann(0.05);
};
const banne = (art, elite) => {
  stelle(art, 0.2, elite);
  assert.ok(beginneBann(), art);
  ziehe(3);
  return zustand.gebunden.at(-1);
};

beforeEach(() => {
  Object.assign(zustand, {
    tot: null,
    gebunden: [],
    begleiter: 0,
    befreit: new Set(),
    bann: null,
    beutel: [],
    diener: [],
  });
  starteSpiel(FIGUR);
  betrete('arena');
  Object.assign(zustand.held, { x: 6.5, y: 6, schlaegt: 0 });
  Object.assign(zustand, { pfad: [], beute: [] });
});

test('Jede Klasse hat ihr Gefäß, jedes Wesen eine bekannte Gabe und Tat', () => {
  for (const k of klassen) assert.ok(GEFAESSE[k.id], k.id);
  for (const [art, { gabe, tat }] of Object.entries(WESEN)) {
    assert.ok(GEGNER[art].tempo > 0 && TATEN[tat] && TUE[tat], art);
    for (const k in gabe) assert.ok(BONI[k], k);
  }
});

test('Nur geschwächte Gegner lassen sich bannen, Endgegner nie', () => {
  stelle('skelett', 0.9);
  assert.equal(bannziel(), null);
  const m = stelle('skelett', 0.4);
  assert.equal(bannziel(), m);
  stelle('mutterlauge', 0.05);
  assert.equal(bannziel(), null);
});

test('Die Kette braucht Zeit, reißt beim Loslaufen und schützt den Gebannten vor Schlägen', () => {
  const m = stelle();
  beginneBann();
  ziehe(0.5);
  schade(m, 1000);
  assert.ok(m.hp > 0 && !zustand.gebunden.length);
  zustand.pfad = [[5, 6]];
  ziehe(0.1);
  assert.equal(zustand.bann, null);
  zustand.pfad = [];
  beginneBann();
  ziehe(1.5);
  assert.equal(zustand.gebunden.length, 1);
  assert.ok(!zustand.gegner.includes(m));
});

test('Gebundene Wesen geben ihre Gabe, ins volle Gefäß passt keines mehr', () => {
  const vorher = werte().boni.schutz;
  const w = banne('skelett');
  assert.equal(werte().boni.schutz, vorher + gabeVon(w).schutz);
  banne('kobold');
  banne('brocken');
  stelle('krustling', 0.3);
  assert.equal(beginneBann(), false);
});

test('Gerufen kämpft es mit, gefallen ruht es', () => {
  const w = banne('skelett');
  G.befiehl();
  assert.ok(G.gestalt(w));
  G.gestalt(w).hp = 0;
  bewegeDiener(0.05);
  G.rechneGefaess(0.05);
  assert.ok(!w.draussen && w.ruhe > 0);
  G.befiehl();
  assert.equal(G.gestalt(w), undefined);
});

test('Voller Groll: Es reißt sich los. Wer es wieder bannt, bekommt dasselbe Wesen zurück', () => {
  const w = banne('skelett');
  zustand.gegner = [];
  G.befiehl();
  w.groll = 100;
  G.rechneGefaess(0.05);
  assert.equal(zustand.gebunden.length, 0);
  const [m] = zustand.gegner;
  assert.equal(m.wesen, w);
  m.hp = 1;
  Object.assign(zustand.held, { x: m.x, y: m.y });
  beginneBann();
  ziehe(2);
  assert.equal(zustand.gebunden[0], w);
  assert.ok(w.groll > 30);
});

test('Freilassen: Die Art dankt einmal für immer, die anderen beruhigen sich', () => {
  const [a, b] = [banne('brocken'), banne('kobold')];
  b.groll = 60;
  const ohne = werte().boni.def - gabeVon(a).def;
  G.lasseFrei(a);
  assert.ok(b.groll < 30);
  assert.ok(werte().boni.def > ohne && werte().boni.def < ohne + gabeVon(a).def);
});

test('Wesen und befreite Arten überstehen Speichern und Laden', () => {
  banne('kobold', { zug: 'flink', name: 'Grimm' });
  G.lasseFrei(banne('brocken'));
  const stand = JSON.parse(JSON.stringify(packe()));
  Object.assign(zustand, { gebunden: [], befreit: new Set() });
  starteSpiel(FIGUR, stand);
  assert.equal(zustand.gebunden[0].name, 'Grimm');
  assert.ok(zustand.befreit.has('brocken'));
});

test('Jede Tat wirkt auf einen Gegner in der Nähe', () => {
  for (const art of Object.keys(WESEN)) {
    const w = { art, name: 'Probe', grad: 1, groll: 0, elite: null, ruhe: 0, pause: 0, draussen: false };
    Object.assign(zustand, { gebunden: [w], begleiter: 0, diener: [] });
    stelle('brocken', 1);
    G.befiehl();
    assert.ok(G.befiehl(), art);
    assert.ok(w.pause > 0 && w.groll > 0, art);
  }
});
