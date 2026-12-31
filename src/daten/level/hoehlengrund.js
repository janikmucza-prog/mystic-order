// Grund der Höhle: die zweite Ebene unter der Höhle des Ungebundenen. Am Ende wartet, wem sie den Namen verdankt.
import { hoehle as teile } from '../teilstuecke/hoehle.js';

export const hoehlengrund = {
  name: 'Grund der Höhle',
  thema: 'hoehle',
  grad: 2,
  bauplan: {
    groesse: 40,
    teile,
    gaenge: [0.8, 1.25],
    anfang: 'mund',
    ende: 'hort',
    raeume: ['weite', 'nest', 'tropfhalle', 'knochengrube', 'nest'],
    sackgassen: ['spalte', 'winkel'],
    schleifen: 1,
    elite: ['brocken', 'eisern', 'Der Ungebundene'],
    ausgang: { nach: 'hoehle', bild: 'hoehlenausgang' },
  },
};
