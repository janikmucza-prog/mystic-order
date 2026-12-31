// Was ein getötetes Monster fallen lässt. Reiner Würfelwurf ohne Spielstand.
import regeln from '../../data/beute.json';
import daten from '../../data/gegenstaende.json';
import type { Zufall } from '../core/zufall';
import type { Gegenstand, Qualitaet } from '../entities/typen';
import { erzeuge, type GrundArt } from '../items/gegenstand';

export type Fund = { gold: number } | { item: Gegenstand } | null;

const arten = Object.keys(daten.grund) as GrundArt[];
const ausruestung = arten.filter((a) => 'platz' in daten.grund[a]);
const traenke = arten.filter((a) => 'trank' in daten.grund[a]);

// Feste Reihenfolge: der erste Erfolg gilt.
export function wuerfleQualitaet(z: Zufall): Qualitaet {
  if (z.chance(regeln.qualitaet.selten)) return 'selten';
  if (z.chance(regeln.qualitaet.magisch)) return 'magisch';
  return 'normal';
}

export function wuerfleBeute(z: Zufall, stufe: number): Fund {
  if (!z.chance(regeln.dropChance)) return null;
  const k = regeln.kategorien;
  let w = z.zahl();
  if ((w -= k.ausruestung) < 0) return { item: erzeuge(z.wahl(ausruestung), z, wuerfleQualitaet(z)) };
  if ((w -= k.gold) < 0) return { gold: z.ganz(stufe * regeln.goldJeStufe[0], stufe * regeln.goldJeStufe[1]) };
  if (w - k.traenke < 0) return { item: erzeuge(z.wahl(traenke), z) };
  return null; // Glyphen und Edelsteine kommen in einem späteren Schritt
}
