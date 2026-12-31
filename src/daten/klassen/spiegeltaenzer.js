// Spiegeltänzerin: schnelle Klingenkämpferin mit Trugbildern und Scherben. Werte, Fertigkeitsbäume und Startfähigkeiten.
export const spiegeltaenzer = {
  id: 'spiegeltaenzer',
  name: 'Spiegeltänzerin',
  rolle: 'Tempo und kritische Treffer',
  anspruch: 'Anspruchsvoll',
  amt: 'Spionin des Stillen Kollegiums.',
  geheimnis: 'Sie trägt das Gesicht eines ausgelöschten Menschen.',
  werte: [22, 30, 22, 11, 54, 15],
  start: { weapon: 'klingen' },
  haut: 0,
  tuch: 4,
  hoehe: 118, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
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
  // Je Baum die erste Fähigkeit, zuerst der Grundangriff. Anschluss k siehe daten/faehigkeiten.js
  leiste: [
    {
      id: 'kreuzschnitt',
      text: 'Sehr schneller Schnitt mit 30 % Chance auf doppelten Schaden.',
      mana: 0,
      abklingzeit: 380,
      wirke: (k) => {
        k.schlag();
        k.naheGegner(1.8).forEach((m) => k.schaden(m, k.waffe() * (k.wuerfle(1, 100) <= 30 ? 2 : 1)));
      },
    },
    {
      id: 'trugbild',
      text: 'Ein Trugbild verwirrt alle Gegner ringsum für 3 Sekunden.',
      mana: 8,
      abklingzeit: 7000,
      wirke: (k) => {
        k.effekt('spiegel');
        k.naheGegner(4).forEach((m) => k.halte(m, 3));
      },
    },
    {
      id: 'splitterwurf',
      text: 'Spiegelscherben fliegen auf bis zu fünf Gegner.',
      mana: 7,
      abklingzeit: 2200,
      reichweite: 4.5,
      wirke: (k) => {
        k.schlag();
        k.naechste(5, 4.5).forEach((m) => k.schiesse(m, 'scherbe', k.waffe()));
      },
    },
  ],
};
