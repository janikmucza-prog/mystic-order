// Boden und Mauern des betretenen Levels: beim Betreten einmal vorgezeichnet, danach nur noch eingesetzt.
import { karte } from '../spiel/karte.js';
import { ISO_B, ISO_H, iso, backe } from '../kern/leinwand.js';
import { THEMEN } from './themen/verzeichnis.js';
import { texturenVon } from './texturen.js';
import { maleBoden } from './boden.js';
import { maleMauer } from './mauer.js';

let welt = { id: null }; // { id, thema, boden: { x, y, w, h, bild }, mauern: [{ tiefe, x, y, w, h, bild }] }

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

function baueWelt() {
  const thema = THEMEN[karte.thema];
  const texturen = texturenVon(thema);
  const n = karte.groesse;
  const [w, h] = [n * ISO_B, n * ISO_H + 8];
  const bild = backe(w, h, (g) => {
    g.translate(w / 2, 0);
    maleBoden(g, karte.felder, thema, texturen.boden);
  });
  welt = {
    id: karte.id,
    thema,
    boden: { x: -w / 2, y: 0, w, h, bild },
    mauern: baueMauern(karte.felder, thema.mauerhoehe, texturen),
  };
}

export function aktuelleWelt() {
  if (welt.id !== karte.id) baueWelt();
  return welt;
}
