// Beute am Boden: fallen lassen und aufheben. Nur Gold sammelt sich von selbst ein.
import { abstand } from '../core/mathe';
import type { Beute, Spielstand } from '../entities/typen';
import { BEUTEL_GROESSE } from '../items/inventar';
import { wuerfleBeute } from './wurf';

export const AUFHEBEN_REICHWEITE = 1.1;

export function lasseFallen(s: Spielstand, x: number, y: number, stufe: number): void {
  const fund = wuerfleBeute(s.zufall, stufe);
  if (fund) s.beute.push({ x, y, ...fund });
}

function entferne(s: Spielstand, b: Beute): void {
  s.beute.splice(s.beute.indexOf(b), 1);
  s.meldungen.push('geaendert');
}

export function hebeAuf(s: Spielstand, b: Beute): boolean {
  if (!b.item) return false;
  if (s.beutel.length >= BEUTEL_GROESSE) {
    s.texte.push({ x: s.held.x, y: s.held.y, text: 'Beutel voll', farbe: '#E3DCC8', t: 1.4 });
    return false;
  }
  s.beutel.push(b.item);
  entferne(s, b);
  return true;
}

export function sammleGold(s: Spielstand): void {
  for (const b of [...s.beute]) {
    if (b.gold === undefined || abstand(b, s.held) > AUFHEBEN_REICHWEITE) continue;
    s.gold += b.gold;
    s.texte.push({ x: b.x, y: b.y, text: `+${b.gold} Gold`, farbe: '#F0A531', t: 1.2 });
    entferne(s, b);
  }
}
