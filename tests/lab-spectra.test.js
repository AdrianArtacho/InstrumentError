import test from 'node:test';
import assert from 'node:assert/strict';
import { polySpectraUrl } from '../src/lab-spectra.js';

test('a shared tuning uses ordered, independent sources with exact Hz and a selected string', () => {
  const spectra = [
    { name: 'B♭2 · Tést', hz: 116.54094037952248, group: 'A & B', kind: 'strings' },
    { name: 'F3', hz: 174.61411571650194, group: 'A & B', kind: 'strings' },
  ];
  const url = new URL(polySpectraUrl(spectra, { selected: { source: 2, partial: 1 } }));
  assert.equal(url.origin + url.pathname, 'https://muk-labs.github.io/PolySpectra/');
  assert.equal(url.searchParams.get('setup'), '1');
  assert.equal(url.searchParams.get('a4'), '440');
  assert.equal(url.searchParams.get('selected'), '2.1');
  assert.equal(url.searchParams.get('view'), 'map');
  assert.equal(url.searchParams.get('tunings'), '12');
  assert.equal(url.searchParams.get('partials'), '16');
  const rows = url.searchParams.getAll('src').map(row => JSON.parse(row));
  assert.deepEqual(rows.map(([name, hz, group, , kind]) => ({ name, hz, group, kind })), spectra);
  assert.ok(rows.every(([, , , color]) => /^#[0-9a-f]{6}$/.test(color)));
  assert.notEqual(rows[0][3], rows[1][3]);
});

test('one brass spectrum can open at its highest displayed partial', () => {
  const source = { name: 'Tenorposaune (Pos. 7)', hz: 41.20344461410874, group: 'Blechbläser', kind: 'brass' };
  const { searchParams } = new URL(polySpectraUrl([source], { partials: 16, selected: { source: 1, partial: 16 } }));
  assert.equal(searchParams.getAll('src').length, 1);
  assert.equal(JSON.parse(searchParams.get('src'))[1], source.hz);
  assert.equal(searchParams.get('selected'), '1.16');
});
