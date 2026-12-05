const BETA = [4.730040744862709, 7.853204624095836, 10.99560783800167, 14.13716549125746];
const MODE_RATIOS = BETA.map(value => (value / BETA[0]) ** 2);

export const BAR_QUARTER_TONE_LENGTH = 2 ** (-50 / 2400);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const cents = ratio => 1200 * Math.log2(ratio);

/** Elastic bending modes, not the frequency series of an undercut bar. */
export function barModel(base, length, thickness, mode = 1) {
  const scale = thickness / length ** 2;
  const frequencies = MODE_RATIOS.map(ratio => base * scale * ratio);
  return { frequency: frequencies[mode - 1], frequencies, ratios: [...MODE_RATIOS], cents: cents(scale) };
}

export function barBendingShape(mode, position) {
  const beta = BETA[mode - 1];
  const z = beta * position;
  const factor = (Math.cosh(beta) - Math.cos(beta)) / (Math.sinh(beta) - Math.sin(beta));
  return Math.cosh(z) + Math.cos(z) - factor * (Math.sinh(z) + Math.sin(z));
}

/** The positive amplitude envelope of two in-phase, equal-amplitude sinusoids. */
export function beatingEnvelope(rate, time) {
  return Math.abs(Math.cos(Math.PI * rate * time));
}

export function beatsModel(f1, f2) {
  const rate = Math.abs(f2 - f1);
  const ratio = f2 / f1;
  return { rate, ratio, cents: cents(ratio), window: rate > 8 ? 4 / rate : 1 };
}

const COPY = {
  de: {
    barControls: 'Maße und Biegemode', barIntro: 'Ändere die Länge oder Dicke. Höre dieselbe Biegemode vor und nach der Änderung.',
    base: 'Erste Biegemode des Referenzstabs (Hz)', length: 'Längenverhältnis L/L₀', thickness: 'Dickenverhältnis h/h₀',
    selectMode: 'Biegemode', elastic: n => n + '. Biegemode', barReset: 'Referenzmaße', quarterLength: 'Kürzer: +50 Cent',
    barStage: 'Freier, gleichförmiger Stab', barPitch: 'Modellfrequenz', barShift: 'Gegenüber dem Referenzstab',
    barPlay: 'Modellton hören', barOriginal: 'Referenzton hören', stop: 'Stopp',
    barDiagram: 'Biegeprofil der gewählten Mode', nodal: 'Punkte: Knoten ohne Auslenkung.',
    deflection: 'Auslenkung überzeichnet; die Enden sind frei.', mode: 'Mode', ratio: 'Verhältnis f/f₁', frequency: 'Frequenz',
    modeOverview: 'Frequenzen der vier Biegemoden', barFormula: 'Frequenzänderung = (h/h₀) / (L/L₀)²',
    barCaveat: 'Das Modell gilt für einen schlanken, gleichförmigen Stab mit freien Enden. Unterhöhlte Klangstäbe verändern ihre Modenverhältnisse anders.',
    barSource: 'Zum Stabmodell',
    beatsControls: 'Zwei Frequenzen', beatsIntro: 'Vergleiche 4 Hz Differenz bei 440 Hz und 880 Hz: dieselbe Schwebungsrate, verschieden viele Cent.',
    first: 'Bezugsfrequenz f₁ (Hz)', second: 'Zweite Frequenz f₂ (Hz)', plusHz: '+4 Hz', plusCents: '+50 Cent', unison: 'Gleichklang', double: 'A5 mit +4 Hz', reference: 'A4 mit +4 Hz',
    beatsStage: 'Schwebung und Cent', beatsRate: 'Frequenzdifferenz', beatsCents: 'f₂ relativ zu f₁', beatsRatio: 'Verhältnis f₂/f₁',
    beatsDiagram: 'Positive Amplitudenhülle · Zeit in Sekunden', beatsPlay: 'Beide Töne hören',
    beatsCaveat: 'Die Kurve zeigt die Lautstärkehülle zweier gleich lauter Sinustöne, nicht ihre schnelle Schwingung. Bei größerer Frequenzdifferenz sind einzelne Schwebungen nicht unbedingt hörbar.',
    beatsWindow: 'Gezeigtes Zeitfenster', beatsSource: 'Zur Schwebung',
  },
  en: {
    barControls: 'Dimensions and bending mode', barIntro: 'Change the length or thickness. Compare the same bending mode before and after the change.',
    base: 'Reference bar’s first bending mode (Hz)', length: 'Length ratio L/L₀', thickness: 'Thickness ratio h/h₀',
    selectMode: 'Bending mode', elastic: n => `Bending mode ${n}`, barReset: 'Reference dimensions', quarterLength: 'Shorten: +50 cents',
    barStage: 'Free uniform bar', barPitch: 'Model frequency', barShift: 'Compared with the reference bar',
    barPlay: 'Play model tone', barOriginal: 'Play reference tone', stop: 'Stop',
    barDiagram: 'Bending profile of the selected mode', nodal: 'Dots: nodes with zero displacement.',
    deflection: 'Displacement is exaggerated; the ends are free.', mode: 'Mode', ratio: 'Ratio f/f₁', frequency: 'Frequency',
    modeOverview: 'Frequencies of the four bending modes', barFormula: 'Frequency ratio = (h/h₀) / (L/L₀)²',
    barCaveat: 'This model assumes a slender, uniform bar with free ends. Undercut mallet bars change their mode ratios differently.',
    barSource: 'About the bar model',
    beatsControls: 'Two frequencies', beatsIntro: 'Compare a 4 Hz difference at 440 Hz and 880 Hz: the same beat rate, a different interval in cents.',
    first: 'Reference frequency f₁ (Hz)', second: 'Second frequency f₂ (Hz)', plusHz: '+4 Hz', plusCents: '+50 cents', unison: 'Unison', double: 'A5 with +4 Hz', reference: 'A4 with +4 Hz',
    beatsStage: 'Beats and cents', beatsRate: 'Frequency difference', beatsCents: 'f₂ relative to f₁', beatsRatio: 'Ratio f₂/f₁',
    beatsDiagram: 'Positive amplitude envelope · time in seconds', beatsPlay: 'Play both tones',
    beatsCaveat: 'The curve is the loudness envelope of two equal-amplitude sine tones. It omits the rapid wave motion. Widely spaced tones may not produce individually audible beats.',
    beatsWindow: 'Displayed time window', beatsSource: 'About beats',
  },
};

