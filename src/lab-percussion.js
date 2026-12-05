const MODES = [
  { m: 0, n: 1, root: 2.4048255577, weight: 1 },
  { m: 1, n: 1, root: 3.8317059702, weight: .8 },
  { m: 2, n: 1, root: 5.1356223018, weight: .62 },
  { m: 0, n: 2, root: 5.5200781103, weight: .5, innerRoot: 2.4048255577 },
  { m: 3, n: 1, root: 6.3801618959, weight: .4 },
  { m: 1, n: 2, root: 7.0155866698, weight: .34, innerRoot: 3.8317059702 },
];
// Calibration and mode roots from the Schlaglabor teaching unit.
const REFERENCE = Object.freeze({ tension: 500, diameter: .60, arealMass: .25 });
const LIMITS = Object.freeze({ tension: [50, 5000], diameter: [.10, 1.50], arealMass: [.02, 2] });
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const physical = (value, name) => Number.isFinite(value) ? clamp(value, ...LIMITS[name]) : REFERENCE[name];

/** Fixed diameter and areal mass: f ∝ √T, so double the cents exponent. */
export function membranePreset(cents = 0) {
  return { ...REFERENCE, tension: REFERENCE.tension * 2 ** (cents / 600) };
}

// J_m(x) by its convergent power series. This model uses x only up to 7.016.
function bessel(m, x) {
  let term = 1;
  for (let i = 1; i <= m; i++) term *= x / (2 * i);
  let sum = term;
  for (let k = 1; k < 26; k++) {
    term *= -(x * x) / (4 * k * (k + m));
    sum += term;
    if (Math.abs(term) < 1e-14) break;
  }
  return sum;
}

for (const mode of MODES) {
  mode.peak = Math.max(...Array.from({ length: 161 }, (_, i) =>
    Math.abs(bessel(mode.m, mode.root * i / 160))));
}

/** Ideal uniform circular membrane with a fixed rim. T is in N/m, D in m
 * and σ in kg/m²; a point strike couples to the mode at its normalized radius.
 * Audio weights and exponential decay are illustrative, not room acoustics. */
export function membraneModes({ tension = REFERENCE.tension, diameter = REFERENCE.diameter,
  arealMass = REFERENCE.arealMass, radius = .55, damping = .3 } = {}) {
  const scale = Math.sqrt(physical(tension, 'tension') / physical(arealMass, 'arealMass')) /
    (Math.PI * physical(diameter, 'diameter'));
  return MODES.map(({ m, n, root, weight, innerRoot, peak }, index) => {
    const excitation = clamp(Math.abs(bessel(m, root * clamp(radius, 0, 1))) / peak, 0, 1);
    return {
      m, n, frequency: root * scale,
      excitation, amplitude: excitation * weight,
      decay: (1.24 - 1.08 * clamp(damping, 0, 1)) / (1 + index * .35),
      nodalRadius: innerRoot ? innerRoot / root : 0,
    };
  });
}
const REFERENCE_MODES = membraneModes();

