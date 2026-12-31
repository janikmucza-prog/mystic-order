// Dornenjäger: Fernkämpfer mit Bolzen, Ranken und Gift. Werte, Fertigkeitsbäume und Startfähigkeiten.
export const dornenjaeger = {
  id: 'dornenjaeger',
  name: 'Dornenjäger',
  rolle: 'Fernkampf und Fallen',
  anspruch: 'Mittel',
  amt: 'Kräuterjäger für den Bund der Lamelle.',
  geheimnis: 'Er lieferte Flüchtige als Opfer aus.',
  werte: [18, 32, 20, 15, 50, 18],
  start: { weapon: 'armbrust' },
  haut: 1,
  tuch: 2,
  hoehe: 120, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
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
  // Je Baum die erste Fähigkeit, zuerst der Grundangriff. Anschluss k siehe daten/faehigkeiten.js
  leiste: [
    {
      id: 'doppelbolzen',
      text: 'Zwei Bolzen auf die nächsten Gegner, sonst beide auf dein Ziel.',
      mana: 0,
      abklingzeit: 650,
      reichweite: 5.5,
      schlag: true,
      wirke: (k) => {
        const zweites = k.naechste(2, 5.5).find((m) => m !== k.ziel) || k.ziel;
        [k.ziel, zweites].forEach((m) => k.schiesse(m, 'bolzen', k.waffe() * 0.6));
      },
    },
    {
      id: 'schlingfalle',
      text: 'Ranken halten alle Gegner um dein Ziel 3 Sekunden fest.',
      mana: 9,
      abklingzeit: 6000,
      reichweite: 5.5,
      wirke: (k) => {
        k.effekt('ranke', k.ziel);
        k.umZiel(2).forEach((m) => {
          k.halte(m, 3);
          k.schaden(m, k.waffe() * 0.4);
        });
      },
    },
    {
      id: 'giftspitze',
      text: 'Vergifteter Bolzen, der 5 Sekunden lang weiter schadet.',
      mana: 6,
      abklingzeit: 1800,
      reichweite: 5.5,
      schlag: true,
      wirke: (k) => {
        k.schiesse(k.ziel, 'bolzen', k.waffe() * 0.5, (m) => k.vergifte(m, k.zauber(0.4), 5));
      },
    },
  ],
};
