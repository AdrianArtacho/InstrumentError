import { createRng, generateEntryQuestion } from './engine.js?v=1.5.0';
import { INSTRUMENTS } from './instruments.js';
import { generateIntervalQuestion } from './interval-practice.js?v=1.6.0';
import { generateRangeQuestion } from './range-practice.js?v=1.7.0';

const NOTES_PER_INSTRUMENT = 3;

function modelsFor(instrumentIds) {
  const selected = instrumentIds === undefined ? null : new Set(instrumentIds);
  return INSTRUMENTS.filter(model => model.pitched && (!selected || selected.has(model.id)));
}

const cardRng = (seed, id) => createRng(JSON.stringify([seed, id]));

/** Range placement has one target per instrument. Judgment drills contrast
 * the true limits with a single generated near miss per instrument. */
export function rangeCards({ instrumentIds, mode, seed }) {
  const outcomes = mode === 'set' ? ['correct'] : ['correct', 'incorrect'];
  return modelsFor(instrumentIds).flatMap(model => outcomes.map(answer => {
    const id = `${model.id}:${answer}`;
    const question = generateRangeQuestion({ instrumentIds: [model.id], answer, rng: cardRng(seed, id) });
    return { id, question };
  }));
}

/** Each selected instrument contributes one interval question; instruments
 * with a nonzero transposition are more likely to appear earlier. */
export function intervalCards({ instrumentIds, seed }) {
  return modelsFor(instrumentIds).filter(model => Number.isInteger(model.transpose)).map(model => ({
    id: model.id,
    question: generateIntervalQuestion({ instrumentIds: [model.id], rng: cardRng(seed, model.id) }),
    weight: model.transpose ? 6 : 1,
  }));
}

/** Choose distinct prompts up front and keep their spellings and clefs intact
 * when a missed card is presented again in the same round. */
export function noteEntryCards({ instrumentIds, direction, seed }) {
  return modelsFor(instrumentIds).filter(model => Number.isInteger(model.transpose)).flatMap(model => {
    const rng = cardRng(seed, `${model.id}:${direction}`);
    const cards = [];
    const recentSignatures = [];
    const seenPitches = new Set();
    while (cards.length < NOTES_PER_INSTRUMENT) {
      const question = generateEntryQuestion({ instrumentIds: [model.id], direction, rng, recentSignatures });
      // Protect future instruments that cannot supply three distinct prompts.
      if (recentSignatures.includes(question.signature)) break;
      recentSignatures.push(question.signature);
      if (seenPitches.has(question.given.midi)) continue;
      seenPitches.add(question.given.midi);
      cards.push({ id: question.signature, question });
    }
    return cards;
  });
}
