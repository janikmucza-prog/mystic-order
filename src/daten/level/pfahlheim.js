// Pfahlheim: letzte Siedlung der Salzmarsch. Bohlenplätze über schwarzem Wasser, in der Mitte der versalzene Brunnen.
export const pfahlheim = {
  name: 'Pfahlheim',
  thema: 'dorf',
  sicher: true,
  groesse: 27,
  start: [12.4, 15.6],
  wegstein: [16.4, 13.4],
  portal: { ort: [10.4, 10.6], an: [11.8, 11.9] },
  ruhe: [10, 16.3],
  raeume: [
    [9, 9, 9, 8], // Dorfplatz
    [2, 9, 5, 6], // Heilerin
    [20, 8, 5, 5], // Schmiede
    [9, 20, 7, 3], // Anleger
    [20, 16, 4, 4], // Tor zur Marsch
  ],
  wege: [
    [2, [6.5, 12], [9.5, 12]],
    [2, [17.5, 11], [20.5, 11]],
    [2, [12, 16.5], [12, 20.5]],
    [2, [17.5, 15], [22, 15], [22, 16.5]],
  ],
  fackeln: [
    [9, 13],
    [17, 16],
  ],
  objekte: [
    [13.6, 12.6, 'salzbrunnen', 1.1],
    [4, 10.4, 'marktstand', 1.1],
    [21.9, 9.4, 'esse', 1.2],
    [2.9, 13.6, 'fischgestell', 0.8],
    [24.3, 12.2, 'fass'],
    [20.6, 12.3, 'fass'],
    [9.7, 21.2, 'reuse'],
    [10.4, 22.4, 'fass'],
    [9.6, 9.7, 'laterne'],
    [15.2, 9.5, 'lichtleine'],
    [17.4, 10.2, 'windlicht'],
    [6.4, 9.5, 'windlicht'],
    [6.6, 14.4, 'haengelaterne'],
    [9.4, 20.4, 'haengelaterne'],
    [15.5, 20.4, 'windlicht'],
    [23.4, 16.4, 'laterne'],
    [20.4, 8.5, 'kerzenreihe'],
    [20.5, 16.5, 'kreuze'],
  ],
  kulisse: [
    [13.2, 6.7, 'langhaus'],
    [5, 5.6, 'pfahlhaus'],
    [20.5, 4.6, 'pfahlhaus'],
    [5.4, 18.4, 'pfahlhaus'],
    [25.5, 5, 'mast'],
    [13, 24.2, 'faehrboot'],
    [18.3, 20.5, 'wrack'],
    [7.6, 17.2, 'treibgut'],
    [19.2, 13.6, 'algen'],
    [17.4, 24.6, 'algen'],
    [8.2, 7.6, 'algen'],
    [24.6, 21.4, 'treibgut'],
  ],
  leute: [
    [5.7, 11, 'heilerin'],
    [23, 11, 'schmied'],
    [14.4, 21.8, 'faehrmann'],
    [16.2, 9.8, 'truhe'],
  ],
  gegner: [],
  beute: [],
  ausgaenge: [{ ort: [21.9, 19.2], nach: 'brackwiesen', an: [7, 8], bild: 'wegweiser' }],
};
