// Leiste unten: Kugeln, Erfahrung, Fähigkeitsknöpfe.
import { zustand } from '../spiel/zustand.js';
import { werte, noetigeErfahrung } from '../spiel/werte.js';
import { wirke } from '../spiel/kampf.js';
import { leiste } from '../spiel/held.js';
import { male } from './symbole.js';
import { mauerTex } from '../grafik/texturen.js';

const $ = (q) => document.querySelector(q);
const stand = {};

function setze(sel, eigenschaft, prozent) {
  const p = Math.round(prozent);
  if (stand[sel] !== p) $(sel).style[eigenschaft] = (stand[sel] = p) + '%';
}

export function aktualisiereLeiste() {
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
  $('#bar').style.background = `linear-gradient(#0003,#000b),url(${mauerTex.toDataURL('image/jpeg', 0.85)})`;
  document.querySelectorAll('.sk:not([data-s="trank"])').forEach((b, i) => {
    const { id, name } = leiste()[i];
    b.dataset.s = b.firstElementChild.dataset.i = id;
    b.setAttribute('aria-label', name);
  });
  document.querySelectorAll('[data-i]').forEach((cv) => male(cv, cv.dataset.i));
  document.querySelectorAll('.sk').forEach((b) =>
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      benutzeFaehigkeit(b.dataset.s);
    }),
  );
}
