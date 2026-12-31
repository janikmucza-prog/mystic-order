// Malt Gelände ohne Mauern: Inseln mit unregelmäßigem Rand und sichtbarer Dicke, auf Wunsch mit dunklem Umland.
import { backe } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { STEG } from '../spiel/grundriss.js';
import { flach, zellenVon, maleFlecken, maleSpuren } from './boden.js';
import { maleUebergaenge } from './uebergang.js';
import { weich as punkt } from './flecken.js';
import { maleBohlen } from './bohlen.js';
import { maleWasserflecken } from './wasser.js';

const FEIN = 32; // Punkte je Feld in der Schablone

// Schablone auf der flachen Karte: runde Kleckse ergeben einen natürlichen Rand, Rechtecke eine gemauerte Kante
function schablone(felder, zellen, weich) {
  const n = felder.length * FEIN;
  const klecks = (g, x, y, r) => {
    const q = g.createRadialGradient(x, y, r * 0.8, x, y, r);
    q.addColorStop(0, '#000');
    q.addColorStop(1, '#0000');
    g.fillStyle = q;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  return backe(
    n,
    n,
    (g) => {
      for (const [i, j] of zellen) {
        if (!weich) g.fillRect(i * FEIN, j * FEIN, FEIN, FEIN);
        else
          for (let k = 0; k < 4; k++)
            klecks(
              g,
              (i + 0.25 + (k % 2) * 0.5 + (rnd(i, j + k) - 0.5) * 0.3) * FEIN,
              (j + 0.25 + (k >> 1) * 0.5 + (rnd(j, i + k) - 0.5) * 0.3) * FEIN,
              FEIN * (0.5 + rnd(i + k, j * 3) * 0.28),
            );
      }
    },
    1,
  );
}

// Oberfläche aller Inseln, freigestellt
function oberflaeche(w, h, k, karte, thema, texturen) {
  const { felder, spuren } = karte;
  const zellen = zellenVon(felder);
  const n = felder.length * 128;
  return backe(
    w,
    h,
    (g) => {
      g.translate(w / 2, 0);
      flach(g);
      g.fillStyle = g.createPattern(texturen.boden, 'repeat');
      g.fillRect(0, 0, n, n);
      if (thema.bohlen) maleBohlen(g, karte, zellen, texturen.boden);
      maleUebergaenge(g, felder, thema, texturen.dazu);
      maleFlecken(g, zellen, thema);
      maleSpuren(g, spuren);
      if (thema.steg)
        for (const [i, j] of zellen) if (felder[j][i] === STEG) punkt(g, i * 128 + 64, j * 128 + 64, 120, thema.steg);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(schablone(felder, zellen, thema.insel.weich), 0, 0, n, n);
    },
    k,
  );
}

const gib = (cv) => (cv.width = cv.height = 0); // Speicher sofort freigeben, auf dem iPad ist er knapp

export function maleInseln(w, h, k, karte, thema, texturen) {
  const { dicke, rand } = thema.insel;
  const oben = oberflaeche(w, h, k, karte, thema, texturen);
  const seite =
    dicke &&
    backe(
      w,
      h,
      (g) => {
        g.drawImage(oben, 0, 0, w, h);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = rand;
        g.fillRect(0, 0, w, h);
      },
      k,
    );
  const fertig = backe(
    w,
    h,
    (g) => {
      if (thema.wasser) maleWasserflecken(g, w, h, thema.wasser.flecken);
      if (thema.umland) maleUmland(g, w, karte.felder.length, thema, texturen.boden);
      for (let y = dicke; y > 0; y -= 2) g.drawImage(seite, 0, y, w, h);
      g.drawImage(oben, 0, 0, w, h);
    },
    k,
  );
  gib(oben);
  if (seite) gib(seite);
  return fertig;
}

function maleUmland(g, w, n, thema, textur) {
  g.save();
  g.translate(w / 2, 0);
  flach(g);
  for (const farbe of [g.createPattern(textur, 'repeat'), `rgba(3,5,3,${thema.umland})`]) {
    g.fillStyle = farbe;
    g.fillRect(0, 0, n * 128, n * 128);
  }
  g.restore();
}
