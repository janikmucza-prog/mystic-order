// Kleine HTML-Bausteine für das Menü.
import daten from '../../data/gegenstaende.json';
import type { Gegenstand } from '../entities/typen';
import { FARBE } from '../grafik/beschriftung';
import { male } from './symbole';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, klasse?: string, html?: string) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

export function knopf(text: string, klasse: string, beiTipp: () => void) {
  const b = el('button', klasse, text);
  b.onclick = beiTipp;
  return b;
}

export function fach(it: Gegenstand | undefined, beschriftung: string, beiTipp: () => void, gewaehlt: boolean) {
  const b = knopf('', 'fach' + (gewaehlt ? ' gewaehlt' : ''), beiTipp);
  if (it) {
    const cv = el('canvas');
    cv.width = cv.height = 96;
    male(cv, it.symbol);
    b.append(cv);
    if (it.qualitaet !== 'normal') b.style.borderColor = FARBE[it.qualitaet];
  } else if (beschriftung) b.append(el('span', undefined, beschriftung));
  return b;
}

export const titel = (it: Gegenstand) => `<span style="color:${FARBE[it.qualitaet]}">${it.name}</span>`;

export function beschreibung(it: Gegenstand): string {
  const zeilen: string[] = [];
  if (it.platz) zeilen.push(it.platz === 'ring' ? 'Ring' : daten.plaetze[it.platz as keyof typeof daten.plaetze]);
  if (it.schaden) zeilen.push(`Schaden ${it.schaden[0]} bis ${it.schaden[1]}`);
  if (it.verteidigung) zeilen.push('Verteidigung ' + it.verteidigung);
  for (const [k, v] of Object.entries(it.bonus))
    zeilen.push(`<em>+${v} ${daten.affixe[k as keyof typeof daten.affixe].name}</em>`);
  const t = daten.traenke;
  if (it.trank)
    zeilen.push(`Stellt ${t[it.trank]} ${it.trank === 'leben' ? 'Leben' : 'Mana'} über ${t.sekunden} s her`);
  return zeilen.join('<br>');
}
