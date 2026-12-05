import { createRng, entryPitch, entryStaffBounds, formatEntryKey, parseEntryKey } from './engine.js?v=1.5.0';
import { getInstrument } from './instruments.js';
import { pitchKey } from './pitch-view.js?v=1.5.0';

// At the first node, a light touch n/(n-1) above the stopped note
// selects partial n of the active string. Notes show the nearest 12-TET
// equivalents, while the result's diatonic spelling follows the interval.
const PARTIALS = Object.freeze([
  { partial: 3, touch: [7, 4], sound: [19, 11], interval: { de: 'reine Quinte', en: 'perfect fifth' } },
  { partial: 4, touch: [5, 3], sound: [24, 14], interval: { de: 'reine Quarte', en: 'perfect fourth' } },
  { partial: 5, touch: [4, 2], sound: [28, 16], interval: { de: 'große Terz', en: 'major third' } },
  { partial: 6, touch: [3, 2], sound: [31, 18], interval: { de: 'kleine Terz', en: 'minor third' } },
]);

// Written open strings, from IV (lowest) to I (highest). These restricted
// teaching positions are not universal limits or guarantees of response.
const MODELS = Object.freeze({
  violin: { open: [55, 62, 69, 76], stops: [2, 10], fifthFrom: 6, partials: [3, 4, 5, 6], soundingOctave: 1 },
  viola: { open: [48, 55, 62, 69], stops: [2, 10], fifthFrom: 7, partials: [3, 4, 5, 6], soundingOctave: 1 },
  cello: { open: [36, 43, 50, 57], stops: [8, 14], partials: [4, 5, 6], soundingOctave: 0 },
  'double-bass': { open: [40, 45, 50, 55], stops: [7, 13], strings: [2, 3], partials: [4], soundingOctave: 0 },
});

export const HARMONIC_INSTRUMENT_IDS = Object.freeze(Object.keys(MODELS));
const soundingClef = 'treble';
const pick = (items, rng) => items[Math.floor(rng() * items.length)];

function pitchAt(midi) {
  const key = pitchKey(midi);
  return { midi, key, ...parseEntryKey(key) };
}

function above(base, [semitones, steps]) {
  const step = base.step + steps;
  const natural = entryPitch(step);
  if (!natural) return null;
  const accidental = base.midi + semitones - natural.midi;
  if (Math.abs(accidental) > 1) return null;
  const pitch = entryPitch(step, accidental);
  return pitch && { ...pitch, step, accidental };
}

function readable(pitch, clef, octave = 0) {
  if (!pitch) return false;
  const { minStep, maxStep } = entryStaffBounds(clef);
  const step = pitch.step - 7 * octave;
  return step >= minStep + 2 && step <= maxStep - 2;
}

function alternateResults(base, expected, model) {
  // A different partial or the right note name in a different octave.
  return [
    ...PARTIALS.map(pattern => above(base, pattern.sound)),
    ...[1, -1].map(octave => above(expected, [octave * 12, octave * 7])),
  ].filter((pitch, index, list) => readable(pitch, soundingClef, model.soundingOctave) &&
    pitch.midi !== expected.midi && list.findIndex(candidate => candidate?.midi === pitch.midi) === index);
}

const pools = new Map();
function optionsFor(instrumentId, pattern) {
  const id = `${instrumentId}:${pattern.partial}`;
  if (pools.has(id)) return pools.get(id);
  const instrument = getInstrument(instrumentId);
  const model = MODELS[instrumentId];
  const options = [];
  model.open.forEach((openMidi, index) => {
    if (model.strings && !model.strings.includes(index)) return;
    const [min, max] = model.stops;
    for (let distance = pattern.partial === 3 ? model.fifthFrom : min; distance <= max; distance++) {
      const stopped = pitchAt(openMidi + distance);
      const touched = above(stopped, pattern.touch);
      if (!readable(stopped, instrument.clef) || !readable(touched, instrument.clef)) continue;
      const fundamental = above(stopped, [instrument.transpose, instrument.transpose / 12 * 7]);
      const expected = above(fundamental, pattern.sound);
      if (!readable(expected, soundingClef, model.soundingOctave)) continue;
      const alternatives = alternateResults(fundamental, expected, model);
      if (!alternatives.length) continue;
      options.push({ stringNumber: 4 - index, open: pitchAt(openMidi), stopped, touched, fundamental, expected, alternatives });
    }
  });
  pools.set(id, options);
  return options;
}

