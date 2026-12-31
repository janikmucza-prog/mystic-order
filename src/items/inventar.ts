// Beutel und Ausrüstung: anlegen, ablegen, trinken, wegwerfen, Punkte verteilen.
import daten from '../../data/gegenstaende.json';
import { begrenze } from '../entities/held';
import type { Attribut, Gegenstand, Spielstand } from '../entities/typen';

export const BEUTEL_GROESSE = daten.beutelGroesse;

export function platzFuer(s: Spielstand, it: Gegenstand): string {
  if (it.platz !== 'ring') return it.platz!;
  return s.angelegt.ring1 && !s.angelegt.ring2 ? 'ring2' : 'ring1';
}

function geaendert(s: Spielstand): void {
  begrenze(s);
  s.meldungen.push('geaendert');
}

export function anlegen(s: Spielstand, it: Gegenstand): void {
  const i = s.beutel.indexOf(it);
  if (i < 0 || !it.platz) return;
  const platz = platzFuer(s, it);
  const alt = s.angelegt[platz];
  s.angelegt[platz] = it;
  if (alt) s.beutel[i] = alt;
  else s.beutel.splice(i, 1);
  geaendert(s);
}

export function ablegen(s: Spielstand, platz: string): void {
  const it = s.angelegt[platz];
  if (!it || s.beutel.length >= BEUTEL_GROESSE) return;
  s.beutel.push(it);
  delete s.angelegt[platz];
  geaendert(s);
}

export function trinke(s: Spielstand, art: 'leben' | 'mana'): boolean {
  const i = s.beutel.findIndex((it) => it.trank === art);
  if (i < 0 || s.tot || s.heilt[art] > 0) return false;
  s.beutel.splice(i, 1);
  s.heilt[art] = daten.traenke.sekunden;
  geaendert(s);
  return true;
}

export function wegwerfen(s: Spielstand, it: Gegenstand): void {
  const i = s.beutel.indexOf(it);
  if (i < 0) return;
  s.beutel.splice(i, 1);
  s.beute.push({ x: s.held.x, y: s.held.y, item: it, liegengelassen: true });
  geaendert(s);
}

export function verteilePunkt(s: Spielstand, attribut: Attribut): void {
  if (s.punkte <= 0) return;
  s.attribute[attribut]++;
  s.punkte--;
  geaendert(s);
}
