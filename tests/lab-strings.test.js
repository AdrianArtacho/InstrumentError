import test from 'node:test';
import assert from 'node:assert/strict';
import { stringLabModes, stringLabState, stringSpectrumSources } from '../src/lab-strings.js';

test('a stopped octave halves the active length, and the touch is measured from the new endpoint', () => {
  const open = stringLabState(69, 0, 1, 4);
  const stopped = stringLabState(69, 12, 1, 4);
  assert.equal(open.fundamental, 440);
  assert.equal(stopped.active, .5);
  assert.equal(stopped.stopPoint, .5);
  assert.equal(stopped.touchPoint, .625);
  assert.equal(stopped.fundamental, 880);
  assert.equal(stopped.frequency, 4 * stopped.fundamental);
});

test('the reduced fraction selects the actual lowest mode and a nearest ET comparison', () => {
  const equivalent = stringLabState(57, 0, 4, 12);
  assert.equal(equivalent.numerator, 1);
  assert.equal(equivalent.partial, 3);
  assert.equal(equivalent.frequency, 660);
  assert.equal(equivalent.nearest, 76);
  assert.ok(Math.abs(equivalent.cents - 1.955) < .001);
});

test('a pluck at a node suppresses the matching mode instead of sounding a false partial', () => {
  const center = stringLabModes(220, 1, .5);
  assert.ok(center.some(mode => mode.frequency === 220));
  assert.ok(!center.some(mode => mode.frequency === 440));
  assert.deepEqual(stringLabModes(220, 4, .25), []);
  const offCenter = stringLabModes(220, 4, .2);
  assert.equal(offCenter[0].frequency, 880);
  assert.ok(offCenter.every(mode => mode.frequency % 880 === 0 && mode.frequency <= 18000));
});

test('PolySpectra gets one source per sounding open string, in tuning order', () => {
  const violin = stringSpectrumSources('violin', 'en');
  assert.deepEqual(violin.map(source => source.name), [
    'Violin · G3', 'Violin · D4', 'Violin · A4', 'Violin · E5',
  ]);
  assert.equal(violin[2].hz, 440);
  assert.ok(violin.every(source => source.kind === 'strings' && source.group === 'Violin'));
  const bass = stringSpectrumSources('bass', 'de');
  assert.deepEqual(bass.map(source => source.name), [
    'Kontrabass · E1', 'Kontrabass · A1', 'Kontrabass · D2', 'Kontrabass · G2',
  ]);
  assert.equal(bass[1].hz, 55);
  const guitar = stringSpectrumSources('guitar', 'de');
  assert.deepEqual(guitar.map(source => source.name), [
    'Gitarre · E2', 'Gitarre · A2', 'Gitarre · D3', 'Gitarre · G3', 'Gitarre · H3', 'Gitarre · E4',
  ]);
});
