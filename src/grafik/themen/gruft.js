// Aschegruft: braune Höhlen und eingebrochene Grabkammern unter heller Asche. Warmes Feuer gegen kaltes Licht aus Deckenrissen.
export const gruft = {
  boden: 'boden-hoehle',
  dazu: [
    { textur: 'boden-stollen', anteil: 0.36, ton: '#a9a19a' },
    { textur: 'boden-halle', wo: 'gemauert' },
    { textur: 'boden-asche', anteil: 0.4, ton: '#d6d2cc' },
  ],
  mauer: 'mauer-halle',
  fels: 'mauer-fels',
  mauerhoehe: 100,
  schimmel: true,
  flecken: ['dunkel', 'riss'],
  dunkel: 'rgba(3,3,6,.94)',
  glut: '255,122,24',
  nebel: { farbe: '138,146,164', kraft: 0.095, schwaden: 7 },
  staub: true, // Staub im Schein der Lichter
  teilchen: 'asche',
};
