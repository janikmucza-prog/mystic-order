// Siedlung, Tod, Handel, Truhe, Portal und Spielstand.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import './arena.js';
import { zustand } from '../src/spiel/zustand.js';
import { karte } from '../src/spiel/karte.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete, pruefeAusgang, offeneAusgaenge } from '../src/spiel/level.js';
import { beginneUebergang, rechneUebergang } from '../src/spiel/uebergang.js';
import { verletzeHeld } from '../src/spiel/kampf.js';
import { wirke } from '../src/spiel/faehigkeit.js';
import { werte } from '../src/spiel/werte.js';
import { erwache, pruefeLeichen, leichenHier } from '../src/spiel/tod.js';
import { ware, kaufe, verkaufe, preis, erloes } from '../src/spiel/handel.js';
import { lagereEin, nimmHeraus } from '../src/spiel/truhe.js';
import { pruefeBesuch } from '../src/spiel/leute.js';
import { benutzen } from '../src/spiel/inventar.js';
import { erzeuge } from '../src/spiel/gegenstand.js';
import { packe, ablage } from '../src/spiel/spielstand.js';
import { figurenliste } from '../src/spiel/klassenwahl.js';
import { bei } from '../src/kern/ereignisse.js';
import { LEUTE } from '../src/daten/leute.js';
import { GRUND } from '../src/daten/gegenstaende.js';

const gehDurch = () => {
  pruefeAusgang((a) => beginneUebergang({ ...a, art: 'portal' }));
  while (rechneUebergang(0.05));
};
const attrappe = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), m };
};
const FIGUR = { klasse: 'glockenschmied', name: 'Vael' };
const leere = () =>
  Object.assign(zustand, {
    tot: null,
    hardcore: false,
    stufe: 1,
    erfahrung: 0,
    punkte: 0,
    gold: 0,
    angelegt: {},
    beutel: [],
    truhe: [],
    leichen: [],
    portal: null,
    entdeckt: new Set(),
  });
const neu = (stand, figur = FIGUR) => {
  leere();
  starteSpiel(figur, stand);
};
const gehe = (x, y) => Object.assign(zustand.held, { x, y });

beforeEach(() => neu());

test('Das Spiel beginnt in Pfahlheim, dort wird nicht gekämpft', () => {
  assert.equal(karte.id, 'pfahlheim');
  assert.equal(zustand.gegner.length, 0);
  assert.equal(wirke('droehnhieb', 1e10), 0);
  assert.ok(wirke('trank', 1e10) > 0);
});

test('Wer fällt, verliert ein Zehntel Gold, erwacht in Pfahlheim und holt sich seine Ausrüstung zurück', () => {
  betrete('brackwiesen');
  zustand.gold = 200;
  const waffe = zustand.angelegt.weapon;
  const beutel = zustand.beutel.length;
  gehe(15, 7);
  verletzeHeld(1e6);
  assert.ok(zustand.tot && !zustand.angelegt.weapon);
  assert.equal(zustand.gold, 180);
  verletzeHeld(1e6);
  assert.equal(zustand.leichen.length, 1);
  erwache();
  assert.equal(karte.id, 'pfahlheim');
  assert.equal(zustand.leben, werte().maxLeben);
  assert.equal(leichenHier().length, 0);
  betrete('brackwiesen');
  gehe(15.3, 7);
  pruefeLeichen();
  assert.equal(zustand.angelegt.weapon, waffe);
  assert.equal(zustand.beutel.length, beutel);
  assert.equal(zustand.leichen.length, 0);
});

