import assert from 'node:assert/strict';
import test from 'node:test';
import { createLabAudio } from '../src/lab-audio.js';

function audioParam() {
  const events = [];
  return {
    events,
    setValueAtTime: (...args) => events.push(['value', ...args]),
    linearRampToValueAtTime: (...args) => events.push(['ramp', ...args]),
    setTargetAtTime: (...args) => events.push(['target', ...args]),
    cancelScheduledValues: (...args) => events.push(['cancel', ...args]),
  };
}

function mockAudio(t, { suspended = false, sampleRate = 48000 } = {}) {
  const contexts = [];
  const previous = globalThis.AudioContext;
  globalThis.AudioContext = class {
    constructor() {
      this.state = suspended ? 'suspended' : 'running';
      Object.assign(this, { currentTime: 1, sampleRate, destination: {}, oscillators: [], gains: [], waiting: [] });
      contexts.push(this);
    }
    resume() { return new Promise(resolve => this.waiting.push(resolve)); }
    unlock() {
      this.state = 'running';
      this.waiting.splice(0).forEach(resolve => resolve());
    }
    createOscillator() {
      const node = {
        frequency: audioParam(),
        connect() {},
        disconnect() { node.disconnected = true; },
        start(time) { node.startTime = time; },
        stop(time) { node.stopTime = time; },
      };
      this.oscillators.push(node);
      return node;
    }
    createGain() {
      const node = { gain: audioParam(), connect() {}, disconnect() { node.disconnected = true; } };
      this.gains.push(node);
      return node;
    }
  };
  t.after(() => { globalThis.AudioContext = previous; });
  return contexts;
}

const mode = (frequency, amplitude = 1, decay) => ({ frequency, amplitude, decay });

test('synthesizes capped, signed additive modes with separate decays and cleans up on natural end', async t => {
  const contexts = mockAudio(t);
  const statuses = [];
  const lab = createLabAudio({ onStatus: status => statuses.push(status) });
  assert.equal(contexts.length, 0, 'mounting a lab does not initialize audio');
  assert.equal(await lab.play([mode(440, 2, 0.4), mode(880, -1.5), mode(90000)], { duration: 0.9, attack: 0.009 }), true);
  const [ctx] = contexts;
  assert.deepEqual(ctx.oscillators.map(node => node.frequency.events[0][1]), [440, 880]);
  assert.deepEqual(ctx.oscillators.map(node => node.startTime), [1, 1]);
  assert.deepEqual(ctx.oscillators.map(node => node.stopTime), [1.9, 1.9]);
  const [, fundamental, second] = ctx.gains;
  const peaks = [fundamental, second].map(gain => gain.gain.events.find(event => event[0] === 'ramp')[1]);
  assert.ok(peaks[0] > 0 && peaks[1] < 0);
  assert.ok(peaks.reduce((sum, peak) => sum + Math.abs(peak), 0) <= 0.220001);
  assert.deepEqual(fundamental.gain.events.at(-1), ['target', 0, 1.009, 0.4]);
  assert.equal(second.gain.events.some(event => event[0] === 'target'), false, 'omitted decay sustains');
  ctx.oscillators.forEach(node => node.onended());
  assert.deepEqual(statuses, ['playing', 'idle']);
  assert.ok([...ctx.oscillators, ...ctx.gains].every(node => node.disconnected));
});

test('repeating sounds cancels scheduled voices and never mixes multiple sets of modes at full level', async t => {
  const contexts = mockAudio(t);
  const lab = createLabAudio();
  assert.equal(await lab.play([mode(220)]), true);
  const [ctx] = contexts;
  const [first] = ctx.oscillators;
  ctx.currentTime = 1.2;
  assert.equal(await lab.play([mode(330)]), true);
  const [, second] = ctx.oscillators;
  assert.equal(second.startTime, first.stopTime);
  assert.ok(first.stopTime > 1.2 && first.stopTime < 1.23);
  assert.equal(await lab.play([mode(440)]), true);
  const [, , third] = ctx.oscillators;
  assert.equal(contexts.length, 1);
  assert.equal(second.stopTime, 1.2, 'the second sound never begins');
  assert.equal(third.startTime, first.stopTime);
  lab.stop();
  assert.equal(third.stopTime, 1.2);
  for (const node of ctx.oscillators) node.onended();
  assert.ok(ctx.gains.every(node => node.disconnected));
});

test('an unlock delay cannot start a replaced or stopped sound', async t => {
  const contexts = mockAudio(t, { suspended: true });
  const lab = createLabAudio();
  const stale = lab.play([mode(440)]);
  const replacement = lab.play([mode(880)]);
  const [ctx] = contexts;
  assert.equal(ctx.oscillators.length, 0);
  ctx.unlock();
  assert.deepEqual(await Promise.all([stale, replacement]), [false, true]);
  assert.deepEqual(ctx.oscillators.map(node => node.frequency.events[0][1]), [880]);

  ctx.state = 'suspended';
  const pending = lab.play([mode(220)]);
  lab.stop();
  ctx.unlock();
  assert.equal(await pending, false);
  assert.equal(ctx.oscillators.length, 1);
});

test('reports unusable mode input and discards frequencies a context cannot play', async t => {
  const statuses = [];
  const unavailable = createLabAudio({ onStatus: status => statuses.push(status) });
  assert.equal(await unavailable.play([mode(NaN), mode(440, Infinity), mode(10), mode(440, 0)]), false);
  assert.deepEqual(statuses, ['unavailable']);

  const contexts = mockAudio(t, { sampleRate: 8000 });
  const lab = createLabAudio({ onStatus: status => statuses.push(status) });
  assert.equal(await lab.play([mode(4400)]), false, 'a frequency above Nyquist is discarded');
  assert.equal(contexts[0].oscillators.length, 0);
  assert.equal(await lab.play(Array.from({ length: 60 }, (_, i) => mode(220 + i, Number.MAX_VALUE))), true);
  assert.equal(contexts[0].oscillators.length, 32);
  assert.ok(contexts[0].gains.slice(1).every(node => node.gain.events.every(event => Number.isFinite(event[1]))));
});

test('reports unavailable audio if the browser lacks a context constructor', async t => {
  const previous = [globalThis.AudioContext, globalThis.webkitAudioContext];
  globalThis.AudioContext = globalThis.webkitAudioContext = undefined;
  t.after(() => { [globalThis.AudioContext, globalThis.webkitAudioContext] = previous; });
  const statuses = [];
  const lab = createLabAudio({ onStatus: status => statuses.push(status) });
  assert.equal(await lab.play([mode(440)]), false);
  assert.deepEqual(statuses, ['unavailable']);
});
