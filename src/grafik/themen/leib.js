// Im Leib der Lauge: Stege aus Fleisch zwischen Rippen, darunter dunkles Blut.
export const leib = {
  boden: 'boden-leib',
  dazu: [{ textur: 'boden-strand', anteil: 0.4, ton: '#8a2a26' }],
  insel: { weich: true, dicke: 34, rand: 'rgba(26,3,6,.74)' },
  tiefe: { textur: 'sole', ton: '#5c0d0c', tempo: 6, rot: true },
  saum: { hinten: ['rippe-1', 'rippe-1', 'rippe-2'], vorn: ['dorn'], dichte: 0.17 },
  flecken: ['blut', 'dunkel'],
  dunkel: 'rgba(7,1,3,.95)',
  glut: '255,80,30',
  nebel: { farbe: '150,40,35', kraft: 0.1 },
  teilchen: 'glut',
};
