(() => {
  const match = /^\/InstrumentError(?:\/(.*))?$/i.exec(window.location.pathname);
  if (!match) return;

  // Choose only known routes under the new site, including from the 404 page.
  const routes = new Set([
    'range-practice.html',
    'interval-practice.html',
    'note-entry.html',
    'harmonics.html',
    'orchestra.html',
    'sound-labs.html',
  ]);
  const path = (match[1] ?? '').toLowerCase().replace(/\/$/, '');
  const candidate = path.endsWith('.html') ? path : path + '.html';
  const destination = new URL('https://muk-labs.github.io/Instrumentation/');
  if (routes.has(candidate)) destination.pathname += candidate;
  destination.search = window.location.search;
  destination.hash = window.location.hash;

  const link = document.getElementById('instrumentation-link');
  if (link) link.href = destination.href;
  window.location.replace(destination.href);
})();
