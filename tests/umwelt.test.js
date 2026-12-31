import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVEL } from '../src/daten/level/verzeichnis.js';
import { rechneSchlag } from '../src/spiel/schlag.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { karte, ladeKarte } from '../src/spiel/karte.js';
import { betrete, offeneAusgaenge } from '../src/spiel/level.js';
import { rechneUmwelt } from '../src/spiel/umwelt.js';
import { wasserBei } from '../src/spiel/umwelt/gezeiten.js';
import { STEG } from '../src/spiel/grundriss.js';
import { bewegeGegner } from '../src/spiel/gegner.js';
import { bewegeGeschosse } from '../src/spiel/geschosse.js';
import { bewegeHeld } from '../src/spiel/bewegung.js';
import { staerkeVon } from '../src/spiel/werte.js';
import { wirke } from '../src/spiel/faehigkeit.js';
import { kannAngreifen } from '../src/spiel/ziele.js';
import { starteSpiel } from '../src/spiel/start.js';

starteSpiel({ klasse: 'dornenjaeger', name: 'Vael' });

const ort = (level, x, y) => {
  betrete(level);
  Object.assign(zustand, { gegner: [], leben: 60, tot: null, geschosse: [], pfad: [] });
  Object.assign(zustand.held, { x, y, langsam: 0, fest: 0 });
};
const laufe = (s, tu) => {
  for (let t = 0; t < s; t += 0.05) tu(0.05);
};
const alles = (dt) => (bewegeGegner(dt), bewegeGeschosse(dt));

test('Jeder Ort ist von den Brackwiesen aus zu erreichen und führt zurück', () => {
  const da = new Set(['brackwiesen']);
  for (const id of da) {
    ladeKarte(id);
    karte.ausgaenge.forEach((a) => da.add(a.nach));
  }
  assert.equal(da.size, Object.keys(LEVEL).length);
});

test('Die Flut kommt und geht, bremst in der Senke und nur dort', () => {
  ort('ertrunkenerhof', 19, 11);
  rechneUmwelt(0.05);
  assert.ok(zustand.held.langsam <= 0);
  laufe(13, rechneUmwelt);
  assert.equal(wasserBei(zustand.umwelt.gezeiten, 19, 11), 1);
  assert.equal(wasserBei(zustand.umwelt.gezeiten, 6, 7), 0);
  assert.ok(zustand.held.langsam > 0 && zustand.leben < 60);
  laufe(9.5, rechneUmwelt);
  assert.equal(zustand.umwelt.gezeiten.pegel, 0);
});

test('Stege brechen erst nach einer Frist, Schollen nie', () => {
  ort('krustenpfad', 6, 6.5);
  laufe(3, rechneUmwelt);
  assert.equal(zustand.umwelt.bruch.felder.size, 0);
  const y = karte.felder.findIndex((z) => z.includes(STEG));
  Object.assign(zustand.held, { x: karte.felder[y].indexOf(STEG) + 0.5, y: y + 0.5 });
  laufe(0.8, rechneUmwelt);
  assert.equal(zustand.leben, 60);
  laufe(1, rechneUmwelt);
  assert.ok(zustand.leben < 60);
});

test('Falle hält fest, schnappt nur einmal zu und weckt Gegner', () => {
  const [x, y] = LEVEL.reusenwald.fallen[0];
  ort('reusenwald', x, y);
  zustand.gegner = [neuerGegner([x + 3, y, 'krustling'])];
  rechneUmwelt(0.05);
  assert.ok(zustand.held.fest > 1 && zustand.gegner[0].wach);
  zustand.pfad = [[x - 1, y]];
  bewegeHeld(0.05);
  assert.equal(zustand.held.x, x);
  zustand.held.fest = 0;
  rechneUmwelt(0.05);
  assert.equal(zustand.held.fest, 0);
});

