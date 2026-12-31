// Beute: Seltenheiten, Eigenschaften, Beutelraster und Vergleich mit dem Angelegten.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete } from '../src/spiel/level.js';
import { werte } from '../src/spiel/werte.js';
import * as inventar from '../src/spiel/inventar.js';
import { BEUTEL, groesse, richteEin, ordne } from '../src/spiel/fachwerk.js';
import { erzeuge, erzeugeEinzigartig, besonderer, wuerfleGuete, faelltBei } from '../src/spiel/gegenstand.js';
import { vergleiche, urteil } from '../src/spiel/vergleich.js';
import { sammleEin, legeGold, lege } from '../src/spiel/beute.js';
import { packe } from '../src/spiel/spielstand.js';
import { GRUND, ATTRIBUTE, ZUSAETZE } from '../src/daten/gegenstaende.js';
import { EINZIGARTIG } from '../src/daten/einzigartig.js';
import { ENDE } from '../src/daten/namen.js';
import { BONI } from '../src/daten/boni.js';

const um = (it, name) => vergleiche(it).find((z) => z.name === name)?.um ?? 0;
const neu = (stand = null) => {
  Object.assign(zustand, { tot: null, beutel: [], truhe: [], angelegt: {}, beute: [], leichen: [] });
  starteSpiel({ klasse: 'glockenschmied', name: 'Vael' }, stand);
};
const liegtRichtig = (liste) => {
  const voll = new Set();
  for (const it of liste.filter((o) => o.ort)) {
    const [b, h] = groesse(it);
    assert.ok(it.ort[0] + b <= BEUTEL.b && it.ort[1] + h <= BEUTEL.h, it.n + ' ragt heraus');
    for (let i = 0; i < b * h; i++) {
      const k = `${it.ort[0] + (i % b)},${it.ort[1] + Math.floor(i / b)}`;
      assert.ok(!voll.has(k), it.n + ' liegt auf etwas anderem');
      voll.add(k);
    }
  }
};

beforeEach(() => neu());

test('Alle Eigenschaften sind bekannt, jeder Platz hat Namen und genug Auswahl', () => {
  const bekannt = (k) => assert.ok(ATTRIBUTE[k] || BONI[k], k);
  ZUSAETZE.forEach(([k]) => bekannt(k));
  for (const [id, { art, bonus, n, text }] of Object.entries(EINZIGARTIG)) {
    assert.ok(GRUND[art]?.slot && n && text, id);
    Object.keys(bonus).forEach(bekannt);
  }
  for (const slot of new Set(Object.values(GRUND).map((g) => g.slot))) {
    if (!slot) continue;
    assert.ok(ENDE[slot].length, slot);
    assert.ok(ZUSAETZE.filter(([, , , , p]) => !p || p.split(' ').includes(slot)).length >= 5, slot);
    for (let grad = 1; grad <= 7; grad++)
      assert.ok(
        Object.values(GRUND).some((g) => g.slot === slot && faelltBei(g, grad)),
        `${slot} bei Grad ${grad}`,
      );
  }
});

test('Seltenere Funde tragen mehr Eigenschaften, einzigartige ihre eigenen', () => {
  const anzahl = (it) => Object.keys(it.bonus).length;
  for (let k = 0; k < 200; k++) {
    const grad = 1 + (k % 7);
    assert.equal(anzahl(erzeuge('axt', 0, grad)), 0);
    assert.ok([1, 2].includes(anzahl(besonderer(1, grad))));
    assert.ok([3, 4].includes(anzahl(besonderer(2, grad))));
    const u = besonderer(3, grad);
    assert.equal(u.n, EINZIGARTIG[u.einzig].n);
  }
});

