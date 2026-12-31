// Was der Spieler an- und ausschalten kann. Merkt sich die Wahl im Browser, wenn er das erlaubt.
import { knopf } from './bausteine.js';

const PLATZ = 'mystic-order-';
let speicher;
const werte = {}; // Name -> an oder aus
const folgen = {}; // Name -> wird bei jeder Änderung gerufen

export const starteEinstellungen = (wo) => (speicher = wo);

// tu(an) läuft sofort und bei jeder Änderung
export function melde(name, anfangs, tu) {
  const gemerkt = speicher?.getItem(PLATZ + name);
  werte[name] = gemerkt ? gemerkt === 'an' : anfangs;
  folgen[name] = tu;
  tu(werte[name]);
}

// danach: zeichnet das Fenster neu
export const schalter = (name, text, danach) =>
  knopf(`${text}: ${werte[name] ? 'an' : 'aus'}`, 'act', () => {
    werte[name] = !werte[name];
    folgen[name](werte[name]);
    try {
      speicher?.setItem(PLATZ + name, werte[name] ? 'an' : 'aus');
    } catch {} // dann gilt die Wahl nur bis zum Schließen
    danach();
  });