const barPrevious = new WeakMap();
const beatsPrevious = new WeakMap();
const rangeLabel = (label, id) => `<label class="extras-field-row" for="${id}"><span>${label}</span><output id="${id}-out" for="${id}"></output></label>`;
const fmt = language => (number, digits = 1) => new Intl.NumberFormat(language === 'en' ? 'en-GB' : 'de-AT', {
  maximumFractionDigits: digits,
}).format(number);
const formatCents = (number, format) => (Math.abs(number) < .05 ? format(0) : (number > 0 ? '+' : '−') + format(Math.abs(number)));

export function barNodePositions(mode) {
  const nodes = [];
  let previous = 0;
  let previousSign = Math.sign(barBendingShape(mode, previous));
  for (let i = 1; i <= 160; i++) {
    const current = i / 160;
    const height = barBendingShape(mode, current);
    if (Math.abs(height) < 1e-10) continue;
    const sign = Math.sign(height);
    if (sign !== previousSign) {
      let lower = previous, upper = current;
      for (let step = 0; step < 20; step++) {
        const mid = (lower + upper) / 2;
        if (Math.sign(barBendingShape(mode, mid)) === previousSign) lower = mid;
        else upper = mid;
      }
      nodes.push((lower + upper) / 2);
    }
    previous = current;
    previousSign = sign;
  }
  return nodes;
}

const nodesByMode = BETA.map((_, i) => barNodePositions(i + 1));

