// Tonschalter im Menü. Merkt sich die Wahl im Browser, wenn er das erlaubt.
import { istAn, schalte, stelle } from '../klang/ausgabe.js';
import { knopf } from './bausteine.js';

const PLATZ = 'mystic-order-ton';
let speicher;

export function ladeTon(wo) {
  speicher = wo;
  stelle(speicher?.getItem(PLATZ) !== 'aus');
}

// danach: zeichnet das Menü neu
export const tonknopf = (danach) =>
  knopf(istAn() ? 'Ton: an' : 'Ton: aus', 'act', () => {
    schalte(!istAn());
    try {
      speicher?.setItem(PLATZ, istAn() ? 'an' : 'aus');
    } catch {} // dann gilt die Wahl nur bis zum Schließen
    danach();
  });
