// Klingen: schnelle Schnittfolgen in Bewegung. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const klingen = {
  name: 'Klingen',
  text: 'Schnelle Schnittfolgen in Bewegung.',
  faehigkeiten: [
    {
      id: 'kreuzschnitt',
      name: 'Kreuzschnitt',
      spalte: 1,
      text: 'Sehr schneller Schnitt, der oft doppelt trifft.',
      hilfe: { nachbildhieb: 4, wirbelschritt: 4 },
      mana: 0,
      abklingzeit: 480,
      schlag: true,
      macht: ['waffe', 1.26],
      zahlen: () => ({ krit: 30 }),
      wirke: (k) => k.treffe(k.naheGegner(1.8)),
    },
    {
      id: 'klingenlauf',
      name: 'Klingenlauf',
      spalte: 0,
      braucht: ['kreuzschnitt'],
      text: 'Du schießt durch die Gegner hindurch und schneidest alle auf dem Weg.',
      hilfe: { kreuzschnitt: 7, platztausch: 4 },
      mana: 7,
      abklingzeit: 2400,
      reichweite: 5,
      macht: ['waffe', 1.5],
      wirke: (k) => {
        const getroffen = k.linie(5.2, 1);
        k.strahl(5.2, '200,215,240');
        k.weiter(5.2);
        k.treffe(getroffen);
      },
    },
    {
      id: 'parade',
      name: 'Parade',
      spalte: 2,
      art: 'passiv',
      braucht: ['kreuzschnitt'],
      text: 'Du weichst einem Teil der Angriffe einfach aus.',
      bonus: (r) => ({ ausweichen: abnehmend(r, 7, 40) }),
    },
    {
      id: 'wirbelschritt',
      name: 'Wirbelschritt',
      spalte: 0,
      braucht: ['klingenlauf'],
      text: 'Du drehst dich durch die Menge, die Klingen treffen immer wieder.',
      hilfe: { kreuzschnitt: 6, klingenlauf: 5 },
      mana: 12,
      abklingzeit: 3800,
      macht: ['waffe', 0.72],
      zahlen: (r) => ({ radius: 2.2, treffer: 5 + Math.floor(r / 5) }),
      wirke: (k) => {
        for (let n = 0; n < k.z.treffer; n++)
          k.spaeter(n * 0.2, () => {
            k.effekt('ring');
            k.treffe(k.naheGegner(k.z.radius));
          });
      },
    },
    {
      id: 'nachbildhieb',
      name: 'Nachbild-Hieb',
      spalte: 2,
      art: 'passiv',
      braucht: ['parade'],
      text: 'Meisterschaft: Deine Nachbilder schlagen mit, schneller und schärfer.',
      bonus: (r) => ({ eile: abnehmend(r, 6, 40), krit: abnehmend(r, 4, 25), waffe: r * 4 }),
    },
    {
      id: 'tausendschnitte',
      name: 'Tausend Schnitte',
      spalte: 1,
      braucht: ['wirbelschritt', 'nachbildhieb'],
      text: 'Ein Gewitter aus Schnitten auf alles in Reichweite.',
      hilfe: { kreuzschnitt: 6, wirbelschritt: 6 },
      mana: 26,
      abklingzeit: 12000,
      macht: ['waffe', 0.8],
      zahlen: (r) => ({ radius: 3.6, treffer: 12 + Math.floor(r / 2), krit: 15 }),
      wirke: (k) => {
        for (let n = 0; n < k.z.treffer; n++)
          k.spaeter(n * 0.09, () => {
            const nah = k.naheGegner(k.z.radius);
            const m = nah[n % (nah.length || 1)];
            if (!m) return;
            k.schwinge(m);
            k.treffe([m], 1.6);
          });
      },
    },
  ],
};
