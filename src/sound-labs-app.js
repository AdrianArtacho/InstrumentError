import { createExerciseMenu } from './exercise-menu.js?v=1.14.0';
import { createFullscreenControl, fullscreenOffered } from './fullscreen-control.js?v=1.9.1';
import { loadState } from './session.js?v=1.3.0';
import { createLabAudio } from './lab-audio.js?v=1.11.0';

const COPY = {
  de: {
    skip: 'Zum Klanglabor', overview: 'Übersicht', strings: 'Saitenlabor', winds: 'Ventillabor', percussion: 'Schlaglabor',
    orchestra: 'Orchesterbesetzungen',
    series: 'KLANGLABORE', title: 'Wie Instrumente klingen',
    description: 'Zupfe eine Saite, verfolge den Luftweg durch Ventile und Züge oder spanne ein Trommelfell. Verändere etwas und vergleiche, was du siehst und hörst.',
    models: 'Die Klänge werden aus vereinfachten akustischen Modellen erzeugt.', open: 'Labor öffnen',
    'strings-topic': 'SAITEN · FLAGEOLETTS', 'winds-topic': 'BLECHBLÄSER · NATURTONREIHE', 'percussion-topic': 'SCHLAGWERK · MEMBRAN',
    'strings-detail': 'Verkürze die schwingende Saite, berühre einen Knoten und höre, welche Teiltöne beim Zupfen übrig bleiben.',
    'winds-detail': 'Drücke die Ventile oder bewege den Posaunenzug. Verfolge den Luftweg und spiele die Teiltöne bei gleichem Griff.',
    'percussion-detail': 'Verändere die Fellspannung, vergleiche die Moden eines Klangstabs und höre Schwebungen zwischen zwei Tönen.',
    membrane: 'Membran', bar: 'Klangstab', beats: 'Schwebung', experiments: 'Schlaglabor-Experimente',
    'membrane-detail': 'Ändere Spannung, Durchmesser und Flächenmasse. Tippe auf das Fell, um den Klang am gewählten Anschlagort zu hören.',
    'bar-detail': 'Verändere Länge und Dicke eines freien Stabs und vergleiche seine Biegemoden.',
    'beats-detail': 'Höre zwei dicht benachbarte Frequenzen und vergleiche die Schwebungsrate in Hertz mit dem Intervall in Cent.',
    source: 'Unterrichtsmaterial:', atlas: 'Originalgrafiken (PDF)', soundBlocked: 'Audio ist in diesem Browserfenster nicht verfügbar.',
    error: 'Das Labor konnte nicht geladen werden. Lade die Seite bitte neu.',
    practice: 'Flageoletts üben', allLabs: 'Klanglabore',
  },
  en: {
    skip: 'Skip to sound lab', overview: 'Overview', strings: 'String lab', winds: 'Valve lab', percussion: 'Percussion lab',
    orchestra: 'Orchestral forces',
    series: 'SOUND LABS', title: 'How instruments make sound',
    description: 'Pluck a string, trace the air through brass tubing, or tighten a drumhead. Change one thing and compare what you see and hear.',
    models: 'The sounds are synthesized from simplified acoustic models.', open: 'Open lab',
    'strings-topic': 'STRINGS · HARMONICS', 'winds-topic': 'BRASS · HARMONIC SERIES', 'percussion-topic': 'PERCUSSION · MEMBRANE',
    'strings-detail': 'Shorten the vibrating string, touch a node, and hear which partials remain when you pluck.',
    'winds-detail': 'Press the valves or move the trombone slide. Follow the air path and play the partials at the same fingering.',
    'percussion-detail': 'Change the tension of a drumhead, compare the modes of a bar, and hear beats between two tones.',
    membrane: 'Membrane', bar: 'Bar', beats: 'Beats', experiments: 'Percussion experiments',
    'membrane-detail': 'Change tension, diameter and mass per area. Strike the head at different spots to hear the result.',
    'bar-detail': 'Change the length and thickness of a free bar and compare its bending modes.',
    'beats-detail': 'Listen to two close frequencies and compare the beat rate in hertz with the interval in cents.',
    source: 'Teaching material:', atlas: 'Original diagrams (PDF)', soundBlocked: 'Audio is unavailable in this browser window.',
    error: 'The lab could not be loaded. Please reload the page.',
    practice: 'Practise harmonics', allLabs: 'Sound labs',
  },
};
const LABS = {
  strings: {
    load: async () => (await import('./lab-strings.js?v=1.13.0')).mountStringsLab,
    source: ['Flageoletts auf Saiten', 'https://github.com/AdrianArtacho/a09/tree/main/sandbox/flageoletts-saiten'],
    graphic: '<path d="M22 65H262" stroke="#90a497" stroke-dasharray="3 5"/><path d="M22 65Q61 12 102 65T182 65T262 65" stroke="#286857" stroke-width="2.5"/><path d="M22 46v38m240-38v38" stroke="#294940" stroke-width="3"/><g fill="#a45831" stroke="#eaf1e9" stroke-width="2"><circle cx="102" cy="65" r="5"/><circle cx="182" cy="65" r="5"/></g>',
  },
  winds: {
    load: async () => (await import('./lab-winds.js?v=1.13.0')).mountWindsLab,
    source: ['Blasinstrumente und Mikrotöne', 'https://github.com/AdrianArtacho/a09/tree/main/sandbox/blasinstrumente-mikrotoene'],
    graphic: '<path d="M16 43H253m-190 0v48q0 12 12 12h13q12 0 12-12V43m29 0v48q0 12 12 12h13q12 0 12-12V43m27 0v48q0 12 12 12h13q12 0 12-12V43" stroke="#98a799" stroke-width="5"/><path d="M16 43H129v48q0 12 12 12h13q12 0 12-12V43h87" stroke="#286857" stroke-width="5"/><path d="M252 43q12-4 18-14v28q-6-10-18-14Z" fill="#286857"/><path d="M62 24h39m28 0h38m27 0h38" stroke="#a45831" stroke-width="3"/>',
  },
  percussion: {
    source: ['Schlaginstrumente: Klang, Stimmung und Mikrotonalität', 'https://github.com/AdrianArtacho/a09/tree/main/sandbox/schlaginstrumente-mikrotoene'],
    graphic: '<circle cx="141" cy="62" r="46" stroke="#286857" stroke-width="3"/><circle cx="141" cy="62" r="25" stroke="#83a591" stroke-width="1.5"/><circle cx="141" cy="62" r="12" stroke="#83a591" stroke-width="1.5"/><path d="M95 62h92m-46-46v92" stroke="#90a497" stroke-dasharray="3 5"/><circle cx="159" cy="45" r="6" fill="#a45831" stroke="#eaf1e9" stroke-width="2"/>',
  },
};
const PERCUSSION = {
  membrane: async () => (await import('./lab-percussion.js?v=1.11.0')).mountPercussionLab,
  bar: async () => (await import('./lab-percussion-extras.js?v=1.11.0')).mountBarLab,
  beats: async () => (await import('./lab-percussion-extras.js?v=1.11.0')).mountBeatsLab,
};

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const requested = params.get('lab');
const lab = Object.hasOwn(LABS, requested) ? requested : '';
const requestedExperiment = params.get('experiment');
const experiment = Object.hasOwn(PERCUSSION, requestedExperiment) ? requestedExperiment : 'membrane';
const route = name => name ? `lab-${name}` : 'sound-labs';
let language = ['de', 'en'].includes(params.get('lang')) ? params.get('lang') : loadState().state.config.language;
if (language !== 'en') language = 'de';

