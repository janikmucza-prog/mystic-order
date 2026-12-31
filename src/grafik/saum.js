// Besetzt den Rand des Geländes mit Bäumen, Schilf oder Rippen, je Feld zufällig, aber immer gleich.
import { rnd } from '../kern/mathe.js';

const boden = (f, i, j) => !!f[j]?.[i];

// Liegt Gelände hinter diesem Feld, würde etwas Hohes dort die Sicht versperren
const davor = (f, i, j, weit) => {
  for (let a = 0; a <= weit; a++) for (let b = 0; b <= weit; b++) if (boden(f, i - a, j - b)) return true;
  return false;
};
const inNaehe = (f, i, j, weit) => {
  for (let a = -weit; a <= weit; a++) for (let b = -weit; b <= weit; b++) if (boden(f, i + a, j + b)) return true;
  return false;
};

// Gibt [{ x, y, art, wie }] zurück
export function baueSaum(f, saum) {
  if (!saum) return [];
  const { hinten, vorn, dichte, weit = 1 } = saum;
  const dinge = [];
  for (let j = 0; j < f.length; j++)
    for (let i = 0; i < f.length; i++) {
      if (boden(f, i, j) || !inNaehe(f, i, j, weit) || rnd(i * 3, j * 5) > dichte) continue;
      const liste = davor(f, i, j, 3) ? vorn : hinten;
      dinge.push({
        x: i + 0.25 + rnd(i, j * 2) * 0.5,
        y: j + 0.25 + rnd(j, i * 2) * 0.5,
        art: liste[Math.floor(rnd(i * 7, j) * liste.length)],
        wie: { spiegel: rnd(j * 3, i) > 0.5, gross: 0.8 + rnd(i, j * 9) * 0.45 },
      });
    }
  return dinge;
}
