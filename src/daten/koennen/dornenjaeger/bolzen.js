// Bolzen: schnelle Geschosse mit großer Reichweite. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const bolzen = {
  name: 'Bolzen',
  text: 'Schnelle Geschosse mit großer Reichweite.',
  faehigkeiten: [
    {
      id: 'doppelbolzen',
      name: 'Doppelbolzen',
      spalte: 1,
      text: 'Zwei Bolzen auf die nächsten Gegner, sonst beide auf dein Ziel.',
      hilfe: { durchschuss: 4, hagelfaecher: 4, giftspitze: 7 },
      mana: 0,
      abklingzeit: 650,
      reichweite: 5.5,
      schlag: true,
      macht: ['waffe', 0.68],
      wirke: (k) => {
        const zweites = k.naechste(2, 5.5).find((m) => m !== k.ziel) || k.ziel;
        [k.ziel, zweites].forEach((m) => k.schiesse(m, 'bolzen'));
      },
    },
    {
      id: 'durchschuss',
      name: 'Durchschuss',
      spalte: 0,
      braucht: ['doppelbolzen'],
      text: 'Ein schwerer Bolzen, der durch alle Gegner in einer Reihe geht.',
      hilfe: { doppelbolzen: 7, herzsucher: 4 },
      mana: 6,
      abklingzeit: 1500,
      reichweite: 6,
      schlag: true,
      macht: ['waffe', 1.6],
      wirke: (k) => {
        k.strahl(6.8, '215,195,150');
        k.schiesse(k.ziel, 'bolzen', null, 0.01);
        k.treffe(k.linie(6.8, 0.65));
      },
    },
    {
      id: 'splitterbolzen',
      name: 'Splitterbolzen',
      spalte: 2,
      braucht: ['doppelbolzen'],
      text: 'Der Bolzen zerspringt beim Treffer und reißt die Nachbarn mit.',
      hilfe: { doppelbolzen: 6, saatmine: 5 },
      mana: 8,
      abklingzeit: 1800,
      reichweite: 5.5,
      schlag: true,
      macht: ['waffe', 1.2],
      zahlen: (r) => ({ radius: 1.8, anzahl: 4 + Math.floor(r / 4) }),
      wirke: (k) =>
        k.schiesse(k.ziel, 'bolzen', (m) =>
          k.naechsteZu(m, k.z.anzahl, 2.6, m).forEach((n) => k.schiesse(n, 'scherbe', null, 0.6, m)),
        ),
    },
    {
      id: 'querschlaeger',
      name: 'Querschläger',
      spalte: 0,
      art: 'passiv',
      braucht: ['durchschuss'],
      text: 'Deine Geschosse finden die weichen Stellen.',
      bonus: (r) => ({ krit: abnehmend(r, 8, 45) }),
    },
    {
      id: 'hagelfaecher',
      name: 'Hagelfächer',
      spalte: 2,
      braucht: ['splitterbolzen'],
      text: 'Ein Fächer aus Bolzen auf alles, was du siehst.',
      hilfe: { splitterbolzen: 6, doppelbolzen: 5 },
      mana: 15,
      abklingzeit: 2600,
      reichweite: 6,
      schlag: true,
      macht: ['waffe', 1.2],
      zahlen: (r) => ({ anzahl: 7 + Math.floor(r / 2) }),
      wirke: (k) => k.naechste(k.z.anzahl, 6.3).forEach((m) => k.schiesse(m, 'bolzen')),
    },
    {
      id: 'herzsucher',
      name: 'Herzsucher',
      spalte: 1,
      braucht: ['querschlaeger', 'hagelfaecher'],
      text: 'Ein einziger Bolzen, der immer sein Herz findet.',
      hilfe: { durchschuss: 8, querschlaeger: 5, giftspitze: 4 },
      mana: 18,
      abklingzeit: 3500,
      reichweite: 7,
      schlag: true,
      macht: ['waffe', 4.2],
      zahlen: () => ({ krit: 35 }),
      wirke: (k) => {
        k.effekt('blut', k.ziel);
        k.schiesse(k.ziel, 'bolzen');
      },
    },
  ],
};
