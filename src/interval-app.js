import { FAMILIES, INSTRUMENTS, getInstrument } from './instruments.js';
import { createMasteryDeck } from './mastery-deck.js?v=1.8.0';
import { intervalCards } from './mastery-cards.js?v=1.8.0';
import { loadState } from './session.js?v=1.3.0';
import { createExerciseMenu } from './exercise-menu.js?v=1.10.0';
import { createFullscreenControl, fullscreenOffered } from './fullscreen-control.js?v=1.9.1';

const COPY = {
  de: {
    title: 'TRANSPOSITION · INTERVALL WÄHLEN',
    back: '← Fehler erkennen', forward: 'Notiert → Klingend', reverse: 'Klingend → Notiert', current: 'Intervall wählen',
    modes: 'Transpositionsübungen', instrument: 'INSTRUMENT', options: 'ANTWORTMÖGLICHKEITEN',
    reference: 'Von der notierten Note zum klingenden Ton',
    prompt: 'Wie klingt das Instrument im Vergleich zur Notation?',
    help: 'Mit ↑ und ↓ wählen, mit Enter prüfen und weitergehen. Du kannst die Antwort auch anklicken.',
    choose: 'Wähle das Intervall von notiert zu klingend.',
    check: 'Prüfen', next: 'Weiter', correct: 'Richtig.', incorrect: 'Nicht ganz.',
    correctOption: 'Richtig', pickedOption: 'Deine Wahl',
    progress: ({ mastered, total, round }) => `Runde ${round} · ${mastered} / ${total} geschafft`,
    complete: 'Runde geschafft! Du hast alle Aufgaben richtig gelöst.', newRound: 'Neue Runde', retry: 'Diese Aufgabe kommt später noch einmal.',
    invalid: 'Keine passenden Instrumente im Link. Es werden alle Instrumente verwendet.',
  },
  en: {
    title: 'TRANSPOSITION · CHOOSE THE INTERVAL',
    back: '← Spot errors', forward: 'Written → Sounding', reverse: 'Sounding → Written', current: 'Choose the interval',
    modes: 'Transposition exercises', instrument: 'INSTRUMENT', options: 'ANSWER CHOICES',
    reference: 'From the written note to the sounding pitch',
    prompt: 'How does this instrument sound compared to the written note?',
    help: 'Use ↑ and ↓ to choose, then Enter to check and continue. You can also click an answer.',
    choose: 'Choose the interval from written to sounding.',
    check: 'Check', next: 'Next', correct: 'Correct.', incorrect: 'Not quite.',
    correctOption: 'Correct', pickedOption: 'Your choice',
    progress: ({ mastered, total, round }) => `Round ${round} · ${mastered} / ${total} mastered`,
    complete: 'Round complete! You answered every question correctly.', newRound: 'New round', retry: 'This question will come back later.',
    invalid: 'No matching instruments in this link. All instruments will be used.',
  },
};

const $ = id => document.getElementById(id);
const group = $('interval-options');
const params = new URLSearchParams(location.search);
const fullscreen = createFullscreenControl({
  button: $('fullscreen-button'), offered: fullscreenOffered(params), status: $('fullscreen-status'),
});
const exerciseMenu = createExerciseMenu({ trigger: $('exercise-menu-button'), current: 'interval' });
const tokens = params.getAll('instruments').flatMap(value => value.split(',')).map(value => value.trim()).filter(Boolean);
const selection = INSTRUMENTS.filter(item => tokens.includes(item.id) || tokens.includes(item.family)).map(item => item.id);
const invalidSelection = params.has('instruments') && !selection.length;
const instrumentIds = selection.length ? selection : INSTRUMENTS.map(item => item.id);
const preview = params.get('preview') === '1';
const deck = createMasteryDeck({
  key: `${preview ? 'preview:' : ''}interval`, instrumentIds,
  makeCards: seed => intervalCards({ instrumentIds, seed }),
});
const urlLanguage = params.get('lang');
let language = ['de', 'en'].includes(urlLanguage) ? urlLanguage : loadState().state.config.language;
let card, question;
let selected = -1;
let result;

