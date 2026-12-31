// Salzstollen: heller Salzstaub auf dunklem Fels, kaltes Licht.
export const stollen = {
  boden: 'boden-stollen',
  dazu: [
    { textur: 'boden-kruste', anteil: 0.35, ton: '#b8bcc4' },
    { textur: 'boden-strand', anteil: 0.35 },
  ],
  mauer: 'mauer-stollen',
  felsig: true,
  mauerhoehe: 104,
  flecken: ['geroell', 'salz', 'riss', 'dunkel'],
  dunkel: 'rgba(4,6,10,.93)',
  glut: '255,150,60',
  nebel: { farbe: '170,185,200', kraft: 0.06 },
};
