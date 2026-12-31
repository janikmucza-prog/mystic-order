// Gravitation: Gegner anziehen, heben und zerdrücken. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const gravitation = {
  name: 'Gravitation',
  text: 'Gegner anziehen, heben und zerdrücken.',
  faehigkeiten: [
    {
      id: 'druckpunkt',
      name: 'Druckpunkt',
      spalte: 1,
      text: 'Schwerkraft zerdrückt alle Gegner um dein Ziel.',
      hilfe: { schwerezone: 5, kollaps: 5 },
      mana: 14,
      abklingzeit: 3000,
      reichweite: 5,
      macht: ['zauber', 1.1],
      zahlen: (r) => ({ radius: 2.4 + r * 0.03 }),
      wirke: (k) => {
        k.effekt('schwere', k.ziel);
        k.treffe(k.umZiel(k.z.radius));
      },
    },
    {
      id: 'schwebestein',
      name: 'Schwebestein',
      spalte: 0,
      braucht: ['druckpunkt'],
      text: 'Ein Brocken hebt sich und schlägt dein Ziel nieder.',
      hilfe: { druckpunkt: 7, umlaufbahn: 4 },
      mana: 8,
      abklingzeit: 1900,
      reichweite: 5.5,
      schlag: true,
      macht: ['zauber', 1.5],
      zahlen: (r) => ({ dauer: 0.8 + r * 0.05 }),
      wirke: (k) =>
        k.schiesse(k.ziel, 'stein', (m) => {
          k.effekt('wucht', m);
          k.halte(m, k.z.dauer);
        }),
    },
    {
      id: 'anziehung',
      name: 'Anziehung',
      spalte: 2,
      braucht: ['druckpunkt'],
      text: 'Alle Gegner in der Umgebung werden auf einen Punkt gerissen.',
      hilfe: { druckpunkt: 6, schwerezone: 4 },
      mana: 10,
      abklingzeit: 4000,
      reichweite: 6,
      macht: ['zauber', 0.5],
      zahlen: (r) => ({ radius: 4 + r * 0.05, dauer: 0.8 }),
      wirke: (k) => {
        const ort = { x: k.ziel.x, y: k.ziel.y };
        k.effekt('schwere', ort);
        k.um(ort, k.z.radius).forEach((m) => {
          k.ziehe(m, ort, 3);
          k.halte(m, k.z.dauer);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'schwerezone',
      name: 'Schwere Zone',
      spalte: 2,
      braucht: ['anziehung'],
      text: 'Hier wiegt alles das Zehnfache. Gegner schleichen und schlagen matt.',
      hilfe: { druckpunkt: 6, anziehung: 5 },
      mana: 16,
      abklingzeit: 6000,
      reichweite: 6,
      macht: ['zauber', 0.3],
      zahlen: (r) => ({ radius: 2.7, dauer: 6 + r * 0.2, schwach: Math.round(abnehmend(r, 20, 50)) }),
      wirke: (k) => {
        k.effekt('schwere', k.ziel);
        k.zone(k.ziel, {
          bild: 'schwere',
          tu: (nah) => {
            nah.forEach((m) => {
              k.kuehle(m, 0.9);
              k.schwaeche(m, 0.9, k.z.schwach);
            });
            k.zehre(nah);
          },
        });
      },
    },
    {
      id: 'umlaufbahn',
      name: 'Umlaufbahn',
      spalte: 0,
      braucht: ['schwebestein'],
      text: 'Steine kreisen um dich und zerschmettern, wer in ihre Bahn gerät.',
      hilfe: { schwebestein: 7, druckpunkt: 4 },
      mana: 22,
      abklingzeit: 13000,
      macht: ['zauber', 0.55],
      zahlen: (r) => ({ radius: 2.4, dauer: 12 + r * 0.5 }),
      wirke: (k) => {
        k.effekt('schwere');
        k.zone(k.held, { bild: 'umlauf', folgt: k.held, tu: (nah) => k.zehre(nah) });
      },
    },
    {
      id: 'kollaps',
      name: 'Kollaps',
      spalte: 1,
      braucht: ['schwerezone', 'umlaufbahn'],
      text: 'Ein Stern stürzt in sich zusammen, reißt alles an sich und birst.',
      hilfe: { druckpunkt: 7, anziehung: 6 },
      mana: 34,
      abklingzeit: 14000,
      reichweite: 6,
      macht: ['zauber', 3.4],
      zahlen: () => ({ radius: 3.4 }),
      wirke: (k) => {
        const ort = { x: k.ziel.x, y: k.ziel.y };
        const tu = () => k.um(ort, 5).forEach((m) => k.ziehe(m, ort, 0.7));
        k.effekt('schwere', ort);
        k.zone(ort, { bild: 'stern', dauer: 1.2, takt: 0.2, tu });
        k.spaeter(1.2, () => {
          k.effekt('omen', ort);
          k.effekt('wucht', ort);
          k.treffe(k.um(ort, k.z.radius));
        });
      },
    },
  ],
};
