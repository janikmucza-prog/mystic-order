// Gift: Schaden, der sich von Gegner zu Gegner frisst. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const gift = {
  name: 'Gift',
  text: 'Schaden, der sich von Gegner zu Gegner frisst.',
  faehigkeiten: [
    {
      id: 'giftspitze',
      name: 'Giftspitze',
      spalte: 1,
      text: 'Vergifteter Bolzen, der lange weiter schadet.',
      hilfe: { sporensack: 5, schwarzebluete: 5 },
      mana: 6,
      abklingzeit: 1500,
      reichweite: 5.5,
      schlag: true,
      macht: ['waffe', 0.55],
      zahlen: (r) => ({ gift: 0.45, dauer: 5 + r * 0.1 }),
      wirke: (k) => k.schiesse(k.ziel, 'bolzen', (m) => k.vergifte(m)),
    },
    {
      id: 'sporensack',
      name: 'Sporensack',
      spalte: 0,
      braucht: ['giftspitze'],
      text: 'Eine Sporenwolke vergiftet alle, die hineingeraten.',
      hilfe: { giftspitze: 7, ansteckung: 4 },
      mana: 10,
      abklingzeit: 3000,
      reichweite: 6,
      macht: ['zauber', 0.1],
      zahlen: (r) => ({ gift: 0.5, radius: 1.9, dauer: 4 + r * 0.1 }),
      wirke: (k) => {
        k.effekt('gift', k.ziel);
        k.zone(k.ziel, { bild: 'gift', dauer: 4, tu: (nah) => nah.forEach((m) => k.vergifte(m)) });
      },
    },
    {
      id: 'faeulnis',
      name: 'Fäulnis',
      spalte: 2,
      art: 'passiv',
      braucht: ['giftspitze'],
      text: 'Meisterschaft: Dein Gift frisst sich tiefer.',
      bonus: (r) => ({ gift: 12 + r * 11 }),
    },
    {
      id: 'laehmsaft',
      name: 'Lähmsaft',
      spalte: 2,
      braucht: ['faeulnis'],
      text: 'Zäher Saft macht Gegner langsam und schwach.',
      hilfe: { faeulnis: 4, schlingfalle: 4 },
      mana: 11,
      abklingzeit: 5000,
      reichweite: 6,
      macht: ['zauber', 0.5],
      zahlen: (r) => ({ radius: 2.5, dauer: 5 + r * 0.2, schwach: Math.round(abnehmend(r, 25, 60)) }),
      wirke: (k) => {
        k.effekt('gift', k.ziel);
        k.umZiel(k.z.radius).forEach((m) => {
          k.kuehle(m, k.z.dauer);
          k.schwaeche(m, k.z.dauer, k.z.schwach);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'ansteckung',
      name: 'Ansteckung',
      spalte: 0,
      art: 'passiv',
      braucht: ['sporensack'],
      text: 'Stirbt ein Vergifteter, springt das Gift auf die Nachbarn über.',
      hilfe: { sporensack: 6, faeulnis: 3 },
      macht: ['zauber', 0.1],
      zahlen: (r) => ({ gift: 0.4, radius: 2.4 + r * 0.05, dauer: 4 }),
      beiTod: (k, m) => {
        if (!m.gift) return;
        k.effekt('gift', m);
        k.um(m, k.z.radius).forEach((n) => k.vergifte(n));
      },
    },
    {
      id: 'schwarzebluete',
      name: 'Schwarze Blüte',
      spalte: 1,
      braucht: ['ansteckung', 'laehmsaft'],
      text: 'Eine schwarze Blüte öffnet sich und vergiftet alles ringsum.',
      hilfe: { giftspitze: 7, sporensack: 7 },
      mana: 26,
      abklingzeit: 8000,
      macht: ['zauber', 0.8],
      zahlen: (r) => ({ gift: 1.5, radius: 5, dauer: 5 + r * 0.1 }),
      wirke: (k) => {
        k.effekt('gift');
        k.effekt('omen');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.vergifte(m);
          k.treffe([m]);
        });
      },
    },
  ],
};
