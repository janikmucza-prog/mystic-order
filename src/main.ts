// Verdrahtung und Spielschleife. Hier steht keine Spielregel.
import kampf from '../data/kampf.json';
import './ui/stil.css';
import type { Spielstand } from './entities/typen';
import { zeichne, type Anzeige } from './grafik/szene';
import { stehAuf } from './spiel/befehle';
import { neuesSpiel } from './spiel/neu';
import { takt } from './spiel/takt';
import { aktualisiereAnzeige } from './ui/anzeige';
import { eingabeTakt, starteEingabe } from './ui/eingabe';
import { knopfTakt, starteKnoepfe } from './ui/knoepfe';
import { male } from './ui/symbole';
import { oeffneTasche, schliesseTasche, zeigeTasche } from './ui/tasche';
import { schalteKarte, zeichneUebersicht } from './ui/uebersicht';

const SCHRITT = 1 / kampf.ticksProSekunde;
const s: Spielstand = neuesSpiel(Date.now() % 1_000_000);
const ui: Anzeige = { marke: null, zielen: null };
const $ = (q: string) => document.querySelector<HTMLElement>(q)!;

document.querySelectorAll<HTMLCanvasElement>('[data-symbol]').forEach((cv) => male(cv, cv.dataset.symbol!));
starteKnoepfe(() => s, ui);
starteEingabe(() => s, ui);
$('#tascheKnopf').onclick = () => ($('#tasche').hidden ? oeffneTasche(s) : schliesseTasche(s));
$('#karteKnopf').onclick = () => schalteKarte();
$('#aufstehen').onclick = () => {
  stehAuf(s);
  $('#tod').hidden = true;
};

function verarbeiteMeldungen() {
  if (!s.meldungen.length) return;
  if (s.meldungen.includes('gefallen')) $('#tod').hidden = false;
  zeigeTasche(s);
  s.meldungen.length = 0;
}

let vorher = performance.now();
let offen = 0; // noch nicht gerechnete Zeit
let bilder = 0;
function bild(jetzt: number) {
  const dt = Math.min(0.1, (jetzt - vorher) / 1000);
  vorher = jetzt;
  if (!s.pause) offen += dt;
  while (offen >= SCHRITT) {
    eingabeTakt(s, ui, jetzt);
    knopfTakt(s);
    takt(s, SCHRITT);
    offen -= SCHRITT;
  }
  verarbeiteMeldungen();
  aktualisiereAnzeige(s);
  zeichne(s, ui, offen / SCHRITT, jetzt / 1000);
  if (bilder++ % 15 === 0) zeichneUebersicht(s);
  requestAnimationFrame(bild);
}
requestAnimationFrame(bild);

// Zum Nachsehen in der Konsole und für Tests
Object.assign(window, { spiel: { s } });
