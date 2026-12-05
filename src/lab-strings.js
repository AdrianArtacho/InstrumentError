import { polySpectraUrl } from './lab-spectra.js?v=1.13.0';

// From the Knotenlabor teaching model: nodes on the active length select
// modes whose number is a multiple of the fraction's reduced denominator.
const TUNINGS = {
  violin: { name: { de: 'Violine', en: 'Violin' }, strings: [55, 62, 69, 76] },
  viola: { name: { de: 'Viola', en: 'Viola' }, strings: [48, 55, 62, 69] },
  cello: { name: { de: 'Violoncello', en: 'Cello' }, strings: [36, 43, 50, 57] },
  bass: { name: { de: 'Kontrabass', en: 'Double bass' }, strings: [28, 33, 38, 43] },
  guitar: { name: { de: 'Gitarre', en: 'Guitar' }, strings: [40, 45, 50, 55, 59, 64] },
};

const COPY = {
  de: {
    controls: 'Saite einstellen', instrument: 'Instrument', open: 'Leersaite (klingend)',
    stopped: 'Fest greifen', semitones: 'Halbtöne über der Leersaite',
    touch: 'Leicht berühren', numerator: 'Knotennummer', denominator: 'Teilung der Saite',
    fractionNote: 'Vom Sattel oder Greiffinger aus in Richtung Steg gemessen.',
    pluck: 'Zupfpunkt', pluckHint: 'Klicke in die Grafik, um an dieser Stelle ein Flageolett zu zupfen. Der Regler setzt denselben Punkt.',
    stage: 'Wo schwingt die Saite?', nut: 'Sattel', bridge: 'Steg', finger: 'Greiffinger',
    active: 'aktive Länge', contact: 'Berührung', excited: 'Zupfpunkt',
    base: 'Grundton', partial: 'Tiefster passender Teilton', sound: 'Flageolett',
    spectrum: 'Leersaiten in PolySpectra öffnen',
    playBase: 'Grundton zupfen', playHarmonic: 'Flageolett zupfen', stop: 'Stopp',
    audioOff: 'Die Audiowiedergabe ist gerade nicht verfügbar.',
    inaudible: 'Dieser Teilton liegt oberhalb des Hörbereichs dieser Wiedergabe. Probiere eine tiefere Saite oder einen kleineren Nenner.',
    silent: 'Am Knoten regt das Zupfen diese Moden im Modell nicht an. Zupfe ein Stück daneben.',
    playingBase: 'Grundton klingt.', playingHarmonic: 'Flageolett klingt.',
    model: 'Ideale Saite: Verkürzen erhöht den Grundton, leichtes Berühren lässt nur passende Moden übrig. Die Kurve zeigt deren tiefste Mode. Der Klang ist synthetisch.',
  },
  en: {
    controls: 'Set the string', instrument: 'Instrument', open: 'Open string (sounding)',
    stopped: 'Stop the string', semitones: 'semitones above the open string',
    touch: 'Touch lightly', numerator: 'Node number', denominator: 'String divisions',
    fractionNote: 'Measured from the nut or stopping finger toward the bridge.',
    pluck: 'Pluck position', pluckHint: 'Click the diagram to pluck a harmonic at that position. The slider sets the same point.',
    stage: 'Where does the string vibrate?', nut: 'Nut', bridge: 'Bridge', finger: 'Stopping finger',
    active: 'active length', contact: 'Touch point', excited: 'Pluck position',
    base: 'Fundamental', partial: 'Lowest matching partial', sound: 'Harmonic',
    spectrum: 'Open string spectra in PolySpectra',
    playBase: 'Pluck normally', playHarmonic: 'Pluck harmonic', stop: 'Stop',
    audioOff: 'Audio playback is currently unavailable.',
    inaudible: 'This partial is above the playback range. Try a lower string or a smaller divisor.',
    silent: 'Plucking at a node does not excite these modes in the model. Try plucking just beside it.',
    playingBase: 'Playing the fundamental.', playingHarmonic: 'Playing the harmonic.',
    model: 'Ideal string: shortening raises the fundamental; touching lightly leaves only matching modes. The curve shows the lowest matching mode. Sound is synthesized.',
  },
};

const gcd = (a, b) => b ? gcd(b, a % b) : a;
const midiHz = midi => 440 * 2 ** ((midi - 69) / 12);
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const MAX_PLAYBACK_HZ = 18000;

