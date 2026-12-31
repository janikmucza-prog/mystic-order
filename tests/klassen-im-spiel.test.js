import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { werte } from '../src/spiel/werte.js';
import { waehleHeld } from '../src/spiel/held.js';
import { leiste } from '../src/spiel/leiste.js';
import { segne } from '../src/spiel/boni.js';
import { wirke } from '../src/spiel/faehigkeit.js';
import { schade } from '../src/spiel/kampf.js';
import { kannAngreifen } from '../src/spiel/ziele.js';
import { bewegeGeschosse } from '../src/spiel/geschosse.js';
import { rechneSchlag } from '../src/spiel/schlag.js';
import { lasseWirken } from '../src/spiel/wirkung.js';
import { freieSicht } from '../src/spiel/wegsuche.js';
import { bewegeGegner } from '../src/spiel/gegner.js';
import { betrete } from '../src/spiel/level.js';
import { alsAnhang, ausAnhang } from '../src/spiel/klassenwahl.js';
import { klassen } from '../src/daten/klassen/verzeichnis.js';
import { istBoden } from '../src/spiel/karte.js';

let uhr = 1e6;
const gegnerBei = (x, y, hp = 500) => Object.assign(neuerGegner([x, y, 'skelett']), { hp, max: hp });
const spiele = (klasse) => {
  Object.assign(zustand, {
    beutel: [],
    beute: [],
    angelegt: {},
    effekte: [],
    geschosse: [],
    segen: {},
    zonen: [],
    diener: [],
  });
  Object.assign(zustand, { ziel: null, pfad: [], stufe: 1, erfahrung: 0, held: { x: 6, y: 6, atk: 0 } });
  starteSpiel({ klasse, name: 'Vael' });
  betrete('arena');
};
const flieg = () => {
  for (let k = 0; k < 60; k++) {
    rechneSchlag(zustand.held, 0.05);
    bewegeGeschosse(0.05);
  }
};
beforeEach(() => (uhr += 1e6));

test('Figur kommt unverändert über die Adresse ins Spiel, Unsinn wird abgewiesen', () => {
  const f = { id: 'abc123xyz', klasse: 'sternenleser', name: 'Ödön & <b>', hardcore: true };
  assert.deepEqual(ausAnhang('#' + alsAnhang(f)), f);
  assert.equal(ausAnhang('#klasse=sternenleser&name=Vael&id=../boese').id, null);
  assert.equal(ausAnhang(''), null);
  assert.equal(ausAnhang('#klasse=drache&name=Vael'), null);
});

test('Jede Klasse startet mit den Werten aus der Klassenwahl', () => {
  for (const k of klassen) {
    spiele(k.id);
    const w = werte();
    assert.deepEqual([w.str, w.dex, w.vit, w.ene, w.maxLeben, w.maxMana], k.werte);
    assert.ok(zustand.angelegt.weapon);
  }
});

test('Jede Startfähigkeit ist bezahlbar und bewirkt etwas', () => {
  for (const k of klassen) {
    spiele(k.id);
    for (const f of leiste()) {
      Object.assign(zustand, { gegner: [gegnerBei(6.9, 6), gegnerBei(7, 7)], mana: werte().maxMana });
      Object.assign(zustand, { segen: {}, held: { x: 6, y: 6, atk: 0 } });
      const bild = () => JSON.stringify([zustand.gegner, Object.keys(zustand.segen), zustand.held.x]);
      const vorher = bild();
      assert.equal(wirke(f.id, uhr), f.abklingzeit, f.id);
      flieg();
      assert.notEqual(bild(), vorher, f.id);
      assert.ok(istBoden(zustand.held.x, zustand.held.y), f.id);
    }
  }
});

test('Fernangriffe brauchen ein Ziel mit freier Sicht und kosten sonst nichts', () => {
  spiele('dornenjaeger');
  zustand.gegner = [gegnerBei(8.5, 12.5)];
  const mana = zustand.mana;
  assert.equal(wirke('giftspitze', uhr), 0);
  assert.equal(zustand.mana, mana);
  assert.equal(freieSicht({ x: 4.5, y: 4.5 }, { x: 6.8, y: 4.5 }), false);
  zustand.gegner = [gegnerBei(9, 6)];
  zustand.ziel = zustand.gegner[0];
  assert.ok(kannAngreifen(leiste()[0]));
});

test('Gift schadet weiter, Fluch verstärkt, Stillstand hält fest', () => {
  spiele('dornenjaeger');
  const m = gegnerBei(8, 6);
  zustand.gegner = [m];
  m.gift = { jeSekunde: 10, rest: 2, takt: 0.5 };
  for (let k = 0; k < 40; k++) lasseWirken(0.1);
  assert.ok(m.hp >= 475 && m.hp <= 485);
  assert.equal(m.gift, null);
  const hp = m.hp;
  m.fluch = 5;
  schade(m, 10);
  assert.equal(m.hp, hp - 15);
  m.fest = 1;
  bewegeGegner(0.1);
  assert.equal(m.x, 8);
});

test('Ein Segen erhöht den Schaden und senkt den erlittenen', () => {
  spiele('glockenschmied');
  const { dmg, durchlass } = werte();
  segne('probe', 5, { waffe: 50, schutz: 50 }, '#fff');
  assert.ok(werte().dmg[1] > dmg[1] * 1.4);
  assert.equal(werte().durchlass, durchlass / 2);
});

test('Ohne Figur bleibt es beim Ritter', () => {
  zustand.klasse = null;
  waehleHeld(null);
  assert.deepEqual(
    leiste().map((f) => f.id),
    ['hieb', 'feuer', 'frost'],
  );
});
