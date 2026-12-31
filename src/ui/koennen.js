// Ansicht der Fähigkeitenbäume: drei Bäume, ihre Verbindungen und was jeder Punkt bringt. Regeln: spiel/koennen.js.
import { zustand } from '../spiel/zustand.js';
import { klassenname } from '../spiel/held.js';
import * as regeln from '../spiel/koennen.js';
import { angaben } from '../spiel/auskunft.js';
import { darfAuf, belege } from '../spiel/leiste.js';
import { karte } from '../spiel/karte.js';
import { BAUMSTUFEN } from '../daten/klassen/verzeichnis.js';
import { FAEHIGKEITEN } from '../daten/faehigkeiten.js';
import { el, knopf } from './bausteine.js';
import { male } from './symbole.js';
import { oeffne, schliesse, zeige, istOffen, kopfzeile } from './tafel.js';

const ART = { passiv: 'Wirkt immer', aura: 'Aura, nur eine zur Zeit' };
const { rang } = regeln;
let baum = 0;
let wahl = null; // id der gewählten Fähigkeit
let sicher = false; // beim Neuverteilen einmal nachgefragt

const waehle = (aenderung) => () => {
  sicher = false;
  aenderung();
  zeige();
};

function reiter() {
  const zeile = el('div', 'reiter');
  regeln.baeume().forEach((b, nr) => {
    const punkte = b.faehigkeiten.reduce((s, f) => s + rang(f.id), 0);
    const k = knopf(
      `${b.name} <small>${punkte}</small>`,
      'act' + (nr === baum ? ' on' : ''),
      waehle(() => {
        baum = nr;
        wahl = b.faehigkeiten[0].id;
      }),
    );
    zeile.append(k);
  });
  return zeile;
}

// Linien von jeder Voraussetzung zur Fähigkeit, hell, sobald sie erfüllt ist
function verbindungen(faehigkeiten) {
  const linien = faehigkeiten.flatMap((f, reihe) =>
    (f.braucht || []).map((id) => {
      const von = faehigkeiten.findIndex((o) => o.id === id);
      const [x0, x1] = [faehigkeiten[von].spalte * 100 + 50, f.spalte * 100 + 50];
      const [y0, y1] = [von * 100 + 50, reihe * 100 + 50];
      const knick = y1 - 50;
      return `<path class="${rang(id) ? 'an' : ''}" d="M${x0} ${y0}V${knick}H${x1}V${y1}"/>`;
    }),
  );
  return `<svg viewBox="0 0 300 600" preserveAspectRatio="none" aria-hidden="true">${linien.join('')}</svg>`;
}

function knoten(f, reihe) {
  const klasse = rang(f.id) ? ' gelernt' : regeln.hindernis(f.id) ? ' zu' : '';
  const b = knopf(
    '',
    'knoten' + klasse + (wahl === f.id ? ' on' : ''),
    waehle(() => (wahl = f.id)),
  );
  b.style.gridArea = `${reihe + 1} / ${f.spalte + 2}`;
  b.setAttribute('aria-label', `${f.name}, Rang ${rang(f.id)}`);
  const cv = el('canvas');
  cv.width = cv.height = 96;
  male(cv, f.id);
  b.append(cv, el('b', null, String(rang(f.id))));
  if (!regeln.hindernis(f.id)) b.append(el('i', null, '+'));
  return b;
}

function baumbild() {
  const { text, faehigkeiten } = regeln.baeume()[baum];
  const teil = el('section');
  const bild = el('div', 'baum', verbindungen(faehigkeiten));
  BAUMSTUFEN.forEach((stufe, reihe) => {
    const s = el('span', stufe > zustand.stufe ? 'zu' : '', `Stufe<br>${stufe}`);
    s.style.gridArea = `${reihe + 1} / 1`;
    bild.append(s);
  });
  bild.append(...faehigkeiten.map(knoten));
  teil.append(el('p', 'baumtext', text), bild);
  return teil;
}

const tafelZeilen = (zeilen) => zeilen.map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join('');

