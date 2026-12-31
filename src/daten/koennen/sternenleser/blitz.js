// Blitz: Entladungen, die überspringen. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const blitz = {
  name: 'Blitz',
  text: 'Plötzliche Entladungen, die überspringen.',
  faehigkeiten: [
    {
      id: 'funkenbahn',
      name: 'Funkenbahn',
      spalte: 1,
      text: 'Ein Funke, der auf einen zweiten Gegner überspringt.',
      hilfe: { sternfaden: 5, kettenlicht: 4 },
      mana: 0,
      abklingzeit: 700,
      reichweite: 5,
      schlag: true,
      macht: ['zauber', 0.6],
      wirke: (k) => {
        k.schiesse(k.ziel, 'funke');
        const zweites = k.umZiel(2.5).find((m) => m !== k.ziel);
        if (zweites) k.schiesse(zweites, 'funke', null, 0.5);
      },
    },
    {
      id: 'sternfaden',
      name: 'Sternfaden',
      spalte: 0,
      braucht: ['funkenbahn'],
      text: 'Ein gleißender Strahl durchbohrt alle in einer Reihe.',
      hilfe: { funkenbahn: 7, druckpunkt: 3 },
      mana: 8,
      abklingzeit: 1600,
      reichweite: 6,
      schlag: true,
      macht: ['zauber', 1.15],
      wirke: (k) => {
        k.strahl(7, '170,200,255');
        k.effekt('blitz', k.ziel);
        k.treffe(k.linie(7, 0.7));
      },
    },
    {
      id: 'ladungsfeld',
      name: 'Ladungsfeld',
      spalte: 2,
      braucht: ['funkenbahn'],
      text: 'Spannung entreißt jedem Gegner ringsum einen Teil seines jetzigen Lebens.',
      hilfe: { funkenbahn: 2, sturmbild: 2 },
      mana: 13,
      abklingzeit: 2600,
      macht: ['zauber', 0.25],
      zahlen: (r) => ({ radius: 4 + r * 0.05, anteil: Math.round(abnehmend(r, 14, 30)) }),
      wirke: (k) => {
        k.effekt('blitz');
        k.effekt('ring');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.entreisse(m, k.z.anteil);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'kettenlicht',
      name: 'Kettenlicht',
      spalte: 0,
      braucht: ['sternfaden'],
      text: 'Ein Blitz springt von Gegner zu Gegner.',
      hilfe: { funkenbahn: 6, sternfaden: 5 },
      mana: 13,
      abklingzeit: 2000,
      reichweite: 6,
      schlag: true,
      macht: ['zauber', 1.2],
      zahlen: (r) => ({ anzahl: 4 + Math.floor(r / 2) }),
      wirke: (k) => {
        const getroffen = [];
        let [von, m] = [k.held, k.ziel];
        while (m && getroffen.length < k.z.anzahl) {
          getroffen.push(m);
          k.strahl(0, '150,185,255', von, m);
          von = { x: m.x, y: m.y };
          m = k.naechsteZu(von, 20, 3.6).find((o) => !getroffen.includes(o));
        }
        k.effekt('blitz', k.ziel);
        k.treffe(getroffen);
      },
    },
    {
      id: 'sturmbild',
      name: 'Sturmbild',
      spalte: 2,
      braucht: ['ladungsfeld'],
      text: 'Ein Sternbild aus Sturm folgt dir und schlägt immer wieder ein.',
      hilfe: { ladungsfeld: 5, funkenbahn: 6 },
      mana: 24,
      abklingzeit: 14000,
      macht: ['zauber', 1.3],
      zahlen: (r) => ({ radius: 5, dauer: 12 + r * 0.5 }),
      wirke: (k) => {
        const tu = (nah) => {
          const m = nah[Math.floor(Math.random() * nah.length)];
          if (!m) return;
          k.effekt('blitz', m);
          k.treffe(k.um(m, 1.2));
        };
        k.effekt('blitz');
        k.zone(k.held, { bild: 'sturm', folgt: k.held, takt: 0.8, tu });
      },
    },
    {
      id: 'gewitterkrone',
      name: 'Gewitterkrone',
      spalte: 1,
      art: 'passiv',
      braucht: ['kettenlicht', 'sturmbild'],
      text: 'Meisterschaft: Alle deine Zauber treffen härter und öfter doppelt.',
      bonus: (r) => ({ zauber: 8 + r * 6, krit: abnehmend(r, 5, 25) }),
    },
  ],
};
