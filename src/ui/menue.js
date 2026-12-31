// Menü für Charakter und Beutel. Liest nur den Stand, ändert ihn über spiel/inventar.js.
import { zustand } from '../spiel/zustand.js';
import { werte, noetigeErfahrung } from '../spiel/werte.js';
import { leiste, klassenname } from '../spiel/held.js';
import * as inventar from '../spiel/inventar.js';
import { PLAETZE, PLATZNAME } from '../daten/gegenstaende.js';
import { el, knopf, fach, beschreibung, titel } from './bausteine.js';
import { mauerTex } from '../grafik/texturen.js';

const tafel = document.getElementById('panel');
let wahl = null; // { it, wo: 'beutel' oder Platzname }

export const istOffen = () => zustand.pause;

export function schliesse() {
  tafel.style.display = 'none';
  zustand.pause = false;
}

function oeffne() {
  tafel.style.display = 'block';
  zustand.pause = true;
  zustand.pfad = [];
  wahl = null;
  zeigeMenue();
}

const waehle = (it, wo) => () => {
  wahl = it ? { it, wo } : null;
  zeigeMenue();
};

const tue = (aktion) => () => {
  wahl = null;
  aktion();
};

function charakter() {
  const teil = el('section');
  const puppe = el('div', 'doll');
  if (zustand.klasse) puppe.style.backgroundImage = `url(bilder/klassen/${zustand.klasse}.webp)`;
  for (const p of PLAETZE)
    puppe.append(fach(zustand.angelegt[p], PLATZNAME[p], waehle(zustand.angelegt[p], p), wahl?.wo === p));
  teil.append(el('h3', null, 'Charakter'), puppe, wertetafel(), faehigkeiten());
  return teil;
}

function wertetafel() {
  const w = werte();
  const tafelWerte = el('div', 'stats');
  if (zustand.punkte) tafelWerte.append(el('p', null, zustand.punkte + ' Punkte zu verteilen'));
  for (const [k, n] of [
    ['str', 'Stärke'],
    ['dex', 'Geschick'],
    ['vit', 'Vitalität'],
    ['ene', 'Energie'],
  ]) {
    const zeile = el('div', null, `<span>${n}</span><b>${w[k]}</b>`);
    if (zustand.punkte) zeile.append(knopf('+', 'plus', () => inventar.verteilePunkt(k)));
    tafelWerte.append(zeile);
  }
  const rest = [
    ['Schaden', w.dmg.join(' bis ')],
    ['Verteidigung', w.def],
    ['Blocken', w.block + ' %'],
    ['Leben', `${Math.round(zustand.leben)} / ${w.maxLeben}`],
    ['Mana', `${Math.round(zustand.mana)} / ${w.maxMana}`],
    ['Erfahrung', `${zustand.erfahrung} / ${noetigeErfahrung(zustand.stufe)}`],
  ];
  for (const [n, v] of rest) tafelWerte.append(el('div', null, `<span>${n}</span><b>${v}</b>`));
  return tafelWerte;
}

function faehigkeiten() {
  const liste = el('div', 'stats');
  for (const f of leiste())
    liste.append(el('p', null, `<b>${f.name}</b>${f.mana ? ` (${f.mana} Mana)` : ''}<br>${f.text}`));
  return liste;
}

function beutel() {
  const teil = el('section');
  const raster = el('div', 'bag');
  for (let i = 0; i < inventar.BEUTEL_GROESSE; i++) {
    const it = zustand.beutel[i];
    raster.append(fach(it, '', waehle(it, 'beutel'), it && wahl?.it === it));
  }
  const kopf = `Beutel ${zustand.beutel.length} / ${inventar.BEUTEL_GROESSE}`;
  teil.append(el('h3', null, kopf), auskunft(), raster);
  return teil;
}

function auskunft() {
  const feld = el('div', 'info', 'Tippe auf einen Gegenstand.');
  if (!wahl) return feld;
  const { it, wo } = wahl;
  feld.innerHTML = `<strong>${titel(it)}</strong><br>${beschreibung(it)}`;
  if (wo === 'beutel' && it.slot) {
    const jetzt = zustand.angelegt[inventar.platzFuer(it)];
    const text = jetzt ? `Angelegt: ${titel(jetzt)}<br>${beschreibung(jetzt)}` : 'Dieser Platz ist frei.';
    feld.innerHTML += `<div class="cmp">${text}</div>`;
  }
  feld.prepend(aktionen(it, wo));
  return feld;
}

function aktionen(it, wo) {
  const zeile = el('div', 'row');
  const dazu = (text, aktion) => zeile.append(knopf(text, 'act', tue(aktion)));
  if (wo !== 'beutel') dazu('Ablegen', () => inventar.ablegen(wo));
  else {
    if (it.slot) dazu('Anlegen', () => inventar.anlegen(it));
    if (it.use) dazu(it.use === 'portal' ? 'Benutzen' : 'Trinken', () => inventar.benutzen(it));
    dazu('Wegwerfen', () => inventar.wegwerfen(it));
  }
  return zeile;
}

export function zeigeMenue() {
  if (!zustand.pause) return;
  tafel.innerHTML = '';
  const kopf = el('header', null, `<b></b><span>Gold: ${zustand.gold}</span>`);
  kopf.firstChild.textContent = `${zustand.name} · ${klassenname()} · Stufe ${zustand.stufe}`;
  kopf.append(knopf('Schließen', 'act', schliesse));
  const spalten = el('div', 'cols');
  spalten.append(charakter(), beutel());
  tafel.append(kopf, spalten);
}

export function starteMenue() {
  tafel.style.background = `linear-gradient(#0003,#000b),url(${mauerTex.toDataURL('image/jpeg', 0.85)})`;
  document.getElementById('inv').onclick = () => (istOffen() ? schliesse() : oeffne());
}