function drawBar(svg, { length, thickness, mode }, copy) {
  const span = 400 * length;
  const left = 300 - span / 2;
  const right = left + span;
  const mid = 85;
  const x = fraction => left + fraction * span;
  const elements = Array.from({ length: 141 }, (_, index) => {
    const position = index / 140;
    return `${x(position).toFixed(2)},${(mid - 22 * barBendingShape(mode, position)).toFixed(2)}`;
  });
  svg.innerHTML = `<rect class="extras-bar-body" x="${left}" y="${mid - 11 * thickness}" width="${span}" height="${22 * thickness}" rx="4"/>
    <line class="extras-axis" x1="${left}" x2="${right}" y1="${mid}" y2="${mid}"/>
    <polyline class="extras-curve" points="${elements.join(' ')}"/>
    ${nodesByMode[mode - 1].map(node => `<circle class="extras-node" cx="${x(node)}" cy="${mid}" r="5"/>`).join('')}
    <line class="extras-dimension" x1="${left}" y1="151" x2="${right}" y2="151"/>
    <path class="extras-dimension" d="M${left} 144v14 M${right} 144v14"/>
    <text class="extras-axis-label" x="300" y="169" text-anchor="middle">L</text>`;
  svg.setAttribute('aria-label', `${copy.barDiagram}. ${copy.elastic(mode)}. ${copy.deflection}`);
}

function setNumber(input, minimum, maximum, previous) {
  if (input.value.trim() === '' || !Number.isFinite(+input.value)) return previous;
  return clamp(+input.value, minimum, maximum);
}

export function mountBarLab(container, { language, play, stop }) {
  const t = COPY[language] ?? COPY.de;
  const format = fmt(language);
  const state = barPrevious.get(container) ?? { base: 220, length: 1, thickness: 1, mode: 1 };
  barPrevious.set(container, state);
  container.innerHTML = `
    <div class="lab-layout extras-lab">
      <section class="lab-controls" aria-labelledby="bar-control-title">
        <h2 id="bar-control-title">${t.barControls}</h2>
        <p class="lab-note">${t.barIntro}</p>
        <div class="lab-field"><label for="bar-base">${t.base}</label>
          <input type="number" id="bar-base" min="80" max="880" step=".1" value="${state.base}" />
        </div>
        <div class="lab-field">${rangeLabel(t.length, 'bar-length')}
          <input type="range" id="bar-length" min=".8" max="1.2" step="any" value="${state.length}" />
        </div>
        <div class="lab-field">${rangeLabel(t.thickness, 'bar-thickness')}
          <input type="range" id="bar-thickness" min=".8" max="1.2" step="any" value="${state.thickness}" />
        </div>
        <div class="lab-field"><label for="bar-mode">${t.selectMode}</label>
          <select id="bar-mode">${BETA.map((_, i) => `<option value="${i+1}">${t.elastic(i+1)}</option>`).join('')}</select>
        </div>
        <div class="lab-actions">
          <button type="button" class="secondary-button" id="bar-reset">${t.barReset}</button>
          <button type="button" class="secondary-button" id="bar-quarter">${t.quarterLength}</button>
        </div>
      </section>
      <section class="lab-stage" aria-labelledby="bar-stage-title">
        <h2 id="bar-stage-title">${t.barStage}</h2>
        <dl class="lab-metrics extras-metrics">
          <div><dt>${t.barPitch}</dt><dd id="bar-frequency" aria-live="polite"></dd></div>
          <div><dt>${t.barShift}</dt><dd id="bar-cents"></dd></div>
        </dl>
        <figure class="extras-figure">
          <button class="extras-diagram-button" id="bar-diagram-play" type="button" aria-label="${t.barPlay}">
            <svg id="bar-diagram" viewBox="0 0 600 177" role="img"></svg>
          </button>
          <figcaption class="lab-note">${t.nodal} ${t.deflection}</figcaption>
        </figure>
        <div class="lab-actions">
          <button class="primary-button" id="bar-play" type="button">▶ ${t.barPlay}</button>
          <button class="secondary-button" id="bar-original" type="button">${t.barOriginal}</button>
          <button class="secondary-button" id="bar-stop" type="button">${t.stop}</button>
        </div>
        <table class="extras-mode-table" aria-label="${t.modeOverview}">
          <thead><tr><th scope="col">${t.mode}</th><th scope="col">${t.ratio}</th><th scope="col">${t.frequency}</th></tr></thead>
          <tbody id="bar-modes"></tbody>
        </table>
        <p class="extras-formula">${t.barFormula}</p>
        <p class="lab-note">${t.barCaveat} <a href="https://euphonics.org/3-2-1-bending-beams-and-free-free-modes/" target="_blank" rel="noopener">${t.barSource}</a>.</p>
      </section>
    </div>`;
  const panel = container.querySelector('.extras-lab');
  const get = id => panel.querySelector('#' + id);
  const base = get('bar-base');
  const length = get('bar-length');
  const thickness = get('bar-thickness');
  const mode = get('bar-mode');
  mode.value = state.mode;
  function refresh() {
    const data = barModel(state.base, state.length, state.thickness, state.mode);
    get('bar-length-out').textContent = format(state.length, 4);
    get('bar-thickness-out').textContent = format(state.thickness, 4);
    get('bar-frequency').textContent = format(data.frequency) + ' Hz';
    get('bar-cents').textContent = formatCents(data.cents, format) + (language === 'en' ? ' cents' : ' Cent');
    get('bar-modes').innerHTML = data.frequencies.map((frequency, index) => `<tr data-active="${index + 1 === state.mode}">
      <th scope="row">${index+1}</th><td>${format(data.ratios[index], 4)}</td><td>${format(frequency)} Hz</td></tr>`).join('');
    drawBar(get('bar-diagram'), state, t);
    return data;
  }
  function change() {
    state.base = setNumber(base, 80, 880, state.base);
    state.length = +length.value;
    state.thickness = +thickness.value;
    state.mode = +mode.value;
    stop();
    refresh();
  }
  for (const control of [base, length, thickness]) control.addEventListener('input', change);
  base.addEventListener('change', () => { change(); base.value = state.base; });
  mode.addEventListener('change', change);
  for (const slider of [length, thickness]) slider.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp'].includes(event.key)) return;
    const delta = ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 1;
    slider.value = clamp(+slider.value + delta * (event.shiftKey ? .01 : .001), .8, 1.2);
    event.preventDefault();
    change();
  });
  get('bar-reset').addEventListener('click', () => { length.value = thickness.value = 1; change(); });
  get('bar-quarter').addEventListener('click', () => { length.value = BAR_QUARTER_TONE_LENGTH; thickness.value = 1; change(); });
  function listen(reference = false) {
    const data = reference ? barModel(state.base, 1, 1, state.mode) : barModel(state.base, state.length, state.thickness, state.mode);
    void play([{ frequency: data.frequency, amplitude: 1, decay: .42 }], { duration: 1.55, attack: .008 });
  }
  get('bar-play').addEventListener('click', () => listen());
  get('bar-diagram-play').addEventListener('click', () => listen());
  get('bar-original').addEventListener('click', () => listen(true));
  get('bar-stop').addEventListener('click', stop);
  refresh();
  return stop;
}

