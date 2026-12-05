import { INSTRUMENTS, getInstrument } from './instruments.js';
import { entryPitch, entryStaffBounds } from './engine.js?v=1.5.0';
import { gradeRangeBounds, rangePitchLabel, rangePracticeView } from './range-practice.js?v=1.7.0';
import { mountRangeStaff } from './range-staff.js?v=1.7.3';
import { loadState } from './session.js?v=1.3.0';
import { createMasteryDeck } from './mastery-deck.js?v=1.8.0';
import { rangeCards } from './mastery-cards.js?v=1.8.0';

const COPY = {
  de: {
    back: '← Fehler erkennen', eyebrow: 'TONUMFANG · TRAINING',
    exercise: 'Übung', pitchView: 'Tonhöhenansicht', judge: 'Tonumfang beurteilen', set: 'Grenztöne setzen',
    written: 'Notiert', sounding: 'Klingend', answer: 'DEINE ANTWORT',
    judgePrompt: 'Stimmen beide Grenzen des Referenzumfangs?', setPrompt: 'Setze den tiefsten und den höchsten Ton für dieses Instrument.',
    judgeHelp: 'K = Stimmt · F = Stimmt nicht · Enter = prüfen / weiter.',
    setHelp: '1 / 2 wählt die Grenze. Klicke ins System oder ziehe eine Note. ↑ / ↓ verschiebt die Note, ← / → wählt das Vorzeichen. Enter prüft.',
    judgeStart: 'Entscheide, ob beide Grenzen stimmen.', setStart: 'Wähle die beiden Grenzen im Notensystem.',
    choiceCorrect: 'Stimmt', choiceIncorrect: 'Stimmt nicht', correct: 'Richtig.', incorrect: 'Nicht ganz.',
    lower: 'Tiefster Ton', upper: 'Höchster Ton', edges: 'Grenzen des Tonumfangs',
    'too-low': 'zu tief', 'too-high': 'zu hoch', exact: 'stimmt',
    shown: 'Gezeigter Umfang', entered: 'Dein Umfang', solution: 'Referenzumfang', comparison: 'Tonumfang im Vergleich',
    show: 'Referenz zeigen', hide: 'Zurück zur Aufgabe', check: 'Prüfen', next: 'Weiter',
    reference: 'Tonumfangstabellen · MUK Drive · Adrián Artacho',
    accidentals: 'Vorzeichen', accidentalNames: ['Be', 'Auflösungszeichen', 'Kreuz'],
    clefs: { treble: 'Violinschlüssel', alto: 'Altschlüssel', bass: 'Bassschlüssel', tenor: 'Tenorschlüssel' },
    progress: ({ round, mastered, total }) => `Runde ${round} · ${mastered} / ${total} geschafft`,
    progressHistory: ({ correct, attempted }) => `Insgesamt richtig: ${correct} von ${attempted} Versuchen`,
    complete: 'Runde geschafft! Du hast alle Aufgaben richtig beantwortet.', newRound: 'Neue Runde',
    retry: 'Diese Aufgabe kommt später noch einmal.',
    invalid: 'Keine passenden Instrumente im Link. Es werden alle Instrumente verwendet.',
    error: 'Das Notenbild konnte nicht geladen werden. Bitte lade die Seite neu.',
  },
  en: {
    back: '← Spot errors', eyebrow: 'INSTRUMENT RANGES · PRACTICE',
    exercise: 'Exercise mode', pitchView: 'Pitch view', judge: 'Judge the range', set: 'Set the boundaries',
    written: 'Written', sounding: 'Sounding', answer: 'YOUR ANSWER',
    judgePrompt: 'Are both limits of the reference range correct?', setPrompt: 'Place the lowest and highest notes for this instrument.',
    judgeHelp: 'K = Yes · F = No · Enter = check / next.',
    setHelp: 'Use 1 / 2 to select an edge. Click the staff or drag a note. ↑ / ↓ moves the note, ← / → chooses the accidental. Enter checks.',
    judgeStart: 'Decide whether both endpoints are right.', setStart: 'Place both endpoints on the staff.',
    choiceCorrect: 'Yes', choiceIncorrect: 'No', correct: 'Correct.', incorrect: 'Not quite.',
    lower: 'Lowest note', upper: 'Highest note', edges: 'Range endpoints',
    'too-low': 'too low', 'too-high': 'too high', exact: 'right',
    shown: 'Displayed range', entered: 'Your range', solution: 'Reference range', comparison: 'Range comparison',
    show: 'Show reference', hide: 'Back to question', check: 'Check', next: 'Next',
    reference: 'Range charts · MUK Drive · Adrián Artacho',
    accidentals: 'Accidentals', accidentalNames: ['Flat', 'Natural', 'Sharp'],
    clefs: { treble: 'Treble clef', alto: 'Alto clef', bass: 'Bass clef', tenor: 'Tenor clef' },
    progress: ({ round, mastered, total }) => `Round ${round} · ${mastered} / ${total} mastered`,
    progressHistory: ({ correct, attempted }) => `Correct overall: ${correct} out of ${attempted} attempts`,
    complete: 'Round complete! You answered every question correctly.', newRound: 'New round',
    retry: 'This question will come back later.',
    invalid: 'No matching instruments in this link. All instruments will be used.',
    error: 'The notation could not be loaded. Please reload the page.',
  },
};

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const mode = params.get('mode') === 'set' ? 'set' : 'judge';
const pitchView = params.get('pitch') === 'sounding' ? 'sounding' : 'written';
const constructing = mode === 'set';
const tokens = params.getAll('instruments').flatMap(value => value.split(',')).map(value => value.trim()).filter(Boolean);
const selection = INSTRUMENTS.filter(item => tokens.includes(item.id) || tokens.includes(item.family)).map(item => item.id);
const invalidSelection = params.has('instruments') && !selection.length;
const instrumentIds = selection.length ? selection : INSTRUMENTS.map(item => item.id);
const preview = params.get('preview') === '1';
const deck = createMasteryDeck({
  key: `${preview ? 'preview:' : ''}range:${mode}:${pitchView}`, instrumentIds,
  makeCards: seed => rangeCards({ instrumentIds, mode, seed }),
});
let lang = ['de', 'en'].includes(params.get('lang')) ? params.get('lang') : loadState().state.config.language;
if (lang !== 'en') lang = 'de';

