// Weltkarte: alle bekannten Orte und ihre Wege. Auf einem Wegstein stehend reist man durch Antippen, sonst zeigt sie nur.
import { zustand } from '../spiel/zustand.js';
import { karte } from '../spiel/karte.js';
import { MIT_STEIN, istWach, reiseZu } from '../spiel/wegstein.js';
import { flutHier } from '../spiel/flut.js';
import { LEVEL, zieleVon } from '../daten/level/verzeichnis.js';
import { WELTKARTE } from '../daten/weltkarte.js';
import { el, knopf } from './bausteine.js';
import { oeffne, schliesse, kopfzeile } from './tafel.js';

const bekannt = (id) => zustand.entdeckt.has(id);
const ziele = (id) => zieleVon(LEVEL[id]);
// Nur Wege, die man in beide Richtungen gehen kann
const nachbarn = (id) => ziele(id).filter((nach) => ziele(nach).includes(id));

// Wege zwischen Orten, von denen man mindestens einen kennt
function wege() {
  const linien = [];
  for (const id in WELTKARTE)
    for (const nach of nachbarn(id)) {
      if (id > nach) continue; // jeden Weg nur einmal
      if (!bekannt(id) && !bekannt(nach)) continue;
      const [[a, b], [c, d]] = [WELTKARTE[id], WELTKARTE[nach]];
      const art = bekannt(id) && bekannt(nach) ? 'begangen' : 'offen';
      linien.push(
        `<path class="${art}" d="M${a} ${b}Q${(a + c) / 2 + (d - b) / 7} ${(b + d) / 2 - (c - a) / 7} ${c} ${d}"/>`,
      );
    }
  return linien.join('');
}

function ort(id, reisend) {
  const stein = MIT_STEIN.includes(id);
  const wach = stein && istWach(id);
  const b = knopf(`<span>${bekannt(id) ? LEVEL[id].name : '?'}</span>`, 'ort', () => {
    if (reiseZu(id)) schliesse();
  });
  if (stein) b.classList.add('stein');
  if (wach) b.classList.add('wach');
  if (id === karte.id) b.classList.add('hier');
  b.disabled = !reisend || !wach || id === karte.id;
  const [x, y, seite] = WELTKARTE[id];
  b.classList.add(seite);
  Object.assign(b.style, { left: `${x}%`, top: `${y}%` });
  return b;
}

const HINWEIS = {
  true: 'Tippe auf einen leuchtenden Stein, um dorthin zu reisen.',
  false: 'Von einem Wegstein aus kannst du zu jedem anderen reisen, der schon leuchtet.',
};

export function zeigeWeltkarte(reisend) {
  oeffne(() => {
    const welt = el('div', 'welt', `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${wege()}</svg>`);
    const sichtbar = (id) => bekannt(id) || nachbarn(id).some(bekannt);
    welt.append(
      ...Object.keys(WELTKARTE)
        .filter(sichtbar)
        .map((id) => ort(id, reisend)),
    );
    return [kopfzeile(`Die Salzmarsch · ${flutHier().name}`), welt, el('p', 'hinweis', HINWEIS[!!reisend])];
  });
}