test('Je seltener, desto weniger fällt davon, starke Gegner geben mehr', () => {
  const zaehle = (glueck) => {
    const z = [0, 0, 0, 0];
    for (let k = 0; k < 20000; k++) z[wuerfleGuete(glueck)]++;
    return z;
  };
  const [a, b] = [zaehle(1), zaehle(2.2)];
  assert.ok(a[0] > a[1] && a[1] > a[2] && a[2] > a[3] && a[3] > 0);
  assert.ok(b[2] > a[2] && b[3] > a[3]);
});

test('Eigenschaften der Ausrüstung wirken wie die der Fähigkeiten', () => {
  const vorher = werte();
  zustand.angelegt.boots = { ...erzeuge('stiefel'), bonus: { tempo: 10, zauber: 50 } };
  assert.equal(werte().boni.tempo, vorher.boni.tempo + 10);
  assert.ok(werte().zauber[1] > vorher.zauber[1] * 1.4);
});

test('Im Beutel liegt nichts übereinander, Aufräumen verliert nichts, ein voller Beutel nimmt nichts an', () => {
  const arten = Object.keys(GRUND);
  let n = 0;
  while (inventar.nimmAuf(erzeuge(arten[(n * 7) % arten.length]))) n++;
  const vorher = [...zustand.beutel];
  liegtRichtig(vorher);
  ordne(zustand.beutel, BEUTEL);
  liegtRichtig(zustand.beutel);
  assert.ok(zustand.beutel.every((it) => it.ort) && vorher.every((it) => zustand.beutel.includes(it)));
});

test('Anlegen ohne Platz für das alte Stück ändert nichts', () => {
  zustand.beutel = [];
  zustand.angelegt.weapon = erzeuge('axt');
  const [alt, ring] = [zustand.angelegt.weapon, erzeuge('schwert')];
  assert.ok(inventar.nimmAuf(ring));
  while (inventar.nimmAuf(erzeuge('trank')));
  inventar.anlegen(ring);
  assert.equal(zustand.angelegt.weapon, alt);
  assert.ok(zustand.beutel.includes(ring) && ring.ort);
});

test('Der Vergleich sagt genau, was sich danach ändert', () => {
  zustand.angelegt.weapon = erzeuge('hammer');
  const besser = { ...erzeuge('kloeppel'), bonus: { str: 5 } };
  const schlechter = { ...erzeuge('stab'), bonus: {} };
  assert.ok(um(besser, 'Schaden') > 0 && urteil(besser) > 0);
  assert.ok(um(schlechter, 'Schaden') < 0 && urteil(schlechter) < 0);
  const [vorher, mehr] = [werte(), um(besser, 'Stärke')];
  zustand.beutel = [];
  inventar.nimmAuf(besser);
  inventar.anlegen(besser);
  assert.equal(werte().str, vorher.str + mehr);
});

test('Gold fliegt von weitem zu, Gewöhnliches bleibt liegen, bis man es antippt', () => {
  betrete('arena');
  zustand.beute = [];
  const { x, y } = zustand.held;
  legeGold({ x: x + 1.2, y }, 40);
  lege(x, y, erzeuge('helm'));
  const gold = zustand.gold;
  sammleEin();
  assert.equal(zustand.gold, gold + 40);
  assert.equal(zustand.beute.length, 1);
  zustand.wunsch = zustand.beute[0];
  sammleEin();
  assert.equal(zustand.beute.length, 0);
});

test('Alte Spielstände ohne Plätze: alles bekommt einen oder bleibt als Rest erhalten', () => {
  const stand = packe();
  stand.beutel = Array.from({ length: 40 }, () => ({ art: 'axt', q: 1, n: 'Kriegsaxt', bonus: { str: 3 } }));
  neu(stand);
  assert.equal(zustand.beutel.length, 40);
  liegtRichtig(zustand.beutel);
  assert.ok(richteEin(zustand.beutel, BEUTEL).length > 0);
  zustand.beutel = [erzeugeEinzigartig('tiefe')];
  neu(packe());
  assert.equal(zustand.beutel[0].einzig, 'tiefe');
});
