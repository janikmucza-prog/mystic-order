// Höhle: feuchte Erde zwischen rohen Felswänden. Hell ist nur, was der Held beleuchtet, und die Öffnung nach draußen.
export const hoehle = {
  boden: 'boden-hoehle',
  dazu: [
    { textur: 'boden-stollen', anteil: 0.3, ton: '#a08f80' },
    { textur: 'boden-marsch', anteil: 0.12, ton: '#7d6f62' },
  ],
  mauer: 'mauer-fels',
  felsig: true,
  mauerhoehe: 112,
  flecken: ['geroell', 'dunkel', 'riss'],
  dunkel: 'rgba(2,2,3,.985)',
  heldlicht: 300,
  glut: '255,150,70',
  nebel: { farbe: '120,105,90', kraft: 0.03, schwaden: 4 },
};
