import { noteName } from './instruments.js';

const VALVE_STEPS = [2, 1, 3];
const BASE_MIDI = 46; // B♭2: ideal reference for the open B♭ trumpet series.
const midiHz = midi => 440 * 2 ** ((midi - 69) / 12);
const BASE_LENGTH = 343 / (2 * midiHz(BASE_MIDI)); // effective model length at c = 343 m/s

/** Each slide is sized to its interval alone. At a fixed partial f ∝ 1/L. */
export function brassValveModel(pressed, partial) {
  const active = VALVE_STEPS.filter((_, i) => pressed[i]);
  const semitones = active.reduce((sum, n) => sum + n, 0);
  const addedRatio = active.reduce((sum, n) => sum + (2 ** (n / 12) - 1), 0);
  const lengthRatio = 1 + addedRatio;
  const idealRatio = 2 ** (semitones / 12);
  const openFrequency = midiHz(BASE_MIDI) * partial;
  const targetMidi = BASE_MIDI + Math.round(12 * Math.log2(partial)) - semitones;
  const targetFrequency = midiHz(targetMidi);
  const frequency = openFrequency / lengthRatio;
  return {
    semitones, addedRatio, lengthRatio, idealRatio, frequency, targetMidi, targetFrequency, openFrequency,
    length: BASE_LENGTH * lengthRatio, addedLength: BASE_LENGTH * addedRatio,
    valveCents: 1200 * Math.log2(idealRatio / lengthRatio),
    pitchCents: 1200 * Math.log2(frequency / targetFrequency),
  };
}

export function brassSoundModes(frequency) {
  const relative = [1, .52, .31, .19, .095, .052, .029];
  return relative.map((amplitude, i) => ({ frequency: frequency * (i + 1), amplitude, decay: .9 - i * .06 }));
}

const COPY = {
  de: {
    valve: 'Ventil', valves: 'Ventile drücken', intervals: ['Ganzton', 'Halbton', 'kleine Terz'],
    partial: 'Teilton der Naturtonreihe', ordinal: n => n + '. Teilton', reset: 'Ventile lösen',
    play: 'Modellton hören', reference: 'Gleichstufig hören', stop: 'Stopp',
    diagram: 'Schematischer Schnitt · B-Trompete', mouth: 'Mundstück', bell: 'Schallbecher', sounding: 'Aktiver Luftweg', dormant: 'Nicht zugeschaltet',
    instruction: 'Drücke die Ventile hier oder direkt im Schema. Wähle einen Teilton, ohne den Griff zu ändern.',
    routeOpen: 'Alle Ventile offen: Die Luft nimmt den direkten Weg.',
    routeOne: n => `Ventil ${n} gedrückt: Sein Zusatzrohr liegt im Luftweg.`,
    routeMore: ns => `Ventile ${ns} gedrückt: Ihre Zusatzrohre liegen nacheinander im Luftweg.`,
    length: 'Wirksame Rohrlänge', added: 'gegenüber offen', frequency: 'Modellton', valveError: 'Ventil-Abweichung', ideal: 'gegenüber idealer Ventillänge',
    compares: (note, cents) => `${note} ${cents} Cent gegen gleichstufig`,
    explore: 'Probiere 1 + 3. Warum addieren sich die Halbtonschritte nicht ganz?',
    open: 'Ohne Ventile hörst du den gewählten Teilton der offenen Naturtonreihe.',
    single: 'Dieses Ventil passt allein genau zu seinem Modellintervall.',
    combined: (actual, ideal) => `Die addierten Rohre ergeben ${actual} m. Für das Zielintervall wären ${ideal} m nötig. Der Luftweg ist zu kurz, der Modellton liegt höher.`,
    note: 'Fest bemessene Zusatzrohre im Idealmodell. Ansatz, Schallbecher, Stimmung und Ausgleichszüge sind hier nicht nachgebildet. Du hörst synthetische Töne, keine Aufnahme.',
    source: 'Unterrichtsmaterial zu Luftsäulen, Holz- und Blechbläsern',
  },
  en: {
    valve: 'Valve', valves: 'Press the valves', intervals: ['Whole tone', 'Semitone', 'Minor third'],
    partial: 'Partial of the harmonic series', ordinal: n => `Partial ${n}`, reset: 'Release valves',
    play: 'Play model pitch', reference: 'Play equal-tempered pitch', stop: 'Stop',
    diagram: 'Schematic cutaway · B♭ trumpet', mouth: 'Mouthpiece', bell: 'Bell', sounding: 'Connected air path', dormant: 'Inactive tubing',
    instruction: 'Press the valves here or in the cutaway. Select a partial without changing the valves.',
    routeOpen: 'All valves released: the air takes the direct path.',
    routeOne: n => `Valve ${n} pressed: its extra tube is in the air path.`,
    routeMore: ns => `Valves ${ns} pressed: their extra tubes are connected in sequence.`,
    length: 'Effective tube length', added: 'compared with open', frequency: 'Model pitch', valveError: 'Valve deviation', ideal: 'from the ideal valve length',
    compares: (note, cents) => `${note} ${cents} cents relative to equal temperament`,
    explore: 'Try 1 + 3. Why don’t the semitones add up exactly?',
    open: 'With the valves released, you hear the selected partial of the open harmonic series.',
    single: 'On its own, this valve exactly matches the target interval of the model.',
    combined: (actual, ideal) => `Adding the tubes gives ${actual} m. The target interval needs ${ideal} m. The path is too short, so the model pitch is higher.`,
    note: 'An ideal model with fixed valve tubing. It omits embouchure, bell effects, tuning and compensation slides. The sound is synthesized, not a recording.',
    source: 'Teaching material on air columns, woodwinds and brass',
  },
};

