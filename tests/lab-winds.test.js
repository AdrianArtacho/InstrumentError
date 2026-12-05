import test from 'node:test';
import assert from 'node:assert/strict';
import { brassValveModel, brassSoundModes, brassSpectrumUrl } from '../src/lab-winds.js';

const approx = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≉ ${expected}`);

test('each valve adds its own length and hits the model target when used alone', () => {
  const open = brassValveModel([false, false, false], 3);
  assert.equal(open.addedLength, 0);
  assert.equal(open.valveCents, 0);
  [2, 1, 3].forEach((steps, index) => {
    const model = brassValveModel([0, 1, 2].map(i => i === index), 3);
    assert.equal(model.semitones, steps);
    approx(model.length / open.length, 2 ** (steps / 12));
    approx(model.frequency / open.frequency, 2 ** (-steps / 12));
    approx(model.valveCents, 0);
  });
});

test('valve loops are additive but equal-tempered target length is multiplicative', () => {
  const first = brassValveModel([true, false, false], 3);
  const third = brassValveModel([false, false, true], 3);
  const both = brassValveModel([true, false, true], 3);
  assert.equal(both.semitones, 5);
  approx(both.addedLength, first.addedLength + third.addedLength);
  assert.ok(both.lengthRatio < both.idealRatio);
  assert.ok(both.valveCents > 25 && both.valveCents < 35);
  approx(both.pitchCents, both.valveCents + brassValveModel([false, false, false], 3).pitchCents);
});

test('changing partial scales frequency without altering the air path or valve error', () => {
  const low = brassValveModel([false, true, true], 2);
  const seventh = brassValveModel([false, true, true], 7);
  approx(seventh.frequency, low.frequency * 7 / 2);
  assert.equal(seventh.valveCents, low.valveCents);
  assert.equal(seventh.length, low.length);
  assert.ok(brassValveModel([false, false, false], 7).pitchCents < -30);
  const modes = brassSoundModes(seventh.frequency);
  assert.equal(modes[0].frequency, seventh.frequency);
  assert.ok(modes.every((mode, i) => mode.frequency === seventh.frequency * (i + 1) && mode.amplitude > 0 && mode.decay > 0));
});

test('PolySpectra receives the resonating brass series and highlights the selected partial', () => {
  const settings = { pressed: [true, false, true] };
  const third = new URL(brassSpectrumUrl('trumpet', { ...settings, partial: 3 }, 'en'));
  const seventh = new URL(brassSpectrumUrl('trumpet', { ...settings, partial: 7 }, 'en'));
  assert.equal(third.searchParams.get('partials'), '16');
  assert.equal(third.searchParams.get('selected'), '1.3');
  assert.equal(seventh.searchParams.get('selected'), '1.7');
  assert.deepEqual(third.searchParams.getAll('src'), seventh.searchParams.getAll('src'));
  const [name, fundamental, , , kind] = JSON.parse(third.searchParams.get('src'));
  assert.match(name, /B♭ trumpet.*1\+3/);
  assert.equal(kind, 'brass');
  approx(fundamental * 7, brassValveModel(settings.pressed, 7).frequency);

  const slide = new URL(brassSpectrumUrl('trombone', { position: 7 }, 'en'));
  const [, loweredBb] = JSON.parse(slide.searchParams.get('src'));
  approx(loweredBb, 440 * 2 ** ((34 - 6 - 69) / 12));
});
