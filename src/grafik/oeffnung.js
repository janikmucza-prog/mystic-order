// Ausgänge im Bild: Wegweiser, Tore und die Öffnungen von Höhlen und Grüften, dazu ihr Licht und der Held, der hindurchgeht.
import { zustand } from '../spiel/zustand.js';
import { offeneAusgaenge } from '../spiel/level.js';
import { istEingang, punktAn, wieTief } from '../spiel/eingang.js';
import { verschwunden } from '../spiel/uebergang.js';
import { EINGAENGE } from '../daten/eingaenge.js';
import { iso } from '../kern/leinwand.js';
import { zeichneObjekt, LEUCHTEN } from './objekte.js';
import { zeichnePortal, portalLicht } from './portal.js';

// Was in der Wand sitzt, kommt nach den Wandfeldern daneben. Was frei steht, etwas vor allem, was dahinter liegt
const tiefe = (a) => a.ort[0] + a.ort[1] + (a.portal ? 0 : EINGAENGE[a.bild]?.wand ? 1.25 : -0.6);

export const ausgangsDinge = (g, t) =>
  offeneAusgaenge().map((a) => [
    tiefe(a),
    () =>
      a.portal
        ? zeichnePortal(g, ...iso(...a.ort), t, zustand.portal?.t)
        : zeichneObjekt(g, a.bild, ...iso(...a.ort), { spiegel: a.spiegel, gross: EINGAENGE[a.bild]?.gross }),
  ]);

export const ausgangsLicht = () =>
  offeneAusgaenge().flatMap((a) => {
    if (a.portal) return [portalLicht(a)];
    if (!LEUCHTEN[a.bild]) return [];
    const [x, y] = istEingang(a) ? punktAn(a, -0.3) : a.ort;
    return [{ x, y, art: a.bild, ...LEUCHTEN[a.bild] }];
  });

// Wer dicht vor einer Öffnung steht oder gerade hindurchgeht, wird nicht von ihrem Rahmen verdeckt
export function heldentiefe({ x, y }) {
  const a = offeneAusgaenge().find((e) => istEingang(e) && Math.hypot(e.ort[0] - x, e.ort[1] - y) < 1.5);
  return Math.max(x + y, a && wieTief(a, x, y) < 1.2 ? tiefe(a) + 0.01 : 0);
}

// Zeichnet den Helden mit male(), im Durchgang verschwindet er im Dunkel oder im Licht
export function imDurchgang(g, male) {
  const v = verschwunden();
  if (!v) return male();
  if (v.weg >= 1) return;
  g.save();
  g.translate(0, -v.hoch);
  g.globalAlpha = 1 - v.weg;
  male();
  g.restore();
}

// Wo der Name eines Ausgangs steht
export function namensort(a) {
  const [x, y] = iso(...a.ort);
  if (!istEingang(a)) return [x, y - (a.portal ? 130 : 58)];
  return [iso(...punktAn(a, 0.45))[0], y - EINGAENGE[a.bild].griff[1] - 12];
}

// Trifft ein Punkt im Bild die Öffnung?
export function trifftOeffnung(a, px, py) {
  if (!istEingang(a)) {
    const [x, y] = iso(...a.ort);
    return Math.abs(px - x) < 42 && py > y - (a.portal ? 150 : 80) && py < y + 16;
  }
  const [breit, hoch] = EINGAENGE[a.bild].griff;
  const [x, y] = iso(...punktAn(a, 0.45));
  return Math.abs(px - x) < breit && py > y - hoch && py < y + 40;
}

// Dort steht Fels oder Mauer, kein Schilf und kein Baum soll davor wachsen
export const amEingang = (ausgaenge, x, y) =>
  ausgaenge.some(
    (a) => istEingang(a) && [0, 1.6].some((h) => Math.hypot(...punktAn(a, h).map((p, k) => p - [x, y][k])) < 3),
  );
