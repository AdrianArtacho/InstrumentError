import test from 'node:test';
import assert from 'node:assert/strict';
import { membraneModes, membranePreset } from '../src/lab-percussion.js';

test('quadrupling ideal membrane tension doubles all frequencies', () => {
  const ordinary = membraneModes();
  const tight = membraneModes({ tension: 2000 });
  assert.ok(Math.abs(ordinary[0].frequency - 2.4048255577 / (Math.PI * .60) * Math.sqrt(500 / .25)) < 1e-8);
  assert.ok(Math.abs(ordinary[1].frequency / ordinary[0].frequency - 1.5933) < .001);
  assert.ok(Math.abs(ordinary[2].frequency / ordinary[0].frequency - 2.1355) < .001);
  for (const [i, mode] of ordinary.entries()) {
    assert.equal(tight[i].frequency, mode.frequency * 2);
    assert.equal(tight[i].excitation, mode.excitation);
  }
});

test('diameter and surface density lower frequencies independently of the shape or strike weights', () => {
  const reference = membraneModes();
  for (const parameters of [{ diameter: 1.20 }, { arealMass: 1 }]) {
    const changed = membraneModes(parameters);
    for (const [i, mode] of changed.entries()) {
      assert.equal(mode.frequency, reference[i].frequency / 2);
      assert.equal(mode.nodalRadius, reference[i].nodalRadius);
      assert.equal(mode.excitation, reference[i].excitation);
    }
  }
});

test('reference presets reproduce the documented pure tension changes in cents', () => {
  const baseline = membraneModes(membranePreset());
  for (const [target, tension] of [[25, 514.6511183217462], [50, 529.7315471796477]]) {
    const settings = membranePreset(target);
    assert.ok(Math.abs(settings.tension - tension) < 1e-9);
    assert.equal(settings.diameter, .60);
    assert.equal(settings.arealMass, .25);
    const changed = membraneModes(settings);
    for (const [i, mode] of changed.entries()) {
      assert.ok(Math.abs(1200 * Math.log2(mode.frequency / baseline[i].frequency) - target) < 1e-8);
    }
  }
});

test('diametric modes are not excited at the centre, and the rim is a node', () => {
  const centre = membraneModes({ radius: 0 });
  const away = membraneModes({ radius: .55 });
  const rim = membraneModes({ radius: 1 });
  assert.equal(centre[0].excitation, 1);
  assert.equal(centre[1].excitation, 0);
  assert.equal(centre[2].excitation, 0);
  assert.ok(away[1].excitation > .5);
  assert.ok(rim.every(mode => mode.excitation < 1e-8));
});

test('the first interior node of mode (0, 2) suppresses its excitation', () => {
  const mode = membraneModes().find(mode => mode.m === 0 && mode.n === 2);
  assert.ok(Math.abs(mode.nodalRadius - .43565) < .001);
  const modes = membraneModes({ radius: mode.nodalRadius });
  assert.ok(modes.find(mode => mode.m === 0 && mode.n === 2).amplitude < 1e-8);
  assert.ok(modes[0].amplitude > .5);
});

test('greater damping shortens the ring without changing pitch or strike excitation', () => {
  const ringing = membraneModes({ damping: 0 });
  const damped = membraneModes({ damping: 1 });
  for (const [i, mode] of ringing.entries()) {
    assert.equal(damped[i].frequency, mode.frequency);
    assert.equal(damped[i].amplitude, mode.amplitude);
    assert.ok(damped[i].decay < mode.decay);
    assert.ok(damped[i].decay > 0);
  }
});
