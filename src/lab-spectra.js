const POLYSPECTRA = 'https://muk-labs.github.io/PolySpectra/';
const SOURCE_COLORS = ['#176b6a', '#9c4a26', '#4b599b', '#8a4779', '#577135', '#915b18'];

/** PolySpectra's shared workspace format: one src tuple per harmonic series. */
export function polySpectraUrl(sources, { partials = 16, selected } = {}) {
  const url = new URL(POLYSPECTRA);
  const params = url.searchParams;
  params.set('setup', '1');
  params.set('a4', '440');
  params.set('view', 'map');
  params.set('partials', String(partials));
  params.set('tunings', '12');
  for (const [index, { name, hz, group, kind, color }] of sources.entries()) {
    params.append('src', JSON.stringify([name, hz, group, color ?? SOURCE_COLORS[index % SOURCE_COLORS.length], kind]));
  }
  if (selected) params.set('selected', `${selected.source}.${selected.partial}`);
  return url.href;
}
