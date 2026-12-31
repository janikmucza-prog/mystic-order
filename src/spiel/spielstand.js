// Spielstand sichern und laden. Gespeichert wird je Figur, was sie besitzt und kann, nicht wo die Gegner stehen.
import { zustand } from './zustand.js';
import { packeErkundung, packeErkundungAus } from './erkundung.js';
import { istEndgueltig } from './tod.js';
import { GRUND, PLAETZE } from '../daten/gegenstaende.js';
import { LEVEL } from '../daten/level/verzeichnis.js';

const FASSUNG = 1; // erhöhen, wenn sich der Aufbau ändert, und alte Stände in stelleHer umrechnen
const SCHLUESSEL = 'mystic-order-stand-';
const ZAHLEN = ['stufe', 'erfahrung', 'punkte', 'gold'];

// Nur das Besondere eines Gegenstands wird gemerkt, der Rest kommt aus GRUND. So wirken neue Werte auch auf alte Funde.
const packeEin = ({ art, q, n, bonus }) => ({ art, q, n, bonus });
const packeAus = (it) =>
  GRUND[it?.art]
    ? { ...GRUND[it.art], art: it.art, q: it.q || 0, n: it.n || GRUND[it.art].n, bonus: it.bonus || {} }
    : null;
const alle = (liste) => (Array.isArray(liste) ? liste.map(packeAus).filter(Boolean) : []);
const jePlatz = (sachen, wandle) =>
  Object.fromEntries(
    PLAETZE.filter((p) => sachen?.[p])
      .map((p) => [p, wandle(sachen[p])])
      .filter(([, it]) => it),
  );

export function packe() {
  if (istEndgueltig()) return { fassung: FASSUNG, gefallen: true, stufe: zustand.stufe };
  return {
    fassung: FASSUNG,
    ...Object.fromEntries(ZAHLEN.map((z) => [z, zustand[z]])),
    attribute: { ...zustand.attribute },
    angelegt: jePlatz(zustand.angelegt, packeEin),
    beutel: zustand.beutel.map(packeEin),
    truhe: zustand.truhe.map(packeEin),
    leichen: zustand.leichen.map((l) => ({ angelegt: jePlatz(l.angelegt, packeEin) })),
    entdeckt: [...zustand.entdeckt],
    erkundet: packeErkundung(),
  };
}

export function stelleHer(stand) {
  for (const z of ZAHLEN) if (Number.isFinite(stand[z])) zustand[z] = stand[z];
  for (const a in zustand.attribute)
    if (Number.isFinite(stand.attribute?.[a])) zustand.attribute[a] = stand.attribute[a];
  zustand.angelegt = jePlatz(stand.angelegt, packeAus);
  zustand.beutel = alle(stand.beutel);
  zustand.truhe = alle(stand.truhe);
  zustand.leichen = (stand.leichen || []).map((l) => ({ angelegt: jePlatz(l.angelegt, packeAus) }));
  zustand.erkundet = packeErkundungAus(stand.erkundet);
  zustand.entdeckt = new Set((stand.entdeckt || []).filter((id) => LEVEL[id]));
}

// Der Platz einer Figur im Speicher. Ohne Speicher oder Kennung bleibt alles nur bis zum Schließen.
export function ablage(speicher, id) {
  const platz = SCHLUESSEL + id;
  const geht = !!(speicher && id);
  return {
    geht,
    lies() {
      try {
        const stand = geht && JSON.parse(speicher.getItem(platz));
        return stand && stand.fassung === FASSUNG ? stand : null;
      } catch {
        return null;
      }
    },
    // Gibt zurück, ob das Speichern geklappt hat
    schreibe(stand) {
      try {
        if (geht) speicher.setItem(platz, JSON.stringify(stand));
        return geht;
      } catch {
        return false;
      }
    },
    loesche() {
      try {
        speicher?.removeItem?.(platz);
      } catch {}
    },
  };
}
