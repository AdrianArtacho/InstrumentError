const BRASS_LAYOUTS = {
  trumpet: {
    y: 119, x: [180, 309, 438], width: 108, depths: [229, 204, 263],
    mouth: [35, 119], mouthLabel: [30, 165],
    bell: 'M619 110q55 0 99-26v70q-44-26-99-26z', rim: 'M718 84v70', bellLabel: [727, 181, 'end'],
    tail: 'H718', arrows: 'M108 119h26 M566 119h27',
  },
  horn: {
    y: 151, x: [169, 290, 411], width: 97, depths: [236, 214, 261], rotary: true,
    mouth: [35, 151], mouthLabel: [27, 194],
    bell: 'M420 57q-47 0-84-19v54q37-19 84-19z', rim: 'M336 38v54', bellLabel: [326, 33, 'end'],
    tail: 'H568C636 151 672 116 659 81C644 40 565 35 499 49C458 60 448 65 420 65H336',
    arrows: 'M108 151h25 M550 151h31',
  },
  tuba: {
    y: 132, x: [145, 247, 349, 451], width: 88, depths: [225, 203, 249, 269],
    mouth: [33, 132], mouthLabel: [25, 176],
    bell: 'M613 91q0-26-52-54h122q-52 28-52 54z', rim: 'M561 37h122', bellLabel: [622, 23, 'middle'],
    tail: 'H569Q622 132 622 106V37', arrows: 'M96 132h22 M622 119v-25',
  },
};

const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const defs = `<defs>
  <linearGradient id="wind-shell" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
    <stop offset="0" stop-color="#f8efdd"/>
    <stop offset="1" stop-color="#e4c898"/>
  </linearGradient>
  <marker id="wind-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse">
    <path d="M0 0 10 5 0 10Z" fill="#08786a"/>
  </marker>
</defs>`;

const bore = (className, d = '') => `<path class="${className}" d="${d}"${className === 'wind-mouth' || className === 'wind-bell' ? '' : ' fill="none" stroke-linecap="round" stroke-linejoin="round"'}/>`;
const flow = d => bore('wind-flow-route', d) + bore('wind-flow-animation', d);
const arrow = d => `<path class="wind-direction" d="${d}" fill="none" marker-end="url(#wind-arrow)"/>`;
const name = (label, x, y, anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}">${escape(label)}</text>`;
const mouth = (x, y) => bore('wind-mouth', `M${x} ${y-14}h10l10 9h15v10H${x+20}l-10 9H${x}z`);

function svg(instrument, copy, content) {
  return `<svg class="wind-cutaway" data-wind-cutaway="${instrument}" viewBox="0 0 760 285" role="img" aria-label="${escape(copy.diagram)}">${defs}${content}</svg>`;
}

function valvePart(layout, x, index) {
  const { y, width, rotary } = layout;
  const center = x + width / 2;
  if (rotary) return `<g class="wind-valve" data-valve-diagram="${index}">
    <circle class="wind-valve-case" cx="${center}" cy="${y}" r="26"/>
    <circle class="wind-valve-cutaway" cx="${center}" cy="${y}" r="17"/>
    <g class="wind-rotor-arm" style="transform-origin:${center}px ${y}px">
      <path class="wind-piston-rod" d="M${center} ${y}v-37"/>
      <circle class="wind-rotor-indicator" cx="${center}" cy="${y}" r="10"/>
      <path class="wind-rotor-indicator-mark" d="M${center} ${y-8}v16"/>
    </g>
    <text class="wind-piston-number" x="${center}" y="${y-40}">${index+1}</text>
  </g>`;
  return `<g class="wind-valve" data-valve-diagram="${index}">
    <rect class="wind-valve-case" x="${x+4}" y="${y-37}" width="${width-8}" height="67" rx="8"/>
    <path class="wind-valve-cutaway" d="M${x+13} ${y-26}h${width-26}v44h-${width-26}z"/>
    <path class="wind-valve-guides" d="M${x+25} ${y-31}v50 m${width-50} -50v50"/>
    <g class="wind-piston">
      <path class="wind-piston-rod" d="M${center} ${y-71}v36"/>
      <rect class="wind-piston-cap" x="${center-23}" y="${y-87}" width="46" height="22" rx="6"/>
      <text class="wind-piston-number" x="${center}" y="${y-71}">${index+1}</text>
    </g>
  </g>`;
}

function valveSegment(layout, index, active) {
  const { y, x, depths, width } = layout;
  const end = x[index] + width;
  if (!active) return `H${end}`;
  const left = x[index]+17, right = end-17, depth = depths[index], turn = 11;
  return `H${left-7}Q${left} ${y} ${left} ${y+10}V${depth-turn}Q${left} ${depth} ${left+turn} ${depth}`
    + `H${right-turn}Q${right} ${depth} ${right} ${depth-turn}V${y+10}Q${right} ${y} ${right+7} ${y}H${end}`;
}

function valveRoute(layout, pressed) {
  return `M${layout.mouth[0]+22} ${layout.y}` + layout.x.map((x, i) => `H${x}${valveSegment(layout, i, pressed[i])}`).join('') + layout.tail;
}

