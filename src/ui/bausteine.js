// Kleine HTML-Bausteine für das Menü.
import { TRANK, DAUER } from '../spiel/trank.js';
import { male } from './symbole.js';
import { FARBE_SELTENHEIT, ZUSAETZE, PLATZNAME } from '../daten/gegenstaende.js';

export function el(tag, klasse, html) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html != null) e.innerHTML = html;
  return e;
}

export function knopf(text, klasse, beiTipp) {
  const b = el('button', klasse, text);
  b.onclick = beiTipp;
  return b;
}

export function fach(it, beschriftung, beiTipp, gewaehlt) {
  const b = knopf('', 'slot' + (gewaehlt ? ' on' : ''), beiTipp);
  if (it) {
    const cv = el('canvas');
    cv.width = cv.height = 96;
    male(cv, it.icon);
    b.append(cv);
    if (it.q) b.style.borderColor = FARBE_SELTENHEIT[it.q];
  } else if (beschriftung) b.append(el('span', null, beschriftung));
  return b;
}

// Raster aus Fächern. waehle(it) wird beim Antippen gerufen, gewaehlt ist der hervorgehobene Gegenstand.
export function raster(liste, groesse, gewaehlt, waehle) {
  const r = el('div', 'bag');
  for (let i = 0; i < groesse; i++) {
    const it = liste[i];
    r.append(fach(it, '', () => waehle(it), it && it === gewaehlt));
  }
  return r;
}

const WIRKUNG = {
  heal: `Stellt über ${DAUER} Sekunden ${TRANK.heal.menge} Leben her`,
  mana: `Stellt über ${DAUER} Sekunden ${TRANK.mana.menge} Mana her`,
  portal: 'Öffnet ein Tor nach Pfahlheim und zurück',
};

export function beschreibung(it) {
  const o = [];
  if (it.slot) o.push(it.slot === 'ring' ? 'Ring' : PLATZNAME[it.slot]);
  if (it.dmg) o.push(`Schaden ${it.dmg[0]} bis ${it.dmg[1]}`);
  if (it.def) o.push('Verteidigung ' + it.def);
  for (const k in it.bonus) o.push(`<em>+${it.bonus[k]} ${ZUSAETZE.find((a) => a[0] === k)[1]}</em>`);
  if (it.use) o.push(WIRKUNG[it.use]);
  return o.join('<br>');
}

export const titel = (it) => `<span style="color:${FARBE_SELTENHEIT[it.q]}">${it.n}</span>`;
