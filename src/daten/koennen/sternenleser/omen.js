// Omen: Flüche, die Schwächen öffnen. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const omen = {
  name: 'Omen',
  text: 'Flüche, die Schwächen öffnen.',
  faehigkeiten: [
    {
      id: 'omen',
      name: 'Schwaches Omen',
      spalte: 1,
      text: 'Fluch: Gegner ringsum erleiden mehr Schaden.',
      hilfe: { zehrung: 3, finsternis: 3 },
      mana: 10,
      abklingzeit: 8000,
      zahlen: (r) => ({ radius: 5, dauer: 8 + r * 0.4, fluch: Math.round(abnehmend(r, 50, 110)) }),
      wirke: (k) => {
        k.effekt('omen');
        k.naheGegner(k.z.radius).forEach((m) => k.verfluche(m, k.z.dauer, k.z.fluch));
      },
    },
    {
      id: 'zehrung',
      name: 'Zehrung',
      spalte: 0,
      braucht: ['omen'],
      text: 'Du entziehst deinem Ziel Kraft und heilst dich damit.',
      hilfe: { omen: 7, wunde: 4 },
      mana: 8,
      abklingzeit: 2200,
      reichweite: 5.5,
      schlag: true,
      macht: ['zauber', 1.1],
      zahlen: (r) => ({ heilung: Math.round(abnehmend(r, 6, 15)) }),
      wirke: (k) => {
        k.strahl(0, '190,90,200', k.ziel, k.held);
        k.treffe([k.ziel]);
        k.heile(k.z.heilung);
      },
    },
    {
      id: 'wunde',
      name: 'Offene Wunde',
      spalte: 2,
      braucht: ['omen'],
      text: 'Alte Wunden der Gegner brechen auf und bluten lange.',
      hilfe: { omen: 7, zehrung: 5 },
      mana: 12,
      abklingzeit: 3500,
      reichweite: 6,
      macht: ['zauber', 0.2],
      zahlen: (r) => ({ gift: 0.42, radius: 2.8, dauer: 5 + r * 0.1 }),
      wirke: (k) => {
        k.effekt('omen', k.ziel);
        k.umZiel(k.z.radius).forEach((m) => {
          k.vergifte(m);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'irrstern',
      name: 'Irrstern',
      spalte: 0,
      braucht: ['zehrung'],
      text: 'Gegner sehen falsche Sterne: Sie stehen still und schlagen aufeinander ein.',
      hilfe: { omen: 5, zehrung: 5 },
      mana: 17,
      abklingzeit: 8000,
      reichweite: 6,
      macht: ['zauber', 0.45],
      zahlen: (r) => ({ radius: 2.6, dauer: 3 + r * 0.1 }),
      wirke: (k) => {
        const betroffen = k.umZiel(k.z.radius);
        k.effekt('omen', k.ziel);
        betroffen.forEach((m) => k.halte(m, k.z.dauer));
        // Je mehr beieinander stehen, desto mehr tun sie sich an
        const wucht = 1 + Math.min(5, betroffen.length - 1) * 0.12;
        for (let n = 1; n <= 3; n++)
          k.spaeter((n * k.z.dauer) / 4, () =>
            k.zehre(
              betroffen.filter((m) => m.hp > 0),
              wucht,
            ),
          );
      },
    },
    {
      id: 'geteiltesleid',
      name: 'Geteiltes Leid',
      spalte: 2,
      art: 'passiv',
      braucht: ['wunde'],
      text: 'Stirbt ein Verfluchter, trifft sein Schmerz die Umstehenden.',
      hilfe: { omen: 6, wunde: 5 },
      macht: ['zauber', 0.65],
      zahlen: (r) => ({ radius: 2.4 + r * 0.05 }),
      beiTod: (k, m) => {
        if (!(m.fluch > 0)) return;
        k.effekt('omen', m);
        k.zehre(k.um(m, k.z.radius));
      },
    },
    {
      id: 'finsternis',
      name: 'Finsternis',
      spalte: 1,
      braucht: ['irrstern', 'geteiltesleid'],
      text: 'Die Sterne erlöschen. Alles ringsum wird schwach, verwundbar und leidet.',
      hilfe: { omen: 6, irrstern: 5 },
      mana: 34,
      abklingzeit: 18000,
      macht: ['zauber', 1.6],
      zahlen: (r) => ({
        radius: 6,
        dauer: 9 + r * 0.3,
        fluch: Math.round(abnehmend(r, 70, 140)),
        schwach: Math.round(abnehmend(r, 30, 60)),
      }),
      wirke: (k) => {
        k.effekt('omen');
        k.effekt('schwere');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.verfluche(m, k.z.dauer, k.z.fluch);
          k.schwaeche(m, k.z.dauer, k.z.schwach);
          k.treffe([m]);
        });
      },
    },
  ],
};
