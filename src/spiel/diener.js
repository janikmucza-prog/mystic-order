// Diener des Helden: folgen ihm, greifen an, werden angegriffen und vergehen mit der Zeit.
import { zustand } from './zustand.js';
import { istBoden } from './karte.js';
import { holeAus, rechneSchlag } from './schlag.js';
import { freieSicht } from './wegsuche.js';
import { istVerborgen } from './verhalten/verzeichnis.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { abstand } from '../kern/mathe.js';

const SIEHT = 5.5; // Felder
const LEINE = 8; // weiter entfernt er sich nicht vom Helden
const NAH = 1.1;
const TAKT = 1;

// Ein freier Platz neben dem Helden
export function platzNeben({ x, y }, nr = 0) {
  for (let k = 0; k < 12; k++) {
    const a = nr * 2.4 + k * 0.55;
    const p = { x: x + Math.cos(a) * 1.1, y: y + Math.sin(a) * 1.1 };
    if (istBoden(p.x, p.y)) return p;
  }
  return { x, y };
}

// was: { art (Figur), gruppe, name, ton, hoehe, leben, tempo, dauer, fern (Geschoss), wurf (Schaden je Schlag) }, hoechstens: so viele der Gruppe
export function stelle(was, anzahl, hoechstens = anzahl) {
  for (let n = 0; n < anzahl; n++) {
    const p = platzNeben(zustand.held, zustand.diener.length);
    zustand.diener.push({
      ...p,
      ...was,
      diener: true,
      hp: was.leben,
      max: was.leben,
      rest: was.dauer,
      atk: 0,
      ruhe: 0,
      hit: 0,
    });
  }
  const gruppe = zustand.diener.filter((d) => d.gruppe === was.gruppe);
  const zuviel = gruppe.slice(0, Math.max(0, gruppe.length - hoechstens));
  zustand.diener = zustand.diener.filter((d) => !zuviel.includes(d));
}

export function verletzeDiener(d, menge) {
  d.hp -= menge;
  d.hit = 0.15;
}

export const versammle = () =>
  zustand.diener.forEach((d, nr) => Object.assign(d, platzNeben(zustand.held, nr), { ziel: null }));

function gehe(d, zu, dt) {
  const l = abstand(d, zu) || 1;
  const s = Math.min(1, (d.tempo * dt) / l);
  const [x, y] = [d.x + (zu.x - d.x) * s, d.y + (zu.y - d.y) * s];
  if (istBoden(x, d.y)) d.x = x;
  if (istBoden(d.x, y)) d.y = y;
}

function sucheZiel(d) {
  let [bestes, nah] = [null, SIEHT];
  for (const m of zustand.gegner) {
    const l = abstand(m, d);
    if (l < nah && abstand(m, zustand.held) < LEINE && !istVerborgen(m, GEGNER[m.art]) && freieSicht(d, m))
      [bestes, nah] = [m, l];
  }
  return bestes;
}

function schlage(d) {
  d.ruhe = TAKT;
  const { ziel } = d;
  const tu = () => {
    if (ziel.hp <= 0) return;
    if (d.fern) zustand.geschosse.push({ x: d.x, y: d.y, ziel, art: d.fern, menge: d.wurf(), winkel: 0 });
    else if (abstand(d, ziel) < NAH + 0.8) d.trifft(ziel, d.wurf());
  };
  holeAus(d, 0.54, tu, d.fern);
}

export function bewegeDiener(dt) {
  const { held } = zustand;
  zustand.diener.forEach((d, nr) => {
    d.rest -= dt;
    d.ruhe -= dt;
    d.hit -= dt;
    if (rechneSchlag(d, dt)) return;
    if (d.tempo && abstand(d, held) > LEINE + 2) Object.assign(d, platzNeben(held, nr));
    d.ziel = sucheZiel(d);
    if (d.ziel) {
      const reicht = d.fern ? SIEHT : NAH + (GEGNER[d.ziel.art].nah || 1) - 1;
      if (abstand(d, d.ziel) > reicht) gehe(d, d.ziel, dt);
      else if (d.ruhe <= 0) schlage(d);
    } else if (abstand(d, held) > 1.7 + (nr % 3) * 0.5) gehe(d, held, dt);
  });
  if (zustand.diener.some((d) => d.hp <= 0 || d.rest <= 0)) {
    for (const d of zustand.diener)
      if (d.hp <= 0 || d.rest <= 0) zustand.effekte.push({ k: 'staub', x: d.x, y: d.y, t: 0 });
    zustand.diener = zustand.diener.filter((d) => d.hp > 0 && d.rest > 0);
  }
}
