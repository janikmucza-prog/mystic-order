// Säulen, Erfahrung, Knopfzustände und Kopfzeile. Schreibt nur, wenn sich etwas ändert.
import fertigkeiten from '../../data/fertigkeiten.json';
import gegenstaende from '../../data/gegenstaende.json';
import { erfahrungBisNaechste } from '../combat/formeln';
import { werte } from '../entities/held';
import type { Spielstand } from '../entities/typen';
import { manaKosten, type FertigkeitId } from '../skills/fertigkeiten';

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const stand = new Map<string, string>();

function setze(schluessel: string, wert: string, tun: () => void) {
  if (stand.get(schluessel) === wert) return;
  stand.set(schluessel, wert);
  tun();
}

function saeule(id: string, ist: number, max: number) {
  const hoehe = Math.round((100 * ist) / max) + '%';
  const zahl = String(Math.ceil(ist));
  setze(id, hoehe + zahl, () => {
    $(`#${id} i`).style.height = hoehe;
    $(`#${id} span`).textContent = zahl;
  });
}

function fertigkeit(s: Spielstand, id: FertigkeitId) {
  const b = $(`[data-fertigkeit="${id}"]`);
  const an = (id === 'grundton' && s.grundton) || (id === 'glutbeschlag' && s.glut > 0);
  const rest = id === 'droehnhieb' ? Math.max(0, s.held.pause) / fertigkeiten.liste.droehnhieb.pause : 0;
  b.classList.toggle('an', an);
  b.classList.toggle('leer', s.mana < manaKosten(id));
  b.style.setProperty('--rest', rest.toFixed(2));
}

function trank(s: Spielstand, art: 'leben' | 'mana') {
  const b = $(`[data-trank="${art}"]`);
  const anzahl = s.beutel.filter((i) => i.trank === art).length;
  b.classList.toggle('leer', !anzahl);
  b.style.setProperty('--rest', (Math.max(0, s.heilt[art]) / gegenstaende.traenke.sekunden).toFixed(2));
  setze('trank' + art, String(anzahl), () => (b.querySelector('em')!.textContent = String(anzahl)));
}

export function aktualisiereAnzeige(s: Spielstand) {
  const w = werte(s);
  saeule('lebenSaeule', s.leben, w.maxLeben);
  saeule('manaSaeule', s.mana, w.maxMana);
  $('#risse').classList.toggle('an', s.leben < w.maxLeben * 0.25);
  const xp = Math.round((100 * s.erfahrung) / erfahrungBisNaechste(s.stufe)) + '%';
  setze('xp', xp, () => ($('#erfahrung i').style.width = xp));
  const punkte = s.punkte ? ` · ${s.punkte} Punkte frei` : '';
  const ort = `${s.karte.name} · Stufe ${s.stufe} · ${s.gold} Gold · ${s.monster.length} Gegner${punkte}`;
  setze('ort', ort, () => ($('#ort').textContent = ort));
  for (const id of ['droehnhieb', 'grundton', 'glutbeschlag'] as const) fertigkeit(s, id);
  trank(s, 'leben');
  trank(s, 'mana');
}
