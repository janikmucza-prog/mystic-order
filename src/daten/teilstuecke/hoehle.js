// Teilstücke der Höhlen: Erde und Fels, nichts Gemauertes und kein Licht, das man nicht selbst mitbringt. Felder wie in gruft.js.
export const hoehle = {
  mund: { form: 'hoehle', r: [2.7, 3.2], gruppen: ['felsen', 'geroellfeld'] },
  weite: {
    form: 'hoehle',
    r: [5.5, 6.4],
    gruppen: ['tropfsteine', 'tropfsteine', 'felsen', 'tuempel', 'geroellfeld'],
    rudel: ['kobold', 6, 8],
  },
  bau: { form: 'hoehle', r: [3.2, 4], gruppen: ['koboldbau', 'gebeinfeld', 'felsen'], rudel: ['kobold', 5, 7] },
  tropfhalle: {
    form: 'hoehle',
    r: [4, 4.8],
    gruppen: ['tropfsteine', 'tropfsteine', 'tuempel', 'tuempel'],
    rudel: ['krustling', 6, 8],
  },
  knochengrube: {
    form: 'hoehle',
    r: [3, 3.7],
    gruppen: ['gebeinfeld', 'gebeinfeld', 'geroellfeld'],
    einzeln: ['brocken'],
  },
  nest: {
    form: 'hoehle',
    r: [3.4, 4.2],
    gruppen: ['gebeinfeld', 'felsen', 'tropfsteine'],
    einzeln: ['rippenspinne', 'rippenspinne', 'rippenspinne'],
  },
  // Die Enden: ein Loch in die Tiefe, und ganz unten der, der sich nie binden ließ
  schacht: { form: 'hoehle', r: [4.4, 5], gruppen: ['felsen', 'geroellfeld'], rudel: ['kobold', 5, 6] },
  hort: {
    form: 'hoehle',
    r: [5, 5.8],
    gruppen: ['gebeinfeld', 'gebeinfeld', 'tropfsteine', 'felsen'],
    rudel: ['skelett', 5, 6],
    schatz: 2,
  },
  // Sackgassen
  spalte: { form: 'hoehle', r: [1.4, 1.9], gruppen: ['geroellfeld'], schatz: 1 },
  winkel: { form: 'hoehle', r: [1.6, 2], gruppen: ['tuempel'], schatz: 1 },
  blindgang: { form: 'hoehle', r: [1.4, 1.8], gruppen: ['gebeinfeld'], beute: ['ring', 1] },
};
