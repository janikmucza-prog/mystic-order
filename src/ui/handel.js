// Handelsansicht: links die Ware, rechts der eigene Beutel.
import { zustand } from '../spiel/zustand.js';
import { ware, preis, erloes, kaufe, verkaufe, kaufhindernis } from '../spiel/handel.js';
import { AUSLAGE, BEUTEL } from '../spiel/fachwerk.js';
import { el, knopf } from './bausteine.js';
import { raster, beschreibung, titel, vergleich } from './stuecke.js';
import { zeige } from './tafel.js';

let wahl = null; // { it, kauf }
export const vergissWahl = () => (wahl = null);

const waehle = (kauf) => (it) => {
  wahl = { it, kauf };
  zeige();
};

function auskunft(id, kauf) {
  const feld = el('div', 'info', kauf ? 'Tippe auf eine Ware.' : 'Tippe auf etwas, das du verkaufen willst.');
  if (!wahl || wahl.kauf !== kauf) return feld;
  const { it } = wahl;
  const summe = kauf ? preis(it) : erloes(it);
  feld.innerHTML = `<strong>${titel(it)}</strong><br>${beschreibung(it)}<br><b class="gold">${summe} Gold</b>${vergleich(it)}`;
  const zeile = el('div', 'row');
  const k = knopf(kauf ? 'Kaufen' : 'Verkaufen', 'act', () => {
    // Vorrat, der nie ausgeht, bleibt gewählt, damit man mehrere Tränke hintereinander kaufen kann
    if (!it.use || !kauf) wahl = null;
    if (kauf) kaufe(id, it);
    else verkaufe(it);
  });
  const hindernis = kauf && kaufhindernis(it);
  k.disabled = !!hindernis;
  zeile.append(k);
  feld.prepend(zeile);
  if (hindernis) feld.append(el('p', 'warnung', hindernis));
  return feld;
}

function spalte(ueberschrift, id, liste, kasten, kauf) {
  const teil = el('section');
  teil.append(
    el('h3', null, ueberschrift),
    auskunft(id, kauf),
    raster(liste, kasten, wahl?.it, waehle(kauf), { mindestens: 4 }),
  );
  return teil;
}

export function handelsansicht(id) {
  const spalten = el('div', 'cols');
  spalten.append(spalte('Ware', id, ware(id), AUSLAGE, true), spalte('Beutel', id, zustand.beutel, BEUTEL, false));
  return spalten;
}
