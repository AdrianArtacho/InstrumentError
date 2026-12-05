import test from 'node:test';
import assert from 'node:assert/strict';
import { BRASS_INSTRUMENTS, brassResonance } from '../src/lab-brass-model.js';

const approx = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≉ ${expected}`);

test('open brass series use sounding fundamentals and octave relationships', () => {
  const [trumpet, trombone, horn, tuba] = ['trumpet', 'trombone', 'horn', 'tuba']
    .map(id => brassResonance(id, { partial: 1 }));
  approx(trumpet.frequency, 116.54094038);
  approx(trombone.frequency, trumpet.frequency / 2);
  approx(horn.frequency, 43.653528929);
  assert.equal(tuba.frequency, horn.frequency);
  for (const [id, model] of Object.entries(BRASS_INSTRUMENTS)) {
    const fourth = brassResonance(id, { partial: 4 });
    approx(fourth.pitchCents, 0);
    assert.equal(fourth.targetMidi, model.baseMidi + 24);
  }
});

test('tuba fourth valve lowers a perfect fourth while the shorter 1 + 3 route runs sharp', () => {
  const open = brassResonance('tuba');
  const fourth = brassResonance('tuba', { pressed: [false, false, false, true] });
  const firstThird = brassResonance('tuba', { pressed: [true, false, true, false] });
  assert.equal(fourth.targetMidi, open.targetMidi - 5);
  assert.equal(firstThird.targetMidi, fourth.targetMidi);
  approx(fourth.frequency / open.frequency, 2 ** (-5 / 12));
  assert.ok(firstThird.frequency > fourth.frequency);
  approx(fourth.valveCents, 0);
  assert.ok(firstThird.valveCents > 30);
});

test('trombone slide changes the entire harmonic series by one semitone per position', () => {
  const open = brassResonance('trombone', { partial: 7 });
  let lastLength = 0;
  for (let position = 1; position <= 7; position++) {
    const model = brassResonance('trombone', { position, partial: 7 });
    const lower = brassResonance('trombone', { position, partial: 2 });
    assert.ok(model.length > lastLength);
    lastLength = model.length;
    approx(model.frequency / open.frequency, 2 ** (-(position - 1) / 12));
    approx(model.frequency / lower.frequency, 7 / 2);
    approx(model.valveCents, 0);
    approx(model.pitchCents, open.pitchCents);
  }
  assert.ok(open.pitchCents < -30);
});
