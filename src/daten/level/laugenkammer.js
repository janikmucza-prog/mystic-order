// Kammer der Lauge: die Arena, in der Mutter Lauge gebunden liegt.
export const laugenkammer = {
  name: 'Kammer der Lauge',
  thema: 'stollen',
  groesse: 18,
  start: [4.5, 8.5],
  raeume: [
    [3, 4, 12, 10],
    [5, 2, 8, 14],
  ],
  bloecke: [
    [6, 5],
    [12, 5],
    [6, 12],
    [12, 12],
  ],
  fackeln: [
    [5, 2],
    [12, 2],
    [3, 4],
    [14, 4],
    [3, 13],
    [14, 13],
  ],
  objekte: [
    [8, 3, 'salzhaufen'],
    [10.6, 2.8, 'salzhaufen'],
    [13.8, 9.8, 'siegelstein'],
    [13.8, 6.4, 'siegelstein'],
    [9.2, 14.9, 'siegelstein'],
  ],
  gegner: [[10.5, 8.5, 'mutterlauge']],
  beute: [],
  ausgaenge: [{ ort: [3.6, 5.6], nach: 'salzstollen', an: [21.5, 20.5] }],
};
