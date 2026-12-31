// Die ersten fünf Minuten: worauf die Hand zeigt und wann sie verschwindet.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete, vergissLevel } from '../src/spiel/level.js';
import { naechsterSchritt, starteEinstieg, lerne } from '../src/spiel/einstieg.js';
import { besiege } from '../src/spiel/kampf.js';
import { anlegen, nimmAuf } from '../src/spiel/inventar.js';
import { urteil } from '../src/spiel/vergleich.js';
import { packe, stelleHer } from '../src/spiel/spielstand.js';

starteEinstieg();
const schritt = () => naechsterSchritt()?.id;

beforeEach(() => {
  vergissLevel();
  Object.assign(zustand, { angelegt: {}, beutel: [], beute: [], bezwungen: new Set(), einstieg: null, tot: null });
  starteSpiel({ klasse: 'glockenschmied', name: 'Vael' });
});

test('Laufen, hinaus, erster Kampf, erster Fund, anlegen: eines nach dem anderen', () => {
  assert.equal(schritt(), 'laufen');
  zustand.held.x += 3;
  assert.equal(schritt(), 'hinaus');
  betrete('arena');
  const [m] = [neuerGegner([zustand.held.x + 1, zustand.held.y, 'skelett'])];
  Object.assign(zustand, { gegner: [m], beute: [] });
  assert.equal(schritt(), 'gefallen');
  besiege(m);
  assert.equal(schritt(), 'fund');
  const { item } = zustand.beute.find((l) => l.item?.q === 1 && urteil(l.item) > 0);
  zustand.beute = [];
  nimmAuf(item);
  lerne('fund');
  assert.equal(schritt(), 'anlegen');
  anlegen(item);
  assert.notEqual(schritt(), 'anlegen');
});

test('Wenig Leben geht vor, und in der Pause zeigt die Hand nichts', () => {
  zustand.leben = 10;
  assert.equal(schritt(), 'trank');
  zustand.pause = true;
  assert.equal(schritt(), undefined);
  zustand.pause = false;
});

test('Was gelernt ist, bleibt gelernt, und alte Figuren sehen keine Hand', () => {
  lerne('laufen');
  const stand = JSON.parse(JSON.stringify(packe()));
  stelleHer(stand);
  assert.equal(schritt(), 'hinaus');
  delete stand.gelernt;
  stelleHer(stand);
  assert.equal(schritt(), undefined);
});
