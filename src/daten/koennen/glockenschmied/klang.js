// Klang: Auren, von denen immer nur eine tönt. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const klang = {
  name: 'Klang',
  text: 'Auren, die dich stärken und Gegner lähmen. Es klingt immer nur eine.',
  faehigkeiten: [
    {
      id: 'grundton',
      name: 'Grundton',
      spalte: 1,
      text: 'Glockenschlag: Gegner ringsum stehen still.',
      hilfe: { totenstille: 8, letzterschlag: 5 },
      mana: 7,
      abklingzeit: 5000,
      macht: ['zauber', 0.8],
      zahlen: (r) => ({ radius: 3.4, dauer: 2 + r * 0.07 }),
      wirke: (k) => {
        k.effekt('klang');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.halte(m, k.z.dauer);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'schutzklang',
      name: 'Schutzklang',
      spalte: 0,
      art: 'aura',
      braucht: ['grundton'],
      text: 'Ein tiefer Ton legt sich wie Metall um dich.',
      hilfe: { grundton: 3, schildguss: 4 },
      mana: 0,
      abklingzeit: 500,
      bonus: (r) => ({ def: 8 + r * 7, schutz: abnehmend(r, 6, 30) }),
    },
    {
      id: 'zornhall',
      name: 'Zornhall',
      spalte: 2,
      art: 'aura',
      braucht: ['grundton'],
      text: 'Der Nachhall treibt jeden deiner Schläge an.',
      hilfe: { grundton: 3, glutbeschlag: 3 },
      mana: 0,
      abklingzeit: 500,
      bonus: (r) => ({ schaden: 25 + r * 12 }),
    },
    {
      id: 'gegenklang',
      name: 'Gegenklang',
      spalte: 0,
      art: 'aura',
      braucht: ['schutzklang'],
      text: 'Wer dich schlägt, bekommt den Schlag zurück.',
      hilfe: { schutzklang: 5, schildguss: 5 },
      mana: 0,
      abklingzeit: 500,
      bonus: (r) => ({ dornen: 110 + r * 40, def: r * 3 }),
    },
    {
      id: 'heilfrequenz',
      name: 'Heilfrequenz',
      spalte: 1,
      art: 'aura',
      braucht: ['schutzklang'],
      text: 'Ein feiner Ton schließt deine Wunden.',
      hilfe: { grundton: 4, panzernaht: 5 },
      mana: 0,
      abklingzeit: 500,
      bonus: (r) => ({ heilt: 3 + r * 1.3, manaquell: r * 0.4 }),
    },
    {
      id: 'totenstille',
      name: 'Totenstille',
      spalte: 2,
      art: 'aura',
      braucht: ['zornhall', 'gegenklang'],
      text: 'Kein Laut mehr. Gegner ringsum werden schwach und vergehen langsam.',
      hilfe: { grundton: 8, zornhall: 5 },
      mana: 0,
      abklingzeit: 500,
      macht: ['zauber', 0.9],
      zahlen: (r) => ({ radius: 4.6, schwach: Math.round(abnehmend(r, 20, 55)) }),
      puls: (k) => {
        const nah = k.naheGegner(k.z.radius);
        nah.forEach((m) => k.schwaeche(m, 1.4, k.z.schwach));
        k.zehre(nah);
      },
    },
  ],
};
