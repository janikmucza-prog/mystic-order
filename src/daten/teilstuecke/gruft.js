// Teilstücke der Aschegruft: Räume, aus denen bei jedem Spiel eine neue Höhle zusammengesetzt wird (spiel/hoehle/).
// Felder: form ('hoehle': unregelmäßig aus dem Fels, 'kammer': gemauert mit Nischen und Einsturz), r (halbe Größe, von bis),
//   gruppen [name, ...] (Dekogruppen, daten/teilstuecke/gruppen.js), rudel [art, anzahl von bis], einzeln [art],
//   schatz (Güte der Schatztruhe), beute [art, seltenheit]. Leere Flächen sind Absicht: nicht jedes Stück hat Gruppen.
export const gruft = {
  eingang: { form: 'hoehle', r: [2.7, 3.2], gruppen: ['lagerrest', 'aschewehe'] },
  // Weite, fast leere Höhle: Licht fällt nur durch den Riss in der Decke
  halle: {
    form: 'hoehle',
    r: [5.4, 6.2],
    gruppen: ['deckenriss', 'tropfsteine', 'aschewehe', 'aschewehe'],
    rudel: ['skelett', 6, 8],
  },
  lager: { form: 'hoehle', r: [3.2, 3.9], gruppen: ['lager', 'gebeinfeld'], rudel: ['kobold', 6, 8] },
  pilzgrotte: { form: 'hoehle', r: [2.8, 3.4], gruppen: ['pilzbeet', 'pilzbeet', 'tuempel'] },
  glutgrotte: {
    form: 'hoehle',
    r: [3, 3.7],
    gruppen: ['glutspalte', 'glutspalte', 'aschewehe', 'tropfsteine'],
    einzeln: ['brocken'],
  },
  grabkammer: {
    form: 'kammer',
    r: [3.4, 4.2],
    gruppen: ['einsturz', 'grabreihe', 'netzecke', 'wandlicht', 'wandlicht'],
    rudel: ['skelett', 5, 6],
  },
  gebeinhaus: { form: 'kammer', r: [2.8, 3.4], gruppen: ['einsturz', 'schaedelecke', 'gebeinfeld', 'wandlicht'] },
  andacht: {
    form: 'kammer',
    r: [2.9, 3.5],
    gruppen: ['einsturz', 'kerzenkreis', 'netzecke', 'wandlicht'],
    einzeln: ['skelett', 'skelett'],
    beute: ['amulett', 1],
  },
  // Das Ende der Höhle: hier wartet der Elite-Gegner mit seinem Schatz
  herrengruft: {
    form: 'kammer',
    r: [4.2, 4.8],
    gruppen: ['einsturz', 'grabreihe', 'grablicht', 'schaedelecke', 'wandlicht', 'wandlicht', 'feuerschale'],
    rudel: ['skelett', 5, 6],
    schatz: 2,
  },
  // Sackgassen
  nische: { form: 'hoehle', r: [1.5, 1.9], gruppen: ['pilzbeet'], schatz: 1 },
  versteck: { form: 'hoehle', r: [1.6, 2], gruppen: ['lagerrest'], schatz: 1 },
  sackgasse: { form: 'hoehle', r: [1.4, 1.8], gruppen: ['gebeinfeld'], beute: ['ring', 1] },
};
