import { createExerciseMenu } from './exercise-menu.js?v=1.14.0';
import { createFullscreenControl, fullscreenOffered } from './fullscreen-control.js?v=1.9.1';
import { loadState } from './session.js?v=1.3.0';
import { ORCHESTRA_WORKS } from './orchestra-data.js?v=1.14.0';
import { ORCHESTRA_PERFORMANCES } from './orchestra-history.js?v=1.14.0';
import { ORCHESTRA_EXTENSIONS } from './orchestra-extensions.js?v=1.14.0';
import { listOrchestraWorks, orchestraSort } from './orchestra-index.js?v=1.14.0';
import { renderOrchestraLayout } from './orchestra-layout.js?v=1.14.0';

const WORKS = [...ORCHESTRA_WORKS, ...ORCHESTRA_EXTENSIONS];

const COPY = {
  de: {
    skip: 'Zu den Orchesterbesetzungen', labs: 'Klanglabore', explore: 'Erkunden', title: 'Orchesterbesetzungen',
    kicker: 'PARTITUR · AUFFÜHRUNGSPRAXIS',
    intro: 'Wähle ein Werk aus. Der Bühnenplan zeigt die Instrumente der Partitur und, wo überliefert, die Streicherzahlen einzelner Aufführungen.',
    works: 'Werke', search: 'Werke suchen', searchHint: 'z. B. Dvořák oder 1893', sort: 'Sortieren nach', year: 'Entstehungsjahr', composer: 'Komponist:in',
    results: (n, total) => n === 0 ? 'Keine passenden Werke.' : `${n} von ${total} Werken`,
    roster: 'Besetzung anzeigen', score: 'Partitur', scoreForces: 'Besetzung laut Partitur',
    scoreInfo: 'Die Partitur gibt die Instrumente an. Die Spielerzahl wird nur angezeigt, wenn sie ausdrücklich belegt ist.',
    sources: 'Quellen zu diesem Werk', research: 'Weiterführende Recherche',
    researchNote: 'Die Angaben zu jedem Werk sind einzeln belegt. Diese Kataloge helfen bei der Suche nach weiteren Besetzungen.',
    researchLinks: [
      '— Partituren, Stimmen und Werkdaten.',
      '— Detaillierte Besetzungen und Fassungen, besonders ab dem 20. Jahrhundert.',
      '— Verlagskatalog mit Besetzungsangaben und teils digitalen Partituren.',
      '— Umfangreiches Besetzungsverzeichnis mit Angaben zu Zweitinstrumenten; Zugang im Abonnement.',
      '— Offene MusicXML-Partituren ausgewählter Orchestersätze.',
    ],
  },
  en: {
    skip: 'Skip to orchestral forces', labs: 'Sound labs', explore: 'Explore', title: 'Orchestral forces',
    kicker: 'SCORES · PERFORMANCE PRACTICE',
    intro: 'Choose a work to see the instruments in its score and, where records survive, the string numbers for individual performances.',
    works: 'Works', search: 'Search works', searchHint: 'e.g. Dvořák or 1893', sort: 'Sort by', year: 'Composition year', composer: 'Composer',
    results: (n, total) => n === 0 ? 'No matching works.' : `${n} of ${total} works`,
    roster: 'Show forces', score: 'Score', scoreForces: 'Forces in the score',
    scoreInfo: 'The score specifies the instruments. Player numbers appear where they are explicitly documented.',
    sources: 'Sources for this work', research: 'Further research',
    researchNote: 'Each work cites its own sources. Use these catalogues to look up other works.',
    researchLinks: [
      '— Scores, parts and work information.',
      '— Detailed instrumentation and versions, especially from the 20th century onward.',
      '— Publisher catalogue with instrumentation and some digital scores.',
      '— Extensive instrumentation index with doubling details; subscription required.',
      '— Open MusicXML scores for selected orchestral movements.',
    ],
  },
};
const RESEARCH = [
  ['IMSLP', 'https://imslp.org/'],
  ['Ressources IRCAM', 'https://ressources.ircam.fr/en'],
  ['Boosey & Hawkes', 'https://www.boosey.com/composer/'],
  ['Daniels’ Orchestral Music Online', 'https://daniels-orchestral.com/'],
  ['OpenScore Orchestra / Hauptstimme', 'https://zenodo.org/records/15425749/latest'],
];

const $ = id => document.getElementById(id);
const initial = new URL(location.href);
const storedLanguage = loadState().state.config.language;
const getLanguage = url => ['de', 'en'].includes(url.searchParams.get('lang'))
  ? url.searchParams.get('lang') : storedLanguage === 'en' ? 'en' : 'de';
const menu = createExerciseMenu({ trigger: $('exercise-menu-button'), current: 'orchestra' });
const fullscreen = createFullscreenControl({
  button: $('fullscreen-button'), offered: fullscreenOffered(initial.searchParams), status: $('fullscreen-status'),
});
const search = $('orchestra-search');
const sorter = $('orchestra-sort');
const roster = $('orchestra-roster');
const workList = $('orchestra-works');
let language, work, sort, performance;

function setFromLocation() {
  const url = new URL(location.href);
  language = getLanguage(url);
  sort = orchestraSort(url.searchParams.get('sort'));
  work = WORKS.find(item => item.id === url.searchParams.get('work'))
    ?? listOrchestraWorks(WORKS, { language })[0];
  performance = (ORCHESTRA_PERFORMANCES[work.id] ?? []).find(item => item.id === url.searchParams.get('performance'));
}
setFromLocation();

