// Gebundene Wesen: die beiden Knöpfe am linken Daumen (Bannen, Begleiter) und die Tafel des Gefäßes. Regeln in spiel/gefaess.js.
import { zustand } from '../spiel/zustand.js';
import { bannziel, beginneBann } from '../spiel/bannen.js';
import * as regeln from '../spiel/gefaess.js';
import { gabeVon, dankVon } from '../spiel/gaben.js';
import { WESEN, TATEN } from '../daten/wesen.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { BONI } from '../daten/boni.js';
import { el, knopf } from './bausteine.js';
import { oeffne, schliesse, istOffen, kopfzeile } from './tafel.js';

const [bannen, wesen, oben] = ['bannen', 'wesen', 'gefaess'].map((id) => document.getElementById(id));
const bild = (art) => `bilder/figuren/bildnis/${GEGNER[art].bild || art}.webp`;
const boni = (gabe) =>
  Object.entries(gabe)
    .map(([k, v]) => `+${v}${BONI[k][1] ? ' ' + BONI[k][1] : ''} ${BONI[k][0]}`)
    .join(', ');

const STIMMUNG = [
  [35, 'ruhig', '#8fc27a'],
  [70, 'unruhig', '#e0b84c'],
  [101, 'voller Groll, es reißt sich bald los', '#ee6a4a'],
];
const stimmung = (w) => STIMMUNG.find(([bis]) => w.groll < bis);

let sicher = null; // Wesen, dessen Freilassen noch bestätigt werden muss

function karteVon(w) {
  const [, wort, farbe] = stimmung(w);
  const tat = TATEN[WESEN[w.art].tat];
  const teil = el('section', 'wesen' + (regeln.begleiter() === w ? ' gewaehlt' : ''));
  teil.append(
    el('img'),
    el('h3', null, w.name),
    el('small', null, GEGNER[w.art].name + (w.elite ? ' · Elite' : '')),
    el('p', null, `<em>${boni(gabeVon(w))}</em>`),
    el('p', null, `<b>${tat.name}:</b> ${tat.text}`),
    el('div', 'groll', `<i style="width:${w.groll}%;background:${farbe}"></i>`),
    el('p', null, `<span style="color:${farbe}">Groll ${Math.round(w.groll)}: ${wort}</span>`),
  );
  teil.firstChild.src = bild(w.art);
  const reihe = el('div', 'reihe');
  const da = regeln.begleiter() === w;
  const nimm = knopf(da ? 'Ist dein Begleiter' : 'Als Begleiter', 'act', () => regeln.waehle(w));
  nimm.disabled = da;
  reihe.append(nimm);
  if (w.draussen) reihe.append(knopf('Heimholen', 'act', () => regeln.holeHeim(w)));
  reihe.append(
    knopf(sicher === w ? 'Wirklich freilassen?' : 'Freilassen', 'act', () => {
      if (sicher !== w) return ((sicher = w), oeffne(ansicht));
      sicher = null;
      regeln.lasseFrei(w);
    }),
  );
  teil.append(reihe, el('p', 'dank', dankText(w)));
  return teil;
}

const dankText = (w) =>
  zustand.befreit.has(w.art)
    ? 'Seine Art hat dir schon gedankt. Freilassen besänftigt die anderen.'
    : `Lässt du es frei, bleibt dir für immer: ${boni(dankVon(w.art))}. Das besänftigt auch die anderen.`;

function befreite() {
  const teil = el(
    'div',
    'info schmal',
    `<b>Befreite Arten: ${zustand.befreit.size} von ${Object.keys(WESEN).length}</b>`,
  );
  for (const art of zustand.befreit) teil.append(el('p', null, `${GEGNER[art].name}: <em>${boni(dankVon(art))}</em>`));
  return teil;
}

function ansicht() {
  const g = regeln.gefaess();
  const spalten = el('div', 'cols');
  spalten.append(...zustand.gebunden.map(karteVon));
  for (let n = zustand.gebunden.length; n < regeln.PLAETZE; n++)
    spalten.append(el('section', 'wesen leer', '<p>Noch frei. Schwäche einen Gegner und banne ihn.</p>'));
  return [kopfzeile(`${g.name} · ${zustand.gebunden.length} von ${regeln.PLAETZE} Wesen`), spalten, befreite()];
}

let stand = '';

// Je Bild: Knöpfe zeigen, was gerade geht
export function aktualisiereGefaess() {
  const reif = !zustand.bann && !zustand.tot && !!bannziel();
  if (bannen.hidden === reif) bannen.hidden = !reif;
  const w = regeln.begleiter();
  const neu = w
    ? [w.name, w.draussen, Math.round(w.groll), Math.ceil(w.ruhe || w.pause || 0), !!zustand.tot].join()
    : '';
  if (neu === stand) return;
  stand = neu;
  wesen.hidden = !w;
  oben.hidden = !w && !zustand.befreit.size;
  oben.textContent = regeln.gefaess().name;
  if (!w) return;
  const [img, ring, wort, uhr] = wesen.children;
  if (!img.src.endsWith(bild(w.art))) img.src = bild(w.art);
  ring.style.background = `conic-gradient(${stimmung(w)[2]} ${w.groll}%, #0b0907 0)`;
  wort.textContent = w.draussen ? TATEN[WESEN[w.art].tat].name : 'Rufen';
  uhr.textContent = Math.ceil(w.draussen ? w.pause : w.ruhe) || '';
  wesen.classList.toggle('draussen', w.draussen);
  wesen.setAttribute('aria-label', `${w.name}: ${wort.textContent}`);
}

export function starteGefaess() {
  bannen.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    beginneBann();
  });
  wesen.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    regeln.befiehl();
  });
  oben.onclick = () => {
    if (istOffen()) return schliesse();
    if (zustand.tot) return;
    sicher = null;
    oeffne(ansicht);
  };
}
