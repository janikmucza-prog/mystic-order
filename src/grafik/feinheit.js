// Hält das Spiel flüssig: braucht ein Gerät zu lange je Bild, wird etwas gröber gezeichnet.
import { sicht, passeAn } from './sicht.js';

const STUFEN = [1.5, 1.25, 1];
const FENSTER = 45; // Bilder je Messung
const ZU_LANG = 21; // Millisekunden je Bild, etwas über 60 Bildern je Sekunde
let [vorher, zeiten, stufe, anfangs, fertig] = [0, [], 0, 0, false];

function setze(nr) {
  stufe = nr;
  sicht.feinheit = STUFEN[nr];
  passeAn();
}

export function passeFeinheitAn(jetzt) {
  const dauer = jetzt - vorher;
  vorher = jetzt;
  if (fertig || dauer > 200) return; // Levelbau und Pausen zählen nicht
  if (zeiten.push(dauer) < FENSTER) return;
  const mitte = zeiten.sort((a, b) => a - b)[FENSTER >> 1];
  zeiten = [];
  if (stufe === 0) anfangs = mitte;
  if (stufe + 1 < STUFEN.length) {
    if (mitte > ZU_LANG) setze(stufe + 1);
    return;
  }
  // Hat auch die gröbste Stufe nichts gebracht, bremst etwas anderes, etwa der Stromsparmodus: zurück zur vollen Schärfe
  fertig = true;
  if (mitte > anfangs * 0.88) setze(0);
}
