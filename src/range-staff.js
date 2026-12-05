import { entryStaffBounds } from './engine.js?v=1.5.0';

const SVG = 'http://www.w3.org/2000/svg';
const WIDTH = 420;
const STAFF_LEFT = 19;
const BAND_LEFT = 83;
const BAND_RIGHT = 365;
const NOTE_X = 218;
const PADDING_Y = 19;
const INK = '#172f35';
const ACTIVE = '#1b5755';
const TONES = {
  normal: { fill: '#e5e9e7', stroke: '#627772' },
  correct: { fill: '#e2eee2', stroke: '#26735d' },
  incorrect: { fill: '#f3e5e0', stroke: '#a75241' },
};
const REFERENCE_TONE = { fill: '#d7eee8', stroke: '#14634f' };
const CENTER = (BAND_LEFT + BAND_RIGHT) / 2;
const COMPARISON_GAP = 18;
let fontReady;

function svgElement(tag, attributes = {}) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  return element;
}

const horizontal = (x1, x2, y, stroke, weight, extra) => svgElement('line', {
  x1, x2, y1: y, y2: y, stroke, 'stroke-width': weight, ...extra,
});

/** Mount a single clef and fixed pitch extent. Endpoints are diatonic staff
 * steps with separate accidentals. onSet(end, step, {commit}) reports pointer
 * placement and dragging without mutating the caller's answer. A locked
 * reference {lower, upper} is drawn to the right of that answer.
 */
