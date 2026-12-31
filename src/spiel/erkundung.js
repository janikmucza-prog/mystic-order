// Welche Felder der Held schon gesehen hat. Je Level gemerkt, für die Übersichtskarte.
import { zustand } from './zustand.js';
import { karte } from './karte.js';
import { LEVEL } from '../daten/level/verzeichnis.js';

const WEIT = 7; // so viele Felder weit reicht der Blick, um Mauern nur herum
const NACHBARN = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
let stand = { id: null, feld: -1 };

export const nummer = (i, j) => j * karte.groesse + i;
export const gesehen = () => (zustand.erkundet[karte.id] ||= new Set());

// Vom Feld des Helden aus über begehbaren Boden, damit sich keine Räume hinter Mauern verraten.
// Gibt zurück, ob etwas Neues dazukam.
export function erkunde() {
  const [i0, j0] = [Math.floor(zustand.held.x), Math.floor(zustand.held.y)];
  const start = nummer(i0, j0);
  if (stand.id === karte.id && stand.feld === start) return false;
  stand = { id: karte.id, feld: start };
  const bekannt = gesehen();
  const vorher = bekannt.size;
  const dran = new Set([start]);
  let rand = [[i0, j0]];
  for (let weite = 0; weite <= WEIT && rand.length; weite++) {
    const naechste = [];
    for (const [i, j] of rand) {
      if (!karte.felder[j]?.[i]) continue;
      bekannt.add(nummer(i, j));
      for (const [a, b] of NACHBARN) {
        const n = nummer(i + a, j + b);
        if (dran.has(n) || i + a < 0 || i + a >= karte.groesse) continue;
        dran.add(n);
        naechste.push([i + a, j + b]);
      }
    }
    rand = naechste;
  }
  return bekannt.size > vorher;
}

// Fürs Speichern: je Level eine kurze Zeichenkette, vier Felder je Zeichen. Gebaute Höhlen sehen beim nächsten Mal anders aus
export function packeErkundung() {
  const zeichen = (felder) => {
    const worte = Array(Math.ceil((Math.max(-1, ...felder) + 1) / 4)).fill(0);
    for (const n of felder) worte[n >> 2] |= 1 << (n & 3);
    return worte.map((w) => w.toString(16)).join('');
  };
  return Object.fromEntries(
    Object.entries(zustand.erkundet)
      .filter(([id]) => !LEVEL[id].bauplan)
      .map(([id, felder]) => [id, zeichen(felder)]),
  );
}

export const packeErkundungAus = (gepackt) =>
  Object.fromEntries(
    Object.entries(gepackt || {})
      .filter(([id, z]) => typeof z === 'string' && LEVEL[id] && !LEVEL[id].bauplan)
      .map(([id, z]) => [
        id,
        new Set([...z].flatMap((w, k) => [0, 1, 2, 3].filter((b) => parseInt(w, 16) & (1 << b)).map((b) => k * 4 + b))),
      ]),
  );