export function stringLabState(openMidi, stopped, numerator, denominator) {
  const divisor = gcd(numerator, denominator);
  const partial = denominator / divisor;
  const active = 2 ** (-stopped / 12);
  const fromActiveEnd = numerator / denominator;
  const fundamental = midiHz(openMidi) / active;
  const frequency = fundamental * partial;
  const concertMidi = 69 + 12 * Math.log2(frequency / 440);
  const nearest = Math.round(concertMidi);
  return {
    active, stopPoint: 1 - active, fromActiveEnd,
    touchPoint: 1 - active + active * fromActiveEnd,
    numerator: numerator / divisor, partial, fundamental, frequency,
    nearest, cents: 100 * (concertMidi - nearest),
  };
}

// Coefficients of an ideal string with a triangular pluck are proportional to
// sin(mode * pi * pluck-position) / mode². Normalize to the lowest allowed mode.
export function stringLabModes(fundamental, lowestMode, pluckPosition) {
  return Array.from({ length: 10 }, (_, index) => {
    const mode = (index + 1) * lowestMode;
    return {
      frequency: fundamental * mode,
      amplitude: Math.sin(Math.PI * mode * pluckPosition) / (index + 1) ** 2,
      decay: .82 / (index + 1) ** .65,
    };
  }).filter(({ frequency, amplitude }) => frequency <= MAX_PLAYBACK_HZ && Math.abs(amplitude) > .0001);
}

