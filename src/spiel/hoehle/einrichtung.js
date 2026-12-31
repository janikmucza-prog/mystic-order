// Stellt die Dekogruppen eines Raums auf (daten/teilstuecke/gruppen.js): Dinge, Spuren am Boden und was an der Mauer hängt.
import { ABSTAND } from './platzwart.js';
import { GRUPPEN, SPERRT } from '../../daten/teilstuecke/gruppen.js';

const mitteVon = (feld) => feld && [feld[0] + 0.5, feld[1] + 0.5];

// Vom Einsturz aus das erste freie Feld in Richtung Raummitte
function zurMitte(raum, von, platz) {
  for (let t = 0; t <= 1; t += 0.05) {
    const p = [von.x + (raum.x - von.x) * t, von.y + (raum.y - von.y) * t];
    if (platz.boden(...p)) return p;
  }
  return null;
}

// Wo eine Gruppe steht, oder nichts, wenn der Raum so eine Stelle nicht hat
const ANKER = {
  mitte: (raum) => [raum.x, raum.y],
  frei: (raum, platz, z) => mitteVon(z.aus(platz.felderIn(raum))),
  einsturz: (raum, platz) => raum.einsturz && zurMitte(raum, raum.einsturz, platz),
  wand: (raum, platz, z) =>
    mitteVon(z.aus(platz.felderIn(raum).filter(([i, j]) => !platz.sichtbar(i, j - 1) || !platz.sichtbar(i - 1, j)))),
  ecke: (raum, platz, z) =>
    mitteVon(z.aus(platz.felderIn(raum).filter(([i, j]) => platz.mauer(i, j - 1) && platz.mauer(i - 1, j)))),
};

export function richteEin(z, plan, platz) {
  const objekte = [];
  const spuren = [];

  function stelle(p, art, spiegel = z() < 0.5) {
    const r = SPERRT[art] || 0;
    if (!p || (r && !platz.sperre(...p, r))) return;
    platz.belege(...p, r ? r + 0.55 : ABSTAND);
    objekte.push([...p, art, r, { spiegel, gross: z.von(0.9, 1.12) }]);
  }

  // Was an der Mauer hängt, sitzt genau an der Wandlinie. An der linken Wand ist das Bild gespiegelt.
  function haenge(raum, art) {
    const { sichtbar, niedrig } = platz;
    const mauer = (i, j) => platz.mauer(i, j) && !niedrig(i, j); // an niedrigen Mauern hinge es in der Luft
    const gerade = (i, j, a, b) => sichtbar(i + a, j + b) && mauer(i + a - b, j + b - a);
    const plaetze = platz.felderIn(raum).flatMap(([i, j]) => {
      const [oben, links] = [mauer(i, j - 1), mauer(i - 1, j)];
      if (art === 'netz') return oben && links ? [[i + 0.03, j + 0.03, false]] : [];
      return [
        ...(oben && (gerade(i, j, 1, 0) || gerade(i, j, -1, 0)) ? [[i + 0.5, j + 0.03, false]] : []),
        ...(links && !oben ? [[i + 0.03, j + 0.5, true]] : []),
      ];
    });
    const ort = z.aus(plaetze.filter(([x, y]) => objekte.every((o) => Math.hypot(o[0] - x, o[1] - y) > 1.4)));
    if (ort) objekte.push([ort[0], ort[1], art, 0, { spiegel: ort[2] }]);
  }

  function setzeDinge(ort, { dinge, reihe }) {
    const quer = z() < 0.5;
    for (const [art, von, bis, weit] of dinge) {
      const anzahl = z.ganz(von, bis);
      for (let k = 0; k < anzahl; k++) {
        if (!reihe || weit) {
          stelle(platz.suche(ort, weit, (SPERRT[art] || 0) + 0.45), art);
          continue;
        }
        const s = (k - (anzahl - 1) / 2) * reihe;
        const p = [ort[0] + (quer ? s : z.von(-0.15, 0.15)), ort[1] + (quer ? z.von(-0.15, 0.15) : s)];
        if (platz.frei(...p)) stelle(p, art, quer);
      }
    }
  }

  function setzeSpuren(ort, gruppe) {
    for (const [art, von, bis, weit] of gruppe.spuren)
      for (let k = z.ganz(von, bis); k > 0; k--) {
        const [a, d] = [z() * 6.3, z.von(0, weit)];
        const p = [ort[0] + Math.cos(a) * d, ort[1] + Math.sin(a) * d];
        if (platz.sichtbar(...p)) spuren.push([...p, art, z()]);
      }
  }

  for (const raum of plan.raeume)
    for (const name of raum.teil.gruppen) {
      const gruppe = GRUPPEN[name];
      if (gruppe.fest) haenge(raum, gruppe.fest);
      const ort = ANKER[gruppe.anker](raum, platz, z);
      if (!ort) continue;
      setzeDinge(ort, gruppe);
      setzeSpuren(ort, gruppe);
    }
  return { objekte, spuren };
}