function explanation(pattern, option, instrument) {
  const { partial, interval } = pattern;
  const { fundamental, expected } = option;
  const names = lang => [fundamental, expected].map(pitch => formatEntryKey(pitch.key, lang));
  const [baseDe, resultDe] = names('de');
  const [baseEn, resultEn] = names('en');
  return {
    de: `Berührung: ${interval.de} (Knoten bei 1/${partial} der aktiven Saitenlänge, vom Greiffinger aus). ${baseDe} klingend → ungefähr ${resultDe}, der ${partial}. Partialton.${instrument.transpose ? ' Der Kontrabass klingt eine Oktave tiefer als notiert.' : ''}`,
    en: `Touch: ${interval.en} (node at 1/${partial} of the active string, from the stopping finger). ${baseEn} sounding → approximately ${resultEn}, partial ${partial}.${instrument.transpose ? ' The double bass sounds an octave below its written pitch.' : ''}`,
  };
}

/** Rebuild the same varied practice deck from its seed. A judge round offers
 * one correct and one incorrect proposal per supported grip and instrument;
 * an entry round covers each pattern without a shown result. Bass gets
 * three grip positions so a bass-only round still has multiple questions. */
export function harmonicCards({ instrumentIds = HARMONIC_INSTRUMENT_IDS, mode, seed }) {
  if (!['judge', 'set'].includes(mode)) throw new RangeError('Unrecognized harmonics drill mode.');
  return HARMONIC_INSTRUMENT_IDS.filter(id => instrumentIds.includes(id)).flatMap(instrumentId => {
    const instrument = getInstrument(instrumentId);
    const model = MODELS[instrumentId];
    return PARTIALS.filter(pattern => model.partials.includes(pattern.partial)).flatMap(pattern => {
      const pool = optionsFor(instrumentId, pattern);
      const key = `${instrumentId}:${pattern.partial}`;
      const rng = createRng(JSON.stringify([seed, mode, key]));
      const selected = new Set();
      const answers = mode === 'judge' ? ['correct', 'incorrect'] : Array(model.partials.length === 1 ? 3 : 1).fill(null);
      return answers.map((answer, index) => {
        const option = pick(pool.filter(candidate => !selected.has(candidate.stopped.midi)), rng);
        selected.add(option.stopped.midi);
        const { stringNumber, open, stopped, touched, expected } = option;
        const proposed = answer === 'incorrect' ? pick(option.alternatives, rng) : answer === 'correct' ? expected : null;
        const id = `${key}:${answer ?? `entry-${index + 1}`}`;
        const centsOffset = Math.round((1200 * Math.log2(pattern.partial) - 100 * pattern.sound[0]) * 10) / 10;
        return { id, question: Object.freeze({
          instrumentId, clef: instrument.clef, stringNumber, open, stopped, touched,
          expected, proposed, soundingClef, soundingOctave: model.soundingOctave,
          partial: pattern.partial, touchInterval: pattern.interval, centsOffset, answer,
          explanation: explanation(pattern, option, instrument),
        }) };
      });
    });
  });
}

/** step is the position on the displayed staff, before its octave marking. */
export function gradeHarmonicEntry(question, { step, accidental } = {}) {
  if (!Number.isInteger(step)) return 'incorrect';
  const pitch = entryPitch(step + question.soundingOctave * 7, accidental);
  return pitch?.midi === question.expected.midi ? 'correct' : 'incorrect';
}
