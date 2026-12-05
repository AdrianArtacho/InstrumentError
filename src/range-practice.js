import { entryPitch, entryStaffBounds, formatEntryKey, parseEntryKey } from './engine.js?v=1.5.0';
import { getInstrument, INSTRUMENTS } from './instruments.js';
import { pitchKey, transposeKey } from './pitch-view.js?v=1.5.0';

const MAX_DEVIATION = 2;
const pick = (items, rng) => items[Math.floor(rng() * items.length)];

function nextOutcome(recent, rng) {
  const lastThree = recent.slice(-3);
  if (lastThree.length === 3 && lastThree.every(answer => answer === lastThree[0])) {
    return lastThree[0] === 'correct' ? 'incorrect' : 'correct';
  }
  const difference = recent.reduce((balance, answer) => balance + (answer === 'correct' ? 1 : -1), 0);
  return difference >= 2 ? 'incorrect' : difference <= -2 ? 'correct' : rng() < 0.5 ? 'correct' : 'incorrect';
}

/** Generate a reference and proposal in written MIDI; changing the pitch view
 * projects these same endpoints so it does not change the answer. */
export function generateRangeQuestion({ instrumentIds, rng = Math.random, recentInstrumentIds = [],
  recentAnswers = [], answer = nextOutcome(recentAnswers, rng) } = {}) {
  if (!['correct', 'incorrect'].includes(answer)) throw new TypeError('Unknown range exercise outcome.');
  const instruments = INSTRUMENTS.filter(instrument => instrument.pitched &&
    (instrumentIds === undefined || instrumentIds.includes(instrument.id)));
  if (!instruments.length) throw new RangeError('No selected instrument supports the range exercise.');
  const fresh = instruments.filter(instrument => !recentInstrumentIds.includes(instrument.id));
  const instrument = fresh.length ? pick(fresh, rng) : instruments.reduce((oldest, candidate) =>
    recentInstrumentIds.lastIndexOf(candidate.id) < recentInstrumentIds.lastIndexOf(oldest.id) ? candidate : oldest);

  const writtenRange = Object.freeze([...instrument.writtenRange]);
  let proposedRange = writtenRange;
  if (answer === 'incorrect') {
    // Narrowing the span can be as misleading as extending it: the task asks
    // for the two reference limits, not just for pitches inside the range.
    const changed = pick([0, 0, 1, 1, 2], rng);
    const offset = () => pick([-MAX_DEVIATION, -1, 1, MAX_DEVIATION], rng);
    proposedRange = Object.freeze([
      writtenRange[0] + (changed !== 1 ? offset() : 0),
      writtenRange[1] + (changed !== 0 ? offset() : 0),
    ]);
  }
  return Object.freeze({ instrumentId: instrument.id, answer, writtenRange, proposedRange });
}

function projectedBound(writtenMidi, shift) {
  const midi = writtenMidi + shift;
  const key = transposeKey(pitchKey(writtenMidi), midi, shift);
  return Object.freeze({ midi, key, ...parseEntryKey(key) });
}

function project(range, shift) {
  return Object.freeze({ lower: projectedBound(range[0], shift), upper: projectedBound(range[1], shift) });
}

/** Preserve the instrument's orchestral clef in both written and concert views. */
export function rangePracticeView(question, pitchView = 'written') {
  const { clef, transpose } = getInstrument(question.instrumentId);
  const shift = pitchView === 'sounding' ? transpose : 0;
  const expected = project(question.writtenRange, shift);
  const proposed = project(question.proposedRange, shift);
  const staff = entryStaffBounds(clef);
  // Fit to the staff and the pool of possible endpoints, never to the outcome.
  // Round outward to octave bands and add space for manual input past either edge.
  const possibleSteps = question.writtenRange.flatMap(midi =>
    Array.from({ length: 1 + MAX_DEVIATION * 2 }, (_, index) =>
      projectedBound(midi + index - MAX_DEVIATION, shift).step));
  const minStep = Math.min(staff.minStep, Math.floor((Math.min(...possibleSteps) - 2) / 7) * 7);
  const maxStep = Math.max(staff.maxStep, Math.ceil((Math.max(...possibleSteps) + 2) / 7) * 7);
  return Object.freeze({ clef, minStep, maxStep, expected, proposed });
}

/** A range exercise grades the actual pitch and octave of each bound, so an
 * enharmonic equivalent gets credit. The reveal uses the model's spelling. */
export function gradeRangeBounds(view, entered) {
  const grade = (bound, expected) => {
    const pitch = entryPitch(bound?.step, bound?.accidental);
    if (!pitch) return 'unset';
    return pitch.midi === expected.midi ? 'correct' : pitch.midi < expected.midi ? 'too-low' : 'too-high';
  };
  const lower = grade(entered?.lower, view.expected.lower);
  const upper = grade(entered?.upper, view.expected.upper);
  return { correct: lower === 'correct' && upper === 'correct', lower, upper };
}

export function rangePitchLabel(bound, language = 'de') {
  const pitch = bound && entryPitch(bound.step, bound.accidental);
  return pitch ? formatEntryKey(pitch.key, language) : '';
}
