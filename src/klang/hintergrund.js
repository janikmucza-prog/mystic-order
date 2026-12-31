// Spielt den Hintergrund des Ortes ab: blendet beim Ortswechsel über und streut einzelne Laute in zufälligen Abständen ein.
import { dauerklang, laeuft, spiele } from './ausgabe.js';
import { wehe } from './synth.js';
import { UMGEBUNG } from './umgebung.js';
import { ORTE } from './orte.js';
import { PEGEL } from './pegel.js';

const BLENDE = 2.5; // Sekunden
let jetziger = null; // Thema, dessen Hintergrund läuft
let blendeAus = null;
let faellig = []; // je Laut der Zeitpunkt des nächsten Einsatzes

const pause = ([, von, bis]) => von + Math.random() * (bis - von);

function wechsle(thema, jetzt) {
  blendeAus?.();
  const { dauernd, laute } = ORTE[thema];
  blendeAus = dauerklang((k) => dauernd.flatMap((d) => wehe(k, d)), BLENDE);
  faellig = laute.map((l) => jetzt + pause(l) * 0.6);
  jetziger = thema;
}

// Je Bild aufrufen, jetzt in Sekunden. Ohne Ton geschieht nichts; der Hintergrund beginnt, sobald der Browser Ton erlaubt.
export function lausche(thema, jetzt) {
  if (!laeuft() || !ORTE[thema]) return;
  if (thema !== jetziger) wechsle(thema, jetzt);
  ORTE[thema].laute.forEach((l, nr) => {
    if (jetzt < faellig[nr]) return;
    faellig[nr] = jetzt + pause(l);
    const [name, , , laut] = l;
    spiele('ort-' + name, UMGEBUNG[name], {
      laut: PEGEL.umgebung[name] * laut * (0.7 + Math.random() * 0.3),
      seite: name === 'herz' ? 0 : Math.random() * 1.4 - 0.7,
    });
  });
}
