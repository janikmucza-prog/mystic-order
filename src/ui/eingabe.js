// Finger auf der Spielfläche: antippen greift an, holt Beute oder läuft hin, liegen lassen läuft dem Finger nach.
import { zustand } from '../spiel/zustand.js';
import { wegInDieNaehe } from '../spiel/wegsuche.js';
import { istVerborgen } from '../spiel/verhalten/verzeichnis.js';
import { ISO_B, ISO_H, iso } from '../kern/leinwand.js';
import { flaeche, sicht } from '../grafik/sicht.js';
import { kaesten } from '../grafik/beschriftung.js';
import { figurVon } from '../grafik/figuren/verzeichnis.js';

const trifftGegner = (px, py) =>
  zustand.gegner.find((m) => {
    const figur = figurVon(m.art);
    if (istVerborgen(m, figur)) return false;
    const [x, y] = iso(m.x, m.y);
    return Math.abs(px - x) < Math.max(34, figur.hoehe * 0.3) && py > y - figur.hoehe && py < y + 14;
  });

const trifftBeute = (px, py) =>
  zustand.beute.find((l) => {
    const k = kaesten.get(l);
    return k && px > k[0] - 8 && px < k[0] + k[2] + 8 && py > k[1] - 8 && py < k[1] + k[3] + 14;
  });

const GEHALTEN = 180; // ab so vielen Millisekunden gilt der Finger als liegen gelassen
const TAKT = 110; // so oft wird der Weg zum liegenden Finger neu gesucht
let finger = null; // { nr, x, y, seit, gesucht }

function laufeZu(tx, ty) {
  zustand.pfad = wegInDieNaehe(zustand.held, tx, ty);
  const [x, y] = zustand.pfad.at(-1) ?? [tx, ty];
  zustand.marke = { x, y, t: 1 };
}

const aufBoden = ([px, py]) => [px / ISO_B + py / ISO_H, py / ISO_H - px / ISO_B];

function tippe(e) {
  if (zustand.pause) return;
  const [px, py] = sicht.zurWelt(e.clientX, e.clientY);
  zustand.ziel = trifftGegner(px, py) || null;
  zustand.wunsch = zustand.ziel ? null : trifftBeute(px, py) || null;
  const punkt = zustand.ziel || zustand.wunsch;
  if (punkt) return laufeZu(punkt.x, punkt.y);
  laufeZu(...aufBoden([px, py]));
  finger = { nr: e.pointerId, x: e.clientX, y: e.clientY, seit: e.timeStamp, gesucht: 0 };
}

const lasseLos = (e) => {
  if (finger?.nr === e.pointerId) finger = null;
};

// Je Bild aufgerufen: solange der Finger liegt, läuft der Held ihm nach
export function folgeFinger(jetzt) {
  if (!finger || zustand.pause || jetzt - finger.seit < GEHALTEN || jetzt - finger.gesucht < TAKT) return;
  finger.gesucht = jetzt;
  laufeZu(...aufBoden(sicht.zurWelt(finger.x, finger.y)));
}

export function starteEingabe() {
  flaeche.addEventListener('pointerdown', tippe);
  addEventListener('pointermove', (e) => {
    if (finger?.nr === e.pointerId) Object.assign(finger, { x: e.clientX, y: e.clientY });
  });
  addEventListener('pointerup', lasseLos);
  addEventListener('pointercancel', lasseLos);
}
