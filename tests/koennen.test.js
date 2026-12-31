// Prüft die Fähigkeitenbäume: Aufbau, Voraussetzungen, Punkte, gegenseitige Stärkung und dass jede der 108 Fähigkeiten wirkt.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './arena.js';
import { klassen, BAUMSTUFEN } from '../src/daten/klassen/verzeichnis.js';
import { FAEHIGKEITEN } from '../src/daten/faehigkeiten.js';
import { BONI, ZAHLEN } from '../src/daten/boni.js';
import { zustand, neuerGegner } from '../src/spiel/zustand.js';
import { starteSpiel } from '../src/spiel/start.js';
import { betrete } from '../src/spiel/level.js';
import { istBoden } from '../src/spiel/karte.js';
import { wirke } from '../src/spiel/faehigkeit.js';
import { schade, verletzeHeld } from '../src/spiel/kampf.js';
import { werte, heileGanz } from '../src/spiel/werte.js';
import { bewegeGeschosse } from '../src/spiel/geschosse.js';
import { bewegeGegner } from '../src/spiel/gegner.js';
import { bewegeDiener } from '../src/spiel/diener.js';
import { rechneSchlag } from '../src/spiel/schlag.js';
import { lasseWirken } from '../src/spiel/wirkung.js';
import { packe, stelleHer } from '../src/spiel/spielstand.js';
import { belege, plaetze, grundangriff } from '../src/spiel/leiste.js';
import { angaben, schadenVon } from '../src/spiel/auskunft.js';
import * as K from '../src/spiel/koennen.js';

let uhr = 1e6;
beforeEach(() => (uhr += 1e6));
const gegnerBei = (x, y, hp = 5000) => Object.assign(neuerGegner([x, y, 'skelett']), { hp, max: hp, wach: true });

function spiele(klasse, stufe = 1) {
  Object.assign(zustand, { beutel: [], beute: [], angelegt: {}, segen: {}, aura: null, diener: [] });
  Object.assign(zustand, { koennenpunkte: 0, erfahrung: 0, stufe, ziel: null, pfad: [] });
  zustand.bezwungen = new Set();
  starteSpiel({ klasse, name: 'Vael' });
  zustand.stufe = stufe;
  betrete('arena');
}
const laufe = (sekunden) => {
  for (let t = 0; t < sekunden; t += 0.05) {
    rechneSchlag(zustand.held, 0.05);
    lasseWirken(0.05);
    bewegeGeschosse(0.05);
    bewegeDiener(0.05);
  }
};
const buehne = () => {
  Object.assign(zustand, { gegner: [gegnerBei(7.1, 6), gegnerBei(7, 7), gegnerBei(6, 7.2)] });
  Object.assign(zustand, { segen: {}, aura: null, diener: [], zonen: [], spaeter: [], geschosse: [], effekte: [] });
  Object.assign(zustand.held, { x: 6, y: 6, atk: 0, fest: 0, langsam: 0, schlaegt: 0, hieb: null });
  zustand.ziel = null;
};

test('Jeder Baum hat sechs Fähigkeiten, die nur auf frühere desselben Baums aufbauen', () => {
  assert.equal(new Set(klassen.flatMap((k) => K.startraenge(k) && k.baeume.flatMap((b) => b.faehigkeiten))).size, 108);
  for (const k of klassen) {
    const eigene = new Set(k.baeume.flatMap((b) => b.faehigkeiten.map((f) => f.id)));
    for (const b of k.baeume) {
      assert.equal(b.faehigkeiten.length, BAUMSTUFEN.length);
      b.faehigkeiten.forEach((f, reihe) => {
        assert.equal(FAEHIGKEITEN[f.id], f, `${f.id} doppelt vergeben`);
        assert.ok(f.name && f.text && [0, 1, 2].includes(f.spalte), f.id);
        assert.equal(!!f.braucht, reihe > 0, f.id);
        for (const v of f.braucht || []) {
          const wo = b.faehigkeiten.findIndex((o) => o.id === v);
          assert.ok(wo >= 0 && wo < reihe, `${f.id} braucht ${v}`);
        }
        for (const h in f.hilfe) assert.ok(eigene.has(h) && h !== f.id, `${f.id} Hilfe von ${h}`);
        assert.ok(f.hilfe || f.art === 'passiv', `${f.id} wird von nichts gestärkt`);
        for (const n in (f.bonus || f.segen)?.(1)) assert.ok(BONI[n], `${f.id}: ${n}`);
        for (const n in f.zahlen?.(1)) assert.ok(ZAHLEN[n] || n === 'gift', `${f.id}: ${n}`);
      });
    }
    assert.ok(k.baeume[0].faehigkeiten[0].schlag && !k.baeume[0].faehigkeiten[0].mana, 'kostenloser Grundangriff');
  }
});

