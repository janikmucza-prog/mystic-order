// Fertigkeiten mit gleichem Anschluss: wirke(s, punkt). Neue Fertigkeit hier eintragen.
import daten from '../../data/fertigkeiten.json';
import { manaNachPunkten, schadenNachPunkten } from '../combat/formeln';
import { schlageMonster } from '../combat/treffer';
import { abstand, type Punkt } from '../core/mathe';
import { werte } from '../entities/held';
import type { Spielstand } from '../entities/typen';

export type FertigkeitId = keyof typeof daten.liste;

const WIRKUNG: Record<FertigkeitId, (s: Spielstand, punkt: Punkt) => void> = {
  droehnhieb: (s, punkt) => {
    const f = daten.liste.droehnhieb;
    s.effekte.push({ art: 'hall', x: punkt.x, y: punkt.y, t: 0 });
    s.held.schlag = 0.35;
    s.held.pause = f.pause;
    for (const m of s.monster.filter((m) => abstand(m, punkt) <= f.radius)) {
      m.wach = true;
      if (schlageMonster(s, m, schadenNachPunkten(f.faktor, 1))) m.starr = f.betaeubung;
    }
  },
  grundton: (s) => {
    s.grundton = !s.grundton;
  },
  glutbeschlag: (s) => {
    s.glut = daten.liste.glutbeschlag.dauer;
    s.effekte.push({ art: 'glut', x: s.held.x, y: s.held.y, t: 0 });
  },
};

export function manaKosten(id: FertigkeitId): number {
  return manaNachPunkten(daten.liste[id].mana, 1);
}

export function wirke(s: Spielstand, id: FertigkeitId, punkt: Punkt): boolean {
  if (s.tot || (daten.liste[id].ziel === 'flaeche' && s.held.pause > 0)) return false;
  if (s.mana < manaKosten(id)) {
    s.texte.push({ x: s.held.x, y: s.held.y, text: 'Zu wenig Mana', farbe: '#8fb8a8', t: 1 });
    return false;
  }
  s.mana -= manaKosten(id);
  WIRKUNG[id](s, punkt);
  s.mana = Math.min(s.mana, werte(s).maxMana);
  s.meldungen.push('geaendert');
  return true;
}
