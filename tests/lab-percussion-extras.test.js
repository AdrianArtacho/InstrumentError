import test from 'node:test';
import assert from 'node:assert/strict';
import { BAR_QUARTER_TONE_LENGTH, barModel, barBendingShape, barNodePositions, beatsModel, beatingEnvelope } from '../src/lab-percussion-extras.js';

const close = (actual, expected, tolerance = 1e-8) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≈ ${expected}`);

test('a free uniform bar’s elastic modes follow the source ratios, scaled consistently by geometry', () => {
  const base = barModel(220, 1, 1, 3);
  assert.deepEqual(base.ratios.map(n => Number(n.toFixed(5))), [1, 2.75654, 5.40392, 8.93295]);
  close(base.frequency, 220 * base.ratios[2]);
  const shorter = barModel(220, .8, 1, 3);
  const thicker = barModel(220, 1, 1.2, 3);
  close(shorter.frequency / base.frequency, 1 / .8 ** 2);
  close(thicker.frequency / base.frequency, 1.2);
  close(barModel(220, BAR_QUARTER_TONE_LENGTH, 1, 1).cents, 50);
});

test('the first bending mode has two interior nodes and displacement at its free ends', () => {
  close(barBendingShape(1, .224157522702356), 0);
  close(barBendingShape(1, .775842477297644), 0);
  assert.notEqual(barBendingShape(1, 0), 0);
  assert.ok(Math.abs(barBendingShape(1, 1)) > 1);
  close(barBendingShape(2, .5), 0);
  for (const mode of [1, 2, 3, 4]) {
    const nodes = barNodePositions(mode);
    assert.equal(nodes.length, mode + 1);
    for (const node of nodes) close(barBendingShape(mode, node), 0, 1e-6);
  }
});

test('an equal difference in hertz has a smaller interval in cents higher up', () => {
  const lower = beatsModel(440, 444);
  const higher = beatsModel(880, 884);
  assert.equal(lower.rate, 4);
  assert.equal(higher.rate, 4);
  close(lower.cents, 15.667383390536);
  close(higher.cents, 7.851415040127);
  close(beatsModel(444, 440).cents, -lower.cents);
});

test('the envelope has one pulse per difference-frequency cycle and remains steady at unison', () => {
  close(beatingEnvelope(4, 0), 1);
  close(beatingEnvelope(4, .125), 0);
  close(beatingEnvelope(4, .25), 1);
  close(beatingEnvelope(beatsModel(440, 440).rate, 3), 1);
  close(beatsModel(440, 480).window * 40, 4);
});
