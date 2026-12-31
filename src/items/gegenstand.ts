// Gegenstände erzeugen: normale mit Streuung, magische und seltene mit Affixen.
import daten from '../../data/gegenstaende.json';
import type { Zufall } from '../core/zufall';
import type { Gegenstand, Qualitaet } from '../entities/typen';

export type GrundArt = keyof typeof daten.grund;

interface Grund {
  name: string;
  symbol: string;
  platz?: string;
  trank?: string;
  schaden?: number[];
  verteidigung?: number;
  nurMagisch?: boolean;
}

export const grundVon = (art: GrundArt): Grund => daten.grund[art];

function waehleAffixe(z: Zufall, qualitaet: 'magisch' | 'selten') {
  const [von, bis] = daten.anzahlAffixe[qualitaet];
  const offen = Object.entries(daten.affixe);
  const bonus: Record<string, number> = {};
  let zusatz = '';
  for (let n = z.ganz(von, bis); n > 0 && offen.length; n--) {
    const [name, a] = offen.splice(z.ganz(0, offen.length - 1), 1)[0];
    bonus[name] = z.ganz(a.von, a.bis);
    zusatz ||= ' ' + a.zusatz;
  }
  return { bonus, zusatz };
}

export function erzeuge(art: GrundArt, z: Zufall, qualitaet: Qualitaet = 'normal'): Gegenstand {
  const g = grundVon(art);
  const q: Qualitaet = g.nurMagisch && qualitaet === 'normal' ? 'magisch' : g.platz ? qualitaet : 'normal';
  const it: Gegenstand = { art, name: g.name, symbol: g.symbol, qualitaet: q, platz: g.platz, bonus: {} };
  if (g.trank) it.trank = g.trank as 'leben' | 'mana';
  const streu = q === 'normal' ? z.zwischen(1 - daten.streuungNormal, 1 + daten.streuungNormal) : 1;
  if (g.schaden) it.schaden = [Math.max(1, Math.round(g.schaden[0] * streu)), Math.round(g.schaden[1] * streu)];
  if (g.verteidigung) it.verteidigung = Math.round(g.verteidigung * streu);
  if (q !== 'normal') {
    const { bonus, zusatz } = waehleAffixe(z, q);
    it.bonus = bonus;
    it.name += zusatz;
  }
  return it;
}
