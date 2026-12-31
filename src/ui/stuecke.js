// Gegenstände in der Oberfläche: Fach, Raster mit verschieden großen Stücken, Beschreibung und Vergleich mit dem Angelegten.
import { TRANK, DAUER } from '../spiel/trank.js';
import { groesse, richteEin } from '../spiel/fachwerk.js';
import { platzFuer } from '../spiel/inventar.js';
import { vergleiche, urteil } from '../spiel/vergleich.js';
import { zustand } from '../spiel/zustand.js';
import { FARBE_SELTENHEIT, SELTENHEIT, GRUND, ATTRIBUTE, PLATZNAME } from '../daten/gegenstaende.js';
import { EINZIGARTIG } from '../daten/einzigartig.js';
import { BONI } from '../daten/boni.js';
import { el, knopf } from './bausteine.js';
import { male } from './symbole.js';

const RASTER = 72; // Bildpunkte je Kästchen

function bild(it, b, h) {
  const cv = el('canvas');
  [cv.width, cv.height] = [b * RASTER, h * RASTER];
  const g = cv.getContext('2d');
  const schmal = b === 1 && h > 1;
  const mass = (schmal ? h * 0.86 : Math.min(b, h) * 1.05) * (RASTER / 96);
  g.translate(cv.width / 2, cv.height / 2);
  if (schmal) g.rotate(-Math.PI / 4); // schmale Stücke stehen aufrecht statt schräg
  g.scale(mass, schmal ? mass : Math.min(mass * 1.25, (h * RASTER) / 96));
  g.translate(-48, -48);
  male(cv, it.icon);
  return cv;
}

export function fach(it, beschriftung, beiTipp, gewaehlt) {
  const b = knopf('', 'slot' + (gewaehlt ? ' on' : ''), beiTipp);
  if (it) {
    b.append(bild(it, 1, 1));
    if (it.q) b.classList.add('q' + it.q);
  } else if (beschriftung) b.append(el('span', null, beschriftung));
  return b;
}

function stueck(it, gewaehlt, beiTipp, zeigeUrteil) {
  const [b, h] = groesse(it);
  const s = knopf('', `slot stueck q${it.q}${gewaehlt ? ' on' : ''}`, beiTipp);
  s.setAttribute('aria-label', it.n);
  s.append(bild(it, b, h));
  if (zeigeUrteil && urteil(it) > 0) s.append(el('b', 'besser', '▲'));
  return s;
}

// Raster aus Kästchen. waehle(it) beim Antippen eines Stücks, leer(x, y) beim Antippen eines freien Kästchens.
// Was nicht hineinpasst, steht darunter
export function raster(liste, kasten, gewaehlt, waehle, { leer, zeigeUrteil = true, mindestens = kasten.h } = {}) {
  const zuviel = richteEin(liste, kasten);
  const hoch = Math.max(mindestens, ...liste.filter((it) => it.ort).map((it) => it.ort[1] + groesse(it)[1]));
  const r = el('div', 'bag');
  for (let y = 0; y < hoch; y++)
    for (let x = 0; x < kasten.b; x++) {
      const k = el('i');
      k.style.gridArea = `${y + 1}/${x + 1}`;
      if (leer) k.onclick = () => leer(x, y);
      r.append(k);
    }
  for (const it of liste.filter((o) => o.ort)) {
    const s = stueck(it, it === gewaehlt, () => waehle(it), zeigeUrteil);
    const [b, h] = groesse(it);
    s.style.gridArea = `${it.ort[1] + 1}/${it.ort[0] + 1}/span ${h}/span ${b}`;
    r.append(s);
  }
  if (!zuviel.length) return r;
  const rest = el('div', 'zuviel', '<p>Passt nicht mehr hinein:</p>');
  for (const it of zuviel) rest.append(fach(it, '', () => waehle(it), it === gewaehlt));
  const beides = el('div');
  beides.append(r, rest);
  return beides;
}

const WIRKUNG = {
  heal: `Stellt über ${DAUER} Sekunden ${TRANK.heal.menge} Leben her`,
  mana: `Stellt über ${DAUER} Sekunden ${TRANK.mana.menge} Mana her`,
  portal: 'Öffnet ein Tor nach Pfahlheim und zurück',
};

const eigenschaft = (k) => (ATTRIBUTE[k] ? [ATTRIBUTE[k], ''] : BONI[k]);
const zahl = (n, einheit) => String(n).replace('.', ',') + (einheit ? ' ' + einheit : '');

function sorte(it) {
  if (!it.slot) return '';
  const art = it.slot === 'ring' ? 'Ring' : PLATZNAME[it.slot];
  return [SELTENHEIT[it.q], GRUND[it.art].n === it.n ? art : GRUND[it.art].n].filter(Boolean).join(' · ');
}

export function beschreibung(it) {
  const o = [];
  if (it.slot) o.push(`<small>${sorte(it)}</small>`);
  if (it.dmg) o.push(`Schaden ${it.dmg[0]} bis ${it.dmg[1]}`);
  if (it.def) o.push('Verteidigung ' + it.def);
  for (const k in it.bonus) {
    const [name, einheit] = eigenschaft(k);
    o.push(`<em>+${zahl(it.bonus[k], einheit)} ${name}</em>`);
  }
  if (it.use) o.push(WIRKUNG[it.use]);
  if (it.einzig) o.push(`<q>${EINZIGARTIG[it.einzig]?.text ?? ''}</q>`);
  return o.join('<br>');
}

export const titel = (it) => `<span style="color:${FARBE_SELTENHEIT[it.q]}">${it.n}</span>`;

// Was besser (grün) und was schlechter (rot) wird, wenn man das Stück anlegt
export function vergleich(it) {
  if (!it.slot) return '';
  const jetzt = zustand.angelegt[platzFuer(it)];
  const zeilen = vergleiche(it)
    .sort((a, b) => b.um - a.um)
    .map(({ name, um, einheit }) => {
      const vor = um > 0 ? '▲ +' : '▼ −';
      return `<span class="${um > 0 ? 'plusse' : 'minusse'}">${vor}${zahl(Math.abs(um), einheit)} ${name}</span>`;
    });
  const kopf = jetzt ? `Statt ${titel(jetzt)}` : 'Dieser Platz ist noch frei';
  return `<div class="cmp"><p>${kopf}</p>${zeilen.join('') || '<span>Ändert nichts</span>'}</div>`;
}
