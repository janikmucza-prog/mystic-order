// Startmenü: zuerst die eigenen Figuren, für eine neue die Klassenwahl. Verbindet Halle, Tafel und Figurenliste.
import { klassen, WERTNAMEN, BAUMSTUFEN } from '../daten/klassen/verzeichnis.js';
import { figurenliste, alsAnhang } from '../spiel/klassenwahl.js';
import { ablage } from '../spiel/spielstand.js';
import { browserspeicher } from '../kern/speicher.js';
import { schlageGlocke } from './glocke.js';

const $ = (id) => document.getElementById(id);
const NAMEN = 'Vael,Orsina,Theck,Mirrow,Isolde,Karn,Yselt,Brannoc,Nevra,Oswin,Tamsel,Rhun,Edda,Corvan'.split(',');
const HOECHST = [35, 35, 35, 35, 65, 40];
const TOENE = [98, 147, 131, 165, 196, 220];
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

const speicher = browserspeicher();
const figuren = figurenliste(speicher);
let halle,
  ton = false,
  stand = { n: 0, baum: klassen.map(() => 0), name: '', hardcore: false };

const druecke = (el, an) => el.setAttribute('aria-pressed', an);

function baueTafel() {
  $('namen').innerHTML = klassen.map((k) => `<button>${k.name}</button>`).join('');
  $('werte').innerHTML = WERTNAMEN.map((w) => `<div><span>${w}</span><strong></strong><i></i></div>`).join('');
  $('werte').children[4].style.setProperty('--f', '#8e231c');
  $('werte').children[5].style.setProperty('--f', '#2d6970');
  $('reiter').innerHTML = '<button role="tab"></button>'.repeat(3);
}

function zeige() {
  const k = klassen[stand.n],
    b = stand.baum[stand.n];
  $('klasse').textContent = k.name;
  $('rolle').textContent = `${k.rolle}. ${k.anspruch}.`;
  $('herkunft').innerHTML = `${k.amt} <span>${k.geheimnis}</span>`;
  [...$('namen').children].forEach((el, i) => druecke(el, i === stand.n));
  [...$('werte').children].forEach((el, i) => {
    el.children[1].textContent = k.werte[i];
    el.children[2].style.setProperty('--w', `${(k.werte[i] / HOECHST[i]) * 100}%`);
  });
  [...$('reiter').children].forEach((el, i) => {
    el.textContent = k.baeume[i].name;
    el.setAttribute('aria-selected', i === b);
  });
  $('baum').innerHTML = `<p>${k.baeume[b].text}</p><ol>${k.baeume[b].faehigkeiten
    .map((f, i) => `<li><b title="ab Stufe ${BAUMSTUFEN[i]}">${BAUMSTUFEN[i]}</b>${f.name}</li>`)
    .join('')}</ol>`;
  druecke($('hardcore'), stand.hardcore);
  $('liste').textContent = `Figuren ${figuren.alle().length}/8`;
}

// Feine Bildkörnung über der Halle
function baueKorn() {
  const l = document.createElement('canvas'),
    g = l.getContext('2d');
  l.width = l.height = 180;
  const b = g.createImageData(180, 180);
  for (let i = 0; i < b.data.length; i += 4) {
    b.data[i] = b.data[i + 1] = b.data[i + 2] = Math.random() * 255;
    b.data[i + 3] = 17;
  }
  g.putImageData(b, 0, 0);
  $('korn').style.backgroundImage = `url(${l.toDataURL()})`;
}

const neuZeichnen = () => ruhig.matches && halle?.zeichne(0, true);

function waehle(n) {
  n = (n + klassen.length) % klassen.length;
  if (n !== stand.n) {
    stand.n = n;
    halle?.waehle(n);
    zeige();
    neuZeichnen();
  }
  if (ton) schlageGlocke(TOENE[n]);
}

// neue: gerade erweckte Figur, die der große Knopf direkt ins Spiel schickt
function oeffne(titel, text, neue) {
  $('ftitel').textContent = titel;
  $('ftext').textContent = text;
  $('fliste').replaceChildren(
    ...figuren.alle().map((f, platz) => {
      const li = document.createElement('li'),
        wer = document.createElement('div'),
        was = document.createElement('small'),
        weg = document.createElement('button');
      wer.textContent = f.name;
      const klasse = klassen.find((k) => k.id === f.klasse)?.name ?? '';
      was.textContent = `${klasse}, Stufe ${f.stufe}${f.hardcore ? ', Hardcore' : ''}${f.gefallen ? ', gefallen' : ''}`;
      wer.append(was);
      weg.textContent = 'Löschen';
      weg.onclick = () => {
        if (!weg.dataset.sicher) {
          weg.dataset.sicher = '1';
          weg.textContent = 'Wirklich?';
          return;
        }
        ablage(speicher, figuren.loesche(platz)?.id).loesche();
        zeige();
        zeigeListe();
      };
      const los = document.createElement('button');
      los.textContent = 'Spielen';
      los.onclick = () => starteSpiel(f);
      los.disabled = !!f.gefallen;
      li.append(wer, los, weg);
      return li;
    }),
  );
  $('spielen').hidden = !neue;
  $('spielen').textContent = neue ? `Mit ${neue.name} ins Spiel` : '';
  $('spielen').onclick = () => starteSpiel(neue);
  $('fzu').textContent = neue ? 'Noch eine Figur erwecken' : 'Neue Figur erwecken';
  $('fenster').classList.add('offen');
  $('fzu').focus();
}
const schliesse = () => $('fenster').classList.remove('offen');
const zeigeListe = () =>
  oeffne(
    'Deine Figuren',
    !figuren.alle().length
      ? 'Noch keine Figur erweckt.'
      : speicher
        ? 'Mit Stufe, Ausrüstung und Gold gespeichert in diesem Browser.'
        : 'Dieser Browser erlaubt kein Speichern. Die Figuren gehen beim Schließen verloren.',
  );

