// Aschegruft: Höhle unter den Brackwiesen mit eingebrochenen Grabkammern. Wird bei jedem Spiel neu aus Teilstücken gebaut.
import { gruft } from '../teilstuecke/gruft.js';

export const aschegruft = {
  name: 'Aschegruft',
  thema: 'gruft',
  grad: 2,
  bauplan: {
    groesse: 42,
    teile: gruft,
    anfang: 'eingang',
    ende: 'herrengruft',
    raeume: ['halle', 'lager', 'grabkammer', 'grabkammer', 'gebeinhaus', 'pilzgrotte', 'glutgrotte', 'andacht'],
    sackgassen: ['nische', 'versteck', 'sackgasse'],
    schleifen: 3,
    elite: ['brocken', 'rasend', 'Morr der Erstbegrabene'],
    ausgang: { nach: 'brackwiesen', an: [9, 26.5] },
  },
};
