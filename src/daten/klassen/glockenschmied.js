// Glockenschmied: massiger Nahkämpfer mit Hammer, Klang und Glut. Werte, Fertigkeitsbäume und Startfähigkeiten.
export const glockenschmied = {
  id: 'glockenschmied',
  name: 'Glockenschmied',
  rolle: 'Nahkampf und Schutz',
  anspruch: 'Leicht zu spielen',
  amt: 'Goss Siegelglocken für die Kettengilde.',
  geheimnis: 'Eine seiner Glocken hält noch immer ein Wesen gefangen.',
  werte: [30, 15, 30, 10, 65, 12],
  start: { weapon: 'hammer' },
  haut: 2,
  tuch: 3,
  hoehe: 126, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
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
  // Je Baum die erste Fähigkeit, zuerst der Grundangriff. Anschluss k siehe daten/faehigkeiten.js
  leiste: [
    {
      id: 'droehnhieb',
      text: 'Schwerer Schlag, der alle Gegner direkt um dich trifft.',
      mana: 0,
      abklingzeit: 650,
      wirke: (k) => {
        k.schlag();
        k.naheGegner(1.9).forEach((m) => k.schaden(m, k.waffe()));
      },
    },
    {
      id: 'grundton',
      text: 'Glockenschlag: Gegner ringsum stehen 2 Sekunden still.',
      mana: 7,
      abklingzeit: 5000,
      wirke: (k) => {
        k.effekt('klang');
        k.naheGegner(3.4).forEach((m) => {
          k.halte(m, 2);
          k.schaden(m, k.zauber(0.5));
        });
      },
    },
    {
      id: 'glutbeschlag',
      text: 'Deine Waffe glüht: 8 Sekunden lang 50 % mehr Schaden.',
      mana: 9,
      abklingzeit: 14000,
      wirke: (k) => {
        k.effekt('glut');
        k.staerke(8);
      },
    },
  ],
};