const menu = createExerciseMenu({ trigger: $('exercise-menu-button'), current: route(lab) });
const fullscreen = createFullscreenControl({
  button: $('fullscreen-button'), offered: fullscreenOffered(params), status: $('fullscreen-status'),
});
let status = 'idle';
let cleanup;
let turn = 0;
const audio = createLabAudio({ onStatus(value) { status = value; renderAudioStatus(); } });

function renderAudioStatus() {
  $('lab-audio-status').hidden = status !== 'unavailable';
  $('lab-audio-status').textContent = status === 'unavailable' ? COPY[language].soundBlocked : '';
}

function renderOverview(text) {
  const overview = document.createElement('div');
  overview.className = 'lab-overview';
  for (const [name, { graphic }] of Object.entries(LABS)) {
    const card = document.createElement('a');
    card.href = menu.href(route(name));
    card.className = 'lab-tile';
    card.innerHTML = `<svg class="lab-tile-graphic" viewBox="0 0 284 124" fill="none" aria-hidden="true">${graphic}</svg>`;
    const heading = document.createElement('h2');
    heading.textContent = text[name];
    const description = document.createElement('p');
    description.textContent = text[`${name}-detail`];
    const action = document.createElement('span');
    action.className = 'lab-tile-cta';
    action.textContent = text.open;
    action.setAttribute('aria-hidden', 'true');
    card.append(heading, description, action);
    overview.append(card);
  }
  $('lab-content').append(overview);
}

