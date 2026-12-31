// Reusenwald: tote Bäume mit Gehängten, grüne Laternen, fast kein Himmel.
export const wald = {
  boden: 'boden-wald',
  dazu: [{ textur: 'boden-marsch', anteil: 0.45, ton: '#a8b8a0' }],
  umland: 0.62,
  insel: { weich: true, dicke: 0 },
  saum: {
    hinten: ['baum-1', 'baum-2', 'baum-3', 'baum-2', 'dornen'],
    vorn: ['dornen', 'dornen', 'schilf'],
    dichte: 0.62,
    weit: 2,
  },
  flecken: ['dunkel', 'knochen', 'pfuetze'],
  dunkel: 'rgba(4,8,6,.94)',
  glut: '110,235,130',
  nebel: { farbe: '95,130,100', kraft: 0.17 },
  teilchen: 'sporen',
};
