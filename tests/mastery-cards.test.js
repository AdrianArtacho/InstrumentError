import assert from 'node:assert/strict';
import test from 'node:test';
import { INSTRUMENTS } from '../src/instruments.js';
import { ENTRY_DIRECTIONS, gradeEntryAnswer, parseEntryKey } from '../src/engine.js';
import { intervalCards, noteEntryCards, rangeCards } from '../src/mastery-cards.js';

const instrumentIds = ['oboe', 'clarinet-a'];

test('range sets cover the selected instruments and judgments contrast the true limits with a near miss', () => {
  const set = rangeCards({ instrumentIds, seed: 3, mode: 'set' });
  const judge = rangeCards({ instrumentIds, seed: 3, mode: 'judge' });
  assert.equal(set.length, instrumentIds.length);
  assert.equal(judge.length, instrumentIds.length * 2);
  for (const id of instrumentIds) {
    const model = INSTRUMENTS.find(i => i.id === id);
    const placement = set.find(card => card.question.instrumentId === id);
    const examples = judge.filter(card => card.question.instrumentId === id).map(card => card.question);
    assert.deepEqual(placement.question.writtenRange, model.writtenRange);
    assert.deepEqual(examples.find(q => q.answer === 'correct').proposedRange, model.writtenRange);
    const { proposedRange } = examples.find(q => q.answer === 'incorrect');
    assert.notDeepEqual(proposedRange, model.writtenRange);
    assert.ok(proposedRange.every((pitch, i) => Math.abs(pitch - model.writtenRange[i]) <= 2));
  }
});

test('interval rounds contain a solvable choice per model and favor transposing instruments', () => {
  const cards = intervalCards({ instrumentIds, seed: 7 });
  assert.equal(cards.length, 2);
  for (const { id, question } of cards) {
    const model = INSTRUMENTS.find(i => i.id === id);
    assert.equal(question.instrumentId, id);
    assert.equal(question.correctOffset, model.transpose);
    assert.equal(question.options.filter(option => option.offset === model.transpose).length, 1);
  }
  assert.ok(cards.find(c => c.id === 'clarinet-a').weight > cards.find(c => c.id === 'oboe').weight);
});

test('all instruments supply three pitch-distinct and playable note entry cards per direction', () => {
  for (const direction of ENTRY_DIRECTIONS) {
    const cards = noteEntryCards({ direction, seed: 41 });
    assert.equal(cards.length, INSTRUMENTS.length * 3);
    assert.equal(new Set(cards.map(card => card.id)).size, cards.length);
    for (const instrument of INSTRUMENTS) {
      const entries = cards.filter(card => card.question.instrumentId === instrument.id);
      assert.equal(entries.length, 3);
      assert.equal(new Set(entries.map(card => card.question.given.midi)).size, 3);
      for (const { question } of entries) {
        const [written, sounding] = direction === 'written-to-sounding'
          ? [question.given, question.expected] : [question.expected, question.given];
        assert.ok(written.midi >= instrument.writtenRange[0] && written.midi <= instrument.writtenRange[1]);
        assert.equal(sounding.midi - written.midi, instrument.transpose);
        assert.equal(gradeEntryAnswer(question, parseEntryKey(question.expected.key)), 'correct');
      }
    }
  }
});

test('a set seed recreates the same prompts across reordered filters and differs for a fresh set', () => {
  for (const build of [rangeCards, intervalCards, noteEntryCards]) {
    const options = { instrumentIds, mode: 'judge', direction: 'written-to-sounding', seed: 1 };
    const first = build(options);
    assert.deepEqual(first, build({ ...options, instrumentIds: ['clarinet-a', 'oboe', 'oboe'] }));
    assert.deepEqual(build({ ...options, instrumentIds: [] }), []);
    assert.ok([2, 3, 4, 5].some(seed =>
      JSON.stringify(build({ ...options, seed })) !== JSON.stringify(first)));
  }
});
