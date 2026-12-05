const MIN_HZ = 20;
const MAX_HZ = 18000;
const MAX_MODES = 32;
const PEAK_LIMIT = 0.22;
const STOP_FADE = 0.022;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function audibleModes(modes, maxHz = MAX_HZ) {
  if (!Array.isArray(modes)) return [];
  return modes.filter(mode => mode && Number.isFinite(mode.frequency) &&
    mode.frequency >= MIN_HZ && mode.frequency <= maxHz &&
    Number.isFinite(mode.amplitude) && Math.abs(mode.amplitude) > 0);
}

/** Local additive synthesis for the lab models. Amplitudes are relative and
 * can be signed; decay is the time in seconds to fall to 1/e. Omitting decay
 * sustains the mode until the ending fade. Call play from a user gesture. */
export function createLabAudio({ onStatus } = {}) {
  let context;
  let active;
  let fadeUntil = 0;
  let revision = 0;
  let status = 'idle';

  function report(next) {
    if (status === next) return;
    status = next;
    onStatus?.(next);
  }

  function fadeActive() {
    const sound = active;
    active = undefined;
    if (!sound || sound.ctx.state === 'closed') return;
    const now = sound.ctx.currentTime;
    if (now >= sound.end) return;

    const wasPlaying = now >= sound.start;
    const fadeEnd = wasPlaying ? Math.min(sound.end, now + STOP_FADE) : now;
    const level = wasPlaying ? Math.min(1, (sound.end - now) / (sound.end - sound.release)) : 0;
    const envelope = sound.bus.gain;
    envelope.cancelScheduledValues(now);
    envelope.setValueAtTime(level, now);
    if (fadeEnd > now) envelope.linearRampToValueAtTime(0, fadeEnd);
    for (const voice of sound.voices) voice.oscillator.stop(fadeEnd);
    fadeUntil = Math.max(fadeUntil, fadeEnd);
  }

  function stop() {
    revision++;
    fadeActive();
    report('idle');
  }

  async function play(modes, { duration = 1.5, attack = 0.012 } = {}) {
    const ticket = ++revision;
    fadeActive();
    const pitched = audibleModes(modes);
    if (!pitched.length) {
      report('unavailable');
      return false;
    }

    let sound;
    try {
      if (!context || context.state === 'closed') {
        const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioContext) throw new Error('Web Audio is unavailable');
        context = new AudioContext();
        fadeUntil = 0;
      }
      const ctx = context;
      if (ctx.state !== 'running') await ctx.resume();
      if (revision !== ticket) return false;
      if (ctx.state !== 'running') throw new Error('Audio playback could not start');

      const maxHz = Number.isFinite(ctx.sampleRate) ? Math.min(MAX_HZ, ctx.sampleRate * 0.49) : MAX_HZ;
      const selected = audibleModes(pitched, maxHz)
        .sort((a, b) => Math.abs(b.amplitude) - Math.abs(a.amplitude)).slice(0, MAX_MODES);
      const peak = Math.max(1, ...selected.map(({ amplitude }) => Math.abs(amplitude)));
      const total = selected.reduce((sum, { amplitude }) => sum + Math.abs(amplitude) / peak, 0);
      if (!selected.length || total <= 0.00001) {
        report('unavailable');
        return false;
      }

      const span = clamp(Number.isFinite(duration) ? duration : 1.5, 0.08, 4);
      const onset = clamp(Number.isFinite(attack) ? attack : 0.012, 0.002, Math.min(0.15, span / 3));
      // Start only after the previous release, so even rapid repetitions
      // cannot sum several independently normalized voices.
      const start = Math.max(ctx.currentTime, fadeUntil);
      const end = start + span;
      const release = end - Math.min(0.055, span / 4);
      const bus = ctx.createGain();
      sound = { ctx, bus, start, end, release, voices: [] };
      bus.gain.setValueAtTime(1, release);
      bus.gain.linearRampToValueAtTime(0, end);
      bus.connect(ctx.destination);

      let remaining = selected.length;
      for (const { frequency, amplitude, decay } of selected) {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        sound.voices.push({ oscillator, gain });
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(amplitude / peak * PEAK_LIMIT / Math.max(1, total), start + onset);
        if (Number.isFinite(decay) && decay > 0) {
          gain.gain.setTargetAtTime(0, start + onset, Math.max(decay, 0.005));
        }
        oscillator.connect(gain);
        gain.connect(bus);
        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
          oscillator.onended = null;
          if (--remaining !== 0) return;
          bus.disconnect();
          if (active === sound) {
            active = undefined;
            report('idle');
          }
        };
      }
      active = sound;
      for (const { oscillator } of sound.voices) {
        oscillator.start(start);
        oscillator.stop(end);
      }
      report('playing');
      return true;
    } catch {
      if (sound) {
        sound.bus.disconnect();
        for (const { oscillator, gain } of sound.voices) {
          oscillator.onended = null;
          oscillator.disconnect();
          gain.disconnect();
        }
        if (active === sound) active = undefined;
      }
      if (revision === ticket) report('unavailable');
      return false;
    }
  }

  return { play, stop };
}
