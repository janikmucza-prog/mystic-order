// Mischt weitere Böden in unregelmäßigen Flächen unter den Grundboden, damit sich das Muster nicht überall wiederholt.
import { backe } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';

const FEIN = 44; // Punkte je Feld in der Zwischenfläche
const KORN = 6; // Punkte je Feld in der Schablone
const GROESSE = 4.2; // Felder von Fläche zu Fläche

const weich = (t) => t * t * (3 - 2 * t);

// Glatter Zufall zwischen 0 und 1, saat unterscheidet die Schichten
function wolke(x, y, saat) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [weich(x - i), weich(y - j)];
  const z = (p, q) => rnd(p + saat * 17, q - saat * 31);
  const oben = z(i, j) + (z(i + 1, j) - z(i, j)) * a;
  const unten = z(i, j + 1) + (z(i + 1, j + 1) - z(i, j + 1)) * a;
  return oben + (unten - oben) * b;
}

// Deckung je Punkt: große Flächen, am Rand ausgefranst
function schablone(n, anteil, saat) {
  const m = n * KORN;
  return backe(
    m,
    m,
    (g) => {
      const d = g.createImageData(m, m);
      for (let p = 0; p < m * m; p++) {
        const [x, y] = [(p % m) / KORN, Math.floor(p / m) / KORN];
        const v = wolke(x / GROESSE, y / GROESSE, saat) * 0.72 + wolke(x * 1.1, y * 1.1, saat + 5) * 0.28;
        d.data[p * 4 + 3] = 255 * weich(Math.max(0, Math.min(1, (v - 0.72 + anteil * 0.6) * 5)));
      }
      g.putImageData(d, 0, 0);
    },
    1,
  );
}

// thema.dazu: [{ textur, anteil (0 bis 1), ton }], texturen in derselben Reihenfolge
export function maleUebergaenge(g, felder, thema, texturen) {
  const n = felder.length;
  (thema.dazu || []).forEach(({ anteil, ton }, nr) => {
    const flaeche = backe(
      n * FEIN,
      n * FEIN,
      (f) => {
        f.save();
        f.scale(FEIN / 128, FEIN / 128);
        f.fillStyle = f.createPattern(texturen[nr], 'repeat');
        f.fillRect(0, 0, n * 128, n * 128);
        f.restore();
        if (ton) {
          f.globalCompositeOperation = 'multiply';
          f.fillStyle = ton;
          f.fillRect(0, 0, n * FEIN, n * FEIN);
        }
        f.globalCompositeOperation = 'destination-in';
        f.drawImage(schablone(n, anteil, nr + 1), 0, 0, n * FEIN, n * FEIN);
      },
      1,
    );
    g.drawImage(flaeche, 0, 0, n * 128, n * 128);
    flaeche.width = 0; // Speicher sofort freigeben, auf dem iPad ist er knapp
  });
}
