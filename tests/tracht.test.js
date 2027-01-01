// Prüft, dass jeder Gegenstand am Helden zu sehen ist: Angaben, Körper, Haltungen, Helme und das Packen der Bilder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { GRUND } from '../src/daten/gegenstaende.js';
import { EINZIGARTIG } from '../src/daten/einzigartig.js';
import { klassen as alle } from '../src/daten/klassen/verzeichnis.js';
import { HANDSCHUHE, HELME, RUESTUNGEN, SCHILDE, STIEFEL, WAFFEN, ZWEIERLEI } from '../src/daten/tracht.js';
import { aussehen, haltungVon, koerperVon } from '../src/grafik/helden/anlegen.js';
import { angaben, plane } from '../src/grafik/helden/blatt.js';
import { zugehoerig } from '../src/grafik/helden/faerbung.js';
import { entpacke, knochenNr } from '../src/grafik/helden/koerper.js';
import { lege, zurueck } from '../src/grafik/helden/rechnen.js';
import { relief } from '../src/grafik/helden/relief.js';

const TABELLE = { weapon: WAFFEN, shield: SCHILDE, helm: HELME, armor: RUESTUNGEN, gloves: HANDSCHUHE, boots: STIEFEL };
const klassen = alle.map((k) => k.id);
const RUESTZEUG = [null, ...Object.keys(RUESTUNGEN).map((art) => ({ art }))];
const alleKoerper = klassen.flatMap((id) => RUESTZEUG.map((armor) => koerperVon(id, { armor })));
const koerper = (id) => entpacke(JSON.parse(readFileSync(`bilder/helden/${id}.json`, 'utf8')));

test('Jedes tragbare Stück hat Angaben, wie es am Helden aussieht', () => {
  for (const [art, g] of Object.entries(GRUND)) if (TABELLE[g.slot]) assert.ok(TABELLE[g.slot][art], art);
});

test('Jeder Helm und jede klobige Waffe ist geformt, auch die einzigartigen', () => {
  const geformt = (art) => HELME[art] || WAFFEN[art]?.geformt;
  const einzig = Object.entries(EINZIGARTIG).filter(([, e]) => geformt(e.art));
  const arten = [...Object.keys(HELME), ...Object.keys(WAFFEN)].filter(geformt);
  for (const name of [...arten, ...einzig.map(([n]) => n)])
    assert.ok(existsSync(`bilder/helden/formen/${name}.json`), name);
});

test('Jede Klinge eines Paares ist einzeln gemalt', () => {
  const paare = (art) => WAFFEN[art]?.paar;
  const einzig = Object.entries(EINZIGARTIG).filter(([, e]) => paare(e.art));
  for (const name of [...Object.keys(WAFFEN).filter(paare), ...einzig.map(([n]) => n)])
    assert.ok(existsSync(`bilder/gegenstaende/${name}-rechts.webp`), name);
  for (const name of ZWEIERLEI) assert.ok(existsSync(`bilder/gegenstaende/${name}-links.webp`), name);
});

test('Jeder Körper hat sein Blatt mit den vier Ansichten', () => {
  for (const id of alleKoerper) assert.ok(existsSync(`bilder/helden/${id}.webp`), id);
});

test('Jede Klasse kann jede Waffe halten, mit und ohne Schild', () => {
  for (const id of alleKoerper) {
    const k = koerper(id);
    const bilder = Object.values(k.bilder).reduce((a, b) => a + b, 0);
    for (const art in WAFFEN)
      for (const shield of [null, { art: 'eisen' }]) {
        const lagen = k.haltungen[haltungVon({ weapon: { art }, shield })];
        assert.equal(lagen?.length, bilder * k.knochen.length * 12, `${id} ${art}`);
        assert.ok(lagen.every(Number.isFinite), `${id} ${art}`);
      }
    assert.ok(k.haut.orte.every(Number.isFinite), id);
    assert.ok(k.knochen.length <= 20, 'so viele Knochen kennt das Malwerk');
  }
});

