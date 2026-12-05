import test from 'node:test';
import assert from 'node:assert/strict';
import { createMasteryDeck } from '../src/mastery-deck.js';

const makeCards = seed => ['a', 'b', 'c'].map(id => ({ id, question: `${id}:${seed}` }));
const memoryStorage = () => {
  const values = new Map();
  return { values, getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};
const config = options => ({ key: 'range:set:written', instrumentIds: ['violin'], makeCards, rng: () => 0, ...options });

test('missed cards return later while correct cards retire for this round', () => {
  const deck = createMasteryDeck(config({ storage: null }));
  assert.equal(deck.draw().id, 'a');
  assert.equal(deck.draw().id, 'a');
  assert.equal(deck.record('b', true).attempted, 0);
  assert.equal(deck.record('a', 'incorrect').attempted, 0);
  assert.equal(deck.record('a', false).mastered, 0);
  assert.equal(deck.record('a', true).attempted, 1);

  assert.equal(deck.draw().id, 'b');
  assert.equal(deck.record('b', true).mastered, 1);
  assert.equal(deck.draw().id, 'c');
  deck.record('c', false);

  assert.equal(deck.draw().id, 'a');
  deck.record('a', true);
  assert.equal(deck.draw().id, 'c');
  assert.deepEqual(deck.record('c', true), {
    mastered: 3, total: 3, complete: true, round: 1, correct: 3, attempted: 5,
  });
});

test('one remaining missed card stays available until answered correctly', () => {
  const deck = createMasteryDeck(config({ makeCards: () => [{ id: 'a', question: {} }], storage: null }));
  for (let i = 0; i < 4; i++) {
    assert.equal(deck.draw().id, 'a');
    assert.equal(deck.record('a', false).complete, false);
  }
  assert.equal(deck.draw().id, 'a');
  assert.equal(deck.record('a', true).complete, true);
});

test('reload preserves the question, attempt counts, and completed round until the next draw', () => {
  const options = config({ storage: memoryStorage() });
  let deck = createMasteryDeck(options);
  const first = deck.draw();
  deck = createMasteryDeck(options);
  assert.deepEqual(deck.draw(), first);
  deck.record(first.id, false);
  deck.record(deck.draw().id, true);

  deck = createMasteryDeck(options);
  assert.equal(deck.progress().mastered, 1);
  assert.equal(deck.progress().attempted, 2);
  assert.equal(deck.draw().id, 'c');
  deck.record('c', true);
  assert.deepEqual(deck.draw(), first);
  deck.record(first.id, true);

  deck = createMasteryDeck({ ...options, rng: () => 0.99 });
  assert.equal(deck.progress().complete, true);
  const next = deck.draw();
  assert.deepEqual(next, makeCards(0)[2]);
  assert.deepEqual(deck.progress(), {
    mastered: 0, total: 3, complete: false, round: 2, correct: 3, attempted: 4,
  });
  const refilled = new Set([next.question]);
  deck.record(next.id, true);
  while (!deck.progress().complete) {
    const card = deck.draw();
    refilled.add(card.question);
    deck.record(card.id, true);
  }
  assert.deepEqual(refilled, new Set(makeCards(0).map(card => card.question)));
});

test('instrument filtering and exercise keys keep independent progress', () => {
  const options = config({ storage: memoryStorage(), instrumentIds: ['violin', 'viola'] });
  const deck = createMasteryDeck(options);
  deck.record(deck.draw().id, true);
  const reordered = createMasteryDeck({ ...options, instrumentIds: ['viola', 'violin', 'viola'] });
  assert.equal(reordered.progress().mastered, 1);
  for (const change of [{ instrumentIds: ['violin'] }, { key: 'range:set:sounding' }, { key: 'range:judge:written' }]) {
    assert.equal(createMasteryDeck({ ...options, ...change }).progress().mastered, 0);
  }
});

test('optional weights affect the draw without making ordinary cards unmasterable', () => {
  const deck = createMasteryDeck(config({
    makeCards: seed => makeCards(seed).map(card => card.id === 'b' ? { ...card, weight: 9 } : card),
    rng: () => 0.65, storage: null,
  }));
  assert.equal(deck.draw().id, 'b');
  deck.record('b', true);
  assert.equal(deck.draw().id, 'c');
  deck.record('c', true);
  assert.equal(deck.draw().id, 'a');
  assert.equal(deck.record('a', true).complete, true);
});

test('invalid saved IDs and unavailable storage do not interrupt practice', () => {
  const storage = memoryStorage();
  createMasteryDeck(config({ storage })).draw();
  const [key, json] = [...storage.values][0];
  for (const invalid of ['{', JSON.stringify({ ...JSON.parse(json), active: 'bogus' })]) {
    storage.setItem(key, invalid);
    const deck = createMasteryDeck(config({ storage }));
    assert.equal(deck.progress().attempted, 0);
    assert.equal(deck.draw().id, 'a');
  }
  const denied = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  const deck = createMasteryDeck(config({ storage: denied }));
  assert.equal(deck.record(deck.draw().id, true).mastered, 1);
});