test('Jede Fähigkeit wirkt auf Rang 1 und auf Rang 20, höher ist nie schwächer', () => {
  for (const k of klassen) {
    spiele(k.id, 30);
    for (const f of k.baeume.flatMap((b) => b.faehigkeiten))
      for (const r of [1, 20]) {
        zustand.rang = { [f.id]: r };
        buehne();
        heileGanz();
        zustand.leben = 10;
        zustand.mana = 1e4;
        const bild = () =>
          JSON.stringify([
            zustand.gegner,
            Object.keys(zustand.segen),
            zustand.aura,
            zustand.held,
            zustand.leben > 10.01,
          ]);
        const [vorher, ohne] = [bild(), JSON.stringify(werte())];
        if (f.art === 'passiv') {
          zustand.rang = {};
          assert.ok(f.beiTod || JSON.stringify(werte()) !== ohne, f.id);
          zustand.rang = { [f.id]: r };
          if (f.beiTod) {
            Object.assign(zustand.gegner[1], { fluch: 5, gift: { jeSekunde: 1, rest: 5, takt: 9 } });
            const hp = zustand.gegner[0].hp;
            schade(zustand.gegner[1], 1e6);
            laufe(1);
            assert.ok(zustand.gegner[0].hp < hp, f.id);
          }
        } else {
          assert.ok(wirke(f.id, (uhr += 1e6)), f.id);
          laufe(4);
          assert.notEqual(bild(), vorher, f.id);
        }
        assert.ok(istBoden(zustand.held.x, zustand.held.y), f.id);
        assert.ok(
          angaben(f, r).every(([n, v]) => n && !/NaN|undefined/.test(v)),
          f.id,
        );
      }
    for (const f of k.baeume.flatMap((b) => b.faehigkeiten))
      if (f.macht) assert.ok(schadenVon(f, 20)[1] > schadenVon(f, 1)[1] * 2, f.id);
  }
});