function drawBeats(svg, data, copy, format) {
  const left = 32, right = 568, top = 23, bottom = 127;
  const x = progress => left + (right-left)*progress;
  const y = amplitude => bottom - amplitude*(bottom-top);
  const points = Array.from({ length: 401 }, (_, i) =>
    `${x(i / 400).toFixed(2)},${y(beatingEnvelope(data.rate, data.window * i / 400)).toFixed(2)}`).join(' ');
  svg.innerHTML = `<path class="extras-beat-fill" d="M${left} ${bottom} L${points} L${right} ${bottom} Z"/>
    <line class="extras-guide" x1="${left}" x2="${right}" y1="${top}" y2="${top}"/>
    <line class="extras-axis" x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}"/>
    <polyline class="extras-curve" points="${points}"/>
    ${Array.from({ length: 5 }, (_, i) => `<path class="extras-dimension" d="M${x(i/4)} ${bottom}v6"/>
      <text class="extras-axis-label" x="${x(i/4)}" y="157" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}">${format(data.window*i/4, data.window < .1 ? 4 : 2)} s</text>`).join('')}`;
  svg.setAttribute('aria-label', `${copy.beatsDiagram}. ${copy.beatsRate}: ${format(data.rate)} Hz.`);
}

export function mountBeatsLab(container, { language, play, stop }) {
  const t = COPY[language] ?? COPY.de;
  const format = fmt(language);
  const state = beatsPrevious.get(container) ?? { f1: 440, f2: 444 };
  beatsPrevious.set(container, state);
  container.innerHTML = `
    <div class="lab-layout extras-lab">
      <section class="lab-controls" aria-labelledby="beats-control-title">
        <h2 id="beats-control-title">${t.beatsControls}</h2>
        <p class="lab-note">${t.beatsIntro}</p>
        <div class="lab-field"><label for="beats-f1">${t.first}</label>
          <input type="number" id="beats-f1" min="40" max="1500" step="any" value="${state.f1}" />
        </div>
        <div class="lab-field"><label for="beats-f2">${t.second}</label>
          <input type="number" id="beats-f2" min="40" max="1600" step="any" value="${state.f2}" />
        </div>
        <div class="lab-actions">
          <button class="secondary-button" data-beats-preset="hertz" type="button">${t.plusHz}</button>
          <button class="secondary-button" data-beats-preset="cents" type="button">${t.plusCents}</button>
          <button class="secondary-button" data-beats-preset="unison" type="button">${t.unison}</button>
        </div>
        <div class="lab-actions extras-preset-compare">
          <button class="secondary-button" data-beats-preset="reference" type="button">${t.reference}</button>
          <button class="secondary-button" data-beats-preset="double" type="button">${t.double}</button>
        </div>
      </section>
      <section class="lab-stage" aria-labelledby="beats-stage-title">
        <h2 id="beats-stage-title">${t.beatsStage}</h2>
        <dl class="lab-metrics extras-metrics">
          <div><dt>${t.beatsRate}</dt><dd id="beats-rate" aria-live="polite"></dd></div>
          <div><dt>${t.beatsCents}</dt><dd id="beats-cents"></dd></div>
          <div><dt>${t.beatsRatio}</dt><dd id="beats-ratio"></dd></div>
        </dl>
        <figure class="extras-figure">
          <svg id="beats-diagram" class="extras-diagram" viewBox="0 0 600 171" role="img"></svg>
          <figcaption class="lab-note" id="beats-window"></figcaption>
        </figure>
        <div class="lab-actions">
          <button class="primary-button" id="beats-play" type="button">▶ ${t.beatsPlay}</button>
          <button class="secondary-button" id="beats-stop" type="button">${t.stop}</button>
        </div>
        <p class="extras-formula">|f₂ − f₁| &nbsp;·&nbsp; 1200 log₂(f₂/f₁)</p>
        <p class="lab-note">${t.beatsCaveat} <a href="https://www.animations.physics.unsw.edu.au/jw/beats.htm" target="_blank" rel="noopener">${t.beatsSource}</a>.</p>
      </section>
    </div>`;
  const panel = container.querySelector('.extras-lab');
  const get = id => panel.querySelector('#' + id);
  const first = get('beats-f1'), second = get('beats-f2');

  function refresh() {
    const data = beatsModel(state.f1, state.f2);
    get('beats-rate').textContent = format(data.rate, 2) + ' Hz';
    get('beats-cents').textContent = formatCents(data.cents, format) + (language === 'en' ? ' cents' : ' Cent');
    get('beats-ratio').textContent = format(data.ratio, 6);
    get('beats-window').textContent = `${t.beatsDiagram} · ${t.beatsWindow}: ${format(data.window, 4)} s`;
    drawBeats(get('beats-diagram'), data, t, format);
  }
  function change() {
    state.f1 = setNumber(first, 40, 1500, state.f1);
    state.f2 = setNumber(second, 40, 1600, state.f2);
    stop();
    refresh();
  }
  for (const control of [first, second]) {
    control.addEventListener('input', change);
    control.addEventListener('change', () => { change(); first.value = state.f1; second.value = state.f2; });
  }
  for (const button of panel.querySelectorAll('[data-beats-preset]')) button.addEventListener('click', () => {
    const preset = button.dataset.beatsPreset;
    if (preset === 'double' || preset === 'reference') first.value = preset === 'double' ? 880 : 440;
    const base = setNumber(first, 40, 1500, state.f1);
    second.value = preset === 'cents' ? base * 2 ** (50 / 1200) : preset === 'unison' ? base : base + 4;
    change();
  });
  get('beats-play').addEventListener('click', () => {
    void play([{ frequency: state.f1, amplitude: 1 }, { frequency: state.f2, amplitude: 1 }], { duration: 4, attack: .035 });
  });
  get('beats-stop').addEventListener('click', stop);
  refresh();
  return stop;
}
