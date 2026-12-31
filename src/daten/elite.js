// Eigenschaften der Elite-Gegner. Neue Eigenschaft: hier eintragen, im Level unter elite nennen.
// tempo, schaden, panzer: Faktoren (panzer auf den erlittenen Schaden), bremst: Sekunden, die ein Treffer den Helden verlangsamt,
// saugt: verliert der Held ein Zehntel seines Lebens, heilt er sich dieses Vielfache eines Zehntels, rast: Faktor auf beides ab halbem Leben
export const ELITE = {
  flink: { name: 'Flink', farbe: '#8fd0ff', ton: '#a9c8e8', tempo: 1.45 },
  eisern: { name: 'Eisern', farbe: '#c9c2b0', ton: '#b9b6ae', panzer: 0.65 },
  kalt: { name: 'Eiskalt', farbe: '#7fb4ff', ton: '#8fb0e6', bremst: 1.2 },
  saugend: { name: 'Blutsauger', farbe: '#ff6a55', ton: '#e08a80', saugt: 0.2 },
  rasend: { name: 'Rasend', farbe: '#ff9a3c', ton: '#e8a878', rast: 1.4 },
};
