// Die große Tafel über dem Spiel. Es ist immer nur eine Ansicht offen, solange ruht das Spiel.
import { zustand } from '../spiel/zustand.js';
import { el, knopf } from './bausteine.js';

const tafel = document.getElementById('panel');
let ansicht = null; // Funktion, die den Inhalt als Liste von Elementen liefert

export const istOffen = () => !!ansicht;

export function schliesse() {
  ansicht = null;
  tafel.style.display = 'none';
  zustand.pause = false;
}

export function zeige() {
  if (!ansicht) return;
  const oben = tafel.scrollTop;
  tafel.replaceChildren(...ansicht());
  tafel.scrollTop = oben;
}

export function oeffne(neu) {
  ansicht = neu;
  tafel.style.display = 'block';
  Object.assign(zustand, { pause: true, pfad: [] });
  tafel.scrollTop = 0;
  zeige();
}

export function kopfzeile(text) {
  const kopf = el('header', null, `<b></b><span>Gold: ${zustand.gold}</span>`);
  kopf.firstChild.textContent = text;
  kopf.append(knopf('Schließen', 'act', schliesse));
  return kopf;
}
