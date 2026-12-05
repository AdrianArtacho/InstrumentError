import { createRng, generateQuestion, getEligibleInstruments, RULES } from './engine.js?v=1.5.0';

/** Use the existing notation generator to make ten fixed examples for a round. */
export function spotCards({ seed, instrumentIds, ruleIds }) {
  const rng = createRng(seed);
  const slots = RULES.filter(rule => ruleIds.includes(rule.id)).map(rule => ({
    ruleId: rule.id,
    eligible: getEligibleInstruments({ instrumentIds, ruleIds: [rule.id] }),
  })).filter(slot => slot.eligible.length);
  if (!slots.length) return [];

  // Give every applicable rule both outcomes, then fill the rest of the
  // round. Prefer instruments that haven't appeared yet when possible.
  const start = Math.floor(rng() * slots.length);
  const uses = new Map();
  const cards = [];
  for (let pair = 0; pair < 5; pair++) {
    const { ruleId, eligible } = slots[(start + pair) % slots.length];
    for (const answer of ['correct', 'incorrect']) {
      const fewest = Math.min(...eligible.map(instrument => uses.get(instrument.id) ?? 0));
      const fresh = eligible.filter(instrument => (uses.get(instrument.id) ?? 0) === fewest);
      const instrument = fresh[Math.floor(rng() * fresh.length)];
      const question = generateQuestion({
        rng, answer, instrumentIds: [instrument.id], ruleIds: [ruleId],
        recentSignatures: cards.map(card => card.question.signature),
      });
      uses.set(instrument.id, fewest + 1);
      cards.push({ id: `spot-${seed}-${cards.length}-${question.id}`, question });
    }
  }
  return cards;
}