const STATIONS = [{ x: 180, depth: 229 }, { x: 309, depth: 204 }, { x: 438, depth: 263 }];
const Y = 119;
const W = 108;
const lead = `M 54 ${Y} H ${STATIONS[0].x}`;
const tail = `M ${STATIONS[2].x + W} ${Y} H 679`;
const joints = STATIONS.slice(0, -1).map(({ x }, i) => `M ${x + W} ${Y} H ${STATIONS[i + 1].x}`).join(' ');
const routeFor = ({ x, depth }) => {
  const left = x + 17, right = x + W - 17, inner = 11;
  return [
    `M ${x} ${Y} H ${left - 7} Q ${left} ${Y} ${left} ${Y + 10}`,
    `V ${depth - inner} Q ${left} ${depth} ${left + inner} ${depth}`,
    `H ${right - inner} Q ${right} ${depth} ${right} ${depth - inner}`,
    `V ${Y + 10} Q ${right} ${Y} ${right + 7} ${Y} H ${x + W}`,
  ].join(' ');
};
const bypass = ({ x }) => `M ${x} ${Y} H ${x + W}`;

function diagram(copy) {
  const valves = STATIONS.map(({ x }, i) => `
    <g class="wind-valve" data-valve-diagram="${i}">
      <rect class="wind-valve-case" x="${x+4}" y="82" width="${W-8}" height="67" rx="8"/>
      <path class="wind-valve-cutaway" d="M${x+13} 93h${W-26}v44h-${W-26}z"/>
      <path class="wind-valve-guides" d="M${x+25} 88v50 m${W-50} -50v50"/>
      <g class="wind-piston">
        <path class="wind-piston-rod" d="M${x+W/2} 48v36"/>
        <rect class="wind-piston-cap" x="${x+W/2-23}" y="32" width="46" height="22" rx="6"/>
        <text class="wind-piston-number" x="${x+W/2}" y="48">${i+1}</text>
      </g>
    </g>`).join('');
  const routes = STATIONS.map((station, i) => `
    <g class="wind-valve-routes" data-valve-routes="${i}">
      <path class="wind-branch wind-branch-loop" d="${routeFor(station)}"/>
      <path class="wind-branch wind-branch-bypass" d="${bypass(station)}"/>
    </g>`).join('');
  const hitAreas = STATIONS.map(({ x }, i) => `<rect class="wind-valve-hit" data-valve-hit="${i}" x="${x}" y="25" width="${W}" height="126" rx="9" fill="transparent"/>`).join('');
  return `<svg class="wind-cutaway" viewBox="0 0 760 285" role="img" aria-label="${copy.diagram}">
    <defs>
      <linearGradient id="wind-shell" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
        <stop offset="0" stop-color="#f8efdd"/><stop offset="1" stop-color="#e4c898"/>
      </linearGradient>
      <marker id="wind-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse">
        <path d="M0 0 10 5 0 10Z" fill="#08786a"/>
      </marker>
    </defs>
    <path class="wind-mouth" d="M33 105h10l10 9h15v10H53l-10 9H33z"/>
    <path class="wind-bell" d="M619 110q55 0 99-26v70q-44-26-99-26z"/>
    <path class="wind-bell-rim" d="M718 84v70"/>
    <path class="wind-bore-shadow" d="${lead} ${joints} ${tail}"/>
    ${valves}
    ${routes}
    <path class="wind-bore-active" d="${lead} ${joints} ${tail}"/>
    <path class="wind-flow-route" d=""/>
    <path class="wind-direction" d="M110 ${Y} h23 M578 ${Y} h26" marker-end="url(#wind-arrow)"/>
    ${hitAreas}
    <g class="wind-ends">
      <text x="34" y="168">${copy.mouth}</text>
      <text x="724" y="179" text-anchor="end">${copy.bell}</text>
    </g>
  </svg>`;
}

