// Leiste unten: Kugeln, Erfahrung, Fähigkeitsknöpfe.
import { zustand } from '../spiel/zustand.js';
import { werte, noetigeErfahrung } from '../spiel/werte.js';
import { wirktTrank } from '../spiel/trank.js';
import { wirke } from '../spiel/kampf.js';
import { leiste } from '../spiel/held.js';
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
  u.style.transition = 'none';
  u.style.height = '100%';
  u.offsetWidth; // Neustart der Animation erzwingen
  u.style.transition = `height ${dauer}ms linear`;
  u.style.height = '0';
}

export function starteLeiste() {
  document.querySelectorAll('.sk:not([data-s="trank"])').forEach((b, i) => {
    const { id, name } = leiste()[i];
    b.dataset.s = b.firstElementChild.dataset.i = id;
    b.setAttribute('aria-label', name);
  });
  document.querySelectorAll('[data-i]').forEach((cv) => male(cv, cv.dataset.i));
  document.querySelectorAll('.sk').forEach((b) =>
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (zustand.held.schlaegt) zustand.vorgemerkt = b.dataset.s;
      else benutzeFaehigkeit(b.dataset.s);
    }),
  );
}
