import test from 'node:test';
import assert from 'node:assert/strict';
import { entryPitch, entryStaffBounds, parseEntryKey } from '../src/engine.js';
import { getInstrument } from '../src/instruments.js';
import { HARMONIC_INSTRUMENT_IDS, gradeHarmonicEntry, harmonicCards } from '../src/harmonics.js';

const expectedGrips = {
  3: { touch: 7, touchSteps: 4, sound: 19, soundSteps: 11 },
  4: { touch: 5, touchSteps: 3, sound: 24, soundSteps: 14 },
  5: { touch: 4, touchSteps: 2, sound: 28, soundSteps: 16 },
  6: { touch: 3, touchSteps: 2, sound: 31, soundSteps: 18 },
};

function assertPitchOnStaff(note, clef, octave = 0) {
  assert.deepEqual(parseEntryKey(note.key), { step: note.step, accidental: note.accidental });
  assert.equal(entryPitch(note.step, note.accidental).midi, note.midi);
  const { minStep, maxStep } = entryStaffBounds(clef);
  const displayed = note.step - 7 * octave;
  assert.ok(displayed >= minStep && displayed <= maxStep, `${note.key} on ${clef} with octave offset ${octave}`);
}

test('grip and sound intervals match the first node relative to a stopped string', () => {
  const expectedTunings = { violin: [76, 69, 62, 55], viola: [69, 62, 55, 48], cello: [57, 50, 43, 36], 'double-bass': [55, 50, 45, 40] };
  for (let seed = 0; seed < 30; seed++) {
    const cards = harmonicCards({ seed, mode: 'judge' });
    for (const { question } of cards) {
      const { stopped, touched, expected, proposed, open, instrumentId, clef, soundingClef, soundingOctave, partial, centsOffset } = question;
      const grip = expectedGrips[partial];
      const instrument = getInstrument(instrumentId);
      assert.equal(clef, instrument.clef);
      assert.equal(open.midi, expectedTunings[instrumentId][question.stringNumber - 1]);
      assert.ok(stopped.midi > open.midi);
      assert.equal(touched.midi - stopped.midi, grip.touch);
      assert.equal(touched.step - stopped.step, grip.touchSteps);
      assert.equal(expected.midi - stopped.midi, grip.sound + instrument.transpose);
      assert.equal(expected.step - stopped.step, grip.soundSteps + instrument.transpose / 12 * 7);
      assert.equal(centsOffset, { 3: 2, 4: 0, 5: -13.7, 6: 2 }[partial]);
      for (const note of [stopped, touched]) assertPitchOnStaff(note, clef);
      for (const note of [expected, proposed]) assertPitchOnStaff(note, soundingClef, soundingOctave);
    }
  }
});

test('judge decks balance correct and near-miss sounds within each instrument and partial', () => {
  const cards = harmonicCards({ seed: 319, mode: 'judge' });
  const groups = new Map();
  for (const { id, question } of cards) {
    const key = `${question.instrumentId}:${question.partial}`;
    const group = groups.get(key) ?? [];
    groups.set(key, [...group, question]);
    assert.ok(id.startsWith(key));
    assert.equal(question.proposed.midi === question.expected.midi, question.answer === 'correct');
    if (question.answer === 'incorrect') {
      const difference = Math.abs(question.proposed.midi - question.expected.midi);
      assert.ok(difference === 12 || Object.values(expectedGrips).some(grip =>
        grip.sound + getInstrument(question.instrumentId).transpose + question.stopped.midi === question.proposed.midi));
    }
  }
  assert.equal(new Set(cards.map(card => card.id)).size, cards.length);
  assert.deepEqual([...new Set(cards.map(card => card.question.instrumentId))], HARMONIC_INSTRUMENT_IDS);
  assert.ok(cards.some(card => card.question.partial === 6));
  for (const group of groups.values()) {
    assert.deepEqual(group.map(question => question.answer).sort(), ['correct', 'incorrect']);
    assert.equal(new Set(group.map(question => question.stopped.midi)).size, group.length);
  }
});

test('entry requires the actual octave, respects 8va, and accepts an enharmonic equivalent', () => {
  const cards = harmonicCards({ mode: 'set', seed: 0 });
  for (const { question } of cards) {
    const { expected, soundingOctave } = question;
    const displayedStep = expected.step - 7 * soundingOctave;
    assert.equal(question.proposed, null);
    assert.equal(gradeHarmonicEntry(question, { step: displayedStep, accidental: expected.accidental }), 'correct');
    assert.equal(gradeHarmonicEntry(question, { step: displayedStep + 7, accidental: expected.accidental }), 'incorrect');
    assert.equal(gradeHarmonicEntry(question), 'incorrect');
  }
  // Db6 is written on an 8va staff, so the entered sound is Db7.
  const example = { expected: { midi: 97, key: 'db/7' }, soundingOctave: 1 };
  assert.equal(gradeHarmonicEntry(example, parseEntryKey('db/6')), 'correct');
  assert.equal(gradeHarmonicEntry(example, parseEntryKey('c#/6')), 'correct');
  const bassCards = cards.filter(card => card.question.instrumentId === 'double-bass');
  assert.equal(new Set(bassCards.map(card => card.question.stopped.midi)).size, 3);
});

test('saved seeds reconstruct the same set; filters isolate it and fresh seeds vary grips', () => {
  const config = { instrumentIds: ['double-bass', 'violin'], mode: 'judge', seed: 44 };
  const set = harmonicCards(config);
  assert.deepEqual(set, harmonicCards({ ...config, instrumentIds: ['violin', 'double-bass'] }));
  assert.notDeepEqual(set, harmonicCards({ ...config, seed: 45 }));
  assert.ok(set.every(card => config.instrumentIds.includes(card.question.instrumentId)));
  assert.deepEqual(harmonicCards({ ...config, instrumentIds: ['trumpet-c'] }), []);
});
