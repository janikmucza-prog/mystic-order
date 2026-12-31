// Finger auf der Spielfläche: antippen greift an, spricht an, holt Beute oder läuft hin, liegen lassen läuft dem Finger nach.
import { zustand } from '../spiel/zustand.js';
import { naechsterGegner } from '../spiel/ziele.js';
import { wegInDieNaehe } from '../spiel/wegsuche.js';
import { istVerborgen } from '../spiel/verhalten/verzeichnis.js';
import { ISO_B, ISO_H, iso } from '../kern/leinwand.js';
import { flaeche, sicht } from '../grafik/sicht.js';
import { kaesten, zeigeEingang } from '../grafik/beschriftung.js';
import { trifftOeffnung } from '../grafik/oeffnung.js';
import { figurVon } from '../grafik/figuren/verzeichnis.js';
import { masse } from '../grafik/masse.js';
import { anwesende } from '../spiel/leute.js';
import { steinHier } from '../spiel/wegstein.js';
import { leichenHier } from '../spiel/tod.js';
import { offeneAusgaenge } from '../spiel/level.js';

// Stehen mehrere unter dem Finger, gilt der, dessen Mitte am nächsten liegt
function trifftGegner(px, py) {
  let [bester, nah] = [null, Infinity];
  for (const m of zustand.gegner) {
    const figur = figurVon(m.art, m.elite);
    if (istVerborgen(m, figur)) continue;
    const [x, y] = iso(m.x, m.y);
    if (Math.abs(px - x) > Math.max(34, figur.hoehe * 0.3) || py < y - figur.hoehe - 6 || py > y + 14) continue;
    const d = Math.hypot(px - x, py - (y - figur.hoehe / 2));
    if (d < nah) [bester, nah] = [m, d];
  }
  return bester;
}

const trifftBeute = (px, py) =>
  zustand.beute.find((l) => {
    const k = kaesten.get(l);
    return k && px > k[0] - 8 && px < k[0] + k[2] + 8 && py > k[1] - 8 && py < k[1] + k[3] + 14;
  });

// Trifft der Finger etwas, das an (x, y) steht und so hoch und breit ist?
const steht = (px, py, x, y, breit, hoch) => Math.abs(px - x) < breit && py > y - hoch && py < y + 16;

// Auch der Wegstein will besucht werden
function trifftPerson(px, py) {
  const wer = anwesende().find((p) => {
    const m = masse.objekte[p.bild];
    return steht(px, py, ...iso(p.x, p.y), Math.max(34, (m.hoehe * m.breite) / 2), m.hoehe + 24);
  });
  if (wer) return wer;
  const s = steinHier();
  return s && steht(px, py - 18, ...iso(s.x, s.y), 70, 50) ? s : null;
}

// Leichname und Ausgänge: hinlaufen genügt, der Rest geschieht von selbst
function trifftOrt(px, py) {
  const l = leichenHier().find((o) => steht(px, py, ...iso(o.x, o.y), 54, 50));
  if (l) return [l.x, l.y];
  return trifftAusgang(px, py)?.ort;
}

const trifftAusgang = (px, py) => offeneAusgaenge().find((a) => trifftOeffnung(a, px, py));

const NAME_BLEIBT = 2500; // so viele Millisekunden steht der Name eines Eingangs nach dem Antippen da
// Ohne Dauer (Maus, Stift in der Luft) steht er, solange darauf gezeigt wird
function zeigeName(x, y, dauer) {
  const a = trifftAusgang(...sicht.zurWelt(x, y));
  if (a || !dauer) zeigeEingang(a, dauer ? performance.now() + dauer : Infinity);
}

const GEHALTEN = 180; // ab so vielen Millisekunden gilt der Finger als liegen gelassen
const TAKT = 110; // so oft wird der Weg zum liegenden Finger neu gesucht
const WEITERKAEMPFEN = 5.5; // Felder, in denen der nächste Gegner gesucht wird
const GEZOGEN = 26; // Bildpunkte, ab denen ein Finger, der auf etwas getippt hat, stattdessen lenkt
let finger = null; // { nr, x, y, seit, gesucht, von: Anfang, solange er noch auf etwas Angetipptem liegt }

function laufeZu(tx, ty) {
  zustand.pfad = wegInDieNaehe(zustand.held, tx, ty);
  const [x, y] = zustand.pfad.at(-1) ?? [tx, ty];
  zustand.marke = { x, y, t: 1 };
}

const aufBoden = ([px, py]) => [px / ISO_B + py / ISO_H, py / ISO_H - px / ISO_B];

function tippe(e) {
  if (zustand.pause || zustand.tot || zustand.uebergang) return;
  const [px, py] = sicht.zurWelt(e.clientX, e.clientY);
  zeigeName(e.clientX, e.clientY, NAME_BLEIBT);
  zustand.ziel = trifftGegner(px, py) || null;
  zustand.wunsch = zustand.ziel ? null : trifftBeute(px, py) || null;
  zustand.besuch = zustand.ziel || zustand.wunsch ? null : trifftPerson(px, py) || null;
  finger = { nr: e.pointerId, x: e.clientX, y: e.clientY, seit: e.timeStamp, gesucht: 0, von: [e.clientX, e.clientY] };
  finger.kampf = !!zustand.ziel;
  const punkt = zustand.ziel || zustand.wunsch || zustand.besuch;
  if (punkt) return laufeZu(punkt.x, punkt.y);
  const ort = trifftOrt(px, py);
  if (ort) return laufeZu(...ort);
  finger.von = null;
  laufeZu(...aufBoden([px, py]));
}

const lasseLos = (e) => {
  if (finger?.nr === e.pointerId) finger = null;
};

// Je Bild aufgerufen: solange der Finger liegt, läuft der Held ihm nach
export function folgeFinger(jetzt) {
  if (
    !finger ||
    zustand.pause ||
    zustand.tot ||
    zustand.uebergang ||
    jetzt - finger.seit < GEHALTEN ||
    jetzt - finger.gesucht < TAKT
  )
    return;
  if (finger.von) {
    if (Math.hypot(finger.x - finger.von[0], finger.y - finger.von[1]) < GEZOGEN) {
      // Liegt der Finger nach einem Sieg noch, geht es mit dem nächsten Gegner weiter
      if (finger.kampf) zustand.ziel ||= naechsterGegner(WEITERKAEMPFEN);
      return;
    }
    finger.von = null;
    Object.assign(zustand, { ziel: null, wunsch: null, besuch: null });
  }
  finger.gesucht = jetzt;
  zeigeName(finger.x, finger.y, NAME_BLEIBT);
  laufeZu(...aufBoden(sicht.zurWelt(finger.x, finger.y)));
}

export function starteEingabe() {
  flaeche.addEventListener('pointerdown', tippe);
  addEventListener('pointermove', (e) => {
    if (finger?.nr === e.pointerId) Object.assign(finger, { x: e.clientX, y: e.clientY });
    else if (e.pointerType !== 'touch' && e.target === flaeche) zeigeName(e.clientX, e.clientY);
  });
  addEventListener('pointerup', lasseLos);
  addEventListener('pointercancel', lasseLos);
}
