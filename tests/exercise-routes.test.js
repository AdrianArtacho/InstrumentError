import test from 'node:test';
import assert from 'node:assert/strict';
import { exerciseUrl } from '../src/exercise-routes.js';
import { readExerciseLink } from '../src/exercise-link.js';

const root = 'https://adrianartacho.github.io/InstrumentError/';
const follow = (target, url, current, extra = {}) => new URL(exerciseUrl(target, { current, url, ...extra }));

test('all exercise URLs stay on the repository subpath and select their mode', () => {
  const expected = [
    ['spot', 'index.html', {}],
    ['range-judge', 'range-practice.html', { mode: 'judge' }],
    ['range-set', 'range-practice.html', { mode: 'set' }],
    ['interval', 'interval-practice.html', {}],
    ['written-to-sounding', 'note-entry.html', { direction: 'written-to-sounding' }],
    ['sounding-to-written', 'note-entry.html', { direction: 'sounding-to-written' }],
    ['harmonics-judge', 'harmonics.html', { mode: 'judge' }],
    ['harmonics-set', 'harmonics.html', { mode: 'set' }],
    ['sound-labs', 'sound-labs.html', {}],
    ['orchestra', 'orchestra.html', {}],
    ['lab-strings', 'sound-labs.html', { lab: 'strings' }],
    ['lab-winds', 'sound-labs.html', { lab: 'winds' }],
    ['lab-percussion', 'sound-labs.html', { lab: 'percussion' }],
  ];
  for (const [target, file, params] of expected) {
    const url = follow(target, root + 'note-entry.html?irrelevant=no#score', 'written-to-sounding', { language: 'en' });
    assert.equal(url.origin + url.pathname, root + file);
    assert.deepEqual(Object.fromEntries(url.searchParams), { ...params, lang: 'en' });
    assert.equal(url.hash, '');
  }
});

test('ordinary Spot errors resumes its local session when returning from another drill', () => {
  const outgoing = follow('range-set', root + '?fullscreen=1&preview=1', 'spot', {
    instrumentIds: ['viola', 'cello'], language: 'de',
  });
  assert.equal(outgoing.searchParams.get('instruments'), 'viola,cello');
  assert.equal(outgoing.searchParams.get('quiz'), 'fullscreen=1');

  const intermediate = follow('interval', outgoing, 'range-set');
  assert.equal(intermediate.searchParams.get('instruments'), 'viola,cello');
  const back = follow('spot', intermediate, 'interval');
  assert.deepEqual(readExerciseLink(back.searchParams), { fullscreen: true });
  assert.equal(back.searchParams.get('preview'), '1');
  assert.equal(back.searchParams.get('lang'), 'de');
  assert.equal(back.searchParams.has('quiz'), false);

  const plain = follow('range-judge', root, 'spot', { instrumentIds: ['violin'] });
  assert.equal(plain.searchParams.get('quiz'), '');
  assert.equal(follow('spot', plain, 'range-judge').searchParams.has('instruments'), false);
});

test('an original filtered Spot errors link retains its aliases and rule selection on return', () => {
  const source = new URL(root + '?instruments=woodwinds&instruments=viola&errors=written-range&fullscreen=true');
  const original = readExerciseLink(source.searchParams);
  const current = follow('sounding-to-written', source, 'spot', {
    instrumentIds: ['flute', 'viola'],
    quizQuery: source.searchParams,
  });
  assert.equal(current.searchParams.get('instruments'), 'flute,viola');
  assert.equal(current.searchParams.get('errors'), 'written-range');

  const returnToQuiz = follow('spot', current, 'sounding-to-written');
  assert.deepEqual(returnToQuiz.searchParams.getAll('instruments'), ['woodwinds', 'viola']);
  assert.deepEqual(readExerciseLink(returnToQuiz.searchParams), original);
});

test('standalone links preserve current filters and pitch, with optional pitch override', () => {
  const source = root + 'range-practice.html?mode=set&pitch=sounding&instruments=strings&instruments=trumpet-bb&errors=transposition&lang=en';
  const intermediate = follow('interval', source, 'range-set');
  assert.deepEqual(intermediate.searchParams.getAll('instruments'), ['strings', 'trumpet-bb']);
  assert.equal(intermediate.searchParams.has('quiz'), false);
  assert.equal(intermediate.searchParams.get('pitch'), 'sounding');
  const defaultReturn = follow('range-judge', intermediate, 'interval');
  assert.equal(defaultReturn.searchParams.get('pitch'), 'sounding');
  const override = follow('range-judge', intermediate, 'interval', { pitch: 'written' });
  assert.equal(override.searchParams.get('pitch'), 'written');
  const back = follow('spot', intermediate, 'interval');
  assert.equal(back.searchParams.get('errors'), 'transposition');
  assert.deepEqual(back.searchParams.getAll('instruments'), ['strings', 'trumpet-bb']);
});

