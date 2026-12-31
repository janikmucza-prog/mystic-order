// Krustenpfad: weiße Salzschollen auf leuchtender Sole, kalter Salzstaub in der Luft.
export const kruste = {
  boden: 'boden-kruste',
  dazu: [{ textur: 'boden-stollen', anteil: 0.42 }],
  insel: { weich: true, dicke: 20, rand: 'rgba(12,34,34,.72)' },
  tiefe: { textur: 'sole', ton: '#ffffff', tempo: 9 },
  saum: { hinten: ['salznadel', 'salzhaufen'], vorn: ['salzhaufen'], dichte: 0.1 },
  steg: 'rgba(20,120,108,.4)',
  flecken: ['riss', 'dunkel'],
  dunkel: 'rgba(3,12,16,.86)',
  glut: '120,230,205',
  nebel: { farbe: '150,200,195', kraft: 0.08 },
  teilchen: 'staub',
};
