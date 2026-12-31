// Höhle des Ungebundenen: die erste Höhle, im Fels über den Brackwiesen. Weite Räume und enge Gänge, hinten geht es tiefer.
import { hoehle as teile } from '../teilstuecke/hoehle.js';

export const hoehle = {
  name: 'Höhle des Ungebundenen',
  thema: 'hoehle',
  grad: 1,
  bauplan: {
    groesse: 40,
    teile,
    gaenge: [0.8, 1.25],
    anfang: 'mund',
    ende: 'schacht',
    raeume: ['weite', 'bau', 'tropfhalle', 'knochengrube', 'bau'],
    sackgassen: ['spalte', 'blindgang'],
    schleifen: 1,
    elite: ['kobold', 'flink', 'Ziska Aschezahn'],
    ausgang: { nach: 'brackwiesen', bild: 'hoehlenausgang' },
    abstieg: { nach: 'hoehlengrund', bild: 'felsloch' },
  },
};
