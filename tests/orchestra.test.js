import test from 'node:test';
import assert from 'node:assert/strict';
import { ORCHESTRA_WORKS } from '../src/orchestra-data.js';
import { ORCHESTRA_PERFORMANCES } from '../src/orchestra-history.js';
import { ORCHESTRA_EXTENSIONS } from '../src/orchestra-extensions.js';
import { listOrchestraWorks } from '../src/orchestra-index.js';
import { orchestraInstrumentName, renderOrchestraLayout } from '../src/orchestra-layout.js';

const works = [...ORCHESTRA_WORKS, ...ORCHESTRA_EXTENSIONS];
const byId = id => works.find(work => work.id === id);

test('the repertoire defaults to composition year and can be searched and sorted by composer', () => {
  const chronological = listOrchestraWorks([...works].reverse());
  assert.equal(chronological[0].id, 'mozart-31');
  assert.ok(chronological.every((work, i) => i === 0 || chronological[i-1].year <= work.year));
  const alphabetical = listOrchestraWorks(works, { sort: 'composer', language: 'en' });
  assert.equal(alphabetical[0].composerSort, 'Beethoven');
  assert.deepEqual(listOrchestraWorks(works, { search: 'dvorak 1893' }).map(work => work.id), ['dvorak-9']);
  assert.deepEqual(listOrchestraWorks(works, { search: 'afternoon faun' }).map(work => work.id), ['debussy-faune']);
});

test('each work has a traceable score location and every performance belongs to a work', () => {
  assert.equal(new Set(works.map(work => work.id)).size, works.length);
  for (const work of works) {
    assert.ok(work.sources.length, work.id);
    for (const link of [work.score, ...work.sources]) {
      assert.ok(link.label);
      assert.equal(new URL(link.url).protocol, 'https:');
    }
    for (const group of Object.values(work.scoring)) {
      if (!Array.isArray(group)) continue;
      for (const entry of group) {
        const id = typeof entry === 'string' ? entry : entry.id;
        assert.notEqual(orchestraInstrumentName(id, 'de'), id.replaceAll('-', ' '), id);
      }
    }
  }
  for (const [id, performances] of Object.entries(ORCHESTRA_PERFORMANCES)) {
    assert.ok(byId(id), id);
    for (const record of performances) {
      assert.ok(Object.keys(record.strings).every(section => byId(id).scoring.strings.includes(section)));
      assert.equal(new URL(record.source.url).protocol, 'https:');
    }
  }
});

test('the same work can show a score, an estimated range, or a later performance roster', () => {
  const work = byId('beethoven-4');
  const scope = markup => markup.split('orchestra-plan-zone--strings')[1];
  assert.doesNotMatch(scope(renderOrchestraLayout(work)), /orchestra-plan-count/);
  const [early, , late] = ORCHESTRA_PERFORMANCES[work.id];
  assert.match(scope(renderOrchestraLayout(work, { performance: early })), /6–8/);
  assert.match(scope(renderOrchestraLayout(work, { performance: late })), /Anzahl: <\/span>20/);
  const min = renderOrchestraLayout(byId('moussa-kammerkonzert'));
  assert.match(scope(min), /≥1/);
  assert.doesNotMatch(scope(min), /orchestra-plan-dots/);
});