const sides = ['lower', 'upper'];
const other = side => side === 'lower' ? 'upper' : 'lower';
const accButtons = [...$('range-accidentals').querySelectorAll('button')];
const boundButtons = [...$('range-endpoints').querySelectorAll('button')];
const choiceButtons = [...$('range-judge-controls').querySelectorAll('button')];
let card, question, view, staff;
let draft, accidentals, active, choice, result, showSolution;
let loading = false, failed = false;

const copy = () => COPY[lang];
const noteLabel = bound => rangePitchLabel(bound, lang);
const focusBound = () => boundButtons.find(button => button.dataset.bound === active)?.focus({ preventScroll: true });

function updateLinks() {
  const links = [
    ['range-judge', 'judge', pitchView, mode === 'judge'],
    ['range-set', 'set', pitchView, mode === 'set'],
    ['range-written', mode, 'written', pitchView === 'written'],
    ['range-sounding', mode, 'sounding', pitchView === 'sounding'],
  ];
  for (const [id, nextMode, nextPitch, current] of links) {
    const url = new URL('./range-practice.html', location.href);
    url.searchParams.set('mode', nextMode);
    url.searchParams.set('pitch', nextPitch);
    url.searchParams.set('lang', lang);
    if (preview) url.searchParams.set('preview', '1');
    if (selection.length) url.searchParams.set('instruments', tokens.join(','));
    if (params.has('errors')) url.searchParams.set('errors', params.get('errors'));
    $(id).href = url.href;
    if (current) $(id).setAttribute('aria-current', 'page');
    else $(id).removeAttribute('aria-current');
  }
  const back = new URL('./index.html', location.href);
  if (preview) back.searchParams.set('preview', '1');
  if (selection.length) back.searchParams.set('instruments', tokens.join(','));
  if (params.has('errors')) back.searchParams.set('errors', params.get('errors'));
  $('range-back').href = back.href;
}

