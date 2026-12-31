// Flut: Kälte, die Gegner bremst und einschließt. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.

export const flut = {
  name: 'Flut',
  text: 'Kälte, die Gegner bremst und einschließt.',
  faehigkeiten: [
    {
      id: 'frostgischt',
      name: 'Frostgischt',
      spalte: 1,
      text: 'Eisiges Geschoss, das den Gegner bremst.',
      hilfe: { eisschelle: 5, polarwoge: 4, ebbeschritt: 8 },
      mana: 0,
      abklingzeit: 700,
      reichweite: 5,
      schlag: true,
      macht: ['zauber', 0.6],
      zahlen: (r) => ({ dauer: 1 + r * 0.08 }),
      wirke: (k) => k.schiesse(k.ziel, 'wasser', (m) => k.kuehle(m, k.z.dauer)),
    },
    {
      id: 'eisschelle',
      name: 'Eisschelle',
      spalte: 0,
      braucht: ['frostgischt'],
      text: 'Eis schließt dein Ziel und alle daneben ein.',
      hilfe: { frostgischt: 7, reifwand: 4 },
      mana: 8,
      abklingzeit: 3600,
      reichweite: 5.5,
      macht: ['zauber', 0.7],
      zahlen: (r) => ({ radius: 1.7, dauer: 1.5 + r * 0.08 }),
      wirke: (k) => {
        k.effekt('frost', k.ziel);
        k.umZiel(k.z.radius).forEach((m) => {
          k.halte(m, k.z.dauer);
          k.kuehle(m, k.z.dauer + 1.5);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'springflut',
      name: 'Springflut',
      spalte: 2,
      braucht: ['frostgischt'],
      text: 'Eine Welle rollt vor dir her und reißt alle mit zurück.',
      hilfe: { frostgischt: 6, ebbeschritt: 4 },
      mana: 10,
      abklingzeit: 3000,
      reichweite: 5,
      schlag: true,
      macht: ['zauber', 1.1],
      wirke: (k) => {
        k.strahl(5.5, '120,205,225');
        k.effekt('welle', k.ziel);
        k.linie(5.5, 1.3).forEach((m) => {
          k.stosse(m, 1.6);
          k.kuehle(m, 1.5);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'reifwand',
      name: 'Reifwand',
      spalte: 0,
      braucht: ['eisschelle'],
      text: 'Ein Kranz aus Reif umgibt dich und lässt frieren, wer nahe kommt.',
      hilfe: { eisschelle: 6, mondhaut: 4 },
      mana: 15,
      abklingzeit: 14000,
      macht: ['zauber', 0.22],
      zahlen: (r) => ({ radius: 2, dauer: 9 + r * 0.4 }),
      segen: (r) => ({ def: 12 + r * 6 }),
      wirke: (k) => {
        k.effekt('frost');
        k.segne('#9fdcff');
        k.zone(k.held, {
          bild: 'eis',
          folgt: k.held,
          tu: (nah) => {
            nah.forEach((m) => k.kuehle(m, 0.9));
            k.zehre(nah);
          },
        });
      },
    },
    {
      id: 'tiefensog',
      name: 'Tiefensog',
      spalte: 2,
      braucht: ['springflut'],
      text: 'Ein Strudel zieht Gegner zusammen und zermahlt sie.',
      hilfe: { springflut: 8, geysir: 4 },
      mana: 18,
      abklingzeit: 7000,
      reichweite: 6,
      macht: ['zauber', 0.42],
      zahlen: (r) => ({ radius: 2.8, dauer: 3.5 + r * 0.1 }),
      wirke: (k) => {
        const ort = { x: k.ziel.x, y: k.ziel.y };
        k.effekt('welle', ort);
        k.zone(ort, {
          bild: 'strudel',
          tu: (nah) => {
            nah.forEach((m) => k.ziehe(m, ort, 0.6));
            k.zehre(nah);
          },
        });
      },
    },
    {
      id: 'polarwoge',
      name: 'Polarwoge',
      spalte: 1,
      braucht: ['reifwand', 'tiefensog'],
      text: 'Kälte bricht aus dir hervor, alles ringsum erstarrt.',
      hilfe: { frostgischt: 5, eisschelle: 7, springflut: 5 },
      mana: 28,
      abklingzeit: 12000,
      macht: ['zauber', 2.6],
      zahlen: (r) => ({ radius: 5, dauer: 1.6 + r * 0.1 }),
      wirke: (k) => {
        k.effekt('frost');
        k.effekt('welle');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.halte(m, k.z.dauer);
          k.kuehle(m, k.z.dauer + 3);
          k.treffe([m]);
        });
      },
    },
  ],
};