const copy = () => COPY[language];
const radioAt = index => group.children[index]?.querySelector('input');
function updateLinks() {
  exerciseMenu.update({ language });
  const links = [
    ['interval-forward', 'written-to-sounding'],
    ['interval-reverse', 'sounding-to-written'],
    ['interval-current', 'interval'],
    ['interval-back', 'spot'],
  ];
  for (const [id, target] of links) $(id).href = exerciseMenu.href(target);
}

function renderOptions() {
  group.replaceChildren(...question.options.map((option, index) => {
    const label = document.createElement('label');
    label.className = 'interval-option';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'interval';
    radio.value = String(index);
    radio.addEventListener('change', () => select(index));
    const title = document.createElement('span');
    const mark = document.createElement('span');
    mark.className = 'interval-option-mark';
    label.append(radio, title, mark);
    return label;
  }));
}

function updateChoices() {
  question.options.forEach((option, index) => {
    const label = group.children[index];
    const [radio, title, mark] = label.children;
    const key = option.offset === question.correctOffset ? 'correct' : index === selected ? 'incorrect' : '';
    delete label.dataset.result;
    if (result && key) label.dataset.result = key;
    radio.checked = selected === index;
    radio.tabIndex = index === Math.max(0, selected) ? 0 : -1;
    radio.disabled = !!result;
    title.textContent = option.label[language];
    mark.textContent = !result || !key ? '' : key === 'correct' ? copy().correctOption : copy().pickedOption;
  });
  $('interval-check').disabled = selected < 0;
}

function update() {
  const text = copy();
  const progress = deck.progress();
  document.documentElement.lang = language;
  fullscreen.update(language);
  document.title = 'InstrumentError · ' + text.current;
  document.querySelectorAll('[data-copy]').forEach(node => { node.textContent = text[node.dataset.copy]; });
  $('interval-language').textContent = language === 'de' ? 'EN' : 'DE';
  $('interval-language').setAttribute('aria-label', language === 'de' ? 'Switch to English' : 'Zu Deutsch wechseln');
  $('interval-modes').setAttribute('aria-label', text.modes);
  const instrument = getInstrument(question.instrumentId);
  $('interval-instrument').textContent = instrument.names[language];
  $('interval-family').textContent = FAMILIES.find(family => family.id === instrument.family).names[language];
  $('interval-stats').textContent = text.progress(progress);
  $('interval-check').hidden = !!result;
  $('interval-next').hidden = !result;
  $('interval-next').querySelector('[data-copy="next"]').textContent = progress.complete ? text.newRound : text.next;
  const feedback = $('interval-feedback');
  feedback.closest('.entry-footer').dataset.result = result ?? '';
  if (result) {
    const heading = document.createElement('strong');
    heading.textContent = progress.complete ? text.complete : text[result];
    feedback.replaceChildren(heading, document.createTextNode(
      `${question.explanation[language]}${result === 'incorrect' ? ` ${text.retry}` : ''}`
    ));
  } else {
    feedback.textContent = invalidSelection ? text.invalid : text.choose;
  }
  updateChoices();
  updateLinks();
}

function select(index) {
  if (result) return;
  selected = index;
  updateChoices();
}

function check() {
  if (result || selected < 0) return;
  result = question.options[selected].offset === question.correctOffset ? 'correct' : 'incorrect';
  deck.record(card.id, result === 'correct');
  update();
  $('interval-next').focus({ preventScroll: true });
}

function next() {
  card = deck.draw();
  question = card.question;
  selected = -1;
  result = undefined;
  renderOptions();
  update();
  radioAt(0)?.focus({ preventScroll: true });
}

group.addEventListener('keydown', event => {
  if (result || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    if (!event.repeat) check();
    return;
  }
  const delta = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
  if (!delta) return;
  event.preventDefault();
  const size = question.options.length;
  const index = selected < 0 ? (delta > 0 ? 0 : size - 1) : (selected + delta + size) % size;
  select(index);
  radioAt(index).focus();
});
$('interval-language').addEventListener('click', () => {
  language = language === 'de' ? 'en' : 'de';
  update();
});
$('interval-check').addEventListener('click', check);
$('interval-next').addEventListener('click', next);
next();
