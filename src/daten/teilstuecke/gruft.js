// Teilstücke der Aschegruft: Räume, aus denen bei jedem Spiel eine neue Gruft zusammengesetzt wird (spiel/hoehle/).
// Felder: form ('hoehle': unregelmäßig aus dem Fels, 'kammer': gemauert mit Nischen, eine Ecke eingestürzt), r (halbe Größe, von bis),
//   gruppen [name, ...] (Dekogruppen, daten/teilstuecke/gruppen.js), rudel [art, anzahl von bis], einzeln [art],
//   schatz (Güte der Schatztruhe), beute [art, seltenheit]. Leere Flächen sind Absicht: nicht jedes Stück hat Gruppen.
export const gruft = {
  vorhalle: { form: 'kammer', r: [2.9, 3.3], gruppen: ['lagerrest', 'aschewehe', 'wandlicht'] },
  // Weit und fast leer: hier ist das Gewölbe in eine Höhle darunter gebrochen, Licht fällt nur durch den Riss in der Decke
  einbruch: {
    form: 'hoehle',
    r: [5.2, 6],
    gruppen: ['deckenriss', 'einsturz', 'aschewehe', 'aschewehe'],
    rudel: ['skelett', 6, 8],
  },
  wachstube: { form: 'kammer', r: [3.4, 4], gruppen: ['lager', 'gebeinfeld', 'wandlicht'], rudel: ['kobold', 6, 8] },
  pilzkeller: { form: 'kammer', r: [2.8, 3.4], gruppen: ['einsturz', 'pilzbeet', 'pilzbeet', 'tuempel'] },
  brandkammer: {
    form: 'kammer',
    r: [3, 3.7],
    gruppen: ['glutspalte', 'glutspalte', 'aschewehe', 'einsturz'],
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
  // Das Ende der Gruft: hier wartet der Elite-Gegner mit seinem Schatz
  herrengruft: {
    form: 'kammer',
    r: [4.2, 4.8],
    gruppen: ['einsturz', 'grabreihe', 'grablicht', 'schaedelecke', 'wandlicht', 'wandlicht', 'feuerschale'],
    rudel: ['skelett', 5, 6],
    schatz: 2,
  },
  // Sackgassen
  nische: { form: 'kammer', r: [1.9, 2.2], gruppen: ['pilzbeet'], schatz: 1 },
  versteck: { form: 'kammer', r: [1.9, 2.3], gruppen: ['lagerrest'], schatz: 1 },
  sackgasse: { form: 'kammer', r: [1.9, 2.2], gruppen: ['gebeinfeld'], beute: ['ring', 1] },
};