function update() {
  const t = copy();
  document.documentElement.lang = lang;
  document.title = 'InstrumentError · ' + (constructing ? t.set : t.judge);
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = t[node.dataset.copy];
  $('range-language').textContent = lang === 'de' ? 'EN' : 'DE';
  $('range-language').setAttribute('aria-label', lang === 'de' ? 'Switch to English' : 'Zu Deutsch wechseln');
  $('range-modes').setAttribute('aria-label', t.exercise);
  $('range-pitches').setAttribute('aria-label', t.pitchView);
  $('range-accidentals').setAttribute('aria-label', t.accidentals);
  $('range-endpoints').setAttribute('aria-label', t.edges);
  $('range-judge-controls').setAttribute('aria-label', t.answer);
  const instrument = getInstrument(question.instrumentId);
  $('range-instrument').textContent = instrument.names[lang];
  $('range-score').setAttribute('aria-busy', String(loading));
  $('range-clef').textContent = t.clefs[view.clef];
  $('range-prompt').textContent = constructing ? t.setPrompt : t.judgePrompt;
  $('range-help').textContent = constructing ? t.setHelp : t.judgeHelp;
  const progress = deck.progress();
  $('range-stats').textContent = t.progress(progress);
  $('range-stats').title = t.progressHistory(progress);
  $('range-judge-controls').hidden = constructing;
  $('range-set-controls').hidden = !constructing;
  const shown = showSolution ? view.expected : constructing ? draft : view.proposed;
  const comparison = constructing && !!result;
  const label = comparison ? t.comparison : showSolution ? t.solution : constructing ? t.entered : t.shown;
  $('range-score-title').textContent = label + ' · ' + t[pitchView];
  $('range-legend').hidden = !comparison;
  const locked = !constructing || loading || failed || !!result;
  const descriptions = comparison
    ? [
      `${t.entered}: ${noteLabel(draft.lower)} – ${noteLabel(draft.upper)}`,
      `${t.solution}: ${noteLabel(view.expected.lower)} – ${noteLabel(view.expected.upper)}`,
    ]
    : sides.map(side => `${t[side]}: ${noteLabel(shown[side]) || '—'}`);
  staff?.update({
    ...shown, active: constructing && !result ? active : null, locked,
    reference: comparison ? view.expected : null,
    tone: constructing || !result ? 'normal' : showSolution || question.answer === 'correct' ? 'correct' : 'incorrect',
    label: [label, t[pitchView], t.clefs[view.clef], ...descriptions].join(' · '),
  });

  for (const button of boundButtons) {
    const side = button.dataset.bound;
    button.disabled = locked;
    button.setAttribute('aria-pressed', String(side === active));
    $(`range-${side}-name`).textContent = noteLabel(shown[side]) || '—';
  }
  accButtons.forEach((button, index) => {
    button.disabled = locked;
    button.setAttribute('aria-label', t.accidentalNames[index]);
    button.setAttribute('aria-pressed', String(Number(button.dataset.accidental) === accidentals[active]));
  });
  for (const button of choiceButtons) {
    button.disabled = loading || failed || !!result;
    button.setAttribute('aria-pressed', String(button.dataset.judgment === choice));
  }

  $('range-check').disabled = loading || failed || (constructing ? !draft.lower || !draft.upper : !choice);
  $('range-check').hidden = !!result;
  $('range-next').hidden = !result;
  $('range-next').querySelector('span').textContent = progress.complete ? t.newRound : t.next;
  const actual = constructing ? draft : view.proposed;
  const grade = result ? gradeRangeBounds(view, actual) : null;
  $('range-solution').hidden = constructing || !grade || grade.correct;
  $('range-solution').textContent = showSolution ? t.hide : t.show;
  $('range-solution').setAttribute('aria-pressed', String(showSolution));
  $('range-model-note').hidden = !result;
  $('range-model-note').textContent = result ? instrument.rangeNotes[lang] : '';
  $('range-reference').hidden = !result;
  const feedback = $('range-feedback');
  feedback.closest('.entry-footer').dataset.result = result ?? '';
  if (!result) {
    feedback.textContent = failed ? t.error : invalidSelection ? t.invalid : constructing ? t.setStart : t.judgeStart;
  } else {
    const headline = document.createElement('strong');
    headline.textContent = progress.complete ? t.complete : t[result];
    const expected = `${t.solution} · ${t[pitchView]}: ${noteLabel(view.expected.lower)} – ${noteLabel(view.expected.upper)}.`;
    const detail = grade.correct ? '' : ' ' + sides.map(side =>
      `${t[side]} ${noteLabel(actual[side])}: ${grade[side] === 'correct' ? t.exact : t[grade[side]]}`).join(' · ') + '.';
    const retry = result === 'incorrect' ? ` ${t.retry}` : '';
    feedback.replaceChildren(headline, document.createTextNode(expected + detail + retry));
  }
  updateLinks();
}