function erwecke(e) {
  e.preventDefault();
  const k = klassen[stand.n],
    { hardcore } = stand,
    name = $('name').value.trim();
  const fehler = figuren.erwecke({ name, klasse: k.id, hardcore });
  $('fehler').textContent = fehler;
  if (fehler) return;
  if (ton) schlageGlocke(65);
  $('name').blur();
  stand.name = $('name').value = '';
  stand.hardcore = false;
  zeige();
  oeffne(
    `${name} ist erwacht`,
    `${k.name}${hardcore ? ', Hardcore: Der Tod ist endgültig' : ''}`,
    figuren.alle().at(-1),
  );
}

// Das Spiel läuft als eigene Seite über der Halle und wird beim Schließen ganz beendet
function starteSpiel(figur) {
  schliesse();
  const seite = document.createElement('iframe');
  seite.title = 'Spiel';
  seite.src = `${$('spiel').dataset.seite}#${alsAnhang(figur)}`;
  seite.onload = () => seite.contentWindow?.focus();
  $('spiel').append(seite);
  $('spiel').hidden = false;
}
function beendeSpiel() {
  $('spiel').querySelector('iframe')?.remove();
  $('spiel').hidden = true;
  zeige(); // Stufe und Anzahl können sich geändert haben
}

function verdrahte() {
  [...$('namen').children].forEach((el, i) => (el.onclick = () => waehle(i)));
  [...$('reiter').children].forEach(
    (el, i) =>
      (el.onclick = () => {
        stand.baum[stand.n] = i;
        zeige();
      }),
  );
  $('hardcore').onclick = () => {
    stand.hardcore = !stand.hardcore;
    zeige();
  };
  $('ton').onclick = () => {
    ton = !ton;
    druecke($('ton'), ton);
    $('ton').textContent = ton ? 'Ton an' : 'Ton aus';
    if (ton) schlageGlocke(TOENE[stand.n]);
  };
  $('name').oninput = () => {
    stand.name = $('name').value;
    $('fehler').textContent = '';
  };
  $('zufall').onclick = () => {
    const andere = NAMEN.filter((n) => n !== stand.name);
    stand.name = $('name').value = andere[Math.floor(Math.random() * andere.length)];
    $('fehler').textContent = '';
  };
  $('liste').onclick = zeigeListe;
  $('fzu').onclick = schliesse;
  // Nur das Spiel selbst bittet um sein Ende: aus der Pause oder nach einem endgültigen Tod
  addEventListener('message', (e) => {
    if (e.data !== 'mystic-order-ende' || e.source !== $('spiel').querySelector('iframe')?.contentWindow) return;
    beendeSpiel();
    zeigeListe();
  });
  $('fenster').onclick = (e) => e.target === $('fenster') && schliesse();
  $('erwecken').onsubmit = erwecke;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') schliesse();
    if ($('fenster').classList.contains('offen') || e.target.id === 'name') return;
    if (e.key === 'ArrowRight') waehle(stand.n + 1);
    if (e.key === 'ArrowLeft') waehle(stand.n - 1);
  });
  let start = null;
  $('bild').onpointerdown = (e) => (start = e.clientX);
  $('bild').onpointerup = (e) => {
    if (start === null) return;
    const weg = e.clientX - start,
      r = $('bild').getBoundingClientRect();
    start = null;
    if (Math.abs(weg) > 60) return waehle(stand.n + (weg < 0 ? 1 : -1));
    const n = halle?.trifft((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) ?? -1;
    if (n >= 0) waehle(n);
  };
}

async function starteHalle() {
  try {
    const { baueHalle } = await import('../grafik/klassenhalle.js');
    const h = await baueHalle(
      $('bild'),
      klassen.map((k) => k.id),
      (n) => ($('laden').textContent = `Die Halle wird erleuchtet … ${n} von ${klassen.length}`),
    );
    halle = h;
    h.waehle(stand.n);
    new ResizeObserver(() => {
      h.passeAn();
      h.zeichne(performance.now() / 1000, ruhig.matches);
    }).observe($('halle'));
    h.passeAn();
    h.zeichne(0, true);
    $('laden').textContent = '';
    let zuletzt = 0;
    // 30 Bilder je Sekunde genügen und schonen den Akku
    requestAnimationFrame(function bild(t) {
      requestAnimationFrame(bild);
      if (ruhig.matches || !$('spiel').hidden || t - zuletzt < 30) return;
      zuletzt = t;
      h.zeichne(t / 1000);
    });
  } catch (e) {
    console.error(e);
    $('laden').textContent = 'Die Bilder der Halle konnten nicht geladen werden. Die Auswahl funktioniert trotzdem.';
  }
}

function starte(alt) {
  if (alt?.baum && klassen[alt.n]) stand = alt;
  $('name').value = stand.name;
  halle?.waehle(stand.n);
  zeige();
  neuZeichnen();
}

baueTafel();
baueKorn();
verdrahte();
starte();
// Nur in der Artefakt-Vorschau vorhanden: Eingaben überstehen dort eine neue Fassung
const hot = window.claude?.hot;
hot?.snapshot?.(() => stand);
hot?.ready ? hot.ready(starte) : starte(hot?.data);
if (figuren.alle().length) zeigeListe(); // wer schon eine Figur hat, wird nicht nach der Klasse gefragt
starteHalle();
