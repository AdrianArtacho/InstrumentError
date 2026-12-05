import assert from 'node:assert/strict';
import test from 'node:test';
import { createFullscreenControl, fullscreenOffered } from '../src/fullscreen-control.js';

const click = element => element.dispatchEvent(new Event('click'));
const flush = () => new Promise(resolve => setImmediate(resolve));

function fixture() {
  const doc = new EventTarget();
  doc.documentElement = { lang: 'de' };
  doc.fullscreenElement = null;
  const label = { textContent: '' };
  const attributes = new Map();
  const button = Object.assign(new EventTarget(), {
    ownerDocument: doc, dataset: {},
    querySelector: () => label,
    getAttribute: name => attributes.get(name),
    setAttribute: (name, value) => attributes.set(name, value),
  });
  const change = element => {
    doc.fullscreenElement = element;
    doc.dispatchEvent(new Event('fullscreenchange'));
  };
  return { doc, button, label, change };
}

test('a shared link may offer fullscreen without entering automatically', () => {
  assert.equal(fullscreenOffered(new URLSearchParams('fullscreen=1')), true);
  assert.equal(fullscreenOffered(new URLSearchParams('fullscreen=true')), true);
  assert.equal(fullscreenOffered(new URLSearchParams('fullscreen=0')), false);
  assert.equal(fullscreenOffered(new URLSearchParams()), false);
  const { button, label } = fixture();
  createFullscreenControl({ button, offered: true });
  assert.equal(label.textContent, 'Vollbild starten');
  assert.equal(button.getAttribute('aria-label'), label.textContent);
});

test('a single click requests fullscreen and browser exit updates the visible and accessible labels', async () => {
  const { doc, button, label, change } = fixture();
  let requests = 0;
  const offerButton = new EventTarget();
  doc.documentElement.requestFullscreen = function () {
    requests++;
    assert.equal(this, doc.documentElement);
    change(this);
    return Promise.resolve();
  };
  doc.exitFullscreen = function () {
    assert.equal(this, doc);
    change(null);
    return Promise.resolve();
  };
  const control = createFullscreenControl({ button, offerButton, offered: true });
  assert.equal(label.textContent, 'Vollbild');
  assert.equal(offerButton.hidden, false);
  click(offerButton);
  assert.equal(requests, 1);
  await flush();
  assert.equal(offerButton.hidden, true);
  assert.equal(button.dataset.fullscreenActive, 'true');
  control.update('en');
  assert.equal(label.textContent, 'Exit fullscreen');
  assert.equal(button.title, label.textContent);
  change(null); // The browser handles Escape and emits fullscreenchange.
  assert.equal(label.textContent, 'Fullscreen');
  assert.equal(offerButton.hidden, false);
  click(button);
  await flush();
  click(button);
  await flush();
  assert.equal(requests, 2);
  assert.equal(doc.fullscreenElement, null);
  assert.equal(button.dataset.fullscreenActive, 'false');
});

test('an unsupported or rejected request reports a localized message and can be retried', async () => {
  const { doc, button, change } = fixture();
  const status = { textContent: '' };
  let failures = 0;
  const control = createFullscreenControl({ button, status, onUnavailable: () => { failures++; } });
  assert.equal(status.hidden, true);
  click(button);
  await flush();
  assert.match(status.textContent, /nicht verfügbar/);
  assert.equal(status.hidden, false);
  control.update('en');
  assert.match(status.textContent, /unavailable/);
  doc.documentElement.requestFullscreen = () => Promise.reject(new Error('Denied'));
  click(button);
  await flush();
  assert.equal(failures, 2);
  doc.documentElement.requestFullscreen = () => {
    change(doc.documentElement);
    return Promise.resolve();
  };
  click(button);
  await flush();
  assert.equal(status.hidden, true);
  assert.equal(status.textContent, '');
});
