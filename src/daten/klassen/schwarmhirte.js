// Schwarmhirte: Beschwörer, dessen Schwarm für ihn kämpft. Werte, Fertigkeitsbäume und Startfähigkeiten.
export const schwarmhirte = {
  id: 'schwarmhirte',
  name: 'Schwarmhirte',
  rolle: 'Beschwörung',
  anspruch: 'Leicht zu spielen',
  amt: 'Pfleger der gefangenen Kleinwesen.',
  geheimnis: 'Sein Schwarm ist in Wahrheit ein geflohenes Wesen.',
  werte: [15, 20, 22, 28, 48, 32],
  start: { weapon: 'stab' },
  haut: 0,
  tuch: 5,
  hoehe: 130, // Bildpunkte in der Welt
  gang: 'laufen', // siehe grafik/figuren/gang.js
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
  // Je Baum die erste Fähigkeit, zuerst der Grundangriff. Anschluss k siehe daten/faehigkeiten.js
  leiste: [
    {
      id: 'stechwolke',
      text: 'Ein Schwarm, der sticht und kurz weiter frisst.',
      mana: 0,
      abklingzeit: 750,
      reichweite: 4.5,
      wirke: (k) => {
        k.schlag();
        k.schiesse(k.ziel, 'schwarm', k.zauber(0.45), (m) => k.vergifte(m, k.zauber(0.15), 2));
      },
    },
    {
      id: 'larvendiener',
      text: 'Larven stürzen sich auf drei Gegner und fressen 6 Sekunden an ihnen.',
      mana: 13,
      abklingzeit: 5000,
      reichweite: 5,
      wirke: (k) =>
        k.naechste(3, 5).forEach((m) => k.schiesse(m, 'larve', k.zauber(0.3), (n) => k.vergifte(n, k.zauber(0.35), 6))),
    },
    {
      id: 'harteschale',
      text: 'Chitin umschließt dich: 8 Sekunden lang halber Schaden.',
      mana: 12,
      abklingzeit: 14000,
      wirke: (k) => {
        k.effekt('panzer');
        k.schuetze(8);
      },
    },
  ],
};
