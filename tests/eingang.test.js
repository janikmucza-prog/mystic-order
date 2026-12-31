// Prüft Höhlen und Grüfte: hineingehen, drinnen am Ausgang stehen, Ebenen, und dass sich beide klar unterscheiden.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL } from '../src/daten/level/verzeichnis.js';
import { EINGAENGE } from '../src/daten/eingaenge.js';
import { zustand } from '../src/spiel/zustand.js';
import { karte, istBoden } from '../src/spiel/karte.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete, pruefeAusgang } from '../src/spiel/level.js';
import { beginneUebergang, rechneUebergang, verschwunden, aufgeloest, HIN } from '../src/spiel/uebergang.js';
import { davor, istEingang, versperrt, wieTief } from '../src/spiel/eingang.js';

const geh = (a) => beginneUebergang({ ...a, art: 'gang' });
const ausgang = (nach) => karte.ausgaenge.find((a) => a.nach === nach);
const abstand = ([x, y]) => Math.hypot(zustand.held.x - x, zustand.held.y - y);
const steh = ([x, y]) => Object.assign(zustand.held, { x, y });
const zuEnde = () => {
  while (rechneUebergang(0.05));
};

beforeEach(() => {
  zustand.uebergang = null;
  starteSpiel({ klasse: 'glockenschmied', name: 'Vael' });
});

test('Der Held geht in die Höhle hinein und steht drinnen direkt am Ausgang', () => {
  betrete('brackwiesen');
  const maul = ausgang('hoehle');
  steh(maul.ort);
  pruefeAusgang(geh);
  assert.equal(karte.id, 'brackwiesen', 'erst geht er hinein');
  rechneUebergang(HIN * 0.6);
  assert.ok(wieTief(maul, zustand.held.x, zustand.held.y) > 0.4 && verschwunden().weg > 0.4);
  assert.equal(aufgeloest(), 0, 'er löst sich nicht in Licht auf');
  zuEnde();
  assert.equal(karte.id, 'hoehle');
  const hinaus = ausgang('brackwiesen');
  assert.ok(abstand(hinaus.ort) > 1 && abstand(hinaus.ort) < 1.6);
  assert.ok(istBoden(zustand.held.x, zustand.held.y));
  assert.equal(verschwunden(), null);
});

test('Hinunter, hinauf und hinaus: man kommt immer dort heraus, wo man hineinging', () => {
  betrete('brackwiesen');
  for (const [von, nach] of [
    ['brackwiesen', 'hoehle'],
    ['hoehle', 'hoehlengrund'],
    ['hoehlengrund', 'hoehle'],
    ['hoehle', 'brackwiesen'],
  ]) {
    assert.equal(karte.id, von);
    steh(ausgang(nach).ort);
    pruefeAusgang(geh);
    zuEnde();
    assert.equal(karte.id, nach);
    assert.ok(abstand(davor(ausgang(von))) < 0.01, `${von} nach ${nach}`);
  }
});

test('Höhlen haben Fels und Erde, Grüfte Mauerwerk', () => {
  const HOEHLE = ['hoehlenmaul', 'stollenmaul', 'felsloch', 'hoehlenausgang'];
  for (const id of ['hoehle', 'hoehlengrund']) {
    betrete(id);
    assert.ok(!karte.gemauert.flat().includes(true), id);
    assert.ok(karte.ausgaenge.every((a) => HOEHLE.includes(a.bild)));
    assert.ok(!karte.objekte.some(([, , art]) => ['wandfackel', 'kerzenreihe', 'fackel', 'sarg'].includes(art)));
  }
  betrete('aschegruft');
  const boden = karte.felder.flatMap((zeile, j) =>
    zeile.map((f, i) => f && karte.gemauert[j][i]).filter((g) => g !== 0),
  );
  assert.ok(boden.filter(Boolean).length > boden.length * 0.6, 'die Gruft ist überwiegend gemauert');
  assert.equal(LEVEL.brackwiesen.ausgaenge.find((a) => a.nach === 'aschegruft').bild, 'gruftportal');
});

test('Fels und Mauer eines Eingangs versperren den Weg, die Öffnung bleibt frei', () => {
  for (const [id, { ausgaenge = [] }] of Object.entries(LEVEL))
    for (const a of ausgaenge.filter(istEingang)) {
      assert.ok(!versperrt(a, ...a.ort) && !versperrt(a, ...davor(a)), id);
      const [hinein, quer, r] = EINGAENGE[a.bild].sperrt[0] ?? [];
      if (!r || a.nachSieg) continue;
      const p = a.spiegel ? [a.ort[0] - hinein, a.ort[1] + quer] : [a.ort[0] + quer, a.ort[1] - hinein];
      assert.ok(versperrt(a, ...p), id);
    }
});
