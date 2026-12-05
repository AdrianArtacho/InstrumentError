import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const script = readFileSync(new URL('../forward.js', import.meta.url), 'utf8');
const oldSite = 'https://adrianartacho.github.io/InstrumentError';
const newSite = 'https://muk-labs.github.io/Instrumentation/';

function forward(url) {
  const { pathname, search, hash } = new URL(url);
  const link = { href: newSite };
  let target;
  runInNewContext(script, {
    URL,
    window: { location: { pathname, search, hash, replace: value => { target = value; } } },
    document: { getElementById: () => link },
  });
  assert.equal(link.href, target ?? newSite);
  return target;
}

test('forwards the old homepage with or without a trailing slash or index file', () => {
  for (const suffix of ['', '/', '/index.html']) {
    assert.equal(forward(oldSite + suffix), newSite);
  }
  assert.equal(forward(oldSite + '?lang=en#setup'), newSite + '?lang=en#setup');
});

test('forwards the six resource pages, preserving search and hash', () => {
  const query = '?lang=en&instruments=strings&instruments=trumpet-bb&selected=note%20entry#top';
  const pages = ['range-practice.html', 'interval-practice.html', 'note-entry.html',
    'harmonics.html', 'orchestra.html', 'sound-labs.html'];
  for (const page of pages) {
    const expected = newSite + page + query;
    assert.equal(forward(oldSite + '/' + page + query), expected);
    assert.equal(forward(oldSite + '/' + page.replace('.html', '') + query), expected);
    const fallback = readFileSync(new URL('../' + page, import.meta.url), 'utf8');
    assert.ok(fallback.includes('id="instrumentation-link" href="' + newSite + page + '"'));
  }
  assert.equal(forward(oldSite.toLowerCase() + '/ORCHESTRA.html'), newSite + 'orchestra.html');
});

test('unknown paths fall back safely and unrelated paths are ignored', () => {
  for (const path of ['missing.html', '//example.org/x', '%2f%2fexample.org/x']) {
    const target = new URL(forward(oldSite + '/' + path + '?next=https://example.org#top'));
    assert.equal(target.origin + target.pathname, newSite);
    assert.equal(target.hash, '#top');
  }
  assert.equal(forward('https://adrianartacho.github.io/InstrumentError-other/index.html'), undefined);
});
