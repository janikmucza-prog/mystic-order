// Salzmarsch: Grasinseln in schwarzen Tümpeln, Schilf und treibender Dunst.
export const marsch = {
  boden: 'boden-marsch',
  insel: { weich: true, dicke: 9, rand: 'rgba(10,12,9,.8)' },
  tiefe: { textur: 'sole', ton: '#5d6f70', tempo: 5 },
  saum: { hinten: ['schilf', 'schilf', 'dornen', 'baum-1'], vorn: ['schilf'], dichte: 0.42 },
  flecken: ['pfuetze', 'dunkel', 'salz'],
  dunkel: 'rgba(8,13,15,.84)',
  glut: '255,140,50',
  nebel: { farbe: '150,172,166', kraft: 0.15 },
};