async function next() {
  if (loading) return;
  loading = true;
  failed = false;
  result = undefined;
  showSolution = false;
  choice = undefined;
  draft = { lower: null, upper: null };
  accidentals = { lower: 0, upper: 0 };
  active = 'lower';
  try {
    card = deck.draw();
    question = card.question;
    view = rangePracticeView(question, pitchView);
    staff?.destroy();
    staff = null;
    update();
    staff = await mountRangeStaff($('range-score'), {
      clef: view.clef, minStep: view.minStep, maxStep: view.maxStep,
      ...(constructing ? draft : view.proposed), active, locked: true,
      onSet(side, step, { commit = false } = {}) {
        if (!constructing || loading || failed || result) return;
        setBound(side, step, accidentals[side]);
        if (commit) {
          if (side === 'lower' && draft.lower && !draft.upper) setActive('upper');
          focusBound();
        }
      },
    });
  } catch (error) {
    console.error(error);
    failed = true;
  } finally {
    loading = false;
    if (view) update();
    else $('range-feedback').textContent = copy().error;
    if (!failed) {
      if (constructing) focusBound();
      else choiceButtons[0].focus({ preventScroll: true });
    }
  }
}

function setBound(side, step, accidental) {
  const bound = entryPitch(step, accidental);
  const fixed = draft[other(side)];
  if (!bound || step < view.minStep || step > view.maxStep) return;
  if (fixed && (side === 'lower' ? step >= fixed.step || bound.midi >= fixed.midi : step <= fixed.step || bound.midi <= fixed.midi)) return;
  active = side;
  draft[side] = { ...bound, step, accidental };
  accidentals[side] = accidental;
  update();
}
function setActive(side) {
  active = side;
  update();
}
function setAccidental(accidental) {
  if (draft[active]) setBound(active, draft[active].step, accidental);
  else {
    accidentals[active] = accidental;
    update();
  }
}
function selectChoice(which) {
  if (loading || failed || result) return;
  choice = which;
  update();
}
function check() {
  if (loading || failed || result || (constructing ? !draft.lower || !draft.upper : !choice)) return;
  const gotIt = constructing ? gradeRangeBounds(view, draft).correct : choice === question.answer;
  result = gotIt ? 'correct' : 'incorrect';
  deck.record(card.id, gotIt);
  update();
  $('range-next').focus({ preventScroll: true });
}

for (const button of boundButtons) button.addEventListener('click', () => setActive(button.dataset.bound));
for (const button of accButtons) button.addEventListener('click', () => {
  setAccidental(Number(button.dataset.accidental));
  focusBound();
});
for (const button of choiceButtons) button.addEventListener('click', () => selectChoice(button.dataset.judgment));
$('range-check').addEventListener('click', check);
$('range-next').addEventListener('click', next);
$('range-solution').addEventListener('click', () => { showSolution = !showSolution; update(); });
$('range-language').addEventListener('click', () => { lang = lang === 'de' ? 'en' : 'de'; if (view) update(); });
document.addEventListener('keydown', event => {
  if (loading || failed || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest?.('a, input, select, textarea')) return;
  if (event.key === 'Enter' && event.repeat) {
    event.preventDefault();
    return;
  }
  if (event.key === 'Enter' && !event.target.closest?.('button:not(.range-control)')) {
    event.preventDefault();
    if (result) next(); else check();
    return;
  }
  if (result) return;
  const key = event.key.toLowerCase();
  if (!constructing) {
    if (key === 'k' || key === 'f') {
      event.preventDefault();
      selectChoice(key === 'k' ? 'correct' : 'incorrect');
    }
    return;
  }
  if (!['1', '2', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) return;
  event.preventDefault();
  if (key === '1' || key === '2') setActive(key === '1' ? 'lower' : 'upper');
  else if (key === 'arrowleft' || key === 'arrowright') {
    setAccidental(Math.min(1, Math.max(-1, accidentals[active] + (key === 'arrowright' ? 1 : -1))));
  } else {
    const edge = draft[active];
    const bottomLine = entryStaffBounds(view.clef).minStep + 8;
    const start = active === 'lower' ? bottomLine : bottomLine + 8;
    const step = edge ? edge.step + (key === 'arrowup' ? 1 : -1) : start;
    setBound(active, step, accidentals[active]);
  }
  focusBound();
});

await next();
