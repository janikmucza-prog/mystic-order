// Wrackfeld: schwarzer Sand, schwarzes Meer, Regen und Gewitter.
export const strand = {
  boden: 'boden-strand',
  dazu: [
    { textur: 'boden-marsch', anteil: 0.38, ton: '#98a0a8' },
    { textur: 'boden-stollen', anteil: 0.28, ton: '#a0a4b0' },
  ],
  insel: { weich: true, dicke: 5, rand: 'rgba(96,112,118,.34)' },
  tiefe: { textur: 'sole', ton: '#52606e', tempo: 16 },
  saum: { hinten: ['fass', 'salzhaufen'], vorn: ['fass'], dichte: 0.05 },
  flecken: ['geroell', 'pfuetze', 'knochen', 'dunkel'],
  dunkel: 'rgba(5,8,14,.91)',
  glut: '255,140,60',
  nebel: { farbe: '110,125,145', kraft: 0.1 },
  teilchen: 'regen',
};
