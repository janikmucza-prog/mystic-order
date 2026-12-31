// Siedlung: Bohlenstege über schwarzem Wasser, warmes Licht aus Fenstern und Feuerschalen.
export const dorf = {
  boden: 'boden-planken',
  bohlen: true,
  insel: { weich: false, dicke: 14, rand: 'rgba(14,11,8,.86)' },
  tiefe: { textur: 'sole', ton: '#5d6f70', tempo: 4 },
  saum: { hinten: ['pfahl', 'schilf', 'schilf', 'algen'], vorn: ['pfahl', 'algen', 'schilf', 'algen'], dichte: 0.32 },
  flecken: ['dunkel', 'salz'],
  dunkel: 'rgba(9,12,15,.7)',
  heldlicht: 340,
  glut: '255,150,60',
  wasser: { flecken: ['2,8,12', '20,74,66', '3,12,18', '34,70,40'] },
  wassernebel: { farbe: '150,186,184', kraft: 0.24, schwaden: 9 },
  gluehwuermchen: 60,
  nebel: { farbe: '150,172,166', kraft: 0.13, schwaden: 5 },
};