const COPY = {
  de: {
    controls: 'Fell und Anschlag',
    setup: 'Ändere die Spannung und schlage das Fell einmal in der Mitte und einmal näher am Rand an.',
    tension: 'Fellspannung T (N/m)', diameter: 'Durchmesser D (m)', arealMass: 'Flächenmasse σ (kg/m²)',
    settings: 'Referenzwerte und Tonhöhenvergleich', reference: 'Referenz',
    quarterNote: '+25 Cent und +50 Cent ändern die Spannung bei gleichen Referenzwerten für Durchmesser und Masse.',
    relative: 'Cent zur Referenz · gleiche Mode', exactTension: 'Genauer Wert der Fellspannung in N/m',
    radius: 'Anschlagposition', damping: 'Dämpfung', middle: 'Mitte', rim: 'Rand', low: 'wenig', high: 'viel',
    presets: 'Anschlag wählen', hit: 'Anschlagen', stop: 'Stopp',
    listen: 'Gewählte Mode hören',
    stage: 'Membran und Schwingungsformen', stageDescription: 'Klicke ins Fell, um dort anzuschlagen. Wähle eine Mode, um ihre Knotenlinien zu sehen.',
    frequency: 'Tiefste Mode', selectedFrequency: 'Gewählte Mode', excitation: 'Anregung am Anschlagpunkt',
    mode: 'Mode', modes: 'Moden anzeigen', node: 'Gestrichelt: Knotenlinien (bleiben in Ruhe).',
    opposite: 'Die Farben markieren Bereiche, die sich gegenläufig bewegen.',
    position: 'Anschlag bei {value} % des Radius.',
    extra: 'Mehr Spannung erhöht alle Frequenzen. Der Anschlagort bestimmt, wie stark die einzelnen Moden angeregt werden; Dämpfung verkürzt das Ausschwingen.',
    caveat: 'Ideales, gleichmäßig gespanntes Fell mit festem Rand. Der Klang ist synthetisch; Kessel und Luftlast sind nicht modelliert. N/m bezeichnet die Zugkraft pro Länge, nicht das Drehmoment einer Stimmschraube.',
    audioError: 'Audio ist in diesem Browser nicht verfügbar.',
    inaudible: 'Die eingestellten Frequenzen liegen außerhalb des hörbaren Bereichs des Labors.',
    references: 'Zum Modell:', sourceModes: 'Schwingungsformen · Penn State', sourceFrequency: 'Membrangleichung · A. F. Bower',
  },
  en: {
    controls: 'Drumhead and strike',
    setup: 'Change the tension, then strike the head at the centre and again nearer the rim.',
    tension: 'Membrane tension T (N/m)', diameter: 'Diameter D (m)', arealMass: 'Mass per area σ (kg/m²)',
    settings: 'Reference settings and pitch comparison', reference: 'Reference',
    quarterNote: '+25 cents and +50 cents adjust tension using the same reference diameter and mass per area.',
    relative: 'cents from reference · same mode', exactTension: 'Exact membrane tension in N/m',
    radius: 'Strike position', damping: 'Damping', middle: 'Centre', rim: 'Rim', low: 'low', high: 'high',
    presets: 'Choose a strike position', hit: 'Strike', stop: 'Stop',
    listen: 'Hear selected mode',
    stage: 'Membrane and modes', stageDescription: 'Click the head to strike it there. Select a mode to see its nodal lines.',
    frequency: 'Lowest mode', selectedFrequency: 'Selected mode', excitation: 'Excitation at the strike point',
    mode: 'Mode', modes: 'Show modes', node: 'Dashed: nodal lines (do not move).',
    opposite: 'The two colours mark regions that move in opposite directions.',
    position: 'Strike at {value}% of the radius.',
    extra: 'Increasing tension raises every frequency. Strike position changes how strongly each mode is excited; damping shortens the ring.',
    caveat: 'Ideal membrane with uniform tension and a fixed rim. Sound is synthetic; shell and air loading are outside the model. N/m is force per unit length, not tuning screw torque.',
    audioError: 'Audio is unavailable in this browser.',
    inaudible: 'The current frequencies are outside the lab’s audible range.',
    references: 'Model sources:', sourceModes: 'Mode shapes · Penn State', sourceFrequency: 'Membrane equation · A. F. Bower',
  },
};

