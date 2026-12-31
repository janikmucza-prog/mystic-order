// Hammer: schwere Schläge, die Rüstung und Boden brechen. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const hammer = {
  name: 'Hammer',
  text: 'Schwere Schläge, die Rüstung und Boden brechen.',
  faehigkeiten: [
    {
      id: 'droehnhieb',
      name: 'Dröhnhieb',
      spalte: 1,
      text: 'Schwerer Schlag, der alle Gegner direkt um dich trifft.',
      hilfe: { schmelzschlag: 4, grundton: 8, zornhall: 6 },
      mana: 0,
      abklingzeit: 650,
      schlag: true,
      macht: ['waffe', 1.1],
      wirke: (k) => k.treffe(k.naheGegner(1.9)),
    },
    {
      id: 'rissstoss',
      name: 'Rissstoß',
      spalte: 0,
      braucht: ['droehnhieb'],
      text: 'Ein Riss läuft durch den Boden und trifft alle in einer Reihe.',
      hilfe: { droehnhieb: 6, letzterschlag: 5 },
      mana: 5,
      abklingzeit: 1600,
      reichweite: 4.2,
      schlag: true,
      macht: ['waffe', 1.5],
      wirke: (k) => {
        k.strahl(4.6, '235,170,90');
        k.effekt('glut', k.ziel);
        k.treffe(k.linie(4.6, 0.8));
      },
    },
    {
      id: 'ambosssprung',
      name: 'Ambosssprung',
      spalte: 0,
      braucht: ['rissstoss'],
      text: 'Du springst mitten unter die Gegner, der Aufprall lähmt sie.',
      hilfe: { rissstoss: 8, grundton: 5 },
      mana: 9,
      abklingzeit: 4500,
      reichweite: 5.5,
      macht: ['waffe', 1.5],
      zahlen: (r) => ({ radius: 2.1, dauer: 0.8 + r * 0.06 }),
      wirke: (k) => {
        k.springe(k.ziel, 5.5);
        k.effekt('wucht');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.halte(m, k.z.dauer);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'kettenschwung',
      name: 'Kettenschwung',
      spalte: 2,
      braucht: ['droehnhieb'],
      text: 'Der Hammer kreist an der Kette und trifft mehrmals alle ringsum.',
      hilfe: { droehnhieb: 7, panzernaht: 3 },
      mana: 10,
      abklingzeit: 2600,
      schlag: true,
      macht: ['waffe', 0.75],
      zahlen: (r) => ({ radius: 2.7, treffer: 3 + Math.floor(r / 6) }),
      wirke: (k) => {
        for (let n = 0; n < k.z.treffer; n++)
          k.spaeter(n * 0.22, () => {
            k.effekt('ring');
            k.treffe(k.naheGegner(k.z.radius));
          });
      },
    },
    {
      id: 'schmelzschlag',
      name: 'Schmelzschlag',
      spalte: 2,
      braucht: ['kettenschwung'],
      text: 'Ein glühender Schlag auf ein Ziel, der seine Rüstung aufweicht.',
      hilfe: { droehnhieb: 6, glutbeschlag: 6 },
      mana: 12,
      abklingzeit: 2400,
      reichweite: 2.2,
      schlag: true,
      macht: ['waffe', 3],
      zahlen: (r) => ({ fluch: Math.round(abnehmend(r, 20, 70)), dauer: 5 }),
      wirke: (k) => {
        k.effekt('feuerstoss', k.ziel);
        k.verfluche(k.ziel, k.z.dauer, k.z.fluch);
        k.treffe([k.ziel]);
      },
    },
    {
      id: 'letzterschlag',
      name: 'Letzter Glockenschlag',
      spalte: 1,
      braucht: ['ambosssprung', 'schmelzschlag'],
      text: 'Ein Schlag, der die ganze Halle erschüttert und alles zum Stehen bringt.',
      hilfe: { rissstoss: 5, kettenschwung: 5, grundton: 8 },
      mana: 28,
      abklingzeit: 16000,
      macht: ['waffe', 4],
      zahlen: (r) => ({ radius: 4.6, dauer: 1.6 + r * 0.08 }),
      wirke: (k) => {
        k.effekt('klang');
        k.effekt('wucht');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.halte(m, k.z.dauer);
          k.treffe([m]);
        });
      },
    },
  ],
};