function renderValved(instrument, copy) {
  const layout = BRASS_LAYOUTS[instrument];
  const { y, x, width, bell, rim, tail, arrows, mouthLabel, bellLabel } = layout;
  const fixed = `M${layout.mouth[0]+22} ${y}H${x[0]}`
    + x.slice(0, -1).map((current, i) => `M${current+width} ${y}H${x[i+1]}`).join('')
    + `M${x.at(-1)+width} ${y}${tail}`;
  return svg(instrument, copy, `
    ${mouth(...layout.mouth)}${bore('wind-bell', bell)}${bore('wind-bell-rim', rim)}
    ${bore('wind-bore-shadow', fixed)}
    ${x.map((value, i) => valvePart(layout, value, i)).join('')}
    ${x.map((value, i) => `<g class="wind-valve-routes" data-valve-routes="${i}">
      ${bore('wind-branch wind-branch-loop', `M${value} ${y}${valveSegment(layout, i, true)}`)}
      ${bore('wind-branch wind-branch-bypass', `M${value} ${y}${valveSegment(layout, i, false)}`)}
    </g>`).join('')}
    ${flow(valveRoute(layout, []))}
    ${arrow(arrows)}
    ${x.map((value, i) => `<rect class="wind-valve-hit" data-valve-hit="${i}" x="${value}" y="${y-(layout.rotary ? 60 : 94)}" width="${width}" height="${layout.rotary ? 97 : 131}" rx="9" fill="transparent"/>`).join('')}
    <g class="wind-ends">${name(copy.mouth, ...mouthLabel)}${name(copy.bell, ...bellLabel)}</g>`);
}

const SLIDE_TOP = 91;
const SLIDE_BOTTOM = 150;
const SLIDE_MIDDLE = (SLIDE_TOP + SLIDE_BOTTOM) / 2;
const SLIDE_TIP = 421;
const SLIDE_LENGTHS = Array.from({ length: 7 }, (_, i) => Math.round(246 * ((2 ** (i / 12) - 1) / (Math.SQRT2 - 1))));
const SLIDE_LEAD = `M66 ${SLIDE_TOP}`;
const SLIDE_RETURN = `H186Q147 ${SLIDE_BOTTOM} 147 187V197Q147 229 186 229H715`;

function slideBend(extension) {
  const tip = SLIDE_TIP + extension;
  return `H${tip-29}Q${tip} ${SLIDE_TOP} ${tip} ${SLIDE_MIDDLE}Q${tip} ${SLIDE_BOTTOM} ${tip-29} ${SLIDE_BOTTOM}`;
}

const slideRoute = extension => SLIDE_LEAD + slideBend(extension) + SLIDE_RETURN;
const slideSleeve = extension => `M${252+extension} ${SLIDE_TOP}` + slideBend(extension) + `H${252+extension}`;

function renderSlide(copy) {
  return svg('trombone', copy, `
    ${mouth(44, SLIDE_TOP)}
    ${bore('wind-bell', 'M584 220q66 0 131-26v70q-65-26-131-26z')}
    ${bore('wind-bell-rim', 'M715 194v70')}
    ${bore('wind-bore-shadow', slideRoute(0))}
    ${bore('wind-slide-outer', slideSleeve(0))}
    ${flow(slideRoute(0))}
    ${arrow('M112 91h28 M485 229h31')}
    <g class="wind-slide-carriage">
      ${bore('wind-slide-brace', `M279 ${SLIDE_TOP+8}V${SLIDE_BOTTOM-8}`)}
      <circle cx="279" cy="${SLIDE_MIDDLE}" r="6"/>
    </g>
    <g class="wind-slide-guide">
      <path d="M${SLIDE_TIP} 56h${SLIDE_LENGTHS.at(-1)}"/>
      ${SLIDE_LENGTHS.map((extension, i) => `<g data-slide-position="${i+1}"${i === 0 ? ' class="wind-slide-selected"' : ''}>
        <circle cx="${SLIDE_TIP+extension}" cy="56" r="9"/>
        <text x="${SLIDE_TIP+extension}" y="61">${i+1}</text>
      </g>`).join('')}
    </g>
    <g class="wind-ends">${name(copy.mouth, 34, 128)}${name(copy.bell, 709, 185, 'end')}${name(copy.slide, 404, 61, 'end')}</g>`);
}

export function renderBrassDiagram(instrument, copy) {
  return instrument === 'trombone' ? renderSlide(copy)
    : renderValved(Object.hasOwn(BRASS_LAYOUTS, instrument) ? instrument : 'trumpet', copy);
}

export function updateBrassDiagram(figure, instrument, { pressed = [], position = 1 }, ariaLabel) {
  const cutaway = figure.querySelector('.wind-cutaway');
  if (ariaLabel) cutaway.setAttribute('aria-label', ariaLabel);
  const setFlow = route => {
    for (const path of cutaway.querySelectorAll('.wind-flow-route, .wind-flow-animation')) path.setAttribute('d', route);
  };
  if (instrument === 'trombone') {
    const extension = SLIDE_LENGTHS[position-1] ?? 0;
    const route = slideRoute(extension);
    setFlow(route);
    cutaway.querySelector('.wind-bore-shadow').setAttribute('d', route);
    cutaway.querySelector('.wind-slide-outer').setAttribute('d', slideSleeve(extension));
    cutaway.querySelector('.wind-slide-carriage').setAttribute('transform', `translate(${extension} 0)`);
    for (const marker of cutaway.querySelectorAll('[data-slide-position]')) {
      marker.classList.toggle('wind-slide-selected', Number(marker.dataset.slidePosition) === position);
    }
    return;
  }
  const layout = BRASS_LAYOUTS[instrument] ?? BRASS_LAYOUTS.trumpet;
  setFlow(valveRoute(layout, pressed));
  layout.x.forEach((_, i) => {
    cutaway.querySelector(`[data-valve-diagram="${i}"]`).classList.toggle('wind-pressed', Boolean(pressed[i]));
    cutaway.querySelector(`[data-valve-routes="${i}"]`).classList.toggle('wind-pressed', Boolean(pressed[i]));
  });
}
