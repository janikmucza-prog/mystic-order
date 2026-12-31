// Chitin: Panzer, Säure und Verwandlung. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const chitin = {
  name: 'Chitin',
  text: 'Panzer, Säure und Verwandlung.',
  faehigkeiten: [
    {
      id: 'harteschale',
      name: 'Harte Schale',
      spalte: 1,
      text: 'Chitin umschließt dich und fängt Schläge ab.',
      hilfe: { saeureblut: 2, kokon: 2 },
      mana: 12,
      abklingzeit: 14000,
      zahlen: (r) => ({ dauer: 8 + r * 0.4 }),
      segen: (r) => ({ schutz: abnehmend(r, 48, 65) }),
      wirke: (k) => {
        k.effekt('panzer');
        k.segne('#b8a060');
      },
    },
    {
      id: 'saeureblut',
      name: 'Säureblut',
      spalte: 0,
      art: 'passiv',
      braucht: ['harteschale'],
      text: 'Wer dich verletzt, verätzt sich.',
      bonus: (r) => ({ dornen: 50 + r * 30, gift: r * 3 }),
    },
    {
      id: 'haeutung',
      name: 'Häutung',
      spalte: 2,
      braucht: ['harteschale'],
      text: 'Du wirfst die alte Haut ab: Wunden schließen sich, Fesseln fallen.',
      hilfe: { harteschale: 3 },
      mana: 16,
      abklingzeit: 16000,
      zahlen: (r) => ({ heilung: Math.round(abnehmend(r, 20, 50)) }),
      wirke: (k) => {
        k.effekt('panzer');
        k.befreie();
        k.heile(k.z.heilung);
      },
    },
    {
      id: 'stachelpanzer',
      name: 'Stachelpanzer',
      spalte: 0,
      braucht: ['saeureblut'],
      text: 'Stacheln schießen aus deinem Panzer in alle Richtungen.',
      hilfe: { harteschale: 6, saeureblut: 6 },
      mana: 15,
      abklingzeit: 3000,
      macht: ['zauber', 1.15],
      zahlen: () => ({ radius: 3.1 }),
      wirke: (k) => {
        k.effekt('panzer');
        k.effekt('ring');
        k.treffe(k.naheGegner(k.z.radius));
      },
    },
    {
      id: 'kokon',
      name: 'Kokon',
      spalte: 2,
      braucht: ['haeutung'],
      text: 'Du verpuppst dich kurz: kaum verwundbar, und du heilst.',
      hilfe: { haeutung: 4, harteschale: 3 },
      mana: 22,
      abklingzeit: 24000,
      zahlen: (r) => ({ dauer: 3, heilung: Math.round(abnehmend(r, 35, 80)) }),
      segen: () => ({ schutz: 80 }),
      wirke: (k) => {
        k.effekt('panzer');
        k.stehe(1.6);
        k.segne('#e8dca0');
        for (let n = 1; n <= 3; n++) k.spaeter(n * 0.5, () => k.heile(k.z.heilung / 3));
      },
    },
    {
      id: 'metamorphose',
      name: 'Metamorphose',
      spalte: 1,
      braucht: ['stachelpanzer', 'kokon'],
      text: 'Du wirst eins mit dem Schwarm: stärker, schneller, zäher.',
      hilfe: { harteschale: 3, fressrausch: 3 },
      mana: 34,
      abklingzeit: 40000,
      zahlen: (r) => ({ dauer: 16 + r * 0.7 }),
      segen: (r) => ({ schaden: 40 + r * 7, eile: abnehmend(r, 15, 40), tempo: 20, schutz: abnehmend(r, 15, 35) }),
      wirke: (k) => {
        k.effekt('schwarm');
        k.effekt('panzer');
        k.segne('#d8b03a');
      },
    },
  ],
};
