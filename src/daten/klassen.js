// Die sechs Klassen: Werte, Herkunft, Fertigkeitsbäume und wählbare Farben.

export const WERTNAMEN = ['Stärke', 'Geschick', 'Vitalität', 'Energie', 'Leben', 'Mana'];
export const BAUMSTUFEN = [1, 6, 12, 18, 24, 30];
export const HAUT = [
  ['sehr hell', '#a98068'],
  ['hell', '#8f6248'],
  ['mittel', '#744a32'],
  ['dunkel', '#4d2f20'],
  ['sehr dunkel', '#33201a'],
];
export const TUCH = [
  ['Petrol', '#24484c'],
  ['Weinrot', '#4a1f26'],
  ['Moos', '#3a4228'],
  ['Ocker', '#5a4a2e'],
  ['Nachtblau', '#252c46'],
  ['Asche', '#56554e'],
];

export const klassen = [
  {
    id: 'glockenschmied',
    name: 'Glockenschmied',
    rolle: 'Nahkampf und Schutz',
    anspruch: 'Leicht zu spielen',
    amt: 'Goss Siegelglocken für die Kettengilde.',
    geheimnis: 'Eine seiner Glocken hält noch immer ein Wesen gefangen.',
    werte: [30, 15, 30, 10, 65, 12],
    haut: 2,
    tuch: 3,
    baeume: [
      {
        name: 'Hammer',
        text: 'Schwere Schläge, die Rüstung und Boden brechen.',
        faehigkeiten: [
          'Dröhnhieb',
          'Rissstoß',
          'Ambosssprung',
          'Kettenschwung',
          'Schmelzschlag',
          'Letzter Glockenschlag',
        ],
      },
      {
        name: 'Klang',
        text: 'Auren, die Verbündete stärken und Gegner lähmen.',
        faehigkeiten: ['Grundton', 'Schutzklang', 'Zornhall', 'Gegenklang', 'Heilfrequenz', 'Totenstille'],
      },
      {
        name: 'Schmiede',
        text: 'Glühende Waffen und wandelnde Öfen.',
        faehigkeiten: ['Glutbeschlag', 'Schildguss', 'Funkenamboss', 'Panzernaht', 'Wandelnder Ofen', 'Meisterguss'],
      },
    ],
  },
  {
    id: 'gezeitenruferin',
    name: 'Gezeitenruferin',
    rolle: 'Magie und Kontrolle',
    anspruch: 'Anspruchsvoll',
    amt: 'Quellwächterin des Salzkonvents.',
    geheimnis: 'Sie vergiftete auf Befehl ihr eigenes Heimatdorf.',
    werte: [12, 20, 18, 35, 42, 40],
    haut: 3,
    tuch: 0,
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
  },
  {
    id: 'dornenjaeger',
    name: 'Dornenjäger',
    rolle: 'Fernkampf und Fallen',
    anspruch: 'Mittel',
    amt: 'Kräuterjäger für den Bund der Lamelle.',
    geheimnis: 'Er lieferte Flüchtige als Opfer aus.',
    werte: [18, 32, 20, 15, 50, 18],
    haut: 1,
    tuch: 2,
    baeume: [
      {
        name: 'Bolzen',
        text: 'Schnelle Geschosse mit großer Reichweite.',
        faehigkeiten: ['Doppelbolzen', 'Durchschuss', 'Splitterbolzen', 'Querschläger', 'Hagelfächer', 'Herzsucher'],
      },
      {
        name: 'Ranken',
        text: 'Fallen, die Wege sperren und festhalten.',
        faehigkeiten: ['Schlingfalle', 'Dornenteppich', 'Peitschranke', 'Saatmine', 'Würgegarten', 'Eiserner Hain'],
      },
      {
        name: 'Gift',
        text: 'Schaden, der sich von Gegner zu Gegner frisst.',
        faehigkeiten: ['Giftspitze', 'Sporensack', 'Fäulnis', 'Lähmsaft', 'Ansteckung', 'Schwarze Blüte'],
      },
    ],
  },
  {
    id: 'schwarmhirte',
    name: 'Schwarmhirte',
    rolle: 'Beschwörung',
    anspruch: 'Leicht zu spielen',
    amt: 'Pfleger der gefangenen Kleinwesen.',
    geheimnis: 'Sein Schwarm ist in Wahrheit ein geflohenes Wesen.',
    werte: [15, 20, 22, 28, 48, 32],
    haut: 0,
    tuch: 5,
    baeume: [
      {
        name: 'Schwarm',
        text: 'Wolken aus Insekten, die weiterziehen.',
        faehigkeiten: ['Stechwolke', 'Käferläufer', 'Zündwespen', 'Fressrausch', 'Wanderplage', 'Himmel aus Flügeln'],
      },
      {
        name: 'Königin',
        text: 'Diener, die für dich kämpfen.',
        faehigkeiten: ['Larvendiener', 'Brutpfleger', 'Panzerdrohne', 'Lockduft', 'Königinnenruf', 'Lebender Stock'],
      },
      {
        name: 'Chitin',
        text: 'Panzer, Säure und Verwandlung.',
        faehigkeiten: ['Harte Schale', 'Säureblut', 'Häutung', 'Stachelpanzer', 'Kokon', 'Metamorphose'],
      },
    ],
  },
  {
    id: 'spiegeltaenzer',
    name: 'Spiegeltänzerin',
    rolle: 'Tempo und kritische Treffer',
    anspruch: 'Anspruchsvoll',
    amt: 'Spionin des Stillen Kollegiums.',
    geheimnis: 'Sie trägt das Gesicht eines ausgelöschten Menschen.',
    werte: [22, 30, 22, 11, 54, 15],
    haut: 0,
    tuch: 4,
    baeume: [
      {
        name: 'Klingen',
        text: 'Schnelle Schnittfolgen in Bewegung.',
        faehigkeiten: ['Kreuzschnitt', 'Klingenlauf', 'Parade', 'Wirbelschritt', 'Nachbild-Hieb', 'Tausend Schnitte'],
      },
      {
        name: 'Spiegelbilder',
        text: 'Trugbilder, die Gegner ablenken.',
        faehigkeiten: ['Trugbild', 'Platztausch', 'Doppelgänger', 'Blendung', 'Gefolge', 'Leeres Spiegelkabinett'],
      },
      {
        name: 'Scherben',
        text: 'Glas, das schützt und zerreißt.',
        faehigkeiten: ['Splitterwurf', 'Glashaut', 'Scherbenfeld', 'Rückstrahlung', 'Splittersturm', 'Bruchpunkt'],
      },
    ],
  },
  {
    id: 'sternenleser',
    name: 'Sternenleser',
    rolle: 'Zauber und Flüche',
    anspruch: 'Mittel',
    amt: 'Sterndeuter der Lichtwacht.',
    geheimnis: 'Er sagte seine eigene Auslöschung voraus.',
    werte: [18, 20, 20, 27, 46, 32],
    haut: 4,
    tuch: 4,
    baeume: [
      {
        name: 'Blitz',
        text: 'Plötzliche Entladungen, die überspringen.',
        faehigkeiten: ['Funkenbahn', 'Sternfaden', 'Ladungsfeld', 'Kettenlicht', 'Sturmbild', 'Gewitterkrone'],
      },
      {
        name: 'Gravitation',
        text: 'Gegner anziehen, heben und zerdrücken.',
        faehigkeiten: ['Druckpunkt', 'Schwebestein', 'Anziehung', 'Schwere Zone', 'Umlaufbahn', 'Kollaps'],
      },
      {
        name: 'Omen',
        text: 'Flüche, die Schwächen öffnen.',
        faehigkeiten: ['Schwaches Omen', 'Zehrung', 'Offene Wunde', 'Irrstern', 'Geteiltes Leid', 'Finsternis'],
      },
    ],
  },
];
