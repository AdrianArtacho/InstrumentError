import { getInstrument } from './instruments.js';
import { entryPitch, formatEntryKey } from './engine.js?v=1.5.0';
import { mountEntryStaff } from './entry-staff.js?v=1.10.0';
import { mountHarmonicScore } from './harmonic-score.js?v=1.10.0';
import { HARMONIC_INSTRUMENT_IDS, gradeHarmonicEntry, harmonicCards } from './harmonics.js?v=1.10.0';
import { createMasteryDeck } from './mastery-deck.js?v=1.8.0';
import { loadState } from './session.js?v=1.3.0';
import { createExerciseMenu } from './exercise-menu.js?v=1.11.0';
import { createFullscreenControl, fullscreenOffered } from './fullscreen-control.js?v=1.9.1';

const COPY = {
  de: {
    back: '← Fehler erkennen', eyebrow: 'KÜNSTLICHE FLAGEOLETTS · STREICHER', modes: 'Übung',
    judge: 'Klangton prüfen', set: 'Klangton setzen',
    judgePrompt: 'Passt der angegebene Klangton zu diesem Griff auf einer Saite?',
    setPrompt: 'Welcher Ton klingt bei diesem Griff auf einer Saite?',
    grip: 'Spielnotation', written: 'NOTIERT', sound: 'Klangton',
    proposed: 'ANGEGEBEN · KLINGEND', entered: 'DEINE EINGABE · KLINGEND', solution: 'LÖSUNG · KLINGEND',
    judgeHelp: 'K = Stimmt · F = Stimmt nicht · Enter = prüfen / weiter.',
    setHelp: 'Klicke ins rechte System oder nutze ↑ / ↓ für die Tonhöhe und ← / → für das Vorzeichen. Enter prüft.',
    judgeStart: 'Entscheide, ob der angegebene Klangton stimmt.',
    setStart: 'Setze den klingenden Ton ins rechte System.',
    fallback: 'Keine Streicher in der Linkauswahl. Hier übst du mit allen vier Streichinstrumenten.',
    stop: 'Fest greifen', touch: 'Leicht berühren', partial: 'Teilton', ordinal: n => n + '.',
    string: (n, open) => `Saite ${n} · ${open}`,
    yes: 'Stimmt', no: 'Stimmt nicht', correct: 'Richtig.', incorrect: 'Nicht ganz.',
    check: 'Prüfen', next: 'Weiter', newRound: 'Neue Runde', complete: 'Runde geschafft! Du hast alle Aufgaben richtig gelöst.',
    retry: 'Diese Aufgabe kommt später noch einmal.',
    proposedNote: 'Angegeben:', enteredNote: 'Deine Note:',
    showSubmitted: 'Antwort vergleichen', showSolution: 'Lösung zeigen',
    chooseAnswer: 'Antwort auswählen', accidentals: 'Vorzeichen', accidentalNames: ['Be', 'Auflösungszeichen', 'Kreuz'],
    noNote: 'Noch keine Note gesetzt', ottava: '8va · klingt eine Oktave höher als im System notiert',
    source: 'Unterrichtsmaterial · Flageoletts auf Saiten', lab: 'Im Saitenlabor ausprobieren',
    error: 'Das Notenbild konnte nicht geladen werden. Bitte lade die Seite neu.',
    progress: ({ round, mastered, total }) => `Runde ${round} · ${mastered} / ${total} geschafft`,
  },
  en: {
    back: '← Spot errors', eyebrow: 'ARTIFICIAL HARMONICS · BOWED STRINGS', modes: 'Exercise mode',
    judge: 'Judge the sounding pitch', set: 'Enter the sounding pitch',
    judgePrompt: 'Does the proposed sounding pitch match this fingering on one string?',
    setPrompt: 'What pitch sounds with this fingering on one string?',
    grip: 'Playing notation', written: 'WRITTEN', sound: 'Sounding pitch',
    proposed: 'PROPOSED · SOUNDING', entered: 'YOUR ENTRY · SOUNDING', solution: 'SOLUTION · SOUNDING',
    judgeHelp: 'K = Yes · F = No · Enter = check / next.',
    setHelp: 'Click the right staff, or use ↑ / ↓ for the note and ← / → for the accidental. Enter checks.',
    judgeStart: 'Decide whether the proposed sounding pitch is correct.',
    setStart: 'Place the sounding pitch on the right staff.',
    fallback: 'No bowed strings in the link’s selection. This drill uses all four bowed string instruments.',
    stop: 'Stop firmly', touch: 'Touch lightly', partial: 'partial', ordinal: n => n + (n === 3 ? 'rd' : 'th'),
    string: (n, open) => `String ${n} · ${open}`,
    yes: 'Yes', no: 'No', correct: 'Correct.', incorrect: 'Not quite.',
    check: 'Check', next: 'Next', newRound: 'New round', complete: 'Round complete! You answered every question correctly.',
    retry: 'This question will come back later.',
    proposedNote: 'Proposed:', enteredNote: 'Your note:',
    showSubmitted: 'Compare answer', showSolution: 'Show solution',
    chooseAnswer: 'Select an answer', accidentals: 'Accidentals', accidentalNames: ['Flat', 'Natural', 'Sharp'],
    noNote: 'No note placed yet', ottava: '8va · sounds one octave above the staff notation',
    source: 'Teaching material · Harmonics on strings', lab: 'Try it in the string lab',
    error: 'The notation could not be loaded. Please reload the page.',
    progress: ({ round, mastered, total }) => `Round ${round} · ${mastered} / ${total} mastered`,
  },
};

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const mode = params.get('mode') === 'set' ? 'set' : 'judge';
const isEntry = mode === 'set';
const requested = params.getAll('instruments').flatMap(value => value.split(',')).map(value => value.trim());
const filtered = HARMONIC_INSTRUMENT_IDS.filter(id => requested.includes(id) || requested.includes('strings'));
const instrumentIds = filtered.length ? filtered : HARMONIC_INSTRUMENT_IDS;
const fallback = params.has('instruments') && !filtered.length;
const menu = createExerciseMenu({ trigger: $('exercise-menu-button'), current: `harmonics-${mode}` });
const fullscreen = createFullscreenControl({
  button: $('fullscreen-button'), offered: fullscreenOffered(params), status: $('fullscreen-status'),
});
const preview = params.get('preview') === '1';
const deck = createMasteryDeck({
  key: `${preview ? 'preview:' : ''}harmonics:${mode}`, instrumentIds,
  makeCards: seed => harmonicCards({ instrumentIds, mode, seed }),
});