function pitchName(midi, de) {
  const names = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', de ? 'H' : 'B'];
  return names[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
}

export function stringSpectrumSources(instrument, language = 'de') {
  const { name, strings } = TUNINGS[instrument];
  const de = language !== 'en';
  const group = name[de ? 'de' : 'en'];
  return strings.map(midi => ({
    name: `${group} · ${pitchName(midi, de)}`, hz: midiHz(midi), group, kind: 'strings',
  }));
}

const START = 28, END = 612, Y = 102, LENGTH = END - START;
const SVG_NS = 'http://www.w3.org/2000/svg';

export function mountStringsLab(container, { language, play, stop }) {
  const de = language !== 'en';
  const t = COPY[de ? 'de' : 'en'];
  const number = new Intl.NumberFormat(de ? 'de-AT' : 'en', { maximumFractionDigits: 1 });
  const pct = n => number.format(n * 100) + ' %';
  const hz = n => number.format(n) + ' Hz';
  const doc = container.ownerDocument;
  const win = doc.defaultView;
  container.innerHTML = `
    <div class="lab-layout strings-lab">
      <section class="lab-controls" aria-labelledby="strings-controls">
        <h2 id="strings-controls">${t.controls}</h2>
        <div class="lab-field"><label for="strings-instrument">${t.instrument}</label><select id="strings-instrument"></select></div>
        <div class="lab-field"><label for="strings-tuning">${t.open}</label><select id="strings-tuning"></select></div>
        <div class="lab-field">
          <label for="strings-stop">${t.stopped} · <output id="strings-stop-value" for="strings-stop"></output></label>
          <input id="strings-stop" type="range" min="0" max="24" step="1" value="0" aria-describedby="strings-stop-help">
          <small id="strings-stop-help">${t.semitones}</small>
        </div>
        <fieldset class="lab-field strings-touch">
          <legend>${t.touch}</legend>
          <div class="strings-fraction">
            <label>${t.numerator}<select id="strings-numerator"></select></label>
            <label>${t.denominator}<select id="strings-denominator"></select></label>
          </div>
          <small>${t.fractionNote}</small>
        </fieldset>
        <div class="lab-field">
          <label for="strings-pluck">${t.pluck} · <output id="strings-pluck-value" for="strings-pluck"></output></label>
          <input id="strings-pluck" type="range" min="5" max="95" step="1" value="20">
        </div>
      </section>
      <section class="lab-stage strings-stage" aria-labelledby="strings-stage-title">
        <h2 id="strings-stage-title">${t.stage}</h2>
        <svg id="strings-svg" viewBox="0 0 640 188" role="img" aria-labelledby="strings-stage-title strings-svg-desc">
          <desc id="strings-svg-desc"></desc>
          <rect x="14" y="58" width="612" height="73" rx="9" class="strings-bed"/>
          <line x1="${START}" y1="${Y}" x2="${END}" y2="${Y}" class="strings-inactive"/>
          <line id="strings-active-line" y1="${Y}" x2="${END}" y2="${Y}" class="strings-active-line"/>
          <path id="strings-envelope" class="strings-envelope"/>
          <path id="strings-wave" class="strings-wave"/>
          <path d="M${START} 85v34 M${END} 83v38" class="strings-end"/>
          <text x="${START}" y="48">${t.nut}</text><text x="${END}" y="48" text-anchor="end">${t.bridge}</text>
          <g id="strings-nodes"></g>
          <line id="strings-finger" y1="83" y2="121" class="strings-end"/>
          <text id="strings-finger-label" y="147">${t.finger}</text>
          <circle id="strings-touch" cy="${Y}" r="7" class="strings-contact"/>
          <path id="strings-excite" class="strings-excite"/>
          <text id="strings-active-label" x="${END}" y="167" text-anchor="end" class="strings-length"></text>
          <rect id="strings-hit" y="58" height="73" fill="transparent"/>
        </svg>
        <div class="strings-legend">
          <span><i class="strings-dot strings-dot-contact"></i>${t.contact} <output id="strings-fraction-value"></output></span>
          <span><i class="strings-dot strings-dot-excite"></i>${t.excited}</span>
        </div>
        <p class="lab-note strings-hint">${t.pluckHint}</p>
        <dl class="lab-metrics strings-readout">
          <div><dt>${t.base}</dt><dd id="strings-base"></dd></div>
          <div><dt>${t.partial}</dt><dd id="strings-partial"></dd></div>
          <div><dt>${t.sound}</dt><dd id="strings-sound"></dd></div>
        </dl>
        <div class="lab-actions strings-actions">
          <button type="button" class="secondary-button" id="strings-play-base">${t.playBase}</button>
          <button type="button" class="primary-button" id="strings-play-harmonic">${t.playHarmonic}</button>
          <button type="button" class="secondary-button" id="strings-stop-audio">${t.stop}</button>
        </div>
        <p class="strings-status" id="strings-status" role="status"></p>
        <a id="strings-spectrum" class="lab-spectrum-link" target="_blank" rel="noopener">${t.spectrum}</a>
        <p class="lab-note">${t.model}</p>
      </section>
    </div>`;

  const $ = id => container.querySelector('#strings-' + id);
  const node = (name, attrs = {}) => {
    const el = doc.createElementNS(SVG_NS, name);
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
    return el;
  };
  const set = (id, attrs) => { for (const [key, val] of Object.entries(attrs)) $(id).setAttribute(key, val); };
  const write = (id, value) => { $(id).textContent = value; };
  const option = (value, label = value) => {
    const el = doc.createElement('option');
    el.value = value;
    el.textContent = label;
    return el;
  };
  const instruments = $('instrument'), tuning = $('tuning'), stopSlider = $('stop');
  const denominator = $('denominator'), numerator = $('numerator'), pluckSlider = $('pluck');
  const svg = $('svg'), hit = $('hit');
  const listeners = [];
  function on(el, name, fn) {
    el.addEventListener(name, fn);
    listeners.push(() => el.removeEventListener(name, fn));
  }
  for (const [id, model] of Object.entries(TUNINGS)) instruments.append(option(id, model.name[de ? 'de' : 'en']));
  for (let n = 2; n <= 12; n++) denominator.append(option(n));
  denominator.value = '4';

  let state, frame, generation = 0;
  const x = t => START + LENGTH * t;
  const activeX = (t, st = state) => x(st.stopPoint + st.active * t);
  function wavePath(st, mode, amplitude) {
    const parts = [];
    for (let i = 0; i <= 144; i++) {
      const progress = i / 144;
      const y = Y - amplitude * Math.sin(Math.PI * mode * progress);
      parts.push((i ? 'L' : 'M') + activeX(progress, st).toFixed(2) + ',' + y.toFixed(2));
    }
    return parts.join('');
  }

  function refreshSpectrum() {
    const source = TUNINGS[instruments.value].strings.indexOf(Number(tuning.value)) + 1;
    $('spectrum').href = polySpectraUrl(stringSpectrumSources(instruments.value, language), {
      selected: { source, partial: 1 },
    });
  }
  function refreshTunings() {
    tuning.replaceChildren(...TUNINGS[instruments.value].strings.map(midi => option(midi, pitchName(midi, de))));
    refreshSpectrum();
  }
  function refreshFractions() {
    const old = Number(numerator.value) || 1;
    numerator.replaceChildren(...Array.from({ length: Number(denominator.value) - 1 }, (_, index) => option(index + 1)));
    numerator.value = String(Math.min(Number(denominator.value) - 1, old));
  }
  function cancelWave() {
    generation++;
    if (frame !== undefined) win.cancelAnimationFrame(frame);
    frame = undefined;
    set('wave', { d: '' });
  }
  function update() {
    cancelWave();
    const stopped = Number(stopSlider.value);
    const touchPart = Number(numerator.value), divisions = Number(denominator.value);
    state = stringLabState(Number(tuning.value), stopped, touchPart, divisions);
    const pluck = Number(pluckSlider.value) / 100;
    write('stop-value', stopped ? '+' + stopped : '0');
    stopSlider.setAttribute('aria-valuetext', stopped + ' ' + t.semitones);
    write('pluck-value', pct(pluck));
    pluckSlider.setAttribute('aria-valuetext', pct(pluck));
    write('base', pitchName(Number(tuning.value) + stopped, de) + ' · ' + hz(state.fundamental));
    const reduced = state.numerator + '/' + state.partial;
    const requested = touchPart + '/' + divisions;
    write('fraction-value', requested === reduced ? requested : requested + ' = ' + reduced);
    write('partial', String(state.partial));
    const cents = Math.abs(state.cents) >= .05 ? ` (${state.cents > 0 ? '+' : '−'}${number.format(Math.abs(state.cents))} ¢)` : '';
    write('sound', hz(state.frequency) + ' · ≈ ' + pitchName(state.nearest, de) + cents);
    write('active-label', pct(state.active) + ' · ' + t.active);
    const start = x(state.stopPoint), touch = x(state.touchPoint), pluckAt = activeX(pluck);
    set('active-line', { x1: start });
    set('finger', { x1: start, x2: start, visibility: stopped ? 'visible' : 'hidden' });
    set('finger-label', { x: start, visibility: stopped ? 'visible' : 'hidden', 'text-anchor': start < 105 ? 'start' : 'middle' });
    set('touch', { cx: touch });
    set('excite', { d: `M${pluckAt - 6} 69h12l-6 10z` });
    set('hit', { x: start, width: END - start });
    set('envelope', { d: wavePath(state, state.partial, 18) });
    const nodes = [];
    for (let k = 1; k < state.partial; k++) {
      nodes.push(node('circle', { cx: activeX(k / state.partial), cy: Y, r: 3.4, class: 'strings-node' }));
    }
    $('nodes').replaceChildren(...nodes);
    write('svg-desc', `${t.active}: ${pct(state.active)}; ${t.contact}: ${reduced}; ${t.partial}: ${state.partial}.`);
  }
  async function pluck(kind) {
    cancelWave();
    const id = generation, st = state;
    const mode = kind === 'base' ? 1 : st.partial;
    const voices = stringLabModes(st.fundamental, mode, Number(pluckSlider.value) / 100);
    if (!voices.length) {
      stop();
      write('status', st.fundamental * mode > MAX_PLAYBACK_HZ ? t.inaudible : t.silent);
      return;
    }
    try {
      const played = await play(voices, { duration: 1.55, attack: .008 });
      if (id !== generation) return;
      if (!played) {
        write('status', t.audioOff);
        return;
      }
      write('status', kind === 'base' ? t.playingBase : t.playingHarmonic);
      if (win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      let start;
      function animate(now) {
        start ??= now;
        const time = (now - start) / 1000;
        if (time > 1.55 || id !== generation) {
          set('wave', { d: '' });
          frame = undefined;
          if (id === generation) write('status', '');
          return;
        }
        // Slow the drawing for the eye; the oscillator uses the actual Hz.
        set('wave', { d: wavePath(st, mode, 20 * Math.cos(time * 16) * Math.exp(-time * 2.2)) });
        frame = win.requestAnimationFrame(animate);
      }
      frame = win.requestAnimationFrame(animate);
    } catch {
      if (id === generation) write('status', t.audioOff);
    }
  }

  function change() {
    stop();
    write('status', '');
    update();
  }
  on(instruments, 'change', () => { refreshTunings(); change(); });
  on(tuning, 'change', () => { refreshSpectrum(); change(); });
  on(stopSlider, 'input', change);
  on(denominator, 'change', () => { refreshFractions(); change(); });
  on(numerator, 'change', change);
  on(pluckSlider, 'input', change);
  on($('play-base'), 'click', () => pluck('base'));
  on($('play-harmonic'), 'click', () => pluck('harmonic'));
  on($('stop-audio'), 'click', () => { stop(); cancelWave(); write('status', ''); });
  on(hit, 'click', event => {
    const bounds = svg.getBoundingClientRect();
    if (!bounds.width) return;
    const localX = (event.clientX - bounds.left) * 640 / bounds.width;
    const wholeLength = (localX - START) / LENGTH;
    pluckSlider.value = String(Math.round(clamp((wholeLength - state.stopPoint) / state.active, .05, .95) * 100));
    update();
    pluck('harmonic');
  });
  refreshTunings();
  refreshFractions();
  update();
  return () => {
    cancelWave();
    listeners.forEach(remove => remove());
  };
}
