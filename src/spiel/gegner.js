// Gegner bewegen und angreifen lassen. Was eine Art tut, steht in spiel/verhalten/.
import { zustand, neuerGegner } from './zustand.js';
import { istBoden } from './karte.js';
import { freieSicht } from './wegsuche.js';
import { verletzeHeld } from './kampf.js';
import { verletzeDiener } from './diener.js';
import { VERHALTEN } from './verhalten/verzeichnis.js';
import { artVon, nachTreffer } from './elite.js';
import { weckeRudel } from './aufstellung.js';
import { draenge } from './gedraenge.js';
import { abstand } from '../kern/mathe.js';
import { holeAus, rechneSchlag, brichAb } from './schlag.js';
import { taumle } from './treffer.js';
import { melde } from '../kern/ereignisse.js';

const RUDELWEITE = 11; // Felder, aus denen ein gewecktes Rudel herbeiläuft
const RUFT = 0.45; // Anteil der Schläge, bei denen ein Gegner laut wird

// Der Anschluss k, mit dem ein Verhalten auf das Spiel wirkt
// held: wen er angreift, den Helden oder einen seiner Diener
function anschluss(m, art, dt, held) {
  const schwach = m.schwach > 0 ? m.schwachkraft : 1;
  const l = abstand(m, held);
  const tempo = art.tempo * (m.cold > 0 ? 0.3 : 1) * dt;
  return {
    dt,
    abstand: l,
    entfernung: () => abstand(m, held), // jetzt gerade, für den Augenblick eines Treffers
    holeAus(dauer, tu, fern) {
      holeAus(m, dauer, tu, fern);
      if (Math.random() < RUFT) melde('gegnerschlag', m);
    },
    nah: art.nah || 1,
    sieht: () => freieSicht(m, held),
    // richtung 1: auf den Helden zu, -1: von ihm weg
    gehe(richtung) {
      const s = (richtung * tempo) / (l || 1);
      if (istBoden(m.x + (held.x - m.x) * s, m.y)) m.x += (held.x - m.x) * s;
      if (istBoden(m.x, m.y + (held.y - m.y) * s)) m.y += (held.y - m.y) * s;
    },
    verletze(menge) {
      if (held.diener) verletzeDiener(held, menge * schwach);
      else nachTreffer(m, held, verletzeHeld(menge * schwach, m, true));
    },
    wirf: (form, menge, danach) =>
      zustand.geschosse.push({
        x: m.x,
        y: m.y,
        ziel: held,
        art: form,
        menge: menge * schwach,
        danach,
        von: m,
        winkel: 0,
      }),
    verbuendete: (r) => zustand.gegner.filter((o) => o !== m && abstand(o, m) < r),
    rufe(name) {
      const [x, y] = [m.x + Math.random() - 0.5, m.y + Math.random() - 0.5];
      if (istBoden(x, y))
        zustand.gegner.push(Object.assign(neuerGegner([x, y, name], m.kraft), { wach: true, gerufen: true }));
    },
    effekt: (k) => zustand.effekte.push({ k, x: m.x, y: m.y, t: 0 }),
    vergehe() {
      zustand.gegner = zustand.gegner.filter((o) => o !== m);
      if (zustand.ziel === m) zustand.ziel = null;
    },
    held,
  };
}

// Er greift an, wer ihm am nächsten steht
function opferVon(m) {
  let opfer = zustand.held;
  for (const d of zustand.diener) if (abstand(m, d) < abstand(m, opfer)) opfer = d;
  return opfer;
}

export function bewegeGegner(dt) {
  for (const m of [...zustand.gegner]) {
    m.hit -= dt;
    m.cold -= dt;
    m.ruhe -= m.cold > 0 ? dt / 2 : dt;
    if (m.fest > 0) brichAb(m);
    if (taumle(m, dt) || m.fest > 0) continue;
    if (rechneSchlag(m, dt)) {
      m.takt -= dt; // die Pausen der besonderen Taten laufen weiter
      continue;
    }
    const art = artVon(m);
    const k = anschluss(m, art, dt, opferVon(m));
    const weit = m.rudel && m.wach ? RUDELWEITE : m.wach ? 9 : 0;
    if (k.abstand >= Math.max(weit, art.sinne || 4.5)) continue;
    weckeRudel(m, zustand.gegner);
    VERHALTEN[art.verhalten](m, art, k);
  }
  draenge(zustand.gegner, zustand.held, dt);
}