let lang = ['de', 'en'].includes(params.get('lang')) ? params.get('lang') : loadState().state.config.language;
if (lang !== 'en') lang = 'de';
const c = () => COPY[lang];
const noteLabel = pitch => pitch ? formatEntryKey(pitch.key, lang) : '';
const roman = ['I', 'II', 'III', 'IV'];
const choices = [...$('harmonic-choices').querySelectorAll('button')];
const accidentalButtons = [...$('harmonic-accidentals').querySelectorAll('button')];
let card, question, grip, staff;
let step = null, accidental = 0, choice, result, showSolution;
let loading = false, failed = false;

function submittedPitch() {
  if (!isEntry) return question.proposed;
  if (step === null) return null;
  const actualStep = step + 7 * question.soundingOctave;
  const pitch = entryPitch(actualStep, accidental);
  return pitch && { ...pitch, step: actualStep, accidental };
}

function updateLinks() {
  menu.update({ language: lang });
  for (const kind of ['judge', 'set']) {
    const link = $(`harmonic-${kind}-link`);
    link.href = menu.href(`harmonics-${kind}`);
    if (kind === mode) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  $('harmonic-back').href = menu.href('spot');
  $('harmonic-lab').href = menu.href('lab-strings');
}

function update() {
  const t = c();
  const progress = deck.progress();
  document.documentElement.lang = lang;
  document.title = `InstrumentError · ${t[mode]}`;
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = t[node.dataset.copy];
  $('harmonic-language').textContent = lang === 'de' ? 'EN' : 'DE';
  $('harmonic-language').setAttribute('aria-label', lang === 'de' ? 'Switch to English' : 'Zu Deutsch wechseln');
  fullscreen.update(lang);
  updateLinks();
  $('harmonic-modes').setAttribute('aria-label', t.modes);
  $('harmonic-accidentals').setAttribute('aria-label', t.accidentals);
  $('harmonic-choices').setAttribute('aria-label', t.chooseAnswer);
  $('harmonic-instrument').textContent = getInstrument(question.instrumentId).names[lang];
  $('harmonic-prompt').textContent = isEntry ? t.setPrompt : t.judgePrompt;
  $('harmonic-help').textContent = isEntry ? t.setHelp : t.judgeHelp;
  $('harmonic-stats').textContent = t.progress(progress);
  const stringLabel = t.string(roman[question.stringNumber - 1], noteLabel(question.open));
  $('harmonic-string').textContent = stringLabel;
  grip?.update({ label: `${t.grip} · ${stringLabel} · ${t.stop}: ${noteLabel(question.stopped)} · ${t.touch}: ${noteLabel(question.touched)}` });

  const submitted = submittedPitch();
  const displayed = showSolution ? question.expected : submitted;
  $('harmonic-sound-kicker').textContent = showSolution ? t.solution : isEntry ? t.entered : t.proposed;
  $('harmonic-ottava').hidden = !question.soundingOctave;
  $('harmonic-ottava').textContent = t.ottava;
  $('harmonic-partial').hidden = !showSolution;
  $('harmonic-ordinal').textContent = result ? t.ordinal(question.partial) : '';

  const displayedStep = displayed ? displayed.step - 7 * question.soundingOctave : null;
  const displayedAccidental = displayed?.accidental ?? accidental;
  const pitch = noteLabel(displayed);
  staff?.update({
    step: displayedStep, accidental: displayedAccidental, locked: !isEntry || loading || failed || !!result,
    label: [t.sound, question.soundingOctave ? t.ottava : '', !isEntry ? pitch : ''].filter(Boolean).join(' · '),
    valueText: pitch || t.noNote,
    tone: showSolution ? 'correct' : result && submitted?.midi !== question.expected.midi ? 'incorrect' : 'normal',
  });
  $('harmonic-note').textContent = pitch || '—';
  $('harmonic-choices').hidden = isEntry;
  for (const button of choices) {
    button.disabled = loading || failed || !!result;
    button.setAttribute('aria-pressed', String(choice === button.dataset.judgment));
  }
  $('harmonic-entry').hidden = !isEntry;
  accidentalButtons.forEach((button, index) => {
    button.disabled = loading || failed || !!result;
    button.setAttribute('aria-label', t.accidentalNames[index]);
    button.setAttribute('aria-pressed', String(Number(button.dataset.accidental) === displayedAccidental));
  });

  $('harmonic-check').disabled = loading || failed || (isEntry ? !submitted : !choice);
  $('harmonic-check').hidden = !!result;
  $('harmonic-next').hidden = !result;
  $('harmonic-next').querySelector('span').textContent = progress.complete ? t.newRound : t.next;
  $('harmonic-toggle').hidden = !result || submitted?.key === question.expected.key;
  $('harmonic-toggle').textContent = showSolution ? t.showSubmitted : t.showSolution;
  $('harmonic-source').hidden = !result;
  $('harmonic-lab').hidden = !result;
  const feedback = $('harmonic-feedback');
  feedback.closest('.entry-footer').dataset.result = result ?? '';
  if (!result) {
    feedback.textContent = failed ? t.error : fallback ? t.fallback : isEntry ? t.setStart : t.judgeStart;
  } else {
    const verdict = document.createElement('strong');
    verdict.textContent = progress.complete ? t.complete : t[result];
    const comparison = submitted?.key !== question.expected.key ? `${isEntry ? t.enteredNote : t.proposedNote} ${noteLabel(submitted)}. ` : '';
    feedback.replaceChildren(verdict, document.createTextNode(comparison + question.explanation[lang] + (result === 'incorrect' ? ` ${t.retry}` : '')));
  }
}

async function next() {
  if (loading) return;
  loading = true;
  step = null;
  accidental = 0;
  choice = result = undefined;
  showSolution = failed = false;
  try {
    card = deck.draw();
    question = card.question;
    grip?.destroy();
    staff?.destroy();
    grip = staff = null;
    update();
    [grip, staff] = await Promise.all([
      mountHarmonicScore($('harmonic-grip'), question),
      mountEntryStaff($('harmonic-sound'), {
        clef: question.soundingClef, readOnly: !isEntry, locked: true,
        ottava: question.soundingOctave === 1,
        describedBy: 'harmonic-help',
        onStep(nextStep) { if (!loading && !failed && !result) { step = nextStep; update(); } },
        onAccidental: setAccidental,
      }),
    ]);
  } catch (error) {
    console.error(error);
    failed = true;
  } finally {
    loading = false;
    if (question) update();
    else $('harmonic-feedback').textContent = c().error;
    if (!failed) {
      if (isEntry) staff?.focus();
      else choices[0].focus({ preventScroll: true });
    }
  }
}

function setAccidental(value) {
  if (loading || failed || result || ![-1, 0, 1].includes(value) || accidental === value) return;
  accidental = value;
  update();
}
function choose(value) {
  if (loading || failed || result) return;
  choice = value;
  update();
}
function check() {
  if (loading || failed || result || (isEntry ? !submittedPitch() : !choice)) return;
  const correct = isEntry ? gradeHarmonicEntry(question, { step, accidental }) === 'correct' : choice === question.answer;
  result = correct ? 'correct' : 'incorrect';
  showSolution = true;
  deck.record(card.id, correct);
  update();
  $('harmonic-next').focus({ preventScroll: true });
}

for (const button of choices) button.addEventListener('click', () => choose(button.dataset.judgment));
for (const button of accidentalButtons) button.addEventListener('click', () => {
  setAccidental(Number(button.dataset.accidental));
  staff?.focus();
});
$('harmonic-check').addEventListener('click', check);
$('harmonic-next').addEventListener('click', next);
$('harmonic-toggle').addEventListener('click', () => { showSolution = !showSolution; update(); });
$('harmonic-language').addEventListener('click', () => { lang = lang === 'de' ? 'en' : 'de'; if (question) update(); });
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      document.querySelector('dialog[open]') || event.target.closest?.('a, input, select, textarea')) return;
  const key = event.key.toLowerCase();
  if (!isEntry && !result && (key === 'k' || key === 'f')) {
    event.preventDefault();
    choose(key === 'k' ? 'correct' : 'incorrect');
  } else if (key === 'enter' && (!event.target.closest?.('button') || (choice && event.target.closest?.('[data-judgment]')))) {
    event.preventDefault();
    if (result) next(); else check();
  }
});

await next();
