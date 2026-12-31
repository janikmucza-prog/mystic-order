// Sternenleser: Zauberer aus Blitz, Schwerkraft und Omen. Werte, Fertigkeitsbäume und Startfähigkeiten.
export const sternenleser = {
  id: 'sternenleser',
  name: 'Sternenleser',
  rolle: 'Zauber und Flüche',
  anspruch: 'Mittel',
  amt: 'Sterndeuter der Lichtwacht.',
  geheimnis: 'Er sagte seine eigene Auslöschung voraus.',
  werte: [18, 20, 20, 27, 46, 32],
  start: { weapon: 'stab' },
  haut: 4,
  tuch: 4,
  hoehe: 128, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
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
  // Je Baum die erste Fähigkeit, zuerst der Grundangriff. Anschluss k siehe daten/faehigkeiten.js
  leiste: [
    {
      id: 'funkenbahn',
      text: 'Ein Funke, der auf einen zweiten Gegner überspringt.',
      mana: 0,
      abklingzeit: 700,
      reichweite: 5,
      wirke: (k) => {
        k.schlag();
        k.schiesse(k.ziel, 'funke', k.zauber(0.6));
        const zweites = k.umZiel(2.5).find((m) => m !== k.ziel);
        if (zweites) k.schiesse(zweites, 'funke', k.zauber(0.3));
      },
    },
    {
      id: 'druckpunkt',
      text: 'Schwerkraft zerdrückt alle Gegner um dein Ziel.',
      mana: 14,
      abklingzeit: 3000,
      reichweite: 5,
      wirke: (k) => {
        k.effekt('schwere', k.ziel);
        k.umZiel(2.4).forEach((m) => k.schaden(m, k.zauber(1.1)));
      },
    },
    {
      id: 'omen',
      text: 'Fluch: Gegner ringsum erleiden 8 Sekunden lang 50 % mehr Schaden.',
      mana: 10,
      abklingzeit: 8000,
      wirke: (k) => {
        k.effekt('omen');
        k.naheGegner(5).forEach((m) => k.verfluche(m, 8));
      },
    },
  ],
};