function raenge(f) {
  const r = rang(f.id);
  const teile = [];
  if (r) teile.push(`<h4>Rang ${r}</h4>${tafelZeilen(angaben(f, r))}`);
  if (r < regeln.HOECHSTRANG)
    teile.push(`<h4>${r ? 'Nächster Rang' : 'Mit dem ersten Punkt'}</h4>${tafelZeilen(angaben(f, r + 1))}`);
  return el('div', 'raenge', teile.map((t) => `<div>${t}</div>`).join(''));
}

// Wer diese Fähigkeit stärkt und wen sie stärkt
function zusammenhang(f) {
  const zeilen = [];
  const hilfe = Object.entries(f.hilfe || {});
  if (f.braucht) zeilen.push(`Braucht: ${f.braucht.map((id) => FAEHIGKEITEN[id].name).join(' und ')}`);
  for (const [id, p] of hilfe) {
    const jetzt = rang(id) ? `, jetzt +${rang(id) * p} %` : '';
    zeilen.push(`<em>${FAEHIGKEITEN[id].name} stärkt sie: +${p} % je Punkt${jetzt}</em>`);
  }
  for (const [g, p] of regeln.staerkt(f.id)) zeilen.push(`Stärkt ${g.name}: +${p} % je Punkt`);
  return el('p', 'zusammenhang', zeilen.join('<br>'));
}

function platzwahl(f) {
  const zeile = el('div', 'plaetze', '<span>Auf die Leiste:</span>');
  for (let nr = 0; nr < regeln.PLAETZE_LEISTE; nr++) {
    const k = knopf(nr ? String(nr + 1) : 'Angriff', 'act', () => belege(nr, f.id));
    k.disabled = !darfAuf(nr, f);
    k.setAttribute('aria-pressed', zustand.belegung[nr] === f.id);
    zeile.append(k);
  }
  return zeile;
}

function auskunft() {
  const f = FAEHIGKEITEN[wahl];
  const teil = el('section', 'info koennen');
  const grund = regeln.hindernis(f.id);
  const lernen = knopf('Punkt setzen', 'act lernen', () => regeln.lerne(f.id));
  lernen.disabled = !!grund;
  teil.append(el('h3', null, f.name));
  if (ART[f.art]) teil.append(el('small', null, ART[f.art]));
  teil.append(el('p', null, f.text), lernen);
  if (grund) teil.append(el('p', 'grund', grund));
  if (rang(f.id) && f.art !== 'passiv') teil.append(platzwahl(f));
  teil.append(raenge(f), zusammenhang(f));
  return teil;
}

function neuVerteilen() {
  const preis = regeln.umlernpreis();
  const zeile = el('div', 'umlernen');
  if (!karte.sicher) {
    zeile.append(el('p', 'hinweis', `In Pfahlheim kannst du alle Punkte für ${preis} Gold neu verteilen.`));
    return zeile;
  }
  const k = knopf(sicher ? `Wirklich alles neu? ${preis} Gold` : `Punkte neu verteilen (${preis} Gold)`, 'act', () => {
    if (sicher) regeln.lerneUm();
    sicher = !sicher;
    zeige();
  });
  k.disabled = !regeln.kannUmlernen();
  zeile.append(k);
  return zeile;
}

function ansicht() {
  const spalten = el('div', 'cols');
  spalten.append(baumbild(), auskunft());
  const kopf = kopfzeile(`Fähigkeiten · ${klassenname()} · Stufe ${zustand.stufe}`);
  kopf.children[1].textContent = `Freie Punkte: ${zustand.koennenpunkte}`;
  return [kopf, reiter(), spalten, neuVerteilen()];
}

const knopfOben = document.getElementById('koennen');

// Der Knopf leuchtet, solange Punkte frei sind
export const aktualisiereKoennen = () => knopfOben.classList.toggle('frei', zustand.koennenpunkte > 0);

export function starteKoennen() {
  knopfOben.hidden = !zustand.klasse;
  knopfOben.onclick = () => {
    if (istOffen()) return schliesse();
    if (zustand.tot) return;
    wahl ||= regeln.baeume()[baum].faehigkeiten[0].id;
    sicher = false;
    oeffne(ansicht);
  };
  aktualisiereKoennen();
}