test('Wer vor dem Bergen noch einmal fällt, findet den alten Leichnam in der Siedlung', () => {
  betrete('brackwiesen');
  const waffe = zustand.angelegt.weapon;
  verletzeHeld(1e6);
  assert.ok(!zustand.tot.heim && leichenHier().length === 1);
  erwache();
  betrete('arena');
  zustand.angelegt.helm = erzeuge('helm');
  verletzeHeld(1e6);
  assert.ok(zustand.tot.heim && leichenHier()[0].angelegt.helm);
  erwache();
  const [l] = leichenHier();
  assert.equal(l.angelegt.weapon, waffe);
  gehe(l.x, l.y);
  pruefeLeichen();
  assert.equal(zustand.angelegt.weapon, waffe);
  assert.equal(zustand.leichen.length, 1);
  zustand.leichen = [];
});

test('Belegte Plätze: Ausrüstung vom Leichnam geht in den Beutel, bei vollem Beutel bleibt sie liegen', () => {
  betrete('brackwiesen');
  verletzeHeld(1e6);
  erwache();
  betrete('brackwiesen');
  zustand.angelegt.weapon = erzeuge('axt');
  zustand.beutel = Array.from({ length: 9 }, () => erzeuge('hammer', 1)); // je 2 x 3 Kästchen, einer passt nicht
  const [l] = leichenHier();
  gehe(l.x, l.y);
  pruefeLeichen();
  assert.equal(zustand.leichen.length, 1);
  zustand.beutel.splice(0, 2);
  pruefeLeichen();
  assert.equal(zustand.leichen.length, 0);
  assert.equal(zustand.beutel.at(-1).art, 'hammer');
});

test('Hardcore: kein Erwachen, auch nicht nach neuem Laden', () => {
  neu(null, { ...FIGUR, hardcore: true });
  betrete('brackwiesen');
  verletzeHeld(1e6);
  erwache();
  assert.ok(zustand.tot);
  const stand = packe();
  assert.ok(stand.gefallen);
  neu(stand, { ...FIGUR, hardcore: true });
  assert.ok(zustand.tot && !zustand.angelegt.weapon);
});

test('Spielstand übersteht Speichern und Laden, Leichname liegen danach in Pfahlheim', () => {
  betrete('brackwiesen');
  verletzeHeld(1e6);
  erwache();
  Object.assign(zustand, { stufe: 7, erfahrung: 33, punkte: 2, gold: 321 });
  zustand.attribute.str = 44;
  zustand.angelegt.helm = erzeuge('helm', 2);
  zustand.truhe.push({ ...erzeuge('ring', 1), ort: [2, 3] });
  const sp = attrappe();
  assert.ok(ablage(sp, 'abc123').schreibe(packe()));
  const vorher = structuredClone({ helm: zustand.angelegt.helm, truhe: zustand.truhe, beutel: zustand.beutel });
  neu(ablage(sp, 'abc123').lies());
  assert.deepEqual([zustand.stufe, zustand.erfahrung, zustand.punkte, zustand.gold], [7, 33, 2, 321]);
  assert.equal(zustand.attribute.str, 44);
  assert.deepEqual({ helm: zustand.angelegt.helm, truhe: zustand.truhe, beutel: zustand.beutel }, vorher);
  assert.ok(zustand.entdeckt.has('brackwiesen'));
  assert.equal(leichenHier().length, 1);
  gehe(leichenHier()[0].x, leichenHier()[0].y);
  pruefeLeichen();
  assert.equal(zustand.angelegt.weapon.art, 'hammer');
});

test('Kaputte, fremde oder fehlende Spielstände stören nicht', () => {
  const sp = attrappe();
  sp.setItem('mystic-order-stand-abc123', '{kaputt');
  assert.equal(ablage(sp, 'abc123').lies(), null);
  assert.equal(ablage(undefined, 'abc123').lies(), null);
  assert.equal(ablage(sp, null).schreibe({}), false);
  neu({ fassung: 1, stufe: 'x', beutel: [{ art: 'gibtsnicht' }, { art: 'trank' }], angelegt: { weapon: null } });
  assert.equal(zustand.stufe, 1);
  assert.equal(zustand.beutel.length, 1);
});

