// Leuchtturmkeller: Mauerringe über bodenloser Schwärze, nur das Feuer in der Mitte leuchtet weit.
export const turm = {
  boden: 'boden-halle',
  dazu: [
    { textur: 'boden-stollen', anteil: 0.4, ton: '#a8a8b0' },
    { textur: 'boden-strand', anteil: 0.3 },
  ],
  insel: { weich: false, dicke: 46, rand: 'rgba(6,7,9,.78)' },
  tiefe: { textur: 'sole', ton: '#1b2226', tempo: 4 },
  flecken: ['geroell', 'dunkel', 'riss', 'blut'],
  dunkel: 'rgba(2,3,6,.965)',
  heldlicht: 235,
  glut: '255,190,110',
  nebel: { farbe: '90,100,120', kraft: 0.07 },
  teilchen: 'staub',
};
