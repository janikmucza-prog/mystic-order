// Erzeugt ein Monster aus den Daten.
import daten from '../../data/monster.json';
import { monsterWerte } from '../combat/formeln';
import type { Monster } from './typen';

export type MonsterArt = keyof typeof daten.arten;
export const artVon = (m: Monster) => daten.arten[m.art as MonsterArt];

export function neuesMonster(id: number, art: MonsterArt, stufe: number, x: number, y: number): Monster {
  const rolle = daten.arten[art].rolle as keyof typeof daten.rollen;
  const leben = Math.round(monsterWerte(stufe).leben * daten.rollen[rolle].leben);
  return {
    id,
    art,
    stufe,
    leben,
    maxLeben: leben,
    x,
    y,
    vx: x,
    vy: y,
    blick: (id * 2.4) % 6.283,
    heim: { x, y },
    pfad: [],
    pause: 0,
    starr: 0,
    wach: false,
    ausholen: 0,
    angriffsPunkt: { x, y },
    blitzt: 0,
    brand: null,
  };
}
