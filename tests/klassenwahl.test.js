import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figurenliste, pruefeName, PLAETZE } from '../src/spiel/klassenwahl.js';
import { klassen, HAUT, TUCH, BAUMSTUFEN } from '../src/daten/klassen.js';

const attrappe = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};
const figur = (name) => ({ name, klasse: 'glockenschmied', haut: 0, tuch: 0, hardcore: false });

test('Namen brauchen 2 bis 15 Zeichen', () => {
  assert.ok(pruefeName(' A '));
  assert.ok(pruefeName('A'.repeat(16)));
  assert.equal(pruefeName('Vael'), '');
});

test('Figuren bleiben gespeichert und lassen sich löschen', () => {
  const sp = attrappe();
  assert.equal(figurenliste(sp).erwecke(figur('Vael')), '');
  const neu = figurenliste(sp);
  assert.equal(neu.alle()[0].name, 'Vael');
  neu.loesche(0);
  assert.equal(figurenliste(sp).alle().length, 0);
});

test('Mehr als 8 Figuren gehen nicht', () => {
  const l = figurenliste(attrappe());
  for (let k = 0; k < PLAETZE; k++) assert.equal(l.erwecke(figur('Vael')), '');
  assert.ok(l.erwecke(figur('Vael')));
  assert.equal(l.alle().length, PLAETZE);
});

test('Ohne oder mit kaputtem Speicher läuft die Liste trotzdem', () => {
  assert.equal(figurenliste(undefined).erwecke(figur('Vael')), '');
  assert.deepEqual(figurenliste({ getItem: () => '{kaputt' }).alle(), []);
});

test('Jede Klasse ist vollständig eingetragen', () => {
  assert.equal(klassen.length, 6);
  for (const k of klassen) {
    assert.equal(k.werte.length, 6);
    assert.equal(k.baeume.length, 3);
    k.baeume.forEach((b) => assert.equal(b.faehigkeiten.length, BAUMSTUFEN.length));
    assert.ok(HAUT[k.haut] && TUCH[k.tuch]);
  }
});