test('Figurenliste merkt sich den Stand und gibt alten Figuren eine Kennung', () => {
  const sp = attrappe();
  sp.setItem('mystic-order-figuren', JSON.stringify([{ name: 'Alt', klasse: 'glockenschmied', stufe: 1 }]));
  const seite = figurenliste(sp);
  const [f] = seite.alle();
  assert.ok(f.id);
  figurenliste(sp).merke(f.id, { stufe: 9 }); // das laufende Spiel hat seine eigene Liste
  seite.erwecke({ name: 'Neu', klasse: 'glockenschmied' });
  assert.deepEqual(
    figurenliste(sp)
      .alle()
      .map((o) => o.stufe),
    [9, 1],
  );
  assert.equal(seite.loesche(0).id, f.id);
});

test('Kaufen kostet, Verkaufen bringt weniger, nichts lässt sich endlos hin und her handeln', () => {
  for (const art of Object.keys(GRUND)) assert.ok(preis(erzeuge(art, 1)) > erloes(erzeuge(art)), art);
  const [trank] = ware('heilerin');
  kaufe('heilerin', trank);
  assert.equal(zustand.beutel.filter((i) => i.art === 'trank').length, 2);
  zustand.gold = 5000;
  kaufe('heilerin', trank);
  kaufe('heilerin', trank);
  assert.equal(zustand.beutel.filter((i) => i.art === 'trank').length, 4);
  assert.equal(zustand.gold, 5000 - 2 * preis(trank));
  const stueck = ware('schmied')[0];
  const anzahl = ware('schmied').length;
  kaufe('schmied', stueck);
  assert.equal(ware('schmied').length, anzahl - 1);
  assert.ok(zustand.beutel.includes(stueck));
  const vorher = zustand.gold;
  verkaufe(stueck);
  assert.equal(zustand.gold, vorher + erloes(stueck));
  verkaufe(stueck);
  assert.equal(zustand.gold, vorher + erloes(stueck));
});

test('Truhe nimmt auf und gibt zurück', () => {
  const [it] = zustand.beutel;
  lagereEin(it);
  assert.ok(zustand.truhe.includes(it) && !zustand.beutel.includes(it));
  nimmHeraus(it);
  assert.ok(!zustand.truhe.length && zustand.beutel.includes(it));
});

test('Ansprechen erst aus der Nähe, die Heilerin heilt', () => {
  const gehoert = [];
  bei('besuch', (id) => gehoert.push(id));
  const [x, y, id] = karte.leute.find((p) => LEUTE[p[2]].heilt);
  zustand.leben = 5;
  zustand.besuch = { x, y, id };
  gehe(x + 3, y);
  pruefeBesuch();
  assert.equal(gehoert.length, 0);
  gehe(x + 1, y);
  pruefeBesuch();
  assert.deepEqual(gehoert, [id]);
  assert.equal(zustand.leben, werte().maxLeben);
});

test('Portalrolle: nach Pfahlheim, zurück an dieselbe Stelle, dann ist das Tor zu', () => {
  const rolle = () => zustand.beutel.find((i) => i.art === 'rolle');
  benutzen(rolle());
  assert.ok(rolle(), 'in der Siedlung wird sie nicht verbraucht');
  betrete('brackwiesen');
  gehe(15, 7);
  benutzen(rolle());
  assert.ok(!rolle());
  gehDurch();
  assert.equal(karte.id, 'brackwiesen', 'das Tor öffnet sich neben dem Helden');
  const tor = () => offeneAusgaenge().find((a) => a.portal);
  gehe(...tor().ort);
  gehDurch();
  assert.equal(karte.id, 'pfahlheim');
  gehDurch();
  assert.equal(karte.id, 'pfahlheim');
  gehe(...tor().ort);
  gehDurch();
  assert.equal(karte.id, 'brackwiesen');
  assert.deepEqual([zustand.held.x, zustand.held.y], [15, 7]);
  assert.ok(!tor());
});
