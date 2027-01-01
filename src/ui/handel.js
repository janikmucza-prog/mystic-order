// Handelsansicht: links die Ware, rechts der eigene Beutel.
import { zustand } from '../spiel/zustand.js';
import { ware, preis, erloes, kaufe, verkaufe, kaufhindernis } from '../spiel/handel.js';
import { AUSLAGE, BEUTEL } from '../spiel/fachwerk.js';
import { el, knopf } from './bausteine.js';
import { raster } from './stuecke.js';
import { infofenster } from './infofenster.js';
import { zeige } from './tafel.js';

let wahl = null; // { it, kauf }
export const vergissWahl = () => (wahl = null);

const waehle = (kauf) => (it) => {
  wahl = it && it !== wahl?.it ? { it, kauf } : null; // noch einmal antippen schließt das Fenster
  zeige();
};

function fenster(id) {
  const { it, kauf } = wahl;
  const k = knopf(kauf ? 'Kaufen' : 'Verkaufen', 'act', () => {
    // Vorrat, der nie ausgeht, bleibt gewählt, damit man mehrere Tränke hintereinander kaufen kann
    if (!it.use || !kauf) wahl = null;
    if (kauf) kaufe(id, it);
    else verkaufe(it);
  });
  const warnung = kauf && kaufhindernis(it);
  k.disabled = !!warnung;
  return infofenster({
    it,
    taten: [k],
    zu: () => waehle(wahl.kauf)(null),
    gold: kauf ? preis(it) : erloes(it),
    warnung,
  });
}

function spalte(ueberschrift, id, liste, kasten, kauf) {
  const teil = el('section');
  teil.append(el('h3', null, ueberschrift), raster(liste, kasten, wahl?.it, waehle(kauf), { mindestens: BEUTEL.h }));
  return teil;
}

export function handelsansicht(id) {
  const spalten = el('div', 'cols');
  spalten.append(spalte('Ware', id, ware(id), AUSLAGE, true), spalte('Beutel', id, zustand.beutel, BEUTEL, false));
  return wahl ? [spalten, fenster(id)] : [spalten];
}
