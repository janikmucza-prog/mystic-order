// Schmiede: glühende Waffen, gegossener Schutz und wandelnde Öfen. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const schmiede = {
  name: 'Schmiede',
  text: 'Glühende Waffen und wandelnde Öfen.',
  faehigkeiten: [
    {
      id: 'glutbeschlag',
      name: 'Glutbeschlag',
      spalte: 1,
      text: 'Deine Waffe glüht und schlägt härter.',
      hilfe: { meisterguss: 4 },
      mana: 9,
      abklingzeit: 12000,
      zahlen: (r) => ({ dauer: 8 + r * 0.4 }),
      segen: (r) => ({ waffe: 46 + r * 5 }),
      wirke: (k) => {
        k.effekt('glut');
        k.segne('#ff8a2a');
      },
    },
    {
      id: 'schildguss',
      name: 'Schildguss',
      spalte: 0,
      art: 'passiv',
      braucht: ['glutbeschlag'],
      text: 'Gegossene Platten verstärken deine Rüstung.',
      bonus: (r) => ({ def: r * 6, schutz: abnehmend(r, 2, 18) }),
    },
    {
      id: 'funkenamboss',
      name: 'Funkenamboss',
      spalte: 2,
      braucht: ['glutbeschlag'],
      text: 'Ein Amboss bleibt am Boden stehen und spuckt Funken auf Gegner.',
      hilfe: { glutbeschlag: 7, ofen: 5 },
      mana: 11,
      abklingzeit: 6000,
      macht: ['waffe', 0.55],
      zahlen: (r) => ({ dauer: 9 + r * 0.3, anzahl: 2 + Math.floor(r / 5) }),
      wirke: (k) => {
        const ort = { x: k.held.x, y: k.held.y };
        k.effekt('glut');
        const tu = () => k.naechsteZu(ort, k.z.anzahl, 5).forEach((m) => k.schiesse(m, 'glut', null, 1, ort));
        k.zone(ort, { bild: 'amboss', radius: 0.8, r: 0.8, takt: 0.9, tu });
      },
    },
    {
      id: 'panzernaht',
      name: 'Panzernaht',
      spalte: 0,
      art: 'passiv',
      braucht: ['schildguss'],
      text: 'Du nähst dich selbst zusammen: mehr Leben, schnellere Erholung.',
      bonus: (r) => ({ leben: 3 + r * 3, heilt: r * 0.5 }),
    },
    {
      id: 'ofen',
      name: 'Wandelnder Ofen',
      spalte: 2,
      braucht: ['funkenamboss'],
      text: 'Ein Ofen auf Beinen kämpft für dich und zieht Gegner auf sich.',
      hilfe: { funkenamboss: 6, panzernaht: 5, meisterguss: 3 },
      mana: 24,
      abklingzeit: 12000,
      macht: ['waffe', 0.9],
      zahlen: (r) => ({ diener: 1, dienerleben: 90 + r * 34, dauer: 60 }),
      wirke: (k) => {
        k.effekt('feuerstoss');
        k.rufe({ art: 'brocken', ton: '#ff9a5a', hoehe: 116, tempo: 2 });
      },
    },
    {
      id: 'meisterguss',
      name: 'Meisterguss',
      spalte: 1,
      art: 'passiv',
      braucht: ['panzernaht', 'ofen'],
      text: 'Meisterschaft: Jeder Schlag deiner Waffe sitzt besser.',
      bonus: (r) => ({ waffe: 10 + r * 7, krit: abnehmend(r, 4, 25) }),
    },
  ],
};
