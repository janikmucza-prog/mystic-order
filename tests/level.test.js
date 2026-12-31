import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LEVEL } from '../src/daten/level/verzeichnis.js';
import { GEGNER } from '../src/daten/gegner/verzeichnis.js';
import { GRUND } from '../src/daten/gegenstaende.js';
import { LEUTE } from '../src/daten/leute.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { karte, ladeKarte, istBoden } from '../src/spiel/karte.js';
import { betrete, pruefeAusgang } from '../src/spiel/level.js';
import { starteSpiel } from '../src/spiel/start.js';
import { bewegeGegner } from '../src/spiel/gegner.js';
import { bewegeGeschosse } from '../src/spiel/geschosse.js';
import { weg } from '../src/spiel/wegsuche.js';
import { wirke } from '../src/spiel/faehigkeit.js';
import { VERHALTEN } from '../src/spiel/verhalten/verzeichnis.js';
import { UMWELT } from '../src/spiel/umwelt/verzeichnis.js';
import { klassen } from '../src/daten/klassen/verzeichnis.js';

const masse = JSON.parse(readFileSync('bilder/figuren/masse.json', 'utf8'));
const objektmasse = JSON.parse(readFileSync('bilder/objekte/masse.json', 'utf8'));
starteSpiel({ klasse: 'dornenjaeger', name: 'Vael' });

function pruefeOrt(id) {
  const l = karte;
  const [x, y] = l.start;
  const frei = l.objekte.filter((o) => !o[3]); // die übrigen versperren ihren Platz mit Absicht
  const orte = [
    ...l.gegner,
    ...l.rudel,
    ...l.elite,
    ...l.beute,
    ...l.schaetze,
    ...l.fackeln,
    ...frei,
    ...l.fallen,
    ...l.dornen,
    ...l.ausgaenge.map((a) => a.ort),
    ...l.leute,
    ...(l.wegstein ? [l.wegstein] : []),
  ];
  if (l.sicher) orte.push(l.ruhe, l.portal.ort, l.portal.an);
  for (const o of orte) assert.ok(istBoden(o[0], o[1]) && weg({ x, y }, o[0], o[1]).length, `${id}: ${o}`);
  [...l.gegner, ...l.rudel, ...l.elite].forEach((g) => assert.ok(GEGNER[g[2]], g[2]));
  l.beute.forEach((b) => assert.ok(GRUND[b[2]], b[2]));
  const objekte = [...l.objekte, ...l.kulisse].map((o) => o[2]);
  objekte.push(...l.leute.map((p) => LEUTE[p[2]].bild));
  objekte.push(...l.ausgaenge.map((a) => a.bild));
  objekte.forEach((o) => assert.ok(existsSync(`bilder/objekte/${o}.webp`) && objektmasse[o], o));
  l.umwelt.forEach((u) => assert.ok(UMWELT[u], u));
}

test('In jedem Level ist alles vom Start aus erreichbar', () => {
  for (const id of Object.keys(LEVEL)) {
    ladeKarte(id);
    pruefeOrt(id);
  }
});

test('Ausgänge führen auf freien Boden und nicht sofort weiter', () => {
  for (const id of Object.keys(LEVEL)) {
    ladeKarte(id);
    for (const a of karte.ausgaenge) {
      karte.id = id;
      betrete(a.nach, a.an);
      const an = [zustand.held.x, zustand.held.y];
      assert.ok(istBoden(...an), `${id} nach ${a.nach}`);
      for (const b of karte.ausgaenge)
        assert.ok(Math.hypot(b.ort[0] - an[0], b.ort[1] - an[1]) > 1, `${id} nach ${a.nach}`);
    }
  }
});

test('Ein Level merkt sich besiegte Gegner und liegende Beute', () => {
  betrete('brackwiesen');
  const vorher = zustand.gegner.length;
  zustand.gegner.pop();
  const beute = zustand.beute.length;
  Object.assign(zustand.held, { x: 29.6, y: 25.2 });
  pruefeAusgang();
  assert.equal(karte.id, 'krustenpfad');
  Object.assign(zustand.held, { x: 4.6, y: 5.2 });
  pruefeAusgang();
  assert.equal(karte.id, 'brackwiesen');
  assert.equal(zustand.gegner.length, vorher - 1);
  assert.equal(zustand.beute.length, beute);
});

test('Jeder Gegner und jeder Held hat Bilder, Maße und ein Verhalten', () => {
  const namen = [...Object.entries(GEGNER).map(([id, g]) => g.bild || id), ...klassen.map((k) => k.id), 'ritter'];
  for (const n of namen)
    for (const a of ['vorn', 'hinten', 'schlag']) {
      assert.ok(existsSync(`bilder/figuren/${n}-${a}.webp`), `${n}-${a}`);
      assert.ok(masse[n][a].length >= 3);
    }
  Object.values(GEGNER).forEach((g) => assert.ok(VERHALTEN[g.verhalten] && g.hoehe && g.gang));
});

const szene = (art, x) => {
  betrete('laugenkammer');
  Object.assign(zustand.held, { x: 12.5, y: 12, langsam: 0 });
  const m = neuerGegner([12.5 + x, 12, art]);
  zustand.gegner = [m];
  zustand.leben = 50;
  return m;
};
const laufe = (sekunden, jeSchritt = () => {}) => {
  for (let t = 0; t < sekunden; t += 0.05) {
    bewegeGegner(0.05);
    bewegeGeschosse(0.05);
    jeSchritt();
  }
};

test('Netzfischer hält Abstand, trifft aus der Ferne und bremst', () => {
  const m = szene('netzfischer', 1.5);
  let gebremst = false;
  laufe(4, () => (gebremst ||= zustand.held.langsam > 0));
  assert.ok(m.x > 14.2);
  assert.ok(gebremst && zustand.leben < 50);
});

test('Schlickkriecher ist erst anvisierbar, wenn er auftaucht', () => {
  const m = szene('schlickkriecher', 3.5);
  laufe(1);
  assert.equal(m.x, 16);
  assert.equal(wirke('doppelbolzen', 5e9), 0);
  zustand.held.x = 14.5;
  laufe(0.2);
  assert.ok(m.aufgetaucht && wirke('doppelbolzen', 6e9) > 0);
});

test('Siegelbinder heilt und ruft, aber nicht endlos', () => {
  szene('siegelbinder', 4);
  const v = neuerGegner([16, 12.5, 'salzbrecher']);
  v.hp = 10;
  v.fest = 1e9;
  zustand.gegner.push(v);
  laufe(60);
  assert.ok(v.hp > 10);
  assert.ok(zustand.gegner.length > 2 && zustand.gegner.length < 8);
});

test('Mutter Lauge warnt vor der Welle, wer weggeht bleibt unverletzt', () => {
  const m = szene('mutterlauge', 2.6);
  m.takt = 0;
  laufe(0.1);
  assert.ok(m.ansage > 0.8);
  zustand.held.x = 8;
  laufe(1.1);
  assert.equal(zustand.leben, 50);
});
