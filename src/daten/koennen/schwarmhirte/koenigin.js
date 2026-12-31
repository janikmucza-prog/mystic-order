// Königin: Diener, die für den Helden kämpfen. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const koenigin = {
  name: 'Königin',
  text: 'Diener, die für dich kämpfen.',
  faehigkeiten: [
    {
      id: 'larvendiener',
      name: 'Larvendiener',
      spalte: 1,
      text: 'Larven stürzen sich auf mehrere Gegner und fressen an ihnen.',
      hilfe: { brutpfleger: 5, lebenderstock: 4 },
      mana: 13,
      abklingzeit: 5000,
      reichweite: 5,
      macht: ['zauber', 0.3],
      zahlen: (r) => ({ gift: 0.35, anzahl: 3 + Math.floor(r / 4), dauer: 6 }),
      wirke: (k) => k.naechste(k.z.anzahl, 5).forEach((m) => k.schiesse(m, 'larve', (n) => k.vergifte(n))),
    },
    {
      id: 'brutpfleger',
      name: 'Brutpfleger',
      spalte: 0,
      art: 'passiv',
      braucht: ['larvendiener'],
      text: 'Meisterschaft: Deine Diener werden zäher und beißen fester.',
      bonus: (r) => ({ diener: 10 + r * 10 }),
    },
    {
      id: 'panzerdrohne',
      name: 'Panzerdrohne',
      spalte: 2,
      braucht: ['larvendiener'],
      text: 'Gepanzerte Drohnen folgen dir und kämpfen.',
      hilfe: { larvendiener: 5, harteschale: 5 },
      mana: 16,
      abklingzeit: 4000,
      macht: ['zauber', 0.42],
      zahlen: (r) => ({ diener: 2 + Math.floor(r / 5), dienerleben: 45 + r * 18, dauer: 90 }),
      wirke: (k) => {
        k.effekt('schwarm');
        k.rufe({ art: 'krustling', ton: '#b8a03c', hoehe: 78, tempo: 3 });
      },
    },
    {
      id: 'lockduft',
      name: 'Lockduft',
      spalte: 0,
      braucht: ['brutpfleger'],
      text: 'Süßer Duft zieht Gegner zusammen und macht sie verwundbar.',
      hilfe: { larvendiener: 4, stechwolke: 4 },
      mana: 14,
      abklingzeit: 8000,
      reichweite: 6,
      macht: ['zauber', 0.1],
      zahlen: (r) => ({ radius: 3.2, dauer: 4 + r * 0.15, fluch: Math.round(abnehmend(r, 20, 60)) }),
      wirke: (k) => {
        const ort = { x: k.ziel.x, y: k.ziel.y };
        const tu = (nah) =>
          nah.forEach((m) => {
            k.ziehe(m, ort, 0.6);
            k.verfluche(m, 2.5, k.z.fluch);
            k.zehre([m]);
          });
        k.effekt('gift', ort);
        k.zone(ort, { bild: 'duft', tu });
      },
    },
    {
      id: 'koeniginnenruf',
      name: 'Königinnenruf',
      spalte: 2,
      braucht: ['panzerdrohne'],
      text: 'Eine Jägerin der Königin kämpft eine Zeit lang an deiner Seite.',
      hilfe: { panzerdrohne: 7, brutpfleger: 4 },
      mana: 28,
      abklingzeit: 16000,
      macht: ['zauber', 1.2],
      zahlen: (r) => ({ diener: 1, dienerleben: 140 + r * 45, dauer: 45 + r }),
      wirke: (k) => {
        k.effekt('omen');
        k.rufe({ art: 'rippenspinne', ton: '#c08a3a', hoehe: 104, tempo: 3.2 });
      },
    },
    {
      id: 'lebenderstock',
      name: 'Lebender Stock',
      spalte: 1,
      braucht: ['lockduft', 'koeniginnenruf'],
      text: 'Ein Stock wächst aus dem Boden und schleudert ohne Pause Larven.',
      hilfe: { larvendiener: 7, koeniginnenruf: 5 },
      mana: 30,
      abklingzeit: 14000,
      macht: ['zauber', 0.7],
      zahlen: (r) => ({ dauer: 14 + r * 0.6, anzahl: 3 + Math.floor(r / 5) }),
      wirke: (k) => {
        const ort = k.neben();
        const tu = () => k.naechsteZu(ort, k.z.anzahl, 6).forEach((m) => k.schiesse(m, 'larve', null, 1, ort));
        k.effekt('schwarm');
        k.zone(ort, { bild: 'stock', r: 0.8, takt: 0.9, tu });
      },
    },
  ],
};
