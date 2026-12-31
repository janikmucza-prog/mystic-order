// Boden, Mauern, Objekte und Lichter des betretenen Levels: beim Betreten einmal gebaut, danach nur noch eingesetzt.
import { karte } from '../spiel/karte.js';
import { ISO_B, ISO_H, iso, backe } from '../kern/leinwand.js';
import { THEMEN } from './themen/verzeichnis.js';
import { texturenVon } from './texturen.js';
import { maleBoden } from './boden.js';
import { istNiedrig } from '../spiel/grundriss.js';
import { maleMauer } from './mauer.js';
import { wandlinie } from './wandlinie.js';
import { maleInseln } from './insel.js';
import { baueSaum } from './saum.js';
import { amEingang } from './oeffnung.js';
import { LEUCHTEN } from './objekte.js';
import { anwesende } from '../spiel/leute.js';

// { id, thema, texturen, boden: { x, y, w, h, bild }, mauern: [{ tiefe, x, y, w, h, male, bild }],
//   dinge: [{ x, y, art, wie }], lichter: [{ x, y, r, hoch, seite, farbe }] }
let welt = { id: null };

const nebenBoden = (f, i, j) => [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => f[j + a]?.[i + b]));

const UEBER = { fels: 24, mauer: 4 }; // Punkte, die eine Wand seitlich über ihr Feld hinausragen darf

// Die Bilder entstehen erst, wenn ein Wandfeld in Sicht kommt (holeWand), sonst reicht der Speicher auf dem iPad nicht
function baueMauern(f, wie) {
  const mauern = [];
  const n = f.length;
  // Auch der Rand außerhalb der Karte bekommt Mauern, falls ein Raum bis an ihn reicht
  for (let j = -1; j <= n; j++)
    for (let i = -1; i <= n; i++) {
      if (f[j]?.[i] || !nebenBoden(f, i, j)) continue;
      const niedrig = istNiedrig(f, i, j);
      const innen = !(f[j + 1]?.[i] || f[j]?.[i + 1] || niedrig);
      const [x, y] = iso(i, j);
      const gemauert = wie.gemauert(i, j);
      const rand = UEBER[gemauert ? 'mauer' : 'fels'];
      const hoch = (niedrig ? 18 : wie.hoehe * 1.12) + rand / 2;
      // Eine Seite ist zu sehen, wo davor Boden oder eine niedrigere Wand liegt
      const frei = (a, b) => f[b]?.[a] || niedrig || istNiedrig(f, a, b);
      const offen = { rechts: frei(i + 1, j), unten: frei(i, j + 1) };
      // Sonst bleibt nur die Oberseite, das Bild reicht dann nicht bis zum Boden
      const fuss = offen.rechts || offen.unten ? 0 : wie.hoehe * 0.42;
      const kasten = { x: x - ISO_B / 2 - rand, y: y - hoch, w: ISO_B + 2 * rand, h: ISO_H + hoch + rand / 2 - fuss };
      const feld = { i, j, niedrig, innen, offen, gemauert };
      const male = (g) => {
        g.translate(-kasten.x, -kasten.y);
        maleMauer(g, feld, wie);
      };
      mauern.push({ tiefe: i + j + 1, ...kasten, male, bild: null });
    }
  return mauern;
}

const HOECHSTENS = 240; // so viele Wandbilder bleiben gleichzeitig im Speicher
let fertige = [];
let zaehler = 0;

// Bild eines Wandfelds, bei Bedarf gemalt. Lange nicht gezeigte machen Platz.
export function holeWand(w) {
  w.zuletzt = ++zaehler;
  if (w.bild) return w.bild;
  w.bild = backe(w.w, w.h, w.male);
  fertige.push(w);
  if (fertige.length > HOECHSTENS) {
    fertige.sort((a, b) => a.zuletzt - b.zuletzt);
    vergiss(fertige.splice(0, HOECHSTENS / 4));
  }
  return w.bild;
}
const vergiss = (liste) =>
  liste.forEach((w) => {
    w.bild.width = 0;
    w.bild = null;
  });

function baueBoden(thema, texturen, linie) {
  const n = karte.groesse;
  const [w, h] = [n * ISO_B, n * ISO_H + 60];
  const k = n > 36 ? 1.1 : n > 26 ? 1.2 : 1.5; // große Karten etwas gröber, sonst wird die Leinwand auf dem iPad zu groß
  const bild = thema.insel
    ? maleInseln(w, h, k, karte, thema, texturen)
    : backe(
        w,
        h,
        (g) => {
          g.translate(w / 2, 0);
          maleBoden(g, karte, thema, texturen, linie);
        },
        k,
      );
  return { x: -w / 2, y: 0, w, h, bild };
}

const alsDing = ([x, y, art, , wie = {}]) => ({ x, y, art, wie });
const alsPerson = ({ x, y, bild }) => ({ x, y, art: bild, wie: { schatten: true } });

function sammleLichter(dinge, thema) {
  const fackeln = karte.fackeln.map(([i, j]) => ({
    x: i + 0.5,
    y: j + 0.5,
    art: 'fackel',
    ...LEUCHTEN.fackel,
    farbe: thema.glut,
  }));
  const spuren = karte.spuren.map(([x, y, art]) => ({ x, y, art, wie: {} }));
  // Gespiegelte Bilder leuchten auf der anderen Seite, ohne eigene Farbe gilt die des Themas
  const licht = ({ x, y, art, wie }) => {
    const l = { farbe: thema.glut, ...LEUCHTEN[art] };
    return { x, y, art, ...l, seite: (l.seite || 0) * (wie.spiegel ? -1 : 1) };
  };
  return [...fackeln, ...[...dinge, ...spuren].filter((d) => LEUCHTEN[d.art]).map(licht)];
}

function baueWelt() {
  const thema = THEMEN[karte.thema];
  const texturen = texturenVon(thema);
  if (welt.boden) welt.boden.bild.width = 0; // alten Boden sofort freigeben
  vergiss(fertige);
  fertige = [];
  // Ohne eigene Angabe ist alles gemauert, außer das Thema besteht aus Fels
  const gemauert = (i, j) => (karte.gemauert ? !!karte.gemauert[j]?.[i] : !thema.felsig);
  const linie = thema.mauer && wandlinie(karte.felder, (i, j) => (gemauert(i, j) ? 0 : 1));
  const dinge = [
    ...[...karte.objekte, ...karte.kulisse].map(alsDing),
    ...anwesende().map(alsPerson),
    ...baueSaum(karte.felder, thema.saum).filter((d) => !amEingang(karte.ausgaenge, d.x, d.y)),
  ];
  welt = {
    id: karte.id,
    thema,
    texturen,
    boden: baueBoden(thema, texturen, linie),
    mauern: thema.mauer ? baueMauern(karte.felder, { hoehe: thema.mauerhoehe, linie, thema, texturen, gemauert }) : [],
    dinge,
    lichter: sammleLichter(dinge, thema),
  };
}

export function aktuelleWelt() {
  if (welt.id !== karte.id) baueWelt();
  return welt;
}