const previous = new WeakMap();

export function mountWindsLab(container, { language, play, stop }) {
  const copy = COPY[language] ?? COPY.de;
  const state = previous.get(container) ?? { pressed: [false, false, false], partial: 3 };
  previous.set(container, state);
  const get = selector => container.querySelector(selector);
  const number = (value, digits = 1) => value.toLocaleString(language === 'en' ? 'en-GB' : 'de-AT', {
    minimumFractionDigits: digits, maximumFractionDigits: digits,
  });
  const sign = value => Math.abs(value) < .05 ? number(0) : `${value > 0 ? '+' : '−'}${number(Math.abs(value))}`;
  container.innerHTML = `<div class="lab-layout winds-lab">
    <section class="lab-controls" aria-labelledby="wind-valves-title">
      <h2 id="wind-valves-title">${copy.valves}</h2>
      <p class="lab-note">${copy.instruction}</p>
      <div class="lab-field wind-valve-buttons">
        ${VALVE_STEPS.map((n, i) => `<button type="button" class="secondary-button" data-wind-valve="${i}" aria-pressed="false" aria-label="${copy.valve} ${i+1} · ${copy.intervals[i]}"><b>${i+1}</b><span>${copy.intervals[i]} <small>(−${n})</small></span></button>`).join('')}
      </div>
      <div class="lab-field">
        <label for="wind-partial">${copy.partial}</label>
        <select id="wind-partial">
          ${Array.from({ length: 7 }, (_, i) => `<option value="${i+2}">${copy.ordinal(i+2)}</option>`).join('')}
        </select>
      </div>
      <button class="secondary-button" type="button" id="wind-release">${copy.reset}</button>
    </section>
    <section class="lab-stage wind-stage" aria-labelledby="wind-diagram-title">
      <h2 id="wind-diagram-title">${copy.diagram}</h2>
      <figure class="wind-figure">
        ${diagram(copy)}
        <figcaption class="wind-legend"><span><i></i>${copy.sounding}</span><span><i></i>${copy.dormant}</span></figcaption>
      </figure>
      <p id="wind-route-status" class="wind-route-status" role="status"></p>
      <dl class="lab-metrics wind-metrics">
        <div><dt>${copy.length}</dt><dd id="wind-length"></dd><dd id="wind-added" class="wind-meta"></dd></div>
        <div><dt>${copy.frequency}</dt><dd id="wind-frequency"></dd><dd id="wind-pitch" class="wind-meta"></dd></div>
        <div><dt>${copy.valveError}</dt><dd id="wind-error"></dd><dd class="wind-meta">${copy.ideal}</dd></div>
      </dl>
      <div class="lab-actions">
        <button class="primary-button" type="button" id="wind-play">${copy.play}</button>
        <button class="secondary-button" type="button" id="wind-reference">${copy.reference}</button>
        <button class="secondary-button" type="button" id="wind-stop">${copy.stop}</button>
      </div>
      <p id="wind-explain" class="lab-note wind-explanation"></p>
      <p class="lab-note wind-source">${copy.note} <a href="https://github.com/AdrianArtacho/a09/tree/main/sandbox/blasinstrumente-mikrotoene">${copy.source}</a>.</p>
    </section>
  </div>`;
  const panel = get('.winds-lab');
  const select = get('#wind-partial');
  const figure = get('.wind-figure');
  let animationTimer;
  let audioRun = 0;
  let data;
  select.value = String(state.partial);

  function render() {
    data = brassValveModel(state.pressed, state.partial);
    const pressed = state.pressed.flatMap((down, i) => down ? [i + 1] : []);
    const route = pressed.length === 0 ? copy.routeOpen
      : pressed.length === 1 ? copy.routeOne(pressed[0]) : copy.routeMore(pressed.join(' + '));
    state.pressed.forEach((down, i) => {
      get(`[data-wind-valve="${i}"]`).setAttribute('aria-pressed', String(down));
      get(`[data-valve-diagram="${i}"]`).classList.toggle('wind-pressed', down);
      get(`[data-valve-routes="${i}"]`).classList.toggle('wind-pressed', down);
    });
    get('.wind-flow-route').setAttribute('d', [
      lead, ...STATIONS.flatMap((station, i) => [
        (state.pressed[i] ? routeFor : bypass)(station),
        ...(i < STATIONS.length - 1 ? [`M ${station.x + W} ${Y} H ${STATIONS[i+1].x}`] : []),
      ]), tail,
    ].join(' '));
    get('.wind-cutaway').setAttribute('aria-label', `${copy.diagram}. ${route}`);
    get('#wind-route-status').textContent = route;
    get('#wind-length').textContent = `${number(data.length, 3)} m`;
    get('#wind-added').textContent = `+${number(data.addedLength * 100)} cm ${copy.added}`;
    get('#wind-frequency').textContent = `${number(data.frequency)} Hz`;
    get('#wind-pitch').textContent = copy.compares(noteName(data.targetMidi, language), sign(data.pitchCents));
    get('#wind-error').textContent = `${sign(data.valveCents)} Cent`;
    get('#wind-explain').textContent = pressed.length > 1
      ? copy.combined(number(data.length, 3), number((data.length / data.lengthRatio) * data.idealRatio, 3))
      : `${pressed.length ? copy.single : copy.open} ${copy.explore}`;
    get('#wind-release').disabled = pressed.length === 0;
  }

  function cancelAudio() {
    audioRun++;
    stop();
    clearTimeout(animationTimer);
    figure.classList.remove('wind-sounding');
  }

  async function listen(frequency) {
    const run = ++audioRun;
    clearTimeout(animationTimer);
    figure.classList.remove('wind-sounding');
    if (!await play(brassSoundModes(frequency), { duration: 1.55, attack: .06 }) || run !== audioRun || !panel.isConnected) return;
    figure.classList.add('wind-sounding');
    animationTimer = setTimeout(() => figure.classList.remove('wind-sounding'), 1550);
  }

  const toggle = i => {
    state.pressed[i] = !state.pressed[i];
    cancelAudio();
    render();
  };
  for (const button of container.querySelectorAll('[data-wind-valve]')) button.addEventListener('click', () => toggle(+button.dataset.windValve));
  for (const hit of container.querySelectorAll('[data-valve-hit]')) hit.addEventListener('click', () => toggle(+hit.dataset.valveHit));
  select.addEventListener('change', () => { state.partial = +select.value; cancelAudio(); render(); });
  get('#wind-release').addEventListener('click', () => { state.pressed.fill(false); cancelAudio(); render(); });
  get('#wind-play').addEventListener('click', () => listen(data.frequency));
  get('#wind-reference').addEventListener('click', () => listen(data.targetFrequency));
  get('#wind-stop').addEventListener('click', cancelAudio);
  render();
  return { destroy: cancelAudio };
}
