// Treffer austeilen und einstecken, Tod von Monstern und Held, Stufenaufstieg.
import kampf from '../../data/kampf.json';
import monster from '../../data/monster.json';
import fertigkeiten from '../../data/fertigkeiten.json';
import { artVon } from '../entities/monster';
import { werte } from '../entities/held';
import type { Monster, Spielstand } from '../entities/typen';
import { lasseFallen } from '../loot/boden';
import * as f from './formeln';

const text = (s: Spielstand, p: { x: number; y: number }, t: string, farbe: string) =>
  s.texte.push({ x: p.x, y: p.y, text: t, farbe, t: 1 });

// Waffenschlag des Helden. Gibt false zurück, wenn er danebengeht.
export function schlageMonster(s: Spielstand, m: Monster, faktor = 1): boolean {
  const w = werte(s);
  const chance = f.trefferchance(w.angriffswert, f.monsterWerte(m.stufe).verteidigung, s.stufe, m.stufe);
  if (!s.zufall.chance(chance)) {
    text(s, m, 'daneben', '#9a968a');
    return false;
  }
  const [von, bis] = w.schaden;
  const glut = s.glut > 0 ? s.zufall.ganz(...(fertigkeiten.liste.glutbeschlag.feuer as [number, number])) : 0;
  const schaden = f.rechneSchaden({ wuerfel: s.zufall.ganz(von, bis) * faktor, prozent: w.prozent, element: glut });
  if (glut) m.brand = { rest: kampf.brand.sekunden, proSekunde: (glut * kampf.brand.anteil) / kampf.brand.sekunden };
  text(s, m, String(schaden), glut ? '#F0A531' : '#E3DCC8');
  verletzeMonster(s, m, schaden);
  return true;
}

export function verletzeMonster(s: Spielstand, m: Monster, schaden: number): void {
  if (m.leben <= 0) return;
  m.leben -= schaden;
  m.blitzt = 0.12;
  m.wach = true;
  if (m.leben > 0) return;
  s.monster.splice(s.monster.indexOf(m), 1);
  s.effekte.push({ art: 'salz', x: m.x, y: m.y, t: 0 });
  lasseFallen(s, m.x, m.y, m.stufe);
  gibErfahrung(s, f.monsterWerte(m.stufe).erfahrung * f.erfahrungsFaktor(s.stufe, m.stufe));
}

export function gibErfahrung(s: Spielstand, menge: number): void {
  s.erfahrung += Math.round(menge);
  while (s.stufe < kampf.stufe.maximum && s.erfahrung >= f.erfahrungBisNaechste(s.stufe)) {
    s.erfahrung -= f.erfahrungBisNaechste(s.stufe);
    s.stufe++;
    s.punkte += kampf.stufe.attributpunkte;
    s.fertigkeitspunkte += kampf.stufe.fertigkeitspunkte;
    s.leben = werte(s).maxLeben;
    s.mana = werte(s).maxMana;
    text(s, s.held, `Stufe ${s.stufe}`, '#F0A531');
  }
  s.meldungen.push('geaendert');
}

// Angriff eines Monsters: erst Trefferwurf, dann Block, dann Schaden.
export function trifftHeld(s: Spielstand, m: Monster): void {
  if (s.tot) return;
  const w = werte(s);
  const mw = f.monsterWerte(m.stufe);
  if (!s.zufall.chance(f.trefferchance(mw.angriffswert, w.verteidigung, m.stufe, s.stufe))) return;
  const laeuft = s.held.pfad.length > 0;
  if (s.zufall.chance(f.blockchance(w.block, laeuft))) {
    text(s, s.held, 'geblockt', '#8fb8a8');
    return;
  }
  const { streuung } = monster.basis;
  const roh = mw.schaden * artVon(m).angriff.schaden * s.zufall.zwischen(1 - streuung, 1 + streuung);
  const schaden = f.rechneSchaden({ wuerfel: roh, prozent: 0 });
  s.leben -= schaden;
  text(s, s.held, String(schaden), '#D1364A');
  if (schaden >= w.maxLeben * kampf.trefferreaktion.anteilLeben) s.held.starr = kampf.trefferreaktion.sekunden;
  if (s.leben <= 0) falle(s);
}

function falle(s: Spielstand): void {
  s.leben = 0;
  s.tot = true;
  s.befehl = { art: 'nichts' };
  s.held.pfad = [];
  s.gold -= Math.floor(s.gold * kampf.todGoldverlust);
  s.meldungen.push('gefallen', 'geaendert');
}
