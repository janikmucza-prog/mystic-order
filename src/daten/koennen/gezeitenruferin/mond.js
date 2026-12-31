// Mond: Schutz, Ortswechsel und Mana. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const mond = {
  name: 'Mond',
  text: 'Schutz, Ortswechsel und Mana.',
  faehigkeiten: [
    {
      id: 'ebbeschritt',
      name: 'Ebbeschritt',
      spalte: 1,
      text: 'Du gleitest von den Gegnern weg und bremst alle in der Nähe.',
      hilfe: { gezeitenwechsel: 4, springflut: 4 },
      mana: 9,
      abklingzeit: 5000,
      zahlen: (r) => ({ radius: 3, dauer: 2.5 + r * 0.15 }),
      wirke: (k) => {
        k.naheGegner(k.z.radius).forEach((m) => k.kuehle(m, k.z.dauer));
        k.effekt('welle');
        k.weiche(4);
        k.effekt('welle');
      },
    },
    {
      id: 'mondhaut',
      name: 'Mondhaut',
      spalte: 0,
      braucht: ['ebbeschritt'],
      text: 'Silbernes Licht liegt auf deiner Haut und fängt Schläge ab.',
      hilfe: { ebbeschritt: 4, reifwand: 4 },
      mana: 12,
      abklingzeit: 16000,
      zahlen: (r) => ({ dauer: 14 + r * 0.6 }),
      segen: (r) => ({ schutz: abnehmend(r, 22, 55), def: r * 4 }),
      wirke: (k) => {
        k.effekt('spiegel');
        k.segne('#c9d6ff');
      },
    },
    {
      id: 'manazug',
      name: 'Manazug',
      spalte: 2,
      art: 'passiv',
      braucht: ['ebbeschritt'],
      text: 'Mana strömt dir schneller zu.',
      bonus: (r) => ({ manaquell: 0.6 + r * 0.6, mana: r * 4 }),
    },
    {
      id: 'gezeitenwechsel',
      name: 'Gezeitenwechsel',
      spalte: 2,
      braucht: ['manazug'],
      text: 'Die Flut trägt dich: Du läufst und zauberst schneller.',
      hilfe: { ebbeschritt: 5, manazug: 3 },
      mana: 14,
      abklingzeit: 18000,
      zahlen: (r) => ({ dauer: 9 + r * 0.4 }),
      segen: (r) => ({ eile: abnehmend(r, 25, 70), tempo: abnehmend(r, 18, 45) }),
      wirke: (k) => {
        k.effekt('welle');
        k.segne('#6fc4c8');
      },
    },
    {
      id: 'spiegelsee',
      name: 'Spiegelsee',
      spalte: 0,
      art: 'aura',
      braucht: ['mondhaut'],
      text: 'Ein Teil des Schadens trifft dein Mana statt dein Leben. Noch einmal tippen schaltet ihn aus.',
      hilfe: { mondhaut: 3, manazug: 2 },
      mana: 0,
      abklingzeit: 500,
      klang: 'spiegel',
      bonus: (r) => ({ manaschild: abnehmend(r, 25, 80) }),
    },
    {
      id: 'neumond',
      name: 'Neumond',
      spalte: 1,
      braucht: ['spiegelsee', 'gezeitenwechsel'],
      text: 'Es wird dunkel. Gegner ringsum erstarren und werden verwundbar.',
      hilfe: { mondhaut: 5, eisschelle: 4 },
      mana: 26,
      abklingzeit: 16000,
      macht: ['zauber', 2],
      zahlen: (r) => ({ radius: 5.2, dauer: 2.4 + r * 0.1, fluch: Math.round(abnehmend(r, 30, 80)) }),
      wirke: (k) => {
        k.effekt('omen');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.halte(m, k.z.dauer);
          k.verfluche(m, k.z.dauer + 4, k.z.fluch);
          k.treffe([m]);
        });
      },
    },
  ],
};
