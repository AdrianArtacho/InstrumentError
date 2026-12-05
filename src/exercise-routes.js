// The return context contains only recognized quiz filters, never a URL.
const QUIZ_FIELDS = ['instruments', 'errors', 'fullscreen'];
const ROUTES = {
  spot: ['index.html'],
  'range-judge': ['range-practice.html', { mode: 'judge' }],
  'range-set': ['range-practice.html', { mode: 'set' }],
  interval: ['interval-practice.html'],
  'written-to-sounding': ['note-entry.html', { direction: 'written-to-sounding' }],
  'sounding-to-written': ['note-entry.html', { direction: 'sounding-to-written' }],
  'harmonics-judge': ['harmonics.html', { mode: 'judge' }],
  'harmonics-set': ['harmonics.html', { mode: 'set' }],
  'sound-labs': ['sound-labs.html'],
  orchestra: ['orchestra.html'],
  'lab-strings': ['sound-labs.html', { lab: 'strings' }],
  'lab-winds': ['sound-labs.html', { lab: 'winds' }],
  'lab-percussion': ['sound-labs.html', { lab: 'percussion' }],
};

function copyFields(from, to, fields) {
  for (const field of fields) {
    for (const value of from.getAll(field)) to.append(field, value);
  }
}

/**
 * Keep the active instrument selection separate from the original Spot errors
 * link, which identifies the local progress to resume. An empty quiz marker
 * means that Spot errors was opened with ordinary local settings.
 */
export function exerciseUrl(target, { current, url, language, instrumentIds, quizQuery, pitch }) {
  if (!Object.hasOwn(ROUTES, target)) throw new RangeError('Unknown exercise: ' + target);
  const source = new URL(url);
  const params = source.searchParams;
  const [path, mode] = ROUTES[target];
  const next = new URL('./' + path, source);
  for (const [field, value] of Object.entries(mode ?? {})) next.searchParams.set(field, value);

  const locale = language ?? params.get('lang');
  if (locale === 'de' || locale === 'en') next.searchParams.set('lang', locale);
  if (params.get('preview') === '1') next.searchParams.set('preview', '1');
  const pitchView = pitch ?? params.get('pitch');
  if (pitchView === 'written' || pitchView === 'sounding') next.searchParams.set('pitch', pitchView);

  const hasQuizContext = current === 'spot' || params.has('quiz');
  const originalQuiz = current === 'spot' ? new URLSearchParams(quizQuery ?? params) : new URLSearchParams(params.get('quiz'));
  const returnQuery = new URLSearchParams();
  copyFields(originalQuiz, returnQuery, QUIZ_FIELDS);

  if (target === 'spot') {
    copyFields(hasQuizContext ? returnQuery : params, next.searchParams, QUIZ_FIELDS);
    // Fullscreen is a display preference, not part of the saved quiz identity.
    if (['1', 'true'].includes(params.get('fullscreen'))) next.searchParams.set('fullscreen', '1');
  } else {
    if (instrumentIds === undefined) copyFields(params, next.searchParams, ['instruments']);
    else if (instrumentIds.length) next.searchParams.set('instruments', instrumentIds.join(','));
    copyFields(params, next.searchParams, ['errors', 'fullscreen']);
    if (hasQuizContext) next.searchParams.set('quiz', returnQuery.toString());
  }
  return next.href;
}
