// Dampf: siedende Hitze für große Gruppen. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.

export const dampf = {
  name: 'Dampf',
  text: 'Siedende Hitze für große Gruppen.',
  faehigkeiten: [
    {
      id: 'siedestrahl',
      name: 'Siedestrahl',
      spalte: 1,
      text: 'Siedender Strahl auf mehrere Gegner.',
      hilfe: { dampfwolke: 5, geysir: 5 },
      mana: 13,
      abklingzeit: 2300,
      reichweite: 5,
      schlag: true,
      macht: ['zauber', 1],
      zahlen: (r) => ({ anzahl: 4 + Math.floor(r / 5) }),
      wirke: (k) => k.naechste(k.z.anzahl, 5).forEach((m) => k.schiesse(m, 'dampf')),
    },
    {
      id: 'dampfwolke',
      name: 'Dampfwolke',
      spalte: 0,
      braucht: ['siedestrahl'],
      text: 'Heißer Dampf bleibt stehen und verbrüht alle darin.',
      hilfe: { siedestrahl: 7, kesselplatzen: 4 },
      mana: 12,
      abklingzeit: 3000,
      reichweite: 6,
      macht: ['zauber', 0.34],
      zahlen: (r) => ({ radius: 1.8, dauer: 4 + r * 0.1 }),
      wirke: (k) => {
        k.effekt('dampf', k.ziel);
        k.zone(k.ziel, { bild: 'dampf', tu: (nah) => k.zehre(nah) });
      },
    },
    {
      id: 'geysir',
      name: 'Geysir',
      spalte: 2,
      braucht: ['siedestrahl'],
      text: 'Der Boden grollt, dann bricht kochendes Wasser hervor.',
      hilfe: { siedestrahl: 7, tiefensog: 4 },
      mana: 14,
      abklingzeit: 3200,
      reichweite: 6,
      macht: ['zauber', 2],
      zahlen: () => ({ radius: 1.9 }),
      wirke: (k) => {
        const ort = { x: k.ziel.x, y: k.ziel.y };
        k.zone(ort, { bild: 'warnung', dauer: 0.7, takt: 9, tu: () => {} });
        k.spaeter(0.7, () => {
          k.effekt('dampf', ort);
          k.effekt('wucht', ort);
          k.um(ort, k.z.radius).forEach((m) => {
            k.halte(m, 0.6);
            k.treffe([m]);
          });
        });
      },
    },
    {
      id: 'kesselplatzen',
      name: 'Kesselplatzen',
      spalte: 0,
      art: 'passiv',
      braucht: ['dampfwolke'],
      text: 'Besiegte Gegner platzen und verbrühen die Nachbarn.',
      hilfe: { dampfwolke: 8, siedestrahl: 4 },
      macht: ['zauber', 0.4],
      zahlen: () => ({ radius: 1.7 }),
      beiTod: (k, m) => {
        k.effekt('dampf', m);
        k.zehre(k.um(m, k.z.radius));
      },
    },
    {
      id: 'glutregen',
      name: 'Glutregen',
      spalte: 2,
      braucht: ['geysir'],
      text: 'Kochende Tropfen fallen immer wieder auf eine große Fläche.',
      hilfe: { geysir: 7, siedestrahl: 5 },
      mana: 24,
      abklingzeit: 7000,
      reichweite: 6.5,
      macht: ['zauber', 0.62],
      zahlen: (r) => ({ radius: 2.8, dauer: 5 + r * 0.1 }),
      wirke: (k) => {
        k.effekt('feuer', k.ziel);
        k.zone(k.ziel, { bild: 'glutregen', tu: (nah) => k.zehre(nah) });
      },
    },
    {
      id: 'weisserdruck',
      name: 'Weißer Druck',
      spalte: 1,
      art: 'passiv',
      braucht: ['kesselplatzen', 'glutregen'],
      text: 'Meisterschaft: Alle deine Zauber treffen härter.',
      bonus: (r) => ({ zauber: 10 + r * 7 }),
    },
  ],
};