test('Blitz trifft nach der Warnung alle im Kreis, wer weggeht bleibt heil', () => {
  ort('wrackfeld', 8, 8);
  const s = zustand.umwelt.gewitter;
  s.takt = 99;
  s.ziele = [{ x: 8, y: 8, t: 0.5 }];
  zustand.gegner = [neuerGegner([8.3, 8, 'brocken'])];
  zustand.held.x = 11;
  laufe(0.6, rechneUmwelt);
  assert.equal(zustand.leben, 60);
  assert.ok(zustand.gegner[0].hp < zustand.gegner[0].max);
  s.ziele = [{ x: 11, y: 8, t: 0.1 }];
  laufe(0.2, rechneUmwelt);
  assert.ok(zustand.leben < 60);
});

test('Der Strahl des Leuchtfeuers blendet Gegner nur beim Überstreichen', () => {
  ort('leuchtturmkeller', 17, 4);
  zustand.gegner = [neuerGegner([17, 25.6, 'matrose'])];
  rechneUmwelt(0.05);
  assert.equal(zustand.gegner[0].fest, 0);
  zustand.umwelt.leuchtfeuer.winkel = Math.PI / 2;
  rechneUmwelt(0.01);
  assert.ok(zustand.gegner[0].fest > 0.5);
});

test('Dorne stoßen im Takt des Herzens zu', () => {
  const [x, y] = LEVEL.leib.dornen[0];
  ort('leib', x, y);
  laufe(2.6, rechneUmwelt);
  assert.equal(zustand.leben, 60);
  laufe(0.3, rechneUmwelt);
  assert.ok(zustand.leben < 60);
});

test('Tiefere Orte stärken Gegner, der Weg in den Leib öffnet erst nach dem Boss', () => {
  betrete('laugenkammer');
  const [boss] = zustand.gegner;
  assert.ok(boss.max > 1 && boss.kraft === staerkeVon(5) && staerkeVon(1) === 1);
  assert.ok(!offeneAusgaenge().some((a) => a.nach === 'leib'));
  zustand.gegner = [];
  assert.ok(offeneAusgaenge().some((a) => a.nach === 'leib'));
});

const kampf = (art, weit) => {
  ort('laugenkammer', 12.5, 12);
  const m = neuerGegner([12.5 + weit, 12, art]);
  zustand.gegner = [m];
  return m;
};

test('Laternengeist warnt, zerspringt und verschwindet', () => {
  kampf('laternengeist', 1);
  laufe(0.6, alles);
  assert.equal(zustand.leben, 60);
  laufe(1, alles);
  assert.ok(zustand.leben < 60 && !zustand.gegner.length);
});

test('Rippenspinne überbrückt den Abstand im Sprung', () => {
  const m = kampf('rippenspinne', 4);
  m.takt = 0;
  laufe(0.6, alles);
  assert.ok(Math.abs(m.x - 12.5) < 1.5);
});

test('Kokon brütet höchstens vier Krustlinge und bleibt stehen', () => {
  const m = kampf('kokon', 3);
  laufe(40, alles);
  assert.equal(zustand.gegner.length, 5);
  assert.equal(m.x, 15.5);
});

test('Druckwelle des Herzens trifft nur, wer in Sicht steht', () => {
  betrete('leib');
  const herz = zustand.gegner.find((m) => m.art === 'herz');
  const welle = (x, y) => {
    Object.assign(zustand, { gegner: [herz], leben: 60, tot: null, geschosse: [] });
    Object.assign(zustand.held, { x, y });
    Object.assign(herz, { takt: 0, ansage: 0, welle: null, schuss: 99 });
    laufe(3, alles);
    return zustand.leben;
  };
  assert.ok(welle(26, 25) < 60);
  assert.equal(welle(16.9, 20.6), 60); // hinter der Rippe
});

test('Wo der Grundangriff am großen Herzen ansetzt, trifft er auch', () => {
  const m = kampf('herz', 2.25);
  zustand.ziel = m;
  assert.ok(kannAngreifen({}));
  wirke('hieb', 9e9);
  for (let k = 0; k < 10; k++) rechneSchlag(zustand.held, 0.05);
  assert.ok(m.hp < m.max);
});
