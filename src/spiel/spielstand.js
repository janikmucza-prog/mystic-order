// Spielstand sichern und laden. Gespeichert wird je Figur, was sie besitzt und kann, nicht wo die Gegner stehen.
import { zustand } from './zustand.js';
import { packeErkundung, packeErkundungAus } from './erkundung.js';
import { steineAus } from './wegstein.js';
import { istEndgueltig } from './tod.js';
import { alleFaehigkeiten } from './koennen.js';
import { BEUTEL, TRUHE, richteEin } from './fachwerk.js';
import { GRUND, PLAETZE } from '../daten/gegenstaende.js';
import { WESEN } from '../daten/wesen.js';
import { LEVEL } from '../daten/level/verzeichnis.js';

const FASSUNG = 1; // erhöhen, wenn sich der Aufbau ändert, und alte Stände in stelleHer umrechnen
const SCHLUESSEL = 'mystic-order-stand-';
const ZAHLEN = ['stufe', 'erfahrung', 'punkte', 'gold', 'flut', 'flutFrei'];

// Nur das Besondere eines Gegenstands wird gemerkt, der Rest kommt aus GRUND. So wirken neue Werte auch auf alte Funde.
// ort: Platz im Beutel, einzig: Kennung eines einzigartigen Stücks
const besonderes = ({ ort, einzig }) => ({ ...(ort && { ort }), ...(einzig && { einzig }) });
const packeEin = (it) => ({ art: it.art, q: it.q, n: it.n, bonus: it.bonus, ...besonderes(it) });
const packeAus = (it) =>
  GRUND[it?.art]
    ? {
        ...GRUND[it.art],
        art: it.art,
        q: it.q || 0,
        n: it.n || GRUND[it.art].n,
        bonus: it.bonus || {},
        ...besonderes(it),
      }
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
    wegsteine: [...zustand.wegsteine],
    gelernt: zustand.einstieg && [...zustand.einstieg.gelernt],
    erkundet: packeErkundung(),
    rang: { ...zustand.rang },
    koennenpunkte: zustand.koennenpunkte,
    belegung: [...zustand.belegung],
    aura: zustand.aura,
    bezwungen: [...zustand.bezwungen],
    gebunden: zustand.gebunden.map(({ art, name, grad, elite, groll }) => ({ art, name, grad, elite, groll })),
    begleiter: zustand.begleiter,
    befreit: [...zustand.befreit],
  };
}

// Fähigkeiten aus dem Stand. Stände von vor den Bäumen bekommen ihre Punkte nachträglich, einen je Stufe
function stelleKoennenHer({ stufe, rang, koennenpunkte, belegung, aura, bezwungen }) {
  zustand.bezwungen = new Set(bezwungen || []);
  if (!rang) return (zustand.koennenpunkte = Math.max(0, (stufe || 1) - 1));
  const eigene = new Set(alleFaehigkeiten().map((f) => f.id));
  for (const id in rang) if (eigene.has(id) && rang[id] > 0) zustand.rang[id] = rang[id];
  zustand.koennenpunkte = koennenpunkte || 0;
  const gueltig = (id) => (eigene.has(id) && zustand.rang[id] ? id : null);
  if (gueltig(belegung?.[0])) zustand.belegung = zustand.belegung.map((_, i) => gueltig(belegung[i]));
  zustand.aura = gueltig(aura);
}

function stelleWesenHer({ gebunden = [], begleiter = 0, befreit = [] }) {
  zustand.gebunden = gebunden
    .filter((w) => WESEN[w?.art])
    .map((w) => ({ ...w, grad: w.grad || 1, groll: w.groll || 0, ruhe: 0, pause: 0, draussen: false }));
  zustand.begleiter = zustand.gebunden[begleiter] ? begleiter : 0;
  zustand.befreit = new Set(befreit.filter((art) => WESEN[art]));
}

export function stelleHer(stand) {
  for (const z of ZAHLEN) if (Number.isFinite(stand[z])) zustand[z] = stand[z];
  for (const a in zustand.attribute)
    if (Number.isFinite(stand.attribute?.[a])) zustand.attribute[a] = stand.attribute[a];
  zustand.angelegt = jePlatz(stand.angelegt, packeAus);
  zustand.beutel = alle(stand.beutel);
  zustand.truhe = alle(stand.truhe);
  richteEin(zustand.beutel, BEUTEL); // Stände von vor dem Raster haben noch keine Plätze
  richteEin(zustand.truhe, TRUHE);
  zustand.leichen = (stand.leichen || []).map((l) => ({ angelegt: jePlatz(l.angelegt, packeAus) }));
  zustand.erkundet = packeErkundungAus(stand.erkundet);
  stelleKoennenHer(stand);
  stelleWesenHer(stand);
  zustand.entdeckt = new Set((stand.entdeckt || []).filter((id) => LEVEL[id]));
  zustand.einstieg = stand.gelernt ? { gelernt: new Set(stand.gelernt) } : null;
  zustand.wegsteine = new Set(stand.wegsteine ?? steineAus(zustand.entdeckt));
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
