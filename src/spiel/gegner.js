// Gegner bewegen und angreifen lassen. Was eine Art tut, steht in spiel/verhalten/.
import { zustand, neuerGegner } from './zustand.js';
import { istBoden } from './karte.js';
import { freieSicht } from './wegsuche.js';
import { verletzeHeld } from './kampf.js';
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
function anschluss(m, art, dt) {
  const { held } = zustand;
  const l = abstand(m, held);
  const tempo = art.tempo * (m.cold > 0 ? 0.3 : 1) * dt;
  return {
    dt,
    abstand: l,
    entfernung: () => abstand(m, held), // jetzt gerade, für den Augenblick eines Treffers
    holeAus(dauer, tu) {
      holeAus(m, dauer, tu);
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
    verletze: (menge) => nachTreffer(m, held, verletzeHeld(menge)),
    wirf: (form, menge, danach) =>
      zustand.geschosse.push({ x: m.x, y: m.y, ziel: held, art: form, menge, danach, winkel: 0 }),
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

export function bewegeGegner(dt) {
  for (const m of [...zustand.gegner]) {
    m.hit -= dt;
    m.cold -= dt;
    m.ruhe -= dt;
    if (m.fest > 0) brichAb(m);
    if (taumle(m, dt) || m.fest > 0) continue;
    if (rechneSchlag(m, dt)) {
      m.takt -= dt; // die Pausen der besonderen Taten laufen weiter
      continue;
    }
    const art = artVon(m);
    const k = anschluss(m, art, dt);
    const weit = m.rudel && m.wach ? RUDELWEITE : m.wach ? 9 : 0;
    if (k.abstand >= Math.max(weit, art.sinne || 4.5)) continue;
    weckeRudel(m, zustand.gegner);
    VERHALTEN[art.verhalten](m, art, k);
  }
  draenge(zustand.gegner, zustand.held, dt);
}
