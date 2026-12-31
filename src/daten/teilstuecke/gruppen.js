// Dekogruppen: was zusammengehört, steht beisammen und erzählt etwas. Gesetzt werden sie von spiel/hoehle/einrichtung.js.
// anker: 'frei', 'mitte', 'wand' (hintere, sichtbare Wand), 'ecke' (zwischen zwei gemauerten Wänden), 'einsturz' (eingebrochene Kammerecke)
// dinge [bild, anzahl von bis, umkreis], sperren den Weg, wenn SPERRT einen Radius nennt. reihe: Abstand, steht dann in einer Reihe.
// spuren [name (grafik/flecken.js oder LEUCHTEN), anzahl von bis, umkreis]
export const SPERRT = {
  sarg: 0.7,
  'sarg-gestuerzt': 0.7,
  'schutt-1': 0.6,
  'schutt-3': 0.9,
  'tropfstein-1': 0.5,
  lagerfeuer: 0.5,
  altar: 0.7,
  fackel: 0.4,
  'felsbrocken-1': 0.7,
  'felsbrocken-2': 0.5,
};

export const GRUPPEN = {
  lager: {
    anker: 'mitte',
    dinge: [
      ['lagerfeuer', 1, 1, 0],
      ['lagerstatt', 2, 3, 1.9],
      ['fass', 1, 2, 2.6],
      ['gebeine', 1, 1, 1.7],
    ],
    spuren: [
      ['blut', 2, 3, 2.4],
      ['knochen', 2, 3, 2.2],
    ],
  },
  lagerrest: {
    anker: 'frei',
    dinge: [
      ['lagerstatt', 1, 1, 0],
      ['fass', 1, 1, 1.2],
      ['kerzenreihe', 1, 1, 1],
    ],
    spuren: [['blut', 1, 1, 0.8]],
  },
  einsturz: {
    anker: 'einsturz',
    dinge: [
      ['schutt-3', 1, 1, 0],
      ['schutt-1', 1, 1, 1.4],
      ['schutt-2', 1, 2, 2],
    ],
    spuren: [
      ['geroell', 3, 4, 1.8],
      ['aschehaufen', 1, 1, 1.4],
    ],
  },
  grabreihe: {
    anker: 'mitte',
    reihe: 1.55,
    dinge: [
      ['sarg', 2, 3, 0],
      ['sarg-gestuerzt', 1, 1, 2.6],
      ['kerzenreihe', 0, 1, 1.8],
    ],
    spuren: [
      ['schimmel', 2, 3, 2.2],
      ['knochen', 1, 1, 2],
    ],
  },
  grablicht: { anker: 'mitte', dinge: [], spuren: [['deckenriss', 1, 1, 0]] },
  netzecke: {
    anker: 'ecke',
    dinge: [
      ['urnen', 1, 1, 1.1],
      ['kerzenreihe', 1, 1, 1.5],
    ],
    fest: 'netz',
    spuren: [['schimmel', 1, 2, 1]],
  },
  schaedelecke: {
    anker: 'ecke',
    dinge: [
      ['schaedelhaufen', 1, 2, 1.2],
      ['kerzen', 1, 1, 1.4],
    ],
    fest: 'netz',
    spuren: [['knochen', 1, 2, 1.4]],
  },
  kerzenkreis: {
    anker: 'mitte',
    dinge: [
      ['altar', 1, 1, 0],
      ['kerzenreihe', 2, 3, 1.7],
      ['schaedelhaufen', 1, 1, 1.9],
    ],
    spuren: [['blut', 2, 2, 0.9]],
  },
  wandlicht: { anker: 'wand', dinge: [], fest: 'wandfackel', spuren: [] },
  feuerschale: { anker: 'frei', dinge: [['fackel', 1, 1, 0]], spuren: [['aschehaufen', 1, 1, 0.6]] },
  pilzbeet: {
    anker: 'wand',
    dinge: [['pilze', 2, 3, 1.1]],
    spuren: [
      ['schimmel', 2, 3, 1.2],
      ['pfuetze', 0, 1, 1.2],
    ],
  },
  tuempel: { anker: 'frei', dinge: [], spuren: [['pfuetze', 2, 3, 0.9]] },
  gebeinfeld: {
    anker: 'frei',
    dinge: [['gebeine', 1, 2, 1]],
    spuren: [
      ['knochen', 2, 3, 1.3],
      ['blut', 1, 2, 1.2],
    ],
  },
  tropfsteine: {
    anker: 'wand',
    dinge: [
      ['tropfstein-1', 1, 2, 1.1],
      ['tropfstein-2', 1, 2, 1.4],
    ],
    spuren: [
      ['geroell', 1, 2, 1.3],
      ['pfuetze', 0, 1, 1],
    ],
  },
  felsen: {
    anker: 'wand',
    dinge: [
      ['felsbrocken-1', 1, 2, 1.2],
      ['felsbrocken-2', 1, 2, 1.6],
    ],
    spuren: [['geroell', 2, 3, 1.6]],
  },
  geroellfeld: { anker: 'frei', dinge: [['felsbrocken-2', 0, 1, 0.8]], spuren: [['geroell', 3, 5, 1.8]] },
  koboldbau: {
    anker: 'mitte',
    dinge: [
      ['lagerstatt', 2, 3, 1.7],
      ['gebeine', 1, 1, 1.4],
      ['fass', 1, 1, 2.2],
    ],
    spuren: [
      ['knochen', 2, 3, 2],
      ['blut', 1, 2, 1.6],
    ],
  },
  deckenriss: {
    anker: 'mitte',
    dinge: [
      ['schutt-1', 1, 1, 1.2],
      ['schutt-2', 1, 1, 1.6],
    ],
    spuren: [
      ['deckenriss', 1, 1, 0],
      ['pfuetze', 1, 2, 1],
      ['schimmel', 1, 2, 1.6],
    ],
  },
  glutspalte: {
    anker: 'frei',
    dinge: [],
    spuren: [
      ['glutriss', 1, 1, 0],
      ['aschehaufen', 1, 2, 1.4],
    ],
  },
  aschewehe: { anker: 'frei', dinge: [], spuren: [['aschehaufen', 2, 4, 1.5]] },
};
