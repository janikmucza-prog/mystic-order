// Ranken: Fallen, die Wege sperren und festhalten. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.

export const ranken = {
  name: 'Ranken',
  text: 'Fallen, die Wege sperren und festhalten.',
  faehigkeiten: [
    {
      id: 'schlingfalle',
      name: 'Schlingfalle',
      spalte: 1,
      text: 'Ranken halten alle Gegner um dein Ziel fest.',
      hilfe: { wuergegarten: 5, peitschranke: 4 },
      mana: 9,
      abklingzeit: 6000,
      reichweite: 5.5,
      macht: ['waffe', 0.45],
      zahlen: (r) => ({ radius: 2, dauer: 3 + r * 0.1 }),
      wirke: (k) => {
        k.effekt('ranke', k.ziel);
        k.umZiel(k.z.radius).forEach((m) => {
          k.halte(m, k.z.dauer);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'dornenteppich',
      name: 'Dornenteppich',
      spalte: 0,
      braucht: ['schlingfalle'],
      text: 'Dornen bedecken den Boden und zerreißen, wer darüber läuft.',
      hilfe: { schlingfalle: 6, eisernerhain: 4 },
      mana: 9,
      abklingzeit: 3000,
      reichweite: 6,
      macht: ['waffe', 0.36],
      zahlen: (r) => ({ radius: 1.9, dauer: 5 + r * 0.15 }),
      wirke: (k) => {
        k.effekt('ranke', k.ziel);
        k.zone(k.ziel, {
          bild: 'dornen',
          tu: (nah) => {
            nah.forEach((m) => k.kuehle(m, 0.6));
            k.zehre(nah);
          },
        });
      },
    },
    {
      id: 'peitschranke',
      name: 'Peitschranke',
      spalte: 2,
      braucht: ['schlingfalle'],
      text: 'Ranken schnellen vor, schlagen zu und zerren Gegner heran.',
      hilfe: { schlingfalle: 7, doppelbolzen: 3 },
      mana: 8,
      abklingzeit: 2500,
      reichweite: 6,
      schlag: true,
      macht: ['waffe', 1.2],
      zahlen: (r) => ({ anzahl: 3 + Math.floor(r / 5) }),
      wirke: (k) =>
        k.naechste(k.z.anzahl, 6).forEach((m) => {
          k.strahl(0, '130,170,70', k.held, m);
          k.effekt('ranke', m);
          k.ziehe(m, k.held, 1.6);
          k.treffe([m]);
        }),
    },
    {
      id: 'saatmine',
      name: 'Saatmine',
      spalte: 0,
      braucht: ['dornenteppich'],
      text: 'Eine Samenkapsel am Boden. Tritt jemand darauf, zerplatzt sie.',
      hilfe: { dornenteppich: 6, splitterbolzen: 6 },
      mana: 10,
      abklingzeit: 1800,
      macht: ['waffe', 2.2],
      zahlen: (r) => ({ radius: 2, dauer: 20 + r }),
      wirke: (k) => {
        const ort = { x: k.held.x, y: k.held.y };
        const tu = (nah) => {
          if (!nah.length) return;
          k.effekt('gift', ort);
          k.effekt('wucht', ort);
          k.treffe(k.um(ort, k.z.radius));
          return 'ende';
        };
        k.zone(ort, { bild: 'mine', r: 1.1, takt: 0.2, tu });
      },
    },
    {
      id: 'wuergegarten',
      name: 'Würgegarten',
      spalte: 2,
      braucht: ['peitschranke'],
      text: 'Ein ganzer Garten schießt hoch, fesselt und würgt.',
      hilfe: { schlingfalle: 7, peitschranke: 6 },
      mana: 20,
      abklingzeit: 9000,
      reichweite: 6,
      macht: ['waffe', 0.55],
      zahlen: (r) => ({ radius: 2.7, dauer: 4 + r * 0.12 }),
      wirke: (k) => {
        k.effekt('ranke', k.ziel);
        k.zone(k.ziel, {
          bild: 'ranken',
          tu: (nah) => {
            nah.forEach((m) => k.halte(m, 0.45));
            k.zehre(nah);
          },
        });
      },
    },
    {
      id: 'eisernerhain',
      name: 'Eiserner Hain',
      spalte: 1,
      art: 'passiv',
      braucht: ['saatmine', 'wuergegarten'],
      text: 'Meisterschaft: Rinde wächst über deine Haut, deine Waffen werden härter.',
      bonus: (r) => ({ waffe: 6 + r * 5, def: r * 7, dornen: r * 25, leben: r * 2 }),
    },
  ],
};
