// Menü für Charakter und Beutel. Liest nur den Stand, ändert ihn über spiel/inventar.js.
import { zustand } from '../spiel/zustand.js';
import { werte, noetigeErfahrung } from '../spiel/werte.js';
import { klassenname } from '../spiel/held.js';
import { leiste } from '../spiel/leiste.js';
import * as inventar from '../spiel/inventar.js';
import { PLAETZE, PLATZNAME } from '../daten/gegenstaende.js';
import { reise } from './reise.js';
import { tonknopf } from './ton.js';
import { BEUTEL } from '../spiel/fachwerk.js';
import { el, knopf } from './bausteine.js';
import { fach, raster, beschreibung, titel, vergleich } from './stuecke.js';
import { oeffne, schliesse, zeige, istOffen, kopfzeile } from './tafel.js';

let wahl = null; // { it, wo: 'beutel' oder Platzname }

const waehle = (it, wo) => () => {
  wahl = it ? { it, wo } : null;
  zeige();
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
  const teil = el('section', 'beutel');
  const leer = (x, y) => wahl?.wo === 'beutel' && inventar.verschiebe(wahl.it, x, y);
  const felder = raster(zustand.beutel, BEUTEL, wahl?.it, (it) => waehle(it, 'beutel')(), { leer });
  const kopf = el('h3', 'mitknopf', 'Beutel');
  kopf.append(knopf('Aufräumen', 'act', inventar.raeumeAuf));
  teil.append(kopf, felder, auskunft()); // die Auskunft wächst, das Raster bleibt darüber ruhig stehen
  return teil;
}

function auskunft() {
  const feld = el('div', 'info', 'Tippe auf einen Gegenstand. Grüne Pfeile zeigen, was besser ist als das Angelegte.');
  if (!wahl) return feld;
  const { it, wo } = wahl;
  feld.innerHTML = `<strong>${titel(it)}</strong><br>${beschreibung(it)}`;
  if (wo === 'beutel') feld.innerHTML += vergleich(it);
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

function ansicht() {
  const spalten = el('div', 'cols');
  spalten.append(charakter(), beutel());
  const hinweis = el('p', 'hinweis', speichert() ? SICHER : UNSICHER);
  const kopf = kopfzeile(`${zustand.name} · ${klassenname()} · Stufe ${zustand.stufe}`);
  kopf.lastChild.before(tonknopf(zeige));
  return [kopf, spalten, hinweis, reise(schliesse)];
}

// Der Knopf leuchtet, solange Attributpunkte frei sind
export const aktualisiereMenueknopf = () => document.getElementById('inv').classList.toggle('frei', zustand.punkte > 0);

const SICHER = 'Dein Fortschritt wird von selbst in diesem Browser gespeichert.';
const UNSICHER = 'Dein Fortschritt wird hier nicht gespeichert. Er geht verloren, wenn du das Spiel schließt.';
let speichert = () => false;

// wirdGesichert: Funktion, die sagt, ob das Speichern klappt
export function starteMenue(wirdGesichert) {
  speichert = wirdGesichert;
  document.getElementById('inv').onclick = () => {
    if (istOffen()) return schliesse();
    if (zustand.tot) return;
    wahl = null;
    oeffne(ansicht);
  };
}
