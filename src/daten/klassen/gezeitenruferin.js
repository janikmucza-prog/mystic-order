// Gezeitenruferin: Magierin aus Kälte, Dampf und Mond. Werte, Fertigkeitsbäume und Startfähigkeiten.
export const gezeitenruferin = {
  id: 'gezeitenruferin',
  name: 'Gezeitenruferin',
  rolle: 'Magie und Kontrolle',
  anspruch: 'Anspruchsvoll',
  amt: 'Quellwächterin des Salzkonvents.',
  geheimnis: 'Sie vergiftete auf Befehl ihr eigenes Heimatdorf.',
  werte: [12, 20, 18, 35, 42, 40],
  start: { weapon: 'stab' },
  haut: 3,
  tuch: 0,
  hoehe: 118, // Bildpunkte in der Welt
  gang: 'gewand', // siehe grafik/figuren/gang.js
  baeume: [
    {
      name: 'Flut',
      text: 'Kälte, die Gegner bremst und einschließt.',
      faehigkeiten: ['Frostgischt', 'Eisschelle', 'Springflut', 'Reifwand', 'Tiefensog', 'Polarwoge'],
    },
    {
      name: 'Dampf',
      text: 'Siedende Hitze für große Gruppen.',
      faehigkeiten: ['Siedestrahl', 'Dampfwolke', 'Geysir', 'Kesselplatzen', 'Glutregen', 'Weißer Druck'],
    },
    {
      name: 'Mond',
      text: 'Schutz, Ortswechsel und Mana.',
      faehigkeiten: ['Ebbeschritt', 'Mondhaut', 'Manazug', 'Gezeitenwechsel', 'Spiegelsee', 'Neumond'],
    },
  ],
  // Je Baum die erste Fähigkeit, zuerst der Grundangriff. Anschluss k siehe daten/faehigkeiten.js
  leiste: [
    {
      id: 'frostgischt',
      text: 'Eisiges Geschoss, das den Gegner bremst.',
      mana: 0,
      abklingzeit: 700,
      reichweite: 5,
      wirke: (k) => {
        k.schlag();
        k.schiesse(k.ziel, 'wasser', k.zauber(0.55), (m) => k.kuehle(m, 1));
      },
    },
    {
      id: 'siedestrahl',
      text: 'Siedender Strahl auf bis zu vier Gegner.',
      mana: 14,
      abklingzeit: 2500,
      reichweite: 5,
      wirke: (k) => {
        k.schlag();
        k.naechste(4, 5).forEach((m) => k.schiesse(m, 'dampf', k.zauber(1)));
      },
    },
    {
      id: 'ebbeschritt',
      text: 'Du gleitest von den Gegnern weg und bremst alle in der Nähe.',
      mana: 10,
      abklingzeit: 5000,
      wirke: (k) => {
        k.naheGegner(3).forEach((m) => k.kuehle(m, 2.5));
        k.effekt('welle');
        k.weiche(4);
        k.effekt('welle');
      },
    },
  ],
};