test('Alles, was Fähigkeiten zeigen, hat ein Bild: Zeichen, Zonen, Effekte, Geschosse', () => {
  const lies = (p) => readFileSync(p, 'utf8');
  const [zonen, effekte, geschosse] = ['zonen', 'effekte', 'geschosse'].map((n) => lies(`src/grafik/${n}.js`));
  for (const k of klassen) {
    const zeichen = lies(`src/ui/zeichen/${k.id}.js`);
    for (const f of k.baeume.flatMap((b) => b.faehigkeiten)) {
      assert.match(zeichen, new RegExp(`\\b${f.id}: \\[`), `Zeichen ${f.id}`);
      const text = [f.wirke, f.puls, f.beiTod].join('\n');
      for (const [muster, datei] of [
        [/bild: '(\w+)'/g, zonen],
        [/effekt\('(\w+)'/g, effekte],
        [/schiesse\([^,]+, '(\w+)'/g, geschosse],
      ])
        for (const [, n] of text.matchAll(muster)) assert.match(datei, new RegExp(`\\b${n}\\b`), `${f.id}: ${n}`);
    }
  }
});

test('Punkte: Stufe, Voraussetzung und freier Punkt entscheiden, Hilfe zählt nur echte Punkte', () => {
  spiele('glockenschmied');
  assert.deepEqual(zustand.rang, { droehnhieb: 1, grundton: 1, glutbeschlag: 1 });
  zustand.koennenpunkte = 9;
  assert.match(K.hindernis('rissstoss'), /Stufe 3/);
  assert.match(K.hindernis('ambosssprung'), /Braucht zuerst: Rissstoß/);
  assert.equal(K.lerne('ambosssprung'), false);
  assert.match(K.hindernis('droehnhieb'), /Stufe 2/, 'jeder weitere Rang verlangt eine Stufe mehr');
  zustand.stufe = 6;
  const vorher = K.machtVon('rissstoss');
  assert.ok(K.lerne('droehnhieb') && K.lerne('rissstoss') && K.lerne('ambosssprung'));
  assert.equal(zustand.koennenpunkte, 6);
  assert.ok(Math.abs(K.machtVon('rissstoss') - vorher * (1.12 / 1.06)) < 1e-9);
  assert.ok(K.staerkt('droehnhieb').some(([f]) => f.id === 'rissstoss'));
  assert.deepEqual(
    plaetze()
      .map((f) => f?.id)
      .slice(3),
    ['rissstoss', 'ambosssprung'],
    'legt sich auf freie Plätze',
  );
  zustand.koennenpunkte = 0;
  assert.equal(K.hindernis('grundton'), 'Kein Punkt frei');
  zustand.rang.grundton = 20;
  assert.match(K.hindernis('grundton'), /Höchster/);
});

test('Es klingt nur eine Aura, noch einmal schaltet sie aus', () => {
  spiele('glockenschmied', 20);
  Object.assign(zustand.rang, { schutzklang: 3, zornhall: 3 });
  const roh = werte();
  wirke('schutzklang', uhr);
  assert.ok(werte().def > roh.def);
  wirke('zornhall', uhr);
  assert.equal(werte().def, roh.def);
  assert.ok(werte().dmg[1] > roh.dmg[1]);
  wirke('zornhall', uhr + 1e4);
  assert.equal(zustand.aura, null);
  assert.deepEqual(werte().dmg, roh.dmg);
});

test('Leiste: tauschen, Platz 0 nur für Schläge, ohne Mana springt der Grundangriff ein', () => {
  spiele('gezeitenruferin', 20);
  assert.equal(belege(0, 'ebbeschritt'), false);
  assert.equal(belege(2, 'geysir'), false, 'noch nicht gelernt');
  assert.ok(belege(0, 'siedestrahl'));
  assert.deepEqual(
    plaetze().map((f) => f?.id),
    ['siedestrahl', 'frostgischt', 'ebbeschritt', undefined, undefined],
  );
  zustand.mana = 0;
  assert.equal(grundangriff().id, 'frostgischt');
  zustand.mana = 50;
  assert.equal(grundangriff().id, 'siedestrahl');
});

test('Diener ziehen Gegner auf sich, kämpfen und vergehen', () => {
  spiele('schwarmhirte', 20);
  Object.assign(zustand.rang, { brutpfleger: 1, panzerdrohne: 5 });
  buehne();
  zustand.mana = 100;
  zustand.leben = 1e5;
  wirke('panzerdrohne', uhr);
  assert.equal(zustand.diener.length, 3);
  const leben = zustand.diener.reduce((s, d) => s + d.hp, 0);
  const hp = zustand.gegner.reduce((s, m) => s + m.hp, 0);
  for (let k = 0; k < 8; k++) {
    laufe(0.5);
    for (let n = 0; n < 10; n++) bewegeGegner(0.05);
  }
  assert.ok(zustand.gegner.reduce((s, m) => s + m.hp, 0) < hp);
  assert.ok(zustand.diener.reduce((s, d) => s + d.hp, 0) < leben);
  zustand.diener.forEach((d) => (d.rest = 0.01));
  laufe(0.2);
  assert.equal(zustand.diener.length, 0);
});

test('Dornen, Ausweichen und Manaschild fangen Schläge ab', () => {
  spiele('gezeitenruferin', 20);
  buehne();
  heileGanz();
  const m = zustand.gegner[0];
  zustand.segen = { a: { rest: 9, bonus: { dornen: 200, manaschild: 50 }, farbe: '#fff' } };
  const [hp, mana, leben] = [m.hp, zustand.mana, zustand.leben];
  verletzeHeld(20, m, true);
  assert.equal(hp - m.hp, 40);
  assert.ok(Math.abs(mana - zustand.mana - (leben - zustand.leben)) < 1e-6 && zustand.mana < mana);
  zustand.segen.a.bonus = { ausweichen: 100 };
  let daneben = 0;
  for (let k = 0; k < 200; k++) daneben += verletzeHeld(0.01, m, true) === 0;
  assert.ok(daneben > 60 && daneben < 140, 'höchstens die Hälfte');
});

test('Spielstand: Ränge, Punkte und Leiste bleiben, alte Figuren bekommen ihre Punkte nachträglich', () => {
  spiele('sternenleser', 8);
  Object.assign(zustand, { koennenpunkte: 3 });
  zustand.rang.sternfaden = 2;
  belege(3, 'sternfaden');
  const stand = JSON.parse(JSON.stringify(packe()));
  spiele('sternenleser');
  stelleHer(stand);
  assert.equal(zustand.rang.sternfaden, 2);
  assert.equal(zustand.koennenpunkte, 3);
  assert.equal(zustand.belegung[3], 'sternfaden');
  for (const feld of ['rang', 'koennenpunkte', 'belegung', 'aura', 'bezwungen']) delete stand[feld];
  spiele('sternenleser');
  stelleHer(stand);
  assert.equal(zustand.koennenpunkte, 7);
  assert.deepEqual(zustand.rang, { funkenbahn: 1, druckpunkt: 1, omen: 1 });
});

test('Ein Punkt je Stufe und für den ersten Sieg über jeden Elite-Gegner, umlernen kostet Gold', () => {
  spiele('dornenjaeger');
  const elite = () => neuerGegner([7, 6, 'kobold', { zug: 'flink', name: 'Probe' }]);
  zustand.gegner = [elite(), elite()];
  const punkte = () => zustand.koennenpunkte - (zustand.stufe - 1);
  schade(zustand.gegner[0], 1e6);
  assert.equal(punkte(), 1);
  schade(zustand.gegner[0], 1e6);
  assert.equal(punkte(), 1);
  Object.assign(zustand, { stufe: 6, koennenpunkte: 2, gold: 1000 });
  K.lerne('durchschuss');
  K.lerne('doppelbolzen');
  K.lerneUm();
  assert.equal(zustand.koennenpunkte, 0, 'nur in der Siedlung');
  betrete('pfahlheim');
  K.lerneUm();
  assert.equal(zustand.koennenpunkte, 2);
  assert.equal(zustand.gold, 1000 - 6 * 25);
  assert.deepEqual(zustand.rang, { doppelbolzen: 1, schlingfalle: 1, giftspitze: 1 });
});
