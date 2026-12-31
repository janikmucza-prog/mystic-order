// Bildschirm nach dem Tod: was verloren ist und wie es weitergeht.
import { zustand } from '../spiel/zustand.js';
import { erwache, istEndgueltig, leichenHier } from '../spiel/tod.js';
import { el, knopf } from './bausteine.js';

const feld = document.getElementById('tod');

function folgen() {
  if (istEndgueltig()) return `${zustand.name} hat Stufe ${zustand.stufe} erreicht. In Hardcore ist der Tod endgültig.`;
  const { ort, verloren, heim } = zustand.tot;
  const teile = [];
  if (leichenHier().length)
    teile.push(`Deine angelegte Ausrüstung liegt bei deinem Leichnam (${ort}). Hol sie dir zurück.`);
  if (heim) teile.push('Was du davor verloren hattest, liegt jetzt in Pfahlheim für dich bereit.');
  if (verloren) teile.push(`${verloren} Gold sind verloren.`);
  return teile.join(' ') || 'Du hast nichts verloren.';
}

export function zeigeTod(zurKlassenwahl) {
  const text = el('p');
  text.textContent = folgen();
  const weiter = istEndgueltig()
    ? knopf('Zur Klassenwahl', 'act', zurKlassenwahl)
    : knopf('In Pfahlheim erwachen', 'act', () => {
        feld.hidden = true;
        erwache();
      });
  feld.replaceChildren(el('h2', null, 'Du bist gefallen'), text, weiter);
  feld.hidden = false;
}
