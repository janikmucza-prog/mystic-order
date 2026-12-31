// Pause: der Knopf oben, und von selbst, wenn die Seite in den Hintergrund geht. Hier stehen auch die Einstellungen.
import { zustand } from '../spiel/zustand.js';
import { el, knopf } from './bausteine.js';
import { oeffne, schliesse, zeige, istOffen, kopfzeile } from './tafel.js';
import { zeigeWeltkarte } from './weltkarte.js';
import { reise } from './reise.js';
import { tonknopf } from './ton.js';
import { schalter } from './einstellungen.js';
import { starteProbe } from './leistung.js';

const HILFE = [
  ['Laufen', 'Boden antippen oder den Finger liegen lassen und lenken.'],
  ['Angreifen', 'Gegner antippen. Finger liegen lassen: Es geht mit dem nächsten weiter.'],
  ['Zielen', 'Fähigkeitsknopf halten, in eine Richtung ziehen, loslassen. Zurück auf den Knopf bricht ab.'],
  ['Bannen', 'Schwäche einen Gegner, dann links auf „Bannen“. Bleib stehen, bis die Kette ihn hat.'],
];
let ergebnis = '';
let zurKlassenwahl = () => {};

function probe() {
  schliesse();
  starteProbe(({ schnitt, tief, feinheit }) => {
    ergebnis = `Ergebnis: im Schnitt ${schnitt} Bilder je Sekunde, in den langsamsten Augenblicken ${tief} (Schärfe ${feinheit}). Ab etwa 50 fühlt es sich flüssig an.`;
    oeffne(ansicht);
  });
}

function ansicht() {
  const teil = el('div', 'pause');
  teil.append(
    knopf('Weiterspielen', 'act gross', schliesse),
    knopf('Weltkarte', 'act', () => zeigeWeltkarte(false)),
    tonknopf(zeige),
    schalter('steuerkreuz', 'Steuerkreuz', zeige),
    schalter('messer', 'Bilder je Sekunde', zeige),
    knopf('Leistungstest (15 Sekunden)', 'act', probe),
    knopf('Zur Klassenwahl', 'act', zurKlassenwahl),
  );
  if (ergebnis) teil.append(el('p', 'info', ergebnis));
  const hilfe = el('div', 'info');
  for (const [wort, text] of HILFE) hilfe.append(el('p', null, `<b>${wort}:</b> ${text}`));
  teil.append(hilfe);
  return [kopfzeile('Pause'), teil, reise(schliesse)];
}

export function startePause(hinaus) {
  zurKlassenwahl = hinaus;
  document.getElementById('pause').onclick = () => (istOffen() ? schliesse() : zustand.tot || oeffne(ansicht));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !istOffen() && !zustand.tot) oeffne(ansicht);
  });
}
