// Prüft Rudel und Elite-Gegner: Größe, gemeinsames Aufwachen, Abstand, Eigenschaften und Beute.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL } from '../src/daten/level/verzeichnis.js';
import { ELITE } from '../src/daten/elite.js';
import { GEGNER } from '../src/daten/gegner/verzeichnis.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { karte, ladeKarte, istBoden } from '../src/spiel/karte.js';
import { stelleAuf } from '../src/spiel/aufstellung.js';
import { betrete } from '../src/spiel/level.js';
import { starteSpiel } from '../src/spiel/start.js';
import { bewegeGegner } from '../src/spiel/gegner.js';
import { schade } from '../src/spiel/kampf.js';
import { artVon } from '../src/spiel/elite.js';
import { werte } from '../src/spiel/werte.js';

starteSpiel();
const laufe = (s) => {
  for (let t = 0; t < s; t += 0.05) bewegeGegner(0.05);
};
const buehne = (...gegner) => {
  betrete('laugenkammer');
  Object.assign(zustand.held, { x: 12, y: 12, langsam: 0, fest: 0 });
  Object.assign(zustand, { gegner, tot: null, leben: werte().maxLeben, beute: [] });
  return gegner;
};

test('Jedes Rudel hat 5 bis 8 Tiere auf begehbarem Boden, in jedem Kampfort außer beim Endgegner', () => {
  for (const [id, l] of Object.entries(LEVEL)) {
    if (l.sicher || id === 'laugenkammer') continue;
    ladeKarte(id);
    assert.ok(karte.rudel.length && karte.elite.length, id);
    for (let k = 0; k < 10; k++) {
      const alle = stelleAuf(karte, 1);
      karte.rudel.forEach((r, nr) => {
        const zahl = alle.filter((m) => m.rudel === nr + 1 && !m.elite).length;
        assert.ok(zahl >= 5 && zahl <= 8, `${id} ${r}: ${zahl}`);
      });
      for (const m of alle) assert.ok(istBoden(m.x, m.y), id);
    }
    for (const [, , art, zug, name] of karte.elite) assert.ok(GEGNER[art] && ELITE[zug] && name, id);
  }
});

test('Wird einer aus dem Rudel getroffen, kommen alle', () => {
  const rudel = [0, 1, 2].map((k) => Object.assign(neuerGegner([18 + k * 0.6, 12, 'krustling']), { rudel: 1 }));
  const fremd = neuerGegner([19, 13, 'krustling']);
  buehne(...rudel, fremd);
  laufe(1);
  assert.ok(rudel.every((m) => !m.wach));
  schade(rudel[0], 1);
  laufe(1.5);
  assert.ok(rudel.every((m) => m.wach && m.x < 18));
  assert.equal(fremd.x, 19);
});

test('Ein Rudel umringt den Helden, statt ineinander zu stehen', () => {
  const rudel = [0, 1, 2, 3, 4, 5].map((k) =>
    Object.assign(neuerGegner([15, 12 + k * 0.01, 'krustling']), { rudel: 1 }),
  );
  buehne(...rudel);
  Object.assign(zustand, { leben: 1e6 });
  laufe(5);
  for (const a of rudel) for (const b of rudel) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.45);
  assert.ok(rudel.every((m) => Math.hypot(m.x - 12, m.y - 12) < 2.2));
});

test('Elite-Eigenschaften wirken', () => {
  const elite = (zug) => neuerGegner([13, 12, 'salzbrecher', { zug, name: 'Probe' }]);
  const [eisern, normal] = buehne(elite('eisern'), elite('flink'));
  assert.ok(normal.max > GEGNER.salzbrecher.leben * 3);
  schade(eisern, 20, true);
  schade(normal, 20, true);
  assert.equal(eisern.max - eisern.hp, 13);
  assert.equal(normal.max - normal.hp, 20);
  assert.ok(artVon(normal).tempo > GEGNER.salzbrecher.tempo * 1.3);
  const [kalt] = buehne(elite('kalt'));
  laufe(1);
  assert.ok(zustand.held.langsam > 0);
  const [sauger] = buehne(elite('saugend'));
  sauger.hp = 50;
  laufe(1);
  assert.ok(sauger.hp > 50 && kalt.hp === kalt.max);
  const rasend = elite('rasend');
  const ruhig = artVon(rasend).schaden;
  rasend.hp = 1;
  assert.ok(artVon(rasend).schaden > ruhig * 1.3);
});

test('Elite-Gegner lassen immer zwei besondere Stücke, Trank und Gold fallen', () => {
  const [m] = buehne(neuerGegner([13, 12, 'matrose', { zug: 'kalt', name: 'Probe' }]));
  schade(m, 1e5);
  assert.equal(zustand.beute.filter((b) => b.item?.q > 0).length, 2);
  assert.ok(zustand.beute.some((b) => b.item?.use === 'heal') && zustand.beute.some((b) => b.gold >= 60));
});
