// Sounding fundamentals of the open harmonic series, not the lowest usual
// played notes. The F horn models the F side only, and the tuba has four
// ordinary, non-compensating valves.
export const BRASS_INSTRUMENTS = {
  trumpet: { id: 'trumpet', baseMidi: 46, valveSteps: [2, 1, 3] },
  horn: { id: 'horn', baseMidi: 29, valveSteps: [2, 1, 3] },
  trombone: { id: 'trombone', baseMidi: 34, valveSteps: [] },
  tuba: { id: 'tuba', baseMidi: 29, valveSteps: [2, 1, 3, 5] },
};

const midiHz = midi => 440 * 2 ** ((midi - 69) / 12);
const semitoneRatio = semitones => 2 ** (semitones / 12);

/** Fixed valve loops add lengths. Nominal slide positions set the exact target length. */
export function brassResonance(instrumentId, { pressed = [], position = 1, partial = 3 } = {}) {
  const { baseMidi, valveSteps } = BRASS_INSTRUMENTS[instrumentId];
  const openFundamental = midiHz(baseMidi);
  const baseLength = 343 / (2 * openFundamental); // Effective model length at c = 343 m/s.
  const isSlide = instrumentId === 'trombone';
  const active = valveSteps.filter((_, i) => pressed[i]);
  const semitones = isSlide ? position - 1 : active.reduce((sum, n) => sum + n, 0);
  const idealRatio = semitoneRatio(semitones);
  const addedRatio = isSlide ? idealRatio - 1
    : active.reduce((sum, n) => sum + (semitoneRatio(n) - 1), 0);
  const lengthRatio = 1 + addedRatio;
  const openFrequency = openFundamental * partial;
  const targetMidi = baseMidi + Math.round(12 * Math.log2(partial)) - semitones;
  const targetFrequency = midiHz(targetMidi);
  const frequency = openFrequency / lengthRatio;
  return {
    baseMidi, semitones, addedRatio, lengthRatio, idealRatio, frequency, targetMidi, targetFrequency, openFrequency,
    length: baseLength * lengthRatio, addedLength: baseLength * addedRatio,
    valveCents: 1200 * Math.log2(idealRatio / lengthRatio),
    pitchCents: 1200 * Math.log2(frequency / targetFrequency),
  };
}