function viewURL({ item = work, ordering = sort, locale = language, variant } = {}) {
  const url = new URL(location.href);
  url.searchParams.set('work', item.id);
  if (ordering === 'composer') url.searchParams.set('sort', ordering);
  else url.searchParams.delete('sort');
  url.searchParams.set('lang', locale);
  if (variant) url.searchParams.set('performance', variant.id);
  else url.searchParams.delete('performance');
  return url;
}

function sourceLink(item) {
  const anchor = document.createElement('a');
  anchor.setAttribute('href', item.url);
  anchor.textContent = item.label;
  anchor.target = '_blank';
  anchor.rel = 'noopener';
  return anchor;
}

function renderIndex() {
  const text = COPY[language];
  const matches = listOrchestraWorks(WORKS, { sort, language, search: search.value });
  $('orchestra-results').textContent = text.results(matches.length, WORKS.length);
  workList.replaceChildren(...matches.map(item => {
    const entry = document.createElement('li');
    const link = document.createElement('a');
    link.dataset.work = item.id;
    link.href = viewURL({ item, variant: item.id === work.id ? performance : undefined }).href;
    if (item.id === work.id) link.setAttribute('aria-current', 'true');
    const year = document.createElement('span');
    year.className = 'orchestra-item-year';
    year.textContent = item.period ?? item.year;
    const details = document.createElement('span');
    const name = document.createElement('strong');
    const composer = document.createElement('small');
    name.textContent = item.title[language];
    composer.textContent = item.composer;
    details.append(name, composer);
    link.append(year, details);
    entry.append(link);
    return entry;
  }));
}

function applyPerformance() {
  const text = COPY[language];
  const note = $('orchestra-roster-note');
  note.textContent = performance ? performance.note[language] : text.scoreInfo;
  const source = $('orchestra-roster-source');
  source.hidden = !performance;
  if (performance) {
    source.href = performance.source.url;
    source.textContent = performance.source.label;
  } else {
    source.removeAttribute('href');
    source.textContent = '';
  }
  $('orchestra-layout').innerHTML = renderOrchestraLayout(work, { language, performance });
}

function renderDetail() {
  const text = COPY[language];
  $('orchestra-work-meta').textContent = `${work.composer} · ${work.period ?? work.year}`;
  $('orchestra-work-title').textContent = work.title[language];
  const score = $('orchestra-score');
  score.href = work.score.url;
  score.textContent = `${text.score}: ${work.score.label} ↗`;
  const note = $('orchestra-work-note');
  note.hidden = !work.notes;
  note.textContent = work.notes?.[language] ?? '';
  const variants = ORCHESTRA_PERFORMANCES[work.id] ?? [];
  $('orchestra-performance').hidden = variants.length === 0;
  const options = [['', text.scoreForces], ...variants.map(entry => [entry.id, entry.title[language]])];
  roster.replaceChildren(...options.map(([id, label]) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = label;
    return option;
  }));
  roster.value = performance?.id ?? '';
  const sources = $('orchestra-source-links');
  sources.replaceChildren(...work.sources.map(item => {
    const li = document.createElement('li');
    li.append(sourceLink(item));
    return li;
  }));
  applyPerformance();
}

function render() {
  const text = COPY[language];
  document.documentElement.lang = language;
  document.title = `InstrumentError · ${text.title}`;
  for (const element of document.querySelectorAll('[data-copy]')) element.textContent = text[element.dataset.copy];
  const toggle = $('orchestra-language');
  toggle.textContent = language === 'de' ? 'EN' : 'DE';
  toggle.setAttribute('aria-label', language === 'de' ? 'Switch to English' : 'Zu Deutsch wechseln');
  menu.update({ language });
  fullscreen.update(language);
  $('orchestra-home').href = menu.href('spot');
  $('orchestra-labs').href = menu.href('sound-labs');
  $('orchestra-page-link').href = viewURL({ variant: performance }).href;
  $('orchestra-nav').setAttribute('aria-label', text.explore);
  sorter.value = sort;
  search.placeholder = text.searchHint;
  $('orchestra-research-links').replaceChildren(...RESEARCH.map(([label, url], index) => {
    const li = document.createElement('li');
    li.append(sourceLink({ label, url }), ' ' + text.researchLinks[index]);
    return li;
  }));
  renderIndex();
  renderDetail();
}

function updateHistory(push = false) {
  const url = viewURL({ variant: performance });
  if (location.href !== url.href) window.history[push ? 'pushState' : 'replaceState'](window.history.state, '', url);
  $('orchestra-page-link').href = url.href;
}

search.addEventListener('input', renderIndex);
sorter.addEventListener('change', () => {
  sort = orchestraSort(sorter.value);
  updateHistory();
  renderIndex();
});
workList.addEventListener('click', event => {
  const link = event.target.closest('[data-work]');
  if (!link || event.button > 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  if (work.id !== link.dataset.work) {
    work = WORKS.find(item => item.id === link.dataset.work);
    performance = undefined;
    updateHistory(true);
    renderIndex();
    renderDetail();
  }
  const heading = $('orchestra-work-title');
  heading.focus({ preventScroll: true });
  if (window.matchMedia('(max-width: 760px)').matches) heading.scrollIntoView({ block: 'start' });
});
roster.addEventListener('change', () => {
  performance = (ORCHESTRA_PERFORMANCES[work.id] ?? []).find(entry => entry.id === roster.value);
  updateHistory();
  renderIndex();
  applyPerformance();
});
$('orchestra-language').addEventListener('click', () => {
  language = language === 'de' ? 'en' : 'de';
  updateHistory();
  render();
});
window.addEventListener('popstate', () => { setFromLocation(); render(); });

render();