export async function mountRangeStaff(container, options) {
  const vf = window.VexFlow;
  if (!vf?.Renderer) throw new Error('The local notation library could not be loaded.');
  if (!fontReady) {
    vf.setFonts('Bravura', 'Academico');
    fontReady = document.fonts.load('40px Bravura');
  }
  await fontReady;

  const { clef, minStep, maxStep } = options;
  const bottomStep = entryStaffBounds(clef).minStep + 8;
  const topStep = bottomStep + 8;
  const staveProbe = new vf.Stave(0, 0, 100);
  const stepHeight = (staveProbe.getYForLine(4) - staveProbe.getYForLine(0)) / 8;
  const height = 2 * PADDING_Y + (maxStep - minStep) * stepHeight;
  const yFor = step => PADDING_Y + (maxStep - step) * stepHeight;

  const host = document.createElement('div');
  host.className = 'range-staff';
  host.setAttribute('role', 'img');
  Object.assign(host.style, { position: 'absolute', inset: '0' });
  const renderer = new vf.Renderer(host, vf.Renderer.Backends.SVG);
  renderer.resize(WIDTH, height);
  host.style.removeProperty('width');
  host.style.removeProperty('height');
  const context = renderer.getContext();
  context.setFillStyle(INK).setStrokeStyle(INK);
  const stave = new vf.Stave(STAFF_LEFT, yFor(topStep) - staveProbe.getYForLine(0), WIDTH - 2 * STAFF_LEFT)
    .addClef(clef).setContext(context);
  stave.setBegBarType(vf.Barline.type.SINGLE);
  stave.setEndBarType(vf.Barline.type.SINGLE);
  stave.draw();

  const svg = host.querySelector('svg');
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  svg.setAttribute('viewBox', `0 0 ${WIDTH} ${height}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  Object.assign(svg.style, { width: '100%', height: '100%', display: 'block' });

  const background = svgElement('g', { 'pointer-events': 'none' });
  const annotation = svgElement('g', { 'pointer-events': 'none' });
  const hit = svgElement('rect', {
    x: BAND_LEFT, y: 0, width: BAND_RIGHT - BAND_LEFT + 11, height, fill: 'transparent', stroke: 'none',
  });
  hit.style.touchAction = 'none';
  svg.prepend(background);
  svg.append(annotation, hit);
  container.replaceChildren(host);

  let state = { lower: null, upper: null, reference: null, active: 'lower', locked: true, tone: 'normal', ...options };
  let drag;

  function drawSpan(bounds, { left, right, noteX, color, markerColor, editable = false, range, comparedBounds }) {
    const { lower, upper } = bounds;
    if (lower && upper) {
      const top = Math.min(yFor(upper.step), yFor(lower.step));
      const bottom = Math.max(yFor(upper.step), yFor(lower.step));
      background.append(svgElement('rect', {
        x: left, y: top, width: right - left, height: bottom - top,
        fill: color.fill, stroke: color.stroke, 'stroke-width': '.8', rx: 2,
        ...(range ? { 'data-range': range } : {}),
      }));
    }

    // Wide dotted guides distinguish off-staff positions from the actual
    // five staff lines. Solid, short ledger lines identify the marked notes.
    const lowestVisible = editable ? minStep : Math.min(bottomStep, lower?.step ?? bottomStep, upper?.step ?? bottomStep);
    const highestVisible = editable ? maxStep : Math.max(topStep, lower?.step ?? topStep, upper?.step ?? topStep);
    const lowestBound = Math.min(lower?.step ?? bottomStep, upper?.step ?? bottomStep);
    const highestBound = Math.max(lower?.step ?? topStep, upper?.step ?? topStep);
    const guide = step => horizontal(left, right, yFor(step), '#81968d', .65,
      { 'stroke-dasharray': '2 3', opacity: .63 });
    const ledger = step => horizontal(noteX - 12, noteX + 13, yFor(step), INK, 1.15);
    for (let step = bottomStep - 2; step >= lowestVisible; step -= 2) {
      background.append(guide(step));
      if (step >= lowestBound) annotation.append(ledger(step));
    }
    for (let step = topStep + 2; step <= highestVisible; step += 2) {
      background.append(guide(step));
      if (step <= highestBound) annotation.append(ledger(step));
    }

    for (const endpoint of ['lower', 'upper']) {
      const pitch = bounds[endpoint];
      if (!pitch) continue;
      const y = yFor(pitch.step);
      const selected = editable && state.active === endpoint;
      const group = svgElement('g', {
        'data-endpoint': endpoint, 'data-staff-step': pitch.step, fill: selected ? ACTIVE : markerColor,
        ...(range ? { 'data-range-note': range } : {}),
      });
      if (editable) {
        group.append(horizontal(left, right, y, selected ? ACTIVE : color.stroke, selected ? 1.15 : .6,
          { opacity: selected ? .7 : .57 }));
        group.append(svgElement('rect', {
          x: right - 1, y: y - 4, width: 10, height: 8, rx: 2,
          fill: selected ? ACTIVE : '#fffef9', stroke: ACTIVE, 'stroke-width': .9,
        }));
      }
      const head = svgElement('text', { x: noteX - 6, y, 'font-family': 'Bravura', 'font-size': 40 });
      head.textContent = vf.Glyphs.noteheadBlack;
      group.append(head);
      // Disambiguate a natural alongside an altered note on the same line or space.
      const needsNatural = pitch.accidental === 0 && comparedBounds && ['lower', 'upper'].some(side =>
        comparedBounds[side]?.step === pitch.step && comparedBounds[side].accidental);
      const accidentalGlyph = needsNatural ? vf.Glyphs.accidentalNatural : {
        '-2': vf.Glyphs.accidentalDoubleFlat, '-1': vf.Glyphs.accidentalFlat,
        1: vf.Glyphs.accidentalSharp, 2: vf.Glyphs.accidentalDoubleSharp,
      }[pitch.accidental];
      if (accidentalGlyph) {
        const accidental = svgElement('text', {
          x: noteX - (pitch.accidental === -2 ? 31 : 21), y, 'font-family': 'Bravura', 'font-size': 40,
        });
        accidental.textContent = accidentalGlyph;
        group.append(accidental);
      }
      annotation.append(group);
    }
  }

  function draw() {
    const editable = !state.locked && !!state.onSet;
    const { reference } = state;
    background.replaceChildren();
    annotation.replaceChildren();
    if (state.locked && reference?.lower && reference.upper) {
      const left = CENTER - COMPARISON_GAP / 2;
      const right = CENTER + COMPARISON_GAP / 2;
      drawSpan(state, {
        left: BAND_LEFT, right: left, noteX: (BAND_LEFT + left) / 2,
        color: TONES.normal, markerColor: INK, range: 'entered', comparedBounds: reference,
      });
      drawSpan(reference, {
        left: right, right: BAND_RIGHT, noteX: (right + BAND_RIGHT) / 2,
        color: REFERENCE_TONE, markerColor: REFERENCE_TONE.stroke, range: 'reference', comparedBounds: state,
      });
    } else {
      const color = TONES[state.tone] ?? TONES.normal;
      drawSpan(state, {
        left: BAND_LEFT, right: BAND_RIGHT, noteX: NOTE_X, color,
        markerColor: state.tone === 'normal' ? INK : color.stroke, editable,
      });
    }
    host.setAttribute('aria-label', state.label ?? 'Instrument range');
    hit.style.pointerEvents = editable ? 'all' : 'none';
    hit.style.cursor = editable ? (drag ? 'grabbing' : 'ns-resize') : 'default';
  }

  function project(event) {
    const rect = svg.getBoundingClientRect();
    const scale = Math.min(rect.width / WIDTH, rect.height / height);
    if (!(scale > 0)) return null;
    return {
      x: (event.clientX - rect.left - (rect.width - WIDTH * scale) / 2) / scale,
      y: (event.clientY - rect.top - (rect.height - height * scale) / 2) / scale,
    };
  }

  function stepAt(y) {
    return Math.max(minStep, Math.min(maxStep, maxStep - Math.round((y - PADDING_Y) / stepHeight)));
  }

  hit.addEventListener('pointerdown', event => {
    if (state.locked || !state.onSet || drag || event.button !== 0 || event.isPrimary === false) return;
    const point = project(event);
    if (!point || point.x < BAND_LEFT || point.x > BAND_RIGHT + 11 || point.y < 0 || point.y > height) return;
    const neighbors = [state.active, state.active === 'lower' ? 'upper' : 'lower'];
    const near = neighbors.reduce((best, endpoint) => {
      if (!state[endpoint]) return best;
      const distance = Math.abs(yFor(state[endpoint].step) - point.y);
      return distance <= stepHeight * 1.25 && (!best || distance < best.distance) ? { endpoint, distance } : best;
    }, null);
    const endpoint = near?.endpoint ?? state.active;
    const offsetY = near ? yFor(state[endpoint].step) - point.y : 0;
    const step = stepAt(point.y + offsetY);
    drag = { pointerId: event.pointerId, endpoint, offsetY, step };
    hit.setPointerCapture?.(event.pointerId);
    hit.style.cursor = 'grabbing';
    event.preventDefault();
    state.onSet(endpoint, step, { commit: false });
  });

  hit.addEventListener('pointermove', event => {
    if (!drag || drag.pointerId !== event.pointerId || state.locked) return;
    const point = project(event);
    if (!point) return;
    const step = stepAt(point.y + drag.offsetY);
    if (step === drag.step) return;
    drag.step = step;
    state.onSet(drag.endpoint, step, { commit: false });
  });

  function endDrag(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const { endpoint, offsetY, step } = drag;
    drag = undefined;
    hit.style.cursor = state.locked ? 'default' : 'ns-resize';
    if (event.type !== 'pointerup' || state.locked) return;
    const point = project(event);
    state.onSet(endpoint, point ? stepAt(point.y + offsetY) : step, { commit: true });
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) hit.addEventListener(type, endDrag);

  draw();
  return {
    update(changes = {}) {
      state = { ...state, ...changes };
      draw();
    },
    destroy() { host.remove(); },
  };
}
