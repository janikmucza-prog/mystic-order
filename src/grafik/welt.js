// Boden, Mauern, Objekte und Lichter des betretenen Levels: beim Betreten einmal gebaut, danach nur noch eingesetzt.
import { karte } from '../spiel/karte.js';
import { ISO_B, ISO_H, iso, backe } from '../kern/leinwand.js';
import { THEMEN } from './themen/verzeichnis.js';
import { texturenVon } from './texturen.js';
import { maleBoden } from './boden.js';
import { maleMauer } from './mauer.js';
import { maleInseln } from './insel.js';
import { baueSaum } from './saum.js';
import { LEUCHTEN } from './objekte.js';
import { anwesende } from '../spiel/leute.js';

// { id, thema, texturen, boden: { x, y, w, h, bild }, mauern: [{ tiefe, x, y, w, h, bild }],
//   dinge: [{ x, y, art, wie }], lichter: [{ x, y, r, hoch, seite, farbe }] }
let welt = { id: null };

const nebenBoden = (f, i, j) => [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => f[j + a]?.[i + b]));

function baueMauern(f, hoehe, texturen) {
  const mauern = [];
  const n = f.length;
  // Auch der Rand außerhalb der Karte bekommt Mauern, falls ein Raum bis an ihn reicht
  for (let j = -1; j <= n; j++)
    for (let i = -1; i <= n; i++) {
      if (f[j]?.[i] || !nebenBoden(f, i, j)) continue;
      const niedrig = f[j - 1]?.[i] || f[j]?.[i - 1] || f[j - 1]?.[i - 1];
      const [x, y] = iso(i, j);
      const [w, h] = [ISO_B + 4, ISO_H + hoehe + 4];
      const bild = backe(w, h, (g) => {
        g.translate(ISO_B / 2 + 2 - x, hoehe + 2 - y);
        maleMauer(g, i, j, niedrig, hoehe, texturen);
      });
      mauern.push({ tiefe: i + j + 1, x: x - ISO_B / 2 - 2, y: y - hoehe - 2, w, h, bild });
    }
  return mauern;
}

function baueBoden(thema, textur) {
  const n = karte.groesse;
  const [w, h] = [n * ISO_B, n * ISO_H + 60];
  const k = n > 26 ? 1.2 : 1.5; // große Karten etwas gröber, sonst wird die Leinwand auf dem iPad zu groß
  const bild = thema.insel
    ? maleInseln(w, h, k, karte.felder, thema, textur)
    : backe(
        w,
        h,
        (g) => {
          g.translate(w / 2, 0);
          maleBoden(g, karte.felder, thema, textur);
        },
        k,
      );
  return { x: -w / 2, y: 0, w, h, bild };
}

const alsDing = ([x, y, art]) => ({ x, y, art, wie: {} });
const alsPerson = ({ x, y, bild }) => ({ x, y, art: bild, wie: { schatten: true } });

function sammleLichter(dinge, thema) {
  const fackeln = karte.fackeln.map(([i, j]) => ({ x: i + 0.5, y: j + 0.5, ...LEUCHTEN.fackel, farbe: thema.glut }));
  return [...fackeln, ...dinge.filter((d) => LEUCHTEN[d.art]).map((d) => ({ x: d.x, y: d.y, ...LEUCHTEN[d.art] }))];
}

function baueWelt() {
  const thema = THEMEN[karte.thema];
  const texturen = texturenVon(thema);
  if (welt.boden) welt.boden.bild.width = 0; // alten Boden sofort freigeben
  const dinge = [
    ...[...karte.objekte, ...karte.kulisse].map(alsDing),
    ...anwesende().map(alsPerson),
    ...baueSaum(karte.felder, thema.saum),
  ];
  welt = {
    id: karte.id,
    thema,
    texturen,
    boden: baueBoden(thema, texturen.boden),
    mauern: thema.mauer ? baueMauern(karte.felder, thema.mauerhoehe, texturen) : [],
    dinge,
    lichter: sammleLichter(dinge, thema),
  };
}

export function aktuelleWelt() {
  if (welt.id !== karte.id) baueWelt();
  return welt;
}