function renderSources(text) {
  const footer = $('lab-sources');
  const notice = document.createElement('span');
  notice.textContent = text.models;
  footer.replaceChildren(notice);
  const materials = lab ? [LABS[lab].source].filter(Boolean) : Object.values(LABS).map(item => item.source).filter(Boolean);
  for (const [name, href] of materials) {
    const link = document.createElement('a');
    link.textContent = `${text.source} ${name}`;
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    footer.append(link);
  }
  if (lab) {
    const atlas = document.createElement('a');
    atlas.href = LABS[lab].source[1].replace('/tree/', '/blob/') + '/exports/Grafikatlas.pdf';
    atlas.textContent = text.atlas;
    atlas.target = '_blank';
    atlas.rel = 'noopener';
    footer.append(atlas);
  }
  if (lab === 'strings') {
    const practice = document.createElement('a');
    practice.href = menu.href('harmonics-set');
    practice.textContent = text.practice;
    footer.append(practice);
  }
}

async function render() {
  const version = ++turn;
  const text = COPY[language];
  audio.stop();
  if (typeof cleanup === 'function') cleanup();
  cleanup = undefined;
  document.documentElement.lang = language;
  document.title = `InstrumentError · ${lab ? text[lab] : text.allLabs}`;
  for (const node of document.querySelectorAll('[data-copy]')) node.textContent = text[node.dataset.copy];
  const toggle = $('lab-language');
  toggle.textContent = language === 'de' ? 'EN' : 'DE';
  toggle.setAttribute('aria-label', language === 'de' ? 'Switch to English' : 'Zu Deutsch wechseln');
  menu.update({ language });
  fullscreen.update(language);
  $('lab-back').href = menu.href('spot');
  $('lab-orchestra').href = menu.href('orchestra');
  $('lab-nav').setAttribute('aria-label', text.allLabs);
  for (const tab of $('lab-nav').querySelectorAll('[data-lab]')) {
    tab.href = menu.href(route(tab.dataset.lab));
    if (lab === tab.dataset.lab) tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
  }
  $('lab-topic').textContent = lab ? text[`${lab}-topic`] : text.series;
  $('lab-title').textContent = lab ? text[lab] : text.title;
  $('lab-description').textContent = lab ? text[`${lab === 'percussion' ? experiment : lab}-detail`] : text.description;
  const experiments = $('lab-experiments');
  experiments.hidden = lab !== 'percussion';
  experiments.setAttribute('aria-label', text.experiments);
  for (const tab of experiments.querySelectorAll('[data-experiment]')) {
    const url = new URL(menu.href('lab-percussion'));
    if (tab.dataset.experiment !== 'membrane') url.searchParams.set('experiment', tab.dataset.experiment);
    tab.href = url.href;
    if (lab === 'percussion' && tab.dataset.experiment === experiment) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
  const content = $('lab-content');
  content.replaceChildren();
  renderSources(text);
  renderAudioStatus();
  if (!lab) return renderOverview(text);
  content.setAttribute('aria-busy','true');
  try {
    const mount = await (lab === 'percussion' ? PERCUSSION[experiment] : LABS[lab].load)();
    if (version !== turn) return;
    const windOptions = lab === 'winds' ? {
      instrument: new URLSearchParams(location.search).get('brass'),
      onInstrumentChange(instrument) {
        const url = new URL(location.href);
        url.searchParams.set('brass', instrument);
        window.history.replaceState(window.history.state, '', url);
      },
    } : {};
    const mounted = mount(content, { language, play: audio.play, stop: audio.stop, ...windOptions });
    cleanup = typeof mounted === 'function' ? mounted : mounted?.destroy?.bind(mounted);
  } catch (error) {
    console.error(error);
    if (version !== turn) return;
    content.textContent = text.error;
  } finally {
    if (version === turn) content.removeAttribute('aria-busy');
  }
}

$('lab-language').addEventListener('click', () => {
  language = language === 'de' ? 'en' : 'de';
  const next = new URL(location.href);
  next.searchParams.set('lang', language);
  window.history.replaceState(window.history.state, '', next);
  render();
});
window.addEventListener('pagehide', () => audio.stop());

await render();
