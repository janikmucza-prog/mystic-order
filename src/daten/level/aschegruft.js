// Aschegruft: gemauerte Grabkammern unter den Brackwiesen, an einer Stelle ist das Gewölbe eingebrochen. Wird bei jedem Spiel neu aus Teilstücken gebaut.
import { gruft } from '../teilstuecke/gruft.js';

export const aschegruft = {
  name: 'Aschegruft',
  thema: 'gruft',
  grad: 2,
  bauplan: {
    groesse: 42,
    teile: gruft,
    gaenge: 'gemauert',
    anfang: 'vorhalle',
    ende: 'herrengruft',
    raeume: ['einbruch', 'wachstube', 'grabkammer', 'grabkammer', 'gebeinhaus', 'pilzkeller', 'brandkammer', 'andacht'],
    sackgassen: ['nische', 'versteck', 'sackgasse'],
    schleifen: 3,
    elite: ['brocken', 'rasend', 'Morr der Erstbegrabene'],
    ausgang: { nach: 'brackwiesen', bild: 'gruftaufgang' },
  },
};
