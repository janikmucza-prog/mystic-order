// Wegsteine, Übergang und die drei Fluten.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { karte } from '../src/spiel/karte.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete } from '../src/spiel/level.js';
import { MIT_STEIN, istWach, pruefeWegstein, reiseZu } from '../src/spiel/wegstein.js';
import { rechneUebergang, aufgeloest } from '../src/spiel/uebergang.js';
import { waehleFlut, istOffen, flutHier } from '../src/spiel/flut.js';
import { besiege } from '../src/spiel/kampf.js';
import { packe, stelleHer } from '../src/spiel/spielstand.js';
import { LEVEL } from '../src/daten/level/verzeichnis.js';
import { FLUTEN } from '../src/daten/fluten.js';
import { WELTKARTE } from '../src/daten/weltkarte.js';

const steh = ([x, y]) => Object.assign(zustand.held, { x, y });
const reiseEnde = () => {
  while (rechneUebergang(0.05));
};

beforeEach(() => {
  Object.assign(zustand, { wegsteine: new Set(), entdeckt: new Set(), flut: 0, flutFrei: 0, uebergang: null });
  Object.assign(zustand, { portal: null, bezwungen: new Set() });
  starteSpiel({ klasse: 'glockenschmied', name: 'Vael' });
});

test('Wegstein: erwacht beim Betreten, danach reist man zwischen wachen Steinen', () => {
  steh(LEVEL.pfahlheim.wegstein);
  assert.ok(!reiseZu('krustenpfad'), 'schläft noch');
  betrete('krustenpfad');
  pruefeWegstein();
  assert.ok(!istWach('krustenpfad'), 'zu weit weg');
  steh(karte.wegstein);
  pruefeWegstein();
  assert.ok(istWach('krustenpfad'));
  assert.ok(reiseZu('pfahlheim'));
  rechneUebergang(0.4);
  assert.equal(karte.id, 'krustenpfad', 'erst löst er sich auf');
  assert.ok(aufgeloest() > 0);
  reiseEnde();
  assert.equal(karte.id, 'pfahlheim');
  assert.deepEqual([zustand.held.x, zustand.held.y], LEVEL.pfahlheim.wegstein);
  assert.equal(aufgeloest(), 0);
  steh(LEVEL.pfahlheim.start);
  assert.ok(!reiseZu('krustenpfad'), 'nur vom Stein aus');
});

test('Fluten: das Herz der Lauge öffnet die nächste, dort ist alles gefährlicher und die Steine schlafen', () => {
  assert.ok(!waehleFlut(1));
  betrete('brackwiesen');
  const [grad, kraft] = [karte.grad, zustand.gegner[0].kraft];
  zustand.wegsteine.add('0-brackwiesen');
  const herz = neuerGegner([5, 5, 'herz']);
  zustand.gegner.push(herz);
  besiege(herz);
  assert.ok(istOffen(1) && !istOffen(2));
  assert.ok(!waehleFlut(1), 'nur in der Siedlung');
  betrete('pfahlheim');
  assert.ok(waehleFlut(1));
  assert.equal(flutHier(), FLUTEN[1]);
  betrete('brackwiesen');
  assert.equal(karte.grad, grad + FLUTEN[1].aufschlag);
  assert.ok(zustand.gegner[0].kraft > kraft * 2);
  assert.ok(!istWach('brackwiesen'));
});

test('Spielstand: Fluten und Wegsteine bleiben, alte Stände bekommen Steine für bekannte Orte', () => {
  Object.assign(zustand, { flut: 1, flutFrei: 2, wegsteine: new Set(['1-wrackfeld']) });
  const stand = JSON.parse(JSON.stringify(packe()));
  Object.assign(zustand, { flut: 0, flutFrei: 0, wegsteine: new Set() });
  stelleHer(stand);
  assert.deepEqual([zustand.flut, zustand.flutFrei, istWach('wrackfeld')], [1, 2, true]);
  Object.assign(zustand, { flut: 0, flutFrei: 0 });
  const alt = { ...stand, entdeckt: ['krustenpfad', 'aschegruft'] };
  for (const neu of ['wegsteine', 'flut', 'flutFrei']) delete alt[neu];
  stelleHer(alt);
  assert.deepEqual([...zustand.wegsteine], ['0-krustenpfad']);
});

test('Jeder Ort liegt auf der Weltkarte, und jeder Stein hat ringsum Platz', () => {
  const orte = Object.keys(LEVEL).filter((id) => id !== 'arena'); // die gibt es nur in den Tests
  assert.deepEqual(Object.keys(WELTKARTE).sort(), orte.sort());
  assert.ok(MIT_STEIN.length > 5);
  for (const id of MIT_STEIN) {
    betrete(id);
    const [x, y] = karte.wegstein;
    for (const a of karte.ausgaenge) assert.ok(Math.hypot(a.ort[0] - x, a.ort[1] - y) > 2, id);
    for (const g of karte.objekte) assert.ok(Math.hypot(g[0] - x, g[1] - y) > 1.4, `${id}: ${g}`);
  }
});
