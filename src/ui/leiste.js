// Leiste unten: Kugeln, Erfahrung, Fähigkeitsknöpfe. Was auf den Plätzen liegt, steht in spiel/leiste.js.
import { zustand } from '../spiel/zustand.js';
import { werte, noetigeErfahrung } from '../spiel/werte.js';
import { wirktTrank } from '../spiel/trank.js';
import { wirke } from '../spiel/faehigkeit.js';
import { plaetze } from '../spiel/leiste.js';
import { male } from './symbole.js';

const $ = (q) => document.querySelector(q);
const stand = {};

function setze(sel, eigenschaft, prozent) {
  const p = Math.round(prozent * 5) / 5; // fein genug, dass die Kugel gleichmäßig steigt
  if (stand[sel] !== p) $(sel).style[eigenschaft] = (stand[sel] = p) + '%';
}

// Solange ein Trank wirkt, leuchtet der Rand der Kugel
function zeigeTrank(sel, wert) {
  const an = wirktTrank(wert);
  if (stand[wert] !== an) $(sel).parentElement.classList.toggle('fliesst', (stand[wert] = an));
}

export function aktualisiereLeiste() {
  zeigeTrank('#hp', 'leben');
  zeigeTrank('#mp', 'mana');
  const w = werte();
  setze('#hp', 'height', (100 * zustand.leben) / w.maxLeben);
  setze('#mp', 'height', (100 * zustand.mana) / w.maxMana);
  setze('#xp i', 'width', (100 * zustand.erfahrung) / noetigeErfahrung(zustand.stufe));
}

export function benutzeFaehigkeit(name) {
  const dauer = wirke(name);
  if (!dauer) return;
  const u = $(`.sk[data-s="${name}"] u`);
  if (!u) return;
  u.style.transition = 'none';
  u.style.height = '100%';
  u.offsetWidth; // Neustart der Animation erzwingen
  u.style.transition = `height ${dauer}ms linear`;
  u.style.height = '0';
}

const knoepfe = [...document.querySelectorAll('.sk[data-platz]')];
let belegt = null; // welche Fähigkeiten gerade auf den Knöpfen liegen

// Malt die Knöpfe neu, wenn sich die Belegung geändert hat, und zeigt die laufende Aura
export function belegeLeiste() {
  const alle = plaetze();
  const jetzt = alle.map((f) => f?.id).join();
  knoepfe.forEach((b, nr) => b.classList.toggle('an', !!zustand.aura && alle[nr]?.id === zustand.aura));
  if (belegt === jetzt) return;
  belegt = jetzt;
  knoepfe.forEach((b, nr) => {
    const f = alle[nr];
    const cv = b.firstElementChild;
    b.dataset.s = f?.id ?? '';
    b.disabled = !f;
    b.hidden = nr >= alle.length;
    b.setAttribute('aria-label', f?.name ?? 'Freier Platz');
    b.lastElementChild.style.height = '0';
    cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
    if (f) male(cv, f.id);
  });
}

export function starteLeiste() {
  belegeLeiste();
  male($('[data-s="trank"] canvas'), 'trank');
  document.querySelectorAll('.sk').forEach((b) =>
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!b.dataset.s) return;
      if (zustand.held.schlaegt) zustand.vorgemerkt = b.dataset.s;
      else benutzeFaehigkeit(b.dataset.s);
    }),
  );
}
