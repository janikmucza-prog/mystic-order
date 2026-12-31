// Prüft die Höhlen, die bei jedem Spiel neu gebaut werden, und ihre Schatztruhen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LEVEL } from '../src/daten/level/verzeichnis.js';
import { GEGNER } from '../src/daten/gegner/verzeichnis.js';
import { GRUPPEN } from '../src/daten/teilstuecke/gruppen.js';
import { baueHoehle } from '../src/spiel/hoehle/hoehlenbau.js';
import { erreichbar } from '../src/spiel/hoehle/gelaende.js';
import { BODEN } from '../src/spiel/grundriss.js';
import { davor } from '../src/spiel/eingang.js';
import { zustand } from '../src/spiel/zustand.js';
import { karte } from '../src/spiel/karte.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete } from '../src/spiel/level.js';
import { pruefeSchaetze } from '../src/spiel/schatz.js';

const gebaute = Object.entries(LEVEL).filter(([, l]) => l.bauplan);
const SAATEN = Array.from({ length: 150 }, (_, k) => 1 + k * 7919);
const nachbarn = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

test('Jede Höhle ist zusammenhängend, alles darin ist erreichbar', () => {
  for (const [id, l] of gebaute)
    for (const saat of SAATEN) {
      const h = baueHoehle(l, saat);
      const da = erreichbar(h.felder, ...h.start);
      const wo = `${id}, Saat ${saat}`;
      assert.equal(da.size, h.felder.flat().filter((f) => f === BODEN).length, wo);
      const orte = [...h.gegner, ...h.rudel, ...h.elite, ...h.schaetze, ...h.beute];
      orte.push(...h.ausgaenge.flatMap((a) => [a.ort, davor(a)]));
      for (const [x, y] of orte) assert.ok(da.has(Math.floor(y) * h.groesse + Math.floor(x)), `${wo}: ${x}, ${y}`);
      const [sx, sy] = h.start;
      for (const a of h.ausgaenge) assert.ok(Math.hypot(a.ort[0] - sx, a.ort[1] - sy) > 1, wo);
      for (const [x, y] of [...h.rudel, ...h.elite])
        assert.ok(Math.hypot(x - sx, y - sy) > 4, `${wo}: Gegner am Eingang`);
      const p = l.bauplan;
      const mitSchatz = [p.anfang, p.ende, ...p.raeume, ...p.sackgassen].filter((r) => p.teile[r].schatz);
      assert.equal(h.schaetze.length, mitSchatz.length, wo);
    }
});

test('Höhlen sind groß, unregelmäßig und jedes Mal anders, dieselbe Saat ergibt dieselbe', () => {
  for (const [, l] of gebaute) {
    assert.deepEqual(baueHoehle(l, 5), baueHoehle(l, 5));
    const bilder = new Set();
    let [breit, eng] = [0, 0];
    for (const saat of SAATEN.slice(0, 30)) {
      const { felder } = baueHoehle(l, saat);
      bilder.add(JSON.stringify(felder));
      assert.ok(felder.flat().filter(Boolean).length > 400);
      felder.forEach((zeile, j) =>
        zeile.forEach((f, i) => {
          if (!f) return;
          const offen = nachbarn.filter(([a, b]) => felder[j + b]?.[i + a]).length;
          if (offen === 4) breit++;
          else if (offen === 2) eng++;
        }),
      );
    }
    assert.equal(bilder.size, 30);
    assert.ok(eng > breit * 0.08 && breit > eng, 'weite Flächen und enge Stellen');
  }
});

test('Teilstücke und Gruppen nennen nur, was es gibt', () => {
  const masse = JSON.parse(readFileSync('bilder/objekte/masse.json', 'utf8'));
  const flecken = readFileSync('src/grafik/flecken.js', 'utf8').match(/export const SPUR = \{([^}]+)\}/)[1];
  for (const [name, gr] of Object.entries(GRUPPEN)) {
    for (const [art] of [...gr.dinge, ...(gr.fest ? [[gr.fest]] : [])])
      assert.ok(masse[art] && existsSync(`bilder/objekte/${art}.webp`), `${name}: ${art}`);
    for (const [art] of gr.spuren) assert.match(flecken, new RegExp(`\\b${art}\\b`), name);
  }
  for (const [, { bauplan: p }] of gebaute) {
    for (const r of [p.anfang, p.ende, ...p.raeume, ...p.sackgassen]) assert.ok(p.teile[r], r);
    for (const t of Object.values(p.teile)) {
      t.gruppen.forEach((g) => assert.ok(GRUPPEN[g], g));
      [t.rudel?.[0], ...(t.einzeln || [])].filter(Boolean).forEach((g) => assert.ok(GEGNER[g], g));
    }
  }
});

test('Im selben Spiel bleibt die Höhle gleich, im nächsten ist sie neu', () => {
  const [id] = gebaute[0];
  starteSpiel();
  betrete(id);
  const erste = JSON.stringify(karte.felder);
  betrete('brackwiesen');
  betrete(id);
  assert.equal(JSON.stringify(karte.felder), erste);
  starteSpiel();
  betrete(id);
  assert.notEqual(JSON.stringify(karte.felder), erste);
});

test('Eine Schatztruhe öffnet sich beim Herantreten einmal und lässt Gutes zurück', () => {
  const [hort] = gebaute.find(([, { bauplan: p }]) => p.teile[p.ende].schatz === 2);
  starteSpiel();
  betrete(hort);
  zustand.beute = [];
  zustand.schaetze.forEach((s) => (s.offen = false));
  Object.assign(zustand.held, { x: karte.start[0], y: karte.start[1] });
  pruefeSchaetze();
  assert.equal(zustand.beute.length, 0);
  const s = zustand.schaetze.find((o) => o.guete === 2);
  Object.assign(zustand.held, { x: s.x + 0.5, y: s.y });
  pruefeSchaetze();
  assert.ok(s.offen && zustand.beute.filter((l) => l.item?.q > 0).length >= 2 && zustand.beute.some((l) => l.gold));
  const n = zustand.beute.length;
  pruefeSchaetze();
  assert.equal(zustand.beute.length, n);
  betrete('brackwiesen');
  betrete(hort);
  assert.ok(
    zustand.schaetze.some((o) => o.offen),
    'bleibt offen',
  );
});