test('Anderes Stück, anderes Aussehen; Ring und Werte ändern nichts', () => {
  const a = { weapon: { art: 'hammer' } };
  assert.notEqual(aussehen(a), aussehen({ weapon: { art: 'hammer', einzig: 'tiefe' } }));
  assert.notEqual(aussehen(a), aussehen({ ...a, helm: { art: 'helm' } }));
  assert.equal(aussehen(a), aussehen({ weapon: { art: 'hammer', str: 5 }, ring1: { art: 'ring' } }));
});

test('Mit Schild bleibt von zwei Klingen eine in der Hand', () => {
  assert.equal(haltungVon({ weapon: { art: 'klingen' } }), 'doppel');
  assert.equal(haltungVon({ weapon: { art: 'klingen' }, shield: { art: 'turm' } }), 'eine_schild');
  assert.equal(haltungVon({}), 'eine');
});

test('Eine Lage führt hin und wieder zurück', () => {
  const m = [0, -1, 0, 2, 1, 0, 0, 3, 0, 0, 1, 4];
  assert.deepEqual(zurueck(m, lege(m, [5, 6, 7])), [5, 6, 7]);
});

// Ein Bild, auf dem ein Streifen von oben bis unten gemalt ist
function streifen(breit, hoch, von, bis) {
  const data = new Uint8ClampedArray(breit * hoch * 4);
  for (let y = 0; y < hoch; y++)
    for (let x = von; x <= bis; x++) data.fill(255, (y * breit + x) * 4, (y * breit + x) * 4 + 4);
  return { punkte: { data, width: breit, height: hoch }, l: von, r: bis, o: 0, u: hoch - 1 };
}

test('Aus einem Bild wird ein Körper in der richtigen Länge, in der Mitte am dicksten', () => {
  const t = relief(streifen(60, 220, 20, 39), { dick: 0.03 });
  const je = (s) => [...t.orte].filter((_, i) => i % 3 === s);
  const benutzt = new Set(t.flaechen);
  const y = je(1).filter((_, i) => benutzt.has(i));
  assert.ok(Math.min(...y) > -0.02 && Math.max(...y) < 1.03);
  const [x, z] = [je(0), je(2)];
  const dickste = z.indexOf(Math.max(...z));
  assert.ok(z[dickste] > 0.025 && z[dickste] <= 0.03, 'rund, aber nie dicker als angegeben');
  assert.ok(Math.abs(x[dickste]) < 0.01, 'am dicksten in der Mitte');
  assert.ok(Math.max(...t.flaechen) < t.orte.length / 3);
});

test('Stiefel färben Fuß und Wade, aber weder Kopf noch Hand', () => {
  const k = koerper('spiegeltaenzer-grund');
  const wade = k.knochen.find((q) => q.name === 'wade_r');
  const zone = { von: wade.von, bis: wade.bis, weit: 0.085 };
  const nr = knochenNr(k, 'wade_r');
  const anteil = (i) => zugehoerig(k, [nr], zone, i);
  let voll = 0;
  for (let i = 0; i < k.haut.orte.length / 3; i++) {
    const w = anteil(i);
    assert.ok(w >= 0 && w <= 1);
    if (w > 0) assert.ok(k.haut.orte[i * 3 + 1] < k.hoehe * 0.4, 'nur unterhalb des Knies');
    if (w > 0.9) voll++;
  }
  assert.ok(voll > 100);
});

test('Das Blatt hat für jedes Bild einen eigenen Platz und passt auf jedes iPad', () => {
  for (const id of alleKoerper) {
    const k = koerper(id);
    const plan = plane(k, 'eine', [k.haut]);
    const a = angaben(k, plan);
    assert.equal(a.ablaeufe.steht.felder.length, k.bilder.steht * 8);
    assert.equal(a.ablaeufe.faellt.felder.length, k.bilder.faellt * 4);
    assert.ok(2048 * plan.hoch < 16777216, 'größere Flächen malt Safari nicht');
    for (const z of plan.zeilen) {
      const reihe = [...z.bilder].sort((p, q) => p.x - q.x);
      for (let i = 1; i < reihe.length; i++) assert.ok(reihe[i].x >= reihe[i - 1].x + reihe[i - 1].b);
    }
  }
});
