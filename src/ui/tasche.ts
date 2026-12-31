// Menü für Charakter und Beutel. Liest den Stand, ändert ihn nur über items/inventar.
import klassen from '../../data/klassen.json';
import daten from '../../data/gegenstaende.json';
import { erfahrungBisNaechste } from '../combat/formeln';
import { werte } from '../entities/held';
import type { Attribut, Gegenstand, Spielstand } from '../entities/typen';
import * as inventar from '../items/inventar';
import { beschreibung, el, fach, knopf, titel } from './bausteine';

const tafel = document.getElementById('tasche')!;
let wahl: { it: Gegenstand; wo: string } | null = null;

export function schliesseTasche(s: Spielstand) {
  tafel.hidden = true;
  s.pause = false;
}

export function oeffneTasche(s: Spielstand) {
  tafel.hidden = false;
  s.pause = true;
  wahl = null;
  zeigeTasche(s);
}

const waehle = (s: Spielstand, it: Gegenstand | undefined, wo: string) => () => {
  wahl = it ? { it, wo } : null;
  zeigeTasche(s);
};

function charakter(s: Spielstand) {
  const teil = el('section');
  const puppe = el('div', 'puppe');
  for (const [platz, name] of Object.entries(daten.plaetze)) {
    const it = s.angelegt[platz];
    puppe.append(fach(it, name, waehle(s, it, platz), wahl?.wo === platz));
  }
  teil.append(el('h3', undefined, 'Charakter'), puppe, wertetafel(s));
  return teil;
}

function wertetafel(s: Spielstand) {
  const w = werte(s);
  const liste = el('div', 'werte');
  if (s.punkte) liste.append(el('p', undefined, `${s.punkte} Punkte zu verteilen`));
  const attribute: [Attribut, string][] = [
    ['str', 'Stärke'],
    ['ges', 'Geschick'],
    ['vit', 'Vitalität'],
    ['ene', 'Energie'],
  ];
  for (const [k, name] of attribute) {
    const zeile = el('div', undefined, `<span>${name}</span><b>${w[k]}</b>`);
    if (s.punkte) zeile.append(knopf('+', 'tat', () => inventar.verteilePunkt(s, k)));
    liste.append(zeile);
  }
  const rest = [
    ['Schaden', w.schaden.map((v) => Math.round(v * (1 + w.prozent))).join(' bis ')],
    ['Verteidigung', w.verteidigung],
    ['Angriffswert', w.angriffswert],
    ['Blocken', Math.round(w.block * 100) + ' %'],
    ['Leben', `${Math.round(s.leben)} / ${Math.round(w.maxLeben)}`],
    ['Mana', `${Math.round(s.mana)} / ${Math.round(w.maxMana)}`],
    ['Erfahrung', `${s.erfahrung} / ${erfahrungBisNaechste(s.stufe)}`],
    ['Fertigkeitspunkte', s.fertigkeitspunkte],
  ];
  for (const [name, wert] of rest) liste.append(el('div', undefined, `<span>${name}</span><b>${wert}</b>`));
  return liste;
}

function beutel(s: Spielstand) {
  const teil = el('section');
  const raster = el('div', 'beutel');
  for (let i = 0; i < inventar.BEUTEL_GROESSE; i++) {
    const it = s.beutel[i];
    raster.append(fach(it, '', waehle(s, it, 'beutel'), !!it && wahl?.it === it));
  }
  teil.append(el('h3', undefined, `Beutel ${s.beutel.length} / ${inventar.BEUTEL_GROESSE}`), auskunft(s), raster);
  return teil;
}

function auskunft(s: Spielstand) {
  const feld = el('div', 'auskunft', 'Tippe auf einen Gegenstand.');
  if (!wahl) return feld;
  const { it, wo } = wahl;
  feld.innerHTML = `<strong>${titel(it)}</strong><br>${beschreibung(it)}`;
  if (wo === 'beutel' && it.platz) {
    const jetzt = s.angelegt[inventar.platzFuer(s, it)];
    const text = jetzt ? `Angelegt: ${titel(jetzt)}<br>${beschreibung(jetzt)}` : 'Dieser Platz ist frei.';
    feld.innerHTML += `<div class="vergleich">${text}</div>`;
  }
  feld.prepend(taten(s, it, wo));
  return feld;
}

function taten(s: Spielstand, it: Gegenstand, wo: string) {
  const zeile = el('div', 'taten');
  const dazu = (text: string, tun: () => void) =>
    zeile.append(
      knopf(text, 'tat', () => {
        wahl = null;
        tun();
      }),
    );
  if (wo !== 'beutel') dazu('Ablegen', () => inventar.ablegen(s, wo));
  else {
    if (it.platz) dazu('Anlegen', () => inventar.anlegen(s, it));
    if (it.trank) dazu('Trinken', () => inventar.trinke(s, it.trank!));
    dazu('Wegwerfen', () => inventar.wegwerfen(s, it));
  }
  return zeile;
}

export function zeigeTasche(s: Spielstand) {
  if (tafel.hidden) return;
  tafel.innerHTML = '';
  const kopf = el(
    'header',
    undefined,
    `<b>${klassen[s.klasse].name} · Stufe ${s.stufe}</b><span>Gold: ${s.gold}</span>`,
  );
  kopf.append(knopf('Schließen', 'tat', () => schliesseTasche(s)));
  const spalten = el('div', 'spalten');
  spalten.append(charakter(s), beutel(s));
  tafel.append(kopf, spalten);
}