test('return context cannot change the site, destination path, language or preview mode', () => {
  const source = new URL('interval-practice.html', root);
  source.searchParams.set('quiz', 'url=https://another.example&mode=set&lang=xx&preview=1&instruments=viola');
  source.searchParams.set('lang', 'de');
  const back = follow('spot', source, 'interval');
  assert.equal(back.origin + back.pathname, root + 'index.html');
  assert.deepEqual(Object.fromEntries(back.searchParams), { lang: 'de', instruments: 'viola' });
  assert.throws(() => follow('__proto__', root, 'spot'), RangeError);
});

test('a fullscreen offer follows the current drill back to the original quiz', () => {
  const source = root + 'note-entry.html?quiz=&fullscreen=1&instruments=viola';
  const intermediate = follow('interval', source, 'written-to-sounding');
  assert.equal(intermediate.searchParams.get('fullscreen'), '1');
  const back = follow('spot', intermediate, 'interval');
  assert.equal(back.searchParams.get('fullscreen'), '1');
  assert.equal(back.searchParams.has('instruments'), false);
});

test('harmonics mode switches preserve instrument filters, fullscreen and the original quiz', () => {
  const source = root + '?instruments=strings&errors=transposition&fullscreen=1&preview=1';
  const judge = follow('harmonics-judge', source, 'spot', { language: 'de' });
  const enter = follow('harmonics-set', judge, 'harmonics-judge');
  assert.equal(enter.searchParams.get('mode'), 'set');
  assert.equal(enter.searchParams.get('instruments'), 'strings');
  assert.equal(enter.searchParams.get('fullscreen'), '1');
  assert.equal(enter.searchParams.get('preview'), '1');
  assert.equal(enter.searchParams.get('lang'), 'de');
  const back = follow('spot', enter, 'harmonics-set');
  assert.deepEqual(readExerciseLink(back.searchParams), readExerciseLink(new URL(source).searchParams));
});

test('switching sound labs carries exercise context without leaking lab selection to a quiz', () => {
  const source = root + '?instruments=clarinet-bb&errors=transposition&fullscreen=1&preview=1';
  const overview = follow('sound-labs', source, 'spot', { language: 'en', instrumentIds: ['viola'] });
  const strings = follow('lab-strings', overview, 'sound-labs');
  const winds = follow('lab-winds', strings, 'lab-strings');
  const percussion = follow('lab-percussion', winds, 'lab-winds');
  assert.equal(percussion.searchParams.get('lab'), 'percussion');
  assert.equal(percussion.searchParams.get('instruments'), 'viola');
  assert.equal(percussion.searchParams.get('fullscreen'), '1');
  assert.equal(percussion.searchParams.get('preview'), '1');
  assert.equal(percussion.searchParams.get('lang'), 'en');
  assert.equal(follow('sound-labs', percussion, 'lab-percussion').searchParams.has('lab'), false);

  const back = follow('spot', percussion, 'lab-percussion');
  assert.equal(back.searchParams.has('lab'), false);
  assert.deepEqual(readExerciseLink(back.searchParams), readExerciseLink(new URL(source).searchParams));
});

test('orchestral forces keeps the original quiz context without carrying explorer controls to other pages', () => {
  const source = root + '?instruments=strings&errors=written-range&fullscreen=1&preview=1';
  const lab = follow('lab-winds', source, 'spot', { language: 'en', instrumentIds: ['horn-f'] });
  const orchestra = follow('orchestra', lab, 'lab-winds');
  assert.equal(orchestra.searchParams.has('lab'), false);
  assert.equal(orchestra.searchParams.get('instruments'), 'horn-f');
  assert.equal(orchestra.searchParams.get('lang'), 'en');
  assert.equal(orchestra.searchParams.get('fullscreen'), '1');
  orchestra.searchParams.set('work', 'beethoven-4');
  orchestra.searchParams.set('sort', 'composer');
  const back = follow('spot', orchestra, 'orchestra');
  assert.equal(back.searchParams.has('work'), false);
  assert.equal(back.searchParams.has('sort'), false);
  assert.deepEqual(readExerciseLink(back.searchParams), readExerciseLink(new URL(source).searchParams));
  assert.equal(back.searchParams.get('preview'), '1');
});
