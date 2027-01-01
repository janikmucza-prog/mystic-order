// Die erweckten Figuren als Gestalten in der Halle: antippen wählt aus, unten geht es ins Spiel, löschen nur nach Rückfrage.
import { klassen } from '../daten/klassen/verzeichnis.js';
import { el } from './bausteine.js';

const $ = (id) => document.getElementById(id);
const JE_REIHE = 4;

const klassenname = (f) => klassen.find((k) => k.id === f.klasse)?.name ?? '';
const beschreibe = (f) =>
  [klassenname(f), `Stufe ${f.stufe}`, f.hardcore && 'Hardcore', f.gefallen && 'gefallen'].filter(Boolean).join(', ');

// alle(): die Figuren, spiele(figur), loesche(figur), neu(): zur Klassenwahl
export function baueFigurenhalle({ alle, spiele, loesche, neu }) {
  let gewaehlt = null; // Kennung

  const figur = () => alle().find((f) => f.id === gewaehlt);

  function gestalt(f) {
    const b = el('button', `gestalt${f.hardcore ? ' hart' : ''}${f.gefallen ? ' gefallen' : ''}`);
    b.setAttribute('aria-label', `${f.name}, ${beschreibe(f)}`);
    b.setAttribute('aria-pressed', f.id === gewaehlt);
    const bild = el('img');
    bild.alt = '';
    bild.draggable = false;
    bild.src = `bilder/klassen/${f.klasse}.webp`;
    const schild = el('span', null, '<b></b><small></small>');
    schild.firstChild.textContent = f.name;
    schild.lastChild.textContent = f.gefallen ? 'gefallen' : `Stufe ${f.stufe}`;
    b.append(bild, schild);
    b.onclick = () => waehle(f.id);
    return b;
  }

  // Ab der fünften Figur stehen die ersten in einer zweiten Reihe dahinter
  function stelleAuf(figuren) {
    const hinten = figuren.length > JE_REIHE ? figuren.slice(0, JE_REIHE) : [];
    const reihen = [hinten, figuren.slice(hinten.length)].filter((r) => r.length);
    $('gestalten').replaceChildren(
      ...reihen.map((r) => {
        const reihe = el('div', r === hinten ? 'hinten' : 'vorn');
        reihe.append(...r.map(gestalt));
        return reihe;
      }),
    );
  }

  function waehle(id) {
    const figuren = alle();
    gewaehlt = figuren.some((f) => f.id === id) ? id : figuren.at(-1)?.id;
    stelleAuf(figuren);
    const f = figur();
    $('fname').textContent = f?.name ?? 'Die Halle ist leer';
    $('fwas').textContent = f ? beschreibe(f) : 'Erwecke deine erste Figur.';
    $('spielen').hidden = $('fweg').hidden = !f;
    $('spielen').disabled = !!f?.gefallen;
  }

  function frage() {
    const f = figur();
    $('fragetitel').textContent = `${f.name} löschen?`;
    $('fragetext').textContent =
      `${beschreibe(f)}. Ausrüstung, Gold und alle Fähigkeiten sind dann für immer fort. Das lässt sich nicht zurücknehmen.`;
    $('frage').hidden = false;
    $('behalten').focus();
  }

  const halle = {
    // id: welche Figur vorn steht, sonst die zuletzt gewählte
    zeige({ titel = 'Deine Figuren', text = '', id = gewaehlt } = {}) {
      $('ftitel').textContent = titel;
      $('ftext').textContent = text;
      $('frage').hidden = true;
      waehle(id);
      $('figuren').hidden = false;
    },
    schliesse: () => ($('figuren').hidden = true),
    istOffen: () => !$('figuren').hidden,
  };

  $('spielen').onclick = () => spiele(figur());
  $('neue').onclick = neu;
  $('fweg').onclick = frage;
  $('behalten').onclick = () => ($('frage').hidden = true);
  $('endgueltig').onclick = () => {
    loesche(figur());
    halle.zeige();
  };
  return halle;
}
