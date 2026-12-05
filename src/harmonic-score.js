const WIDTH = 350;
const HEIGHT = 170;
const STAVE_LEFT = 14;
const INK = '#172f35';

/** Engrave the two contacts on one stem. The D1 glyph is Bravura's open
 * diamond notehead; it describes the light touch, not a second sounding note. */
export async function mountHarmonicScore(container, { clef, stopped, touched, label }) {
  const doc = container.ownerDocument;
  const vf = doc.defaultView.VexFlow;
  if (!vf?.Renderer) throw new Error('The local notation library could not be loaded.');
  vf.setFonts('Bravura', 'Academico');
  await doc.fonts.load('40px Bravura');

  const host = doc.createElement('div');
  host.className = 'harmonic-score';
  host.setAttribute('role', 'img');
  Object.assign(host.style, { position: 'absolute', inset: '0' });
  container.replaceChildren(host);

  const renderer = new vf.Renderer(host, vf.Renderer.Backends.SVG);
  renderer.resize(WIDTH, HEIGHT);
  host.style.removeProperty('width');
  host.style.removeProperty('height');
  const context = renderer.getContext();
  context.setFillStyle(INK).setStrokeStyle(INK);
  const stave = new vf.Stave(STAVE_LEFT, 25, WIDTH - 2 * STAVE_LEFT).addClef(clef).setContext(context);
  stave.setBegBarType(vf.Barline.type.SINGLE);
  stave.setEndBarType(vf.Barline.type.SINGLE);
  stave.draw();

  const grip = new vf.StaveNote({
    keys: [stopped.key, `${touched.key}/D1`],
    clef,
    duration: 'q',
    autoStem: true,
    alignCenter: true,
  });
  [stopped, touched].forEach(({ key }, index) => {
    const accidental = key.split('/')[0].slice(1);
    if (accidental) grip.addModifier(new vf.Accidental(accidental), index);
  });
  grip.setStyle({ fillStyle: INK, strokeStyle: INK });
  grip.setStemStyle({ fillStyle: INK, strokeStyle: INK });
  const voice = new vf.Voice({ numBeats: 1, beatValue: 4 }).addTickables([grip]);
  new vf.Formatter().joinVoices([voice]).formatToStave([voice], stave);
  voice.draw(context, stave);

  const svg = host.querySelector('svg');
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  svg.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  Object.assign(svg.style, { width: '100%', height: '100%', display: 'block' });

  function update({ label: nextLabel } = {}) {
    host.setAttribute('aria-label', nextLabel ?? label ?? 'Harmonic fingering');
  }
  update();
  return { update, destroy() { host.remove(); } };
}
