// Scherben: Glas, das schützt und zerreißt. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const scherben = {
  name: 'Scherben',
  text: 'Glas, das schützt und zerreißt.',
  faehigkeiten: [
    {
      id: 'splitterwurf',
      name: 'Splitterwurf',
      spalte: 1,
      text: 'Spiegelscherben fliegen auf mehrere Gegner.',
      hilfe: { scherbenfeld: 5, splittersturm: 4 },
      mana: 7,
      abklingzeit: 2200,
      reichweite: 4.5,
      schlag: true,
      macht: ['waffe', 1],
      zahlen: (r) => ({ anzahl: 5 + Math.floor(r / 5) }),
      wirke: (k) => k.naechste(k.z.anzahl, 4.5).forEach((m) => k.schiesse(m, 'scherbe')),
    },
    {
      id: 'glashaut',
      name: 'Glashaut',
      spalte: 0,
      braucht: ['splitterwurf'],
      text: 'Glas überzieht dich. Es schützt und schneidet, wer dich schlägt.',
      hilfe: { rueckstrahlung: 3, blendung: 2 },
      mana: 12,
      abklingzeit: 16000,
      zahlen: (r) => ({ dauer: 12 + r * 0.6 }),
      segen: (r) => ({ schutz: abnehmend(r, 20, 45), dornen: 80 + r * 30 }),
      wirke: (k) => {
        k.effekt('scherben');
        k.segne('#bcd8ea');
      },
    },
    {
      id: 'scherbenfeld',
      name: 'Scherbenfeld',
      spalte: 2,
      braucht: ['splitterwurf'],
      text: 'Der Boden wird zu Glas, jeder Schritt darauf schneidet.',
      hilfe: { splitterwurf: 7, blendung: 4 },
      mana: 10,
      abklingzeit: 3000,
      reichweite: 5.5,
      macht: ['waffe', 0.38],
      zahlen: (r) => ({ radius: 1.9, dauer: 5 + r * 0.15 }),
      wirke: (k) => {
        k.effekt('scherben', k.ziel);
        k.zone(k.ziel, {
          bild: 'glas',
          tu: (nah) => {
            nah.forEach((m) => k.kuehle(m, 0.6));
            k.zehre(nah);
          },
        });
      },
    },
    {
      id: 'rueckstrahlung',
      name: 'Rückstrahlung',
      spalte: 0,
      art: 'passiv',
      braucht: ['glashaut'],
      text: 'Ein Teil jedes Schlags fällt auf den Angreifer zurück.',
      bonus: (r) => ({ dornen: 40 + r * 25, schutz: abnehmend(r, 2, 18) }),
    },
    {
      id: 'splittersturm',
      name: 'Splittersturm',
      spalte: 2,
      braucht: ['scherbenfeld'],
      text: 'Scherben kreisen um dich und schießen von selbst auf Gegner.',
      hilfe: { splitterwurf: 6, scherbenfeld: 6 },
      mana: 20,
      abklingzeit: 12000,
      macht: ['waffe', 0.62],
      zahlen: (r) => ({ dauer: 9 + r * 0.3, anzahl: 3 + Math.floor(r / 5) }),
      wirke: (k) => {
        const tu = () => k.naechsteZu(k.held, k.z.anzahl, 5).forEach((m) => k.schiesse(m, 'scherbe'));
        k.effekt('scherben');
        k.zone(k.held, { bild: 'splitter', folgt: k.held, r: 1.2, takt: 0.8, tu });
      },
    },
    {
      id: 'bruchpunkt',
      name: 'Bruchpunkt',
      spalte: 1,
      braucht: ['rueckstrahlung', 'splittersturm'],
      text: 'Ein Schlag auf den Riss in der Welt. Schwer Verletzte zerspringen, andere spüren ihn auch.',
      hilfe: { splitterwurf: 7, kreuzschnitt: 5 },
      mana: 24,
      abklingzeit: 7000,
      reichweite: 5,
      schlag: true,
      macht: ['waffe', 2.4],
      zahlen: () => ({ radius: 2 }),
      wirke: (k) => {
        k.effekt('bruch', k.ziel);
        k.effekt('scherben', k.ziel);
        k.umZiel(k.z.radius).forEach((m) => k.treffe([m], m.hp < m.max * 0.35 ? 2.5 : 1));
      },
    },
  ],
};