const CENTRE = 128;
const RADIUS = 98;
const point = (r, angle) => [CENTRE + r * Math.cos(angle), CENTRE + r * Math.sin(angle)];
const pair = ([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`;

function sector(inner, outer, start, end) {
  const outerStart = pair(point(outer, start));
  const outerEnd = pair(point(outer, end));
  const large = end - start > Math.PI + 1e-10 ? 1 : 0;
  let shape = `M${outerStart} A${outer},${outer} 0 ${large},1 ${outerEnd}`;
  if (!inner) return shape + ` L${CENTRE},${CENTRE} Z`;
  return shape + ` L${pair(point(inner, end))} A${inner},${inner} 0 ${large},0 ${pair(point(inner, start))} Z`;
}

function diagram(mode, phase, strikeRadius) {
  const rings = mode.nodalRadius ? [0, mode.nodalRadius * RADIUS, RADIUS] : [0, RADIUS];
  let cells = '', lines = '';
  for (let i = rings.length - 2; i >= 0; i--) {
    const fill = i % 2 ? 'membrane-negative' : 'membrane-positive';
    if (!mode.m) {
      cells += `<circle class="${fill}" cx="${CENTRE}" cy="${CENTRE}" r="${rings[i + 1]}"/>`;
      continue;
    }
    const width = Math.PI / mode.m;
    for (let j = 0; j < mode.m * 2; j++) {
      const start = phase + (j - .5) * width;
      const cls = (i + j) % 2 ? 'membrane-negative' : 'membrane-positive';
      cells += `<path class="${cls}" d="${sector(rings[i], rings[i + 1], start, start + width)}"/>`;
    }
  }
  for (let j = 0; j < mode.m; j++) {
    const direction = phase + (j + .5) * Math.PI / mode.m;
    lines += `<path class="membrane-nodal" d="M${pair(point(RADIUS, direction))} L${pair(point(RADIUS, direction + Math.PI))}"/>`;
  }
  if (mode.nodalRadius) lines += `<circle class="membrane-nodal" cx="${CENTRE}" cy="${CENTRE}" r="${rings[1]}"/>`;
  const [hitX, hitY] = point(RADIUS * strikeRadius, phase);
  const bolts = Array.from({ length: 8 }, (_, i) => point(RADIUS + 11, i * Math.PI / 4))
    .map(([x, y]) => `<circle class="membrane-bolt" cx="${x}" cy="${y}" r="2.1"/>`).join('');
  return `<circle class="membrane-rim" cx="${CENTRE}" cy="${CENTRE}" r="${RADIUS + 12}"/>` +
    cells + lines + `<circle class="membrane-edge" cx="${CENTRE}" cy="${CENTRE}" r="${RADIUS}"/>` + bolts +
    `<path class="membrane-radius" d="M${CENTRE},${CENTRE} L${hitX},${hitY}"/>` +
    `<circle class="membrane-pulse" cx="${hitX}" cy="${hitY}" r="13"/>` +
    `<circle class="membrane-strike" cx="${hitX}" cy="${hitY}" r="5.6"/>`;
}

export function mountPercussionLab(container, { language, play, stop }) {
  const t = COPY[language] ?? COPY.de;
  const number = new Intl.NumberFormat(language === 'en' ? 'en-GB' : 'de-AT', { maximumFractionDigits: 1 });
  container.innerHTML = `
    <div class="lab-layout membrane-lab">
      <section class="lab-controls" aria-labelledby="membrane-controls-title">
        <h2 id="membrane-controls-title">${t.controls}</h2>
        <p class="membrane-setup">${t.setup}</p>
        <div class="lab-field">
          <div class="membrane-field-row membrane-tension-row">
            <label for="membrane-tension">${t.tension}</label>
            <input type="number" id="membrane-tension-exact" aria-label="${t.exactTension}" min="${LIMITS.tension[0]}" max="${LIMITS.tension[1]}" step="any" value="${REFERENCE.tension}">
          </div>
          <input type="range" id="membrane-tension" min="${LIMITS.tension[0]}" max="${LIMITS.tension[1]}" step="any" value="${REFERENCE.tension}">
          <div class="membrane-axis" aria-hidden="true"><span>${LIMITS.tension[0]} N/m</span><span>${number.format(LIMITS.tension[1])} N/m</span></div>
          <div class="membrane-presets" role="group" aria-label="${t.settings}">
            <button type="button" class="secondary-button" data-membrane-preset="0">${t.reference}</button>
            <button type="button" class="secondary-button" data-membrane-preset="25">+25 ${language === 'en' ? 'cents' : 'Cent'}</button>
            <button type="button" class="secondary-button" data-membrane-preset="50">+50 ${language === 'en' ? 'cents' : 'Cent'}</button>
          </div>
          <p class="membrane-axis membrane-setting-note">${t.quarterNote}</p>
        </div>
        <div class="lab-field membrane-parameters">
          <div>
            <label for="membrane-diameter">${t.diameter}</label>
            <input type="number" id="membrane-diameter" min="${LIMITS.diameter[0]}" max="${LIMITS.diameter[1]}" step="0.01" value="${REFERENCE.diameter}">
          </div>
          <div>
            <label for="membrane-areal-mass">${t.arealMass}</label>
            <input type="number" id="membrane-areal-mass" min="${LIMITS.arealMass[0]}" max="${LIMITS.arealMass[1]}" step="0.01" value="${REFERENCE.arealMass}">
          </div>
        </div>
        <div class="lab-field">
          <div class="membrane-field-row"><label for="membrane-radius">${t.radius}</label><output id="membrane-radius-value" for="membrane-radius"></output></div>
          <input type="range" id="membrane-radius" min="0" max="96" step="1" value="55" aria-describedby="membrane-radius-help">
          <div class="membrane-axis" id="membrane-radius-help"><span>${t.middle}</span><span>${t.rim}</span></div>
          <div class="membrane-presets" role="group" aria-label="${t.presets}">
            <button type="button" class="secondary-button" data-lab-radius="0">${t.middle}</button>
            <button type="button" class="secondary-button" data-lab-radius="84">${language === 'en' ? 'Near the rim' : 'Nahe am Rand'}</button>
          </div>
        </div>
        <div class="lab-field">
          <div class="membrane-field-row"><label for="membrane-damping">${t.damping}</label><output id="membrane-damping-value" for="membrane-damping"></output></div>
          <input type="range" id="membrane-damping" min="0" max="100" step="1" value="30" aria-describedby="membrane-damping-help">
          <div class="membrane-axis" id="membrane-damping-help"><span>${t.low}</span><span>${t.high}</span></div>
        </div>
        <div class="lab-actions">
          <button type="button" id="membrane-play" class="primary-button">▶ ${t.hit}</button>
          <button type="button" id="membrane-stop" class="secondary-button">${t.stop}</button>
        </div>
        <p class="membrane-audio-status" id="membrane-status" role="status" hidden></p>
      </section>
      <section class="lab-stage" aria-labelledby="membrane-stage-title">
        <h2 id="membrane-stage-title">${t.stage}</h2>
        <p class="membrane-setup">${t.stageDescription}</p>
        <div class="lab-metrics membrane-metrics">
          <div><span>${t.frequency}</span><strong id="membrane-lowest"></strong></div>
          <div><span>${t.selectedFrequency}</span><strong id="membrane-current"></strong><span id="membrane-cents"></span></div>
        </div>
        <div class="membrane-workbench">
          <figure class="membrane-figure">
            <svg id="membrane-shape" class="membrane-shape" viewBox="0 0 256 256" role="img"></svg>
            <figcaption class="membrane-caption">${t.node} ${t.opposite}</figcaption>
          </figure>
          <div class="membrane-spectra" role="group" aria-label="${t.modes}">
            <p class="membrane-spectrum-label">${t.excitation}</p>
            <div class="membrane-mode-list"></div>
          </div>
        </div>
        <div class="lab-actions"><button type="button" id="membrane-mode-play" class="secondary-button">▶ ${t.listen}</button></div>
        <p class="lab-note membrane-formula">f(m, k) = j(m, k) / (πD) × √(T/σ)</p>
        <p class="lab-note membrane-note">${t.extra} ${t.caveat}</p>
        <p class="membrane-sources">${t.references} <a href="https://www.acs.psu.edu/drussell/Demos/MembraneCircle/Circle.html" target="_blank" rel="noopener">${t.sourceModes}</a> · <a href="https://solidmechanics.org/Text/Chapter10_7/Chapter10_7.html" target="_blank" rel="noopener">${t.sourceFrequency}</a></p>
      </section>
    </div>`;
  const $ = id => container.querySelector(`#${id}`);
  const tension = $('membrane-tension'), tensionExact = $('membrane-tension-exact');
  const diameter = $('membrane-diameter'), arealMass = $('membrane-areal-mass');
  const strikeRadius = $('membrane-radius'), damping = $('membrane-damping');
  const svg = $('membrane-shape');
  const buttons = MODES.map(({ m, n }, index) => {
    const button = container.ownerDocument.createElement('button');
    button.type = 'button';
    button.className = 'membrane-mode';
    button.innerHTML = `<span class="membrane-mode-name">(${m}, ${n})</span><span class="membrane-mode-meter" aria-hidden="true"><i></i></span><span class="membrane-mode-hz"></span>`;
    button.addEventListener('click', () => { selected = index; resetPlayback(); update(); });
    container.querySelector('.membrane-mode-list').append(button);
    return button;
  });
  let selected = 1, phase = 0, timer, serial = 0, struck = false;

  function update() {
    const modes = membraneModes({ tension: +tension.value, diameter: diameter.valueAsNumber, arealMass: arealMass.valueAsNumber,
      radius: +strikeRadius.value / 100, damping: +damping.value / 100 });
    $('membrane-radius-value').textContent = strikeRadius.value === '0' ? t.middle : strikeRadius.value + ' %';
    $('membrane-damping-value').textContent = damping.value + ' %';
    const current = modes[selected];
    const hz = mode => number.format(mode.frequency) + ' Hz';
    $('membrane-lowest').textContent = hz(modes[0]);
    $('membrane-current').textContent = `(${current.m}, ${current.n}) · ${hz(current)}`;
    const cents = 1200 * Math.log2(current.frequency / REFERENCE_MODES[selected].frequency);
    $('membrane-cents').textContent = `${cents > 0 ? '+' : ''}${number.format(cents)} ${t.relative}`;
    const position = t.position.replace('{value}', strikeRadius.value);
    svg.setAttribute('aria-label', `${t.stage}: ${t.mode} (${current.m}, ${current.n}), ${hz(current)}. ${position}`);
    svg.innerHTML = diagram(current, phase, +strikeRadius.value / 100);
    if (struck) svg.querySelector('.membrane-pulse').classList.add('is-struck');
    buttons.forEach((button, index) => {
      const mode = modes[index];
      const percent = Math.round(mode.excitation * 100);
      button.setAttribute('aria-pressed', String(index === selected));
      button.setAttribute('aria-label', `${t.mode} (${mode.m}, ${mode.n}), ${hz(mode)}, ${t.excitation}: ${percent}%`);
      button.querySelector('i').style.width = percent + '%';
      button.querySelector('.membrane-mode-hz').textContent = hz(mode);
    });
    return modes;
  }

  async function sound(strike = true) {
    const token = ++serial;
    const message = $('membrane-status');
    message.hidden = true;
    struck = strike;
    const modes = update();
    clearTimeout(timer);
    if (strike) timer = setTimeout(() => { struck = false; svg.querySelector('.membrane-pulse')?.classList.remove('is-struck'); }, 590);
    const voices = strike ? modes : [{ frequency: modes[selected].frequency, amplitude: 1 }];
    if (!voices.some(({ frequency, amplitude }) => frequency >= 20 && frequency <= 18000 && amplitude > 0.00001)) {
      stop();
      message.textContent = t.inaudible;
      message.hidden = false;
      return;
    }
    try {
      const played = await play(voices, { duration: strike ? 2.1 - Number(damping.value) / 100 : 1.35, attack: strike ? .008 : .03 });
      if (played !== false || token !== serial) return;
    } catch {
      if (token !== serial) return;
    }
    message.textContent = t.audioError;
    message.hidden = false;
  }

  function resetPlayback() {
    ++serial;
    stop();
    struck = false;
    clearTimeout(timer);
    $('membrane-status').hidden = true;
    svg.querySelector('.membrane-pulse')?.classList.remove('is-struck');
  }
  const change = () => { resetPlayback(); update(); };
  const matchTensionSlider = () => { tension.value = String(physical(tensionExact.valueAsNumber, 'tension')); };
  tension.addEventListener('input', () => {
    tensionExact.value = String(Math.round(Number(tension.value) * 10000) / 10000);
    change();
  });
  tensionExact.addEventListener('input', () => { matchTensionSlider(); change(); });
  tensionExact.addEventListener('change', () => { matchTensionSlider(); tensionExact.value = tension.value; change(); });
  for (const [control, key] of [[diameter, 'diameter'], [arealMass, 'arealMass']]) {
    control.addEventListener('input', change);
    control.addEventListener('change', () => { control.value = String(physical(control.valueAsNumber, key)); change(); });
  }
  for (const control of [strikeRadius, damping]) control.addEventListener('input', change);
  for (const button of container.querySelectorAll('[data-membrane-preset]')) {
    button.addEventListener('click', () => {
      const preset = membranePreset(Number(button.dataset.membranePreset));
      tension.value = String(preset.tension);
      tensionExact.value = String(Math.round(preset.tension * 10000) / 10000);
      diameter.value = String(preset.diameter);
      arealMass.value = String(preset.arealMass);
      change();
    });
  }
  for (const button of container.querySelectorAll('[data-lab-radius]')) {
    button.addEventListener('click', () => { strikeRadius.value = button.dataset.labRadius; sound(); });
  }
  svg.addEventListener('click', event => {
    const rect = svg.getBoundingClientRect();
    const scale = Math.min(rect.width, rect.height) / (CENTRE * 2);
    if (!(scale > 0)) return;
    const x = (event.clientX - rect.left - rect.width / 2) / scale;
    const y = (event.clientY - rect.top - rect.height / 2) / scale;
    const radius = Math.hypot(x, y) / RADIUS;
    if (radius > 1) return;
    if (radius > .02) phase = Math.atan2(y, x);
    strikeRadius.value = String(Math.round(Math.min(radius, .96) * 100));
    sound();
  });
  $('membrane-play').addEventListener('click', () => sound());
  $('membrane-mode-play').addEventListener('click', () => sound(false));
  $('membrane-stop').addEventListener('click', resetPlayback);
  update();
  return () => { ++serial; clearTimeout(timer); };
}
