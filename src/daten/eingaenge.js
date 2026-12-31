// Eingänge und Ausgänge, durch die man hindurchgeht: Mäuler im Fels, Löcher in die Tiefe, gemauerte Gruftbögen.
// Schlüssel ist das Bild (bilder/objekte/). Es schaut nach links unten, mit spiegel: true am Ausgang nach rechts unten.
//   gross: Faktor auf die Größe des Bildes
//   steigt: Bildpunkte je Feld, um die es beim Hineingehen nach oben (oder mit Minus nach unten) geht
//   griff [halbe Breite, Höhe] der Öffnung in Bildpunkten, zum Antippen und Draufzeigen
//   sperrt [[hinein, quer, Halbmesser], ...]: wo Fels und Mauer stehen, in Feldern vom Ort des Ausgangs aus
//   wand: steht in der Wand eines Raums
const FELS = [
  [1.65, 0, 1.55],
  [1.1, -1.7, 1.05],
  [1.2, 1.75, 1.1],
  [0.9, -2.5, 0.7],
  [0.9, 2.5, 0.7],
];

export const EINGAENGE = {
  hoehlenmaul: { gross: 1.18, steigt: 0, griff: [72, 165], sperrt: FELS },
  stollenmaul: { gross: 1.18, steigt: 0, griff: [72, 165], sperrt: FELS },
  felsloch: {
    steigt: -30,
    griff: [84, 66],
    sperrt: [
      [1.1, 0, 1.15],
      [1.9, 0, 0.7],
    ],
  },
  hoehlenausgang: { steigt: 24, griff: [62, 130], sperrt: [], wand: true },
  gruftportal: {
    steigt: -27,
    griff: [70, 150],
    sperrt: [
      [1, 0, 0.95],
      [0.9, -0.9, 0.5],
      [0.9, 0.9, 0.5],
      [2.1, 0, 1.1],
      [2.2, -1.2, 0.9],
      [2.2, 1.2, 0.9],
      [3, 0, 1.5],
    ],
  },
  gruftaufgang: { steigt: 24, griff: [62, 130], sperrt: [], wand: true },
};
