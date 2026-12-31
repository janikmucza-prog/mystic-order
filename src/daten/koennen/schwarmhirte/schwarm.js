// Schwarm: Insekten, die springen, platzen und weiterziehen. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

export const schwarm = {
  name: 'Schwarm',
  text: 'Wolken aus Insekten, die weiterziehen.',
  faehigkeiten: [
    {
      id: 'stechwolke',
      name: 'Stechwolke',
      spalte: 1,
      text: 'Ein Schwarm, der sticht und kurz weiter frisst.',
      hilfe: { kaeferlaeufer: 5, wanderplage: 4 },
      mana: 0,
      abklingzeit: 750,
      reichweite: 4.5,
      schlag: true,
      macht: ['zauber', 0.45],
      zahlen: (r) => ({ gift: 0.15, dauer: 2 + r * 0.1 }),
      wirke: (k) => k.schiesse(k.ziel, 'schwarm', (m) => k.vergifte(m)),
    },
    {
      id: 'kaeferlaeufer',
      name: 'Käferläufer',
      spalte: 0,
      braucht: ['stechwolke'],
      text: 'Ein Käfer springt von Gegner zu Gegner.',
      hilfe: { stechwolke: 7, larvendiener: 4 },
      mana: 6,
      abklingzeit: 1500,
      reichweite: 5.5,
      schlag: true,
      macht: ['zauber', 0.75],
      zahlen: (r) => ({ anzahl: 3 + Math.floor(r / 3) }),
      wirke: (k) => {
        const getroffen = [];
        const springe = (m, von) =>
          k.schiesse(
            m,
            'larve',
            () => {
              getroffen.push(m);
              const n = getroffen.length < k.z.anzahl && k.naechsteZu(m, 9, 3.6).find((o) => !getroffen.includes(o));
              if (n) springe(n, m);
            },
            1,
            von,
          );
        springe(k.ziel);
      },
    },
    {
      id: 'zuendwespen',
      name: 'Zündwespen',
      spalte: 2,
      braucht: ['stechwolke'],
      text: 'Wespen stürzen sich auf dein Ziel und platzen.',
      hilfe: { stechwolke: 6, saeureblut: 3 },
      mana: 10,
      abklingzeit: 2400,
      reichweite: 5.5,
      schlag: true,
      macht: ['zauber', 1],
      zahlen: () => ({ radius: 1.9 }),
      wirke: (k) =>
        k.schiesse(
          k.ziel,
          'schwarm',
          (m) => {
            k.effekt('feuerstoss', m);
            k.treffe(k.um(m, k.z.radius));
          },
          0.3,
        ),
    },
    {
      id: 'fressrausch',
      name: 'Fressrausch',
      spalte: 0,
      braucht: ['kaeferlaeufer'],
      text: 'Der Schwarm gerät in Rausch: schneller angreifen und Leben rauben.',
      hilfe: { stechwolke: 3, haeutung: 3 },
      mana: 14,
      abklingzeit: 18000,
      zahlen: (r) => ({ dauer: 9 + r * 0.4 }),
      segen: (r) => ({ eile: abnehmend(r, 25, 65), raub: abnehmend(r, 4, 16) }),
      wirke: (k) => {
        k.effekt('schwarm');
        k.segne('#c9a03a');
      },
    },
    {
      id: 'wanderplage',
      name: 'Wanderplage',
      spalte: 2,
      braucht: ['zuendwespen'],
      text: 'Eine Plage wandert von selbst zu den Gegnern und frisst.',
      hilfe: { stechwolke: 5, zuendwespen: 6 },
      mana: 20,
      abklingzeit: 7000,
      reichweite: 6,
      macht: ['zauber', 0.42],
      zahlen: (r) => ({ radius: 1.8, dauer: 7 + r * 0.2 }),
      wirke: (k) => {
        const tu = (nah, zone) => {
          k.zehre(nah);
          const zu = k.naechsteZu(zone, 1, 6)[0];
          if (zu) Object.assign(zone, { x: zone.x + (zu.x - zone.x) * 0.4, y: zone.y + (zu.y - zone.y) * 0.4 });
        };
        k.effekt('schwarm', k.ziel);
        k.zone(k.ziel, { bild: 'schwarm', tu });
      },
    },
    {
      id: 'himmelausfluegeln',
      name: 'Himmel aus Flügeln',
      spalte: 1,
      braucht: ['fressrausch', 'wanderplage'],
      text: 'Tausende Flügel kreisen um dich und zerfressen alles, was nahe kommt.',
      hilfe: { stechwolke: 5, wanderplage: 6, fressrausch: 4 },
      mana: 32,
      abklingzeit: 20000,
      macht: ['zauber', 0.5],
      zahlen: (r) => ({ radius: 3.4, dauer: 10 + r * 0.4 }),
      wirke: (k) => {
        k.effekt('schwarm');
        k.zone(k.held, { bild: 'schwarm', folgt: k.held, tu: (nah) => k.zehre(nah) });
      },
    },
  ],
};
