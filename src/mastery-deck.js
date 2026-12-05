/** Finite practice rounds saved on this browser, independently by exercise and selection. */
const VERSION = 1;
const RECENCY_LIMIT = 3;
const SEED_SPACE = 2 ** 32;
const count = n => Number.isSafeInteger(n) && n >= 0;

function readStorage(storage) {
  try { return storage === undefined ? globalThis.localStorage : storage; }
  catch { return null; }
}

function readState(storage, storageKey) {
  try { return JSON.parse(storage?.getItem(storageKey) ?? 'null'); }
  catch { return null; }
}

function validHeader(state) {
  return state?.version === VERSION && count(state.seed) && state.seed < SEED_SPACE &&
    count(state.round) && state.round >= 1 && count(state.correct) && count(state.attempted) &&
    state.correct <= state.attempted && Array.isArray(state.mastered) &&
    Array.isArray(state.recent) && state.recent.length <= RECENCY_LIMIT;
}

function validProgress(state, cards) {
  const hasCard = id => cards.has(id);
  return state.mastered.length <= cards.size && new Set(state.mastered).size === state.mastered.length &&
    state.mastered.every(hasCard) && state.recent.every(hasCard) &&
    (state.active === null || (hasCard(state.active) && !state.mastered.includes(state.active))) &&
    state.correct === state.mastered.length + (state.round - 1) * cards.size &&
    state.recent.length <= state.attempted;
}

/**
 * makeCards(seed) deterministically builds nonempty, uniquely identified
 * cards { id, question, weight? }. Only the seed and progress are stored.
 * A draw stays current until recorded. Correct cards leave this round;
 * missed cards stay in the pool and get a short cooling-off period. The
 * next round restores the same questions in a new random order.
 */
export function createMasteryDeck({ key, instrumentIds = [], makeCards, storage, rng = Math.random }) {
  const target = readStorage(storage);
  const storageKey = `instrument-error.mastery.v${VERSION}:${JSON.stringify([key, [...new Set(instrumentIds)].sort()])}`;

  function makeRound(seed) {
    const result = new Map();
    const cards = makeCards(seed);
    if (!Array.isArray(cards) || !cards.length) throw new RangeError('A mastery deck must contain at least one card.');
    for (const card of cards) {
      if (!card || typeof card.id !== 'string' || !card.id || result.has(card.id)) {
        throw new TypeError('Mastery cards must have distinct string IDs.');
      }
      result.set(card.id, card);
    }
    return result;
  }

  const initial = () => ({
    version: VERSION, round: 1, seed: Math.floor(rng() * SEED_SPACE) >>> 0, active: null,
    mastered: [], recent: [], correct: 0, attempted: 0,
  });
  let state = readState(target, storageKey);
  let cards;
  if (validHeader(state)) {
    cards = makeRound(state.seed);
    if (!validProgress(state, cards)) cards = undefined;
  }
  if (!cards) {
    state = initial();
    cards = makeRound(state.seed);
  }

  function save() {
    try { target?.setItem(storageKey, JSON.stringify(state)); }
    catch { /* Continue in memory when the browser denies storage. */ }
  }

  const complete = () => state.mastered.length === cards.size;
  function progress() {
    return {
      mastered: state.mastered.length, total: cards.size,
      correct: state.correct, attempted: state.attempted,
      complete: complete(), round: state.round,
    };
  }

  function pick(candidates) {
    const weighted = candidates.map(card => Number.isFinite(card.weight) && card.weight > 0 ? card.weight : 1);
    let remaining = rng() * weighted.reduce((sum, item) => sum + item, 0);
    for (let i = 0; i < candidates.length - 1; i++) {
      remaining -= weighted[i];
      if (remaining < 0) return candidates[i];
    }
    return candidates.at(-1);
  }

  function draw() {
    if (complete()) {
      state = { ...state, round: state.round + 1, active: null, mastered: [], recent: [] };
    }
    if (state.active !== null) return cards.get(state.active);

    const mastered = new Set(state.mastered);
    const pending = [...cards.values()].filter(card => !mastered.has(card.id));
    const fresh = pending.filter(card => !state.recent.includes(card.id));
    const exceptLatest = pending.filter(card => card.id !== state.recent.at(-1));
    const candidate = pick(fresh.length ? fresh : exceptLatest.length ? exceptLatest : pending);
    state.active = candidate.id;
    save();
    return candidate;
  }

  function record(cardId, isCorrect) {
    if (state.active === null || cardId !== state.active || typeof isCorrect !== 'boolean') return progress();
    state.attempted++;
    if (isCorrect) {
      state.correct++;
      state.mastered.push(cardId);
    }
    state.recent = [...state.recent, cardId].slice(-RECENCY_LIMIT);
    state.active = null;
    save();
    return progress();
  }

  return Object.freeze({ draw, record, progress });
}
