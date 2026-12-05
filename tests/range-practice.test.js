import assert from 'node:assert/strict';
import test from 'node:test';
import { createRng, entryPitch, entryStaffBounds, parseEntryKey } from '../src/engine.js';
import { INSTRUMENTS } from '../src/instruments.js';
import { generateRangeQuestion, gradeRangeBounds, rangePitchLabel, rangePracticeView } from '../src/range-practice.js';

const forInstrument = (id, answer = 'correct', rng = createRng(id)) =>
  generateRangeQuestion({ instrumentIds: [id], answer, rng });

test('written and sounding reference limits honor the model and retain its usual clef', () => {
  for (const instrument of INSTRUMENTS) {
    const question = forInstrument(instrument.id);
    for (const mode of ['written', 'sounding']) {
      const { clef, expected, proposed, minStep, maxStep } = rangePracticeView(question, mode);
      const shift = mode === 'sounding' ? instrument.transpose : 0;
      assert.equal(clef, instrument.clef);
      assert.deepEqual([expected.lower.midi, expected.upper.midi], instrument.writtenRange.map(midi => midi + shift));
      assert.deepEqual(proposed, expected);
      for (const bound of [expected.lower, expected.upper]) {
        assert.deepEqual(entryPitch(bound.step, bound.accidental), { midi: bound.midi, key: bound.key });
        assert.ok(bound.step > minStep && bound.step < maxStep);
      }
      assert.ok(minStep <= entryStaffBounds(clef).minStep && maxStep >= entryStaffBounds(clef).maxStep);
    }
  }
  const horn = forInstrument('horn-f');
  assert.deepEqual(rangePracticeView(horn), rangePracticeView(horn, 'written'));
  assert.equal(rangePitchLabel(rangePracticeView(horn).expected.lower), 'F♯2');
  assert.equal(rangePitchLabel(rangePracticeView(horn, 'sounding').expected.lower, 'en'), 'B1');
  assert.equal(rangePitchLabel(rangePracticeView(forInstrument('glockenspiel'), 'sounding').expected.upper), 'C8');
});

test('wrong ranges vary one or both near-edge pitches, without changing the displayed staff extent', () => {
  const rng = createRng(31);
  const distinctChanges = new Set();
  for (const instrument of INSTRUMENTS) {
    const correct = forInstrument(instrument.id);
    for (let round = 0; round < 20; round++) {
      const incorrect = forInstrument(instrument.id, 'incorrect', rng);
      const offsets = incorrect.proposedRange.map((pitch, index) => pitch - correct.writtenRange[index]);
      assert.ok(offsets.some(offset => offset !== 0));
      assert.ok(offsets.every(offset => Math.abs(offset) <= 2));
      distinctChanges.add(offsets.map(Math.sign).join(','));
      for (const mode of ['written', 'sounding']) {
        const view = rangePracticeView(incorrect, mode);
        const reference = rangePracticeView(correct, mode);
        assert.deepEqual([view.minStep, view.maxStep], [reference.minStep, reference.maxStep]);
        assert.deepEqual(view.expected, reference.expected);
        assert.equal(view.proposed.lower.midi - view.expected.lower.midi, offsets[0]);
        assert.equal(view.proposed.upper.midi - view.expected.upper.midi, offsets[1]);
        assert.ok(view.proposed.lower.step > view.minStep && view.proposed.upper.step < view.maxStep);
      }
    }
  }
  assert.deepEqual(distinctChanges, new Set(['-1,-1', '-1,0', '-1,1', '0,-1', '0,1', '1,-1', '1,0', '1,1']));
});

test('entry grading is independent for each bound, with correct octave and enharmonic equivalence', () => {
  const view = rangePracticeView(forInstrument('bass-clarinet'), 'sounding');
  assert.deepEqual(gradeRangeBounds(view, { lower: parseEntryKey('a#/1'), upper: parseEntryKey('g/5') }),
    { correct: true, lower: 'correct', upper: 'correct' });
  assert.deepEqual(gradeRangeBounds(view, { lower: parseEntryKey('bb/0'), upper: parseEntryKey('g#/5') }),
    { correct: false, lower: 'too-low', upper: 'too-high' });
  assert.deepEqual(gradeRangeBounds(view, { upper: parseEntryKey('gb/5') }),
    { correct: false, lower: 'unset', upper: 'too-low' });
});

test('filtered sessions cycle through the instrument pool and balance both outcomes', () => {
  const instrumentIds = ['cello', 'glockenspiel', 'horn-f'];
  const rng = createRng(97);
  const recentAnswers = [];
  const recentInstrumentIds = [];
  for (let round = 0; round < 100; round++) {
    const question = generateRangeQuestion({ instrumentIds, rng, recentInstrumentIds, recentAnswers });
    assert.ok(instrumentIds.includes(question.instrumentId));
    assert.ok(!recentInstrumentIds.slice(-2).includes(question.instrumentId));
    recentInstrumentIds.push(question.instrumentId);
    recentAnswers.push(question.answer);
    const lastFour = recentAnswers.slice(-4);
    if (lastFour.length === 4) assert.ok(new Set(lastFour).size > 1);
  }
  assert.ok(Math.abs(recentAnswers.filter(answer => answer === 'correct').length - 50) <= 2);
  assert.throws(() => generateRangeQuestion({ instrumentIds: ['missing'] }), RangeError);
});
