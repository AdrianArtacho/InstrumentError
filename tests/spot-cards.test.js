import assert from 'node:assert/strict';
import test from 'node:test';
import { RULES, validateQuestion } from '../src/engine.js';
import { INSTRUMENTS } from '../src/instruments.js';
import { spotCards } from '../src/spot-cards.js';

const instrumentIds = INSTRUMENTS.map(instrument => instrument.id);
const ruleIds = RULES.map(rule => rule.id);

test('spot error rounds cover each enabled rule in both correct and incorrect examples', () => {
  const config = { instrumentIds, ruleIds, seed: 85 };
  const cards = spotCards(config);
  assert.equal(cards.length, 10);
  assert.deepEqual(cards, spotCards({ ...config, instrumentIds: [...instrumentIds].reverse(), ruleIds: [...ruleIds].reverse() }));
  assert.equal(new Set(cards.map(card => card.id)).size, cards.length);
  assert.equal(new Set(cards.map(card => card.question.signature)).size, cards.length);
  for (const ruleId of ruleIds) {
    const questions = cards.filter(card => card.question.scenario === ruleId).map(card => card.question);
    assert.deepEqual(new Set(questions.map(question => question.answer)), new Set(['correct', 'incorrect']));
    for (const question of questions) {
      assert.deepEqual(validateQuestion(question).map(finding => finding.ruleId), question.answer === 'correct' ? [] : [ruleId]);
    }
  }
});

test('single instrument decks have ten distinct examples and respect the selected rule', () => {
  for (const instrument of INSTRUMENTS) for (const rule of RULES.filter(rule => rule.supports(instrument))) {
    const cards = spotCards({ instrumentIds: [instrument.id], ruleIds: [rule.id], seed: 43 });
    assert.equal(cards.length, 10);
    assert.equal(new Set(cards.map(card => card.question.signature)).size, cards.length);
    assert.ok(cards.every(card => card.question.instrumentId === instrument.id && card.question.scenario === rule.id));
    assert.equal(cards.filter(card => card.question.answer === 'correct').length, 5);
  }
});
