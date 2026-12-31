// Knopf, der die Namen der Beute am Boden für kurze Zeit zeigt. Sonst verdeckten sie nach jedem Kampf den Helden.
import { zustand } from '../spiel/zustand.js';
import { zeigeBeutenamen } from '../grafik/beschriftung.js';

const DAUER = 5000; // Millisekunden nach dem Loslassen
const knopf = document.getElementById('beutenamen');

export function starteBeutenamen() {
  knopf.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    zeigeBeutenamen(Infinity);
  });
  for (const ende of ['pointerup', 'pointercancel', 'pointerleave'])
    knopf.addEventListener(ende, () => zeigeBeutenamen(performance.now() + DAUER, true));
}

// Der Knopf ist nur da, wenn etwas am Boden liegt
export function aktualisiereBeutenamen() {
  const leer = !zustand.beute.length;
  if (knopf.hidden !== leer) knopf.hidden = leer;
}
