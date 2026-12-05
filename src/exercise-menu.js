import { exerciseUrl } from './exercise-routes.js?v=1.14.0';

const GROUPS = [
  ['notation', ['spot']],
  ['range', ['range-judge', 'range-set']],
  ['transposition', ['interval', 'written-to-sounding', 'sounding-to-written']],
  ['harmonics', ['harmonics-judge', 'harmonics-set']],
  ['explore', ['sound-labs', 'orchestra']],
];
const LAB_VIEWS = new Set(['lab-strings', 'lab-winds', 'lab-percussion']);

const COPY = {
  de: {
    button: 'Übungen', title: 'Übung wechseln', close: 'Schließen', current: 'Aktuell',
    notation: 'Notation', range: 'Tonumfang', transposition: 'Transposition', harmonics: 'Flageoletts', explore: 'Erkunden',
    items: {
      spot: ['Fehler erkennen', 'Entscheide, ob die Stimme korrekt notiert ist.'],
      'range-judge': ['Tonumfang beurteilen', 'Prüfe, ob beide Grenzen stimmen.'],
      'range-set': ['Grenztöne setzen', 'Setze den tiefsten und höchsten Ton.'],
      interval: ['Intervall wählen', 'Wähle das Transpositionsintervall.'],
      'written-to-sounding': ['Notiert → Klingend', 'Setze den klingenden Ton zur notierten Note.'],
      'sounding-to-written': ['Klingend → Notiert', 'Setze die notierte Note zum klingenden Ton.'],
      'harmonics-judge': ['Klangton prüfen', 'Passt der Klangton zum Flageolettgriff?'],
      'harmonics-set': ['Klangton setzen', 'Notiere den klingenden Teilton zum Griff.'],
      'sound-labs': ['Klanglabore', 'Zupfe eine Saite, schalte Ventile und stimme ein Trommelfell.'],
      orchestra: ['Orchesterbesetzungen', 'Vergleiche, welche Instrumente in verschiedenen Werken spielen.'],
    },
  },
  en: {
    button: 'Exercises', title: 'Switch exercise', close: 'Close', current: 'Current',
    notation: 'Notation', range: 'Instrument range', transposition: 'Transposition', harmonics: 'Harmonics', explore: 'Explore',
    items: {
      spot: ['Spot errors', 'Decide whether the part is written correctly.'],
      'range-judge': ['Judge the range', 'Check whether both boundaries are right.'],
      'range-set': ['Set the boundaries', 'Place the lowest and highest notes.'],
      interval: ['Choose the interval', 'Identify the instrument’s transposition interval.'],
      'written-to-sounding': ['Written → Sounding', 'Enter the sounding pitch for a written note.'],
      'sounding-to-written': ['Sounding → Written', 'Enter the written note for a sounding pitch.'],
      'harmonics-judge': ['Judge the sounding pitch', 'Does the sounding pitch match the harmonic fingering?'],
      'harmonics-set': ['Enter the sounding pitch', 'Notate the partial that sounds from the fingering.'],
      'sound-labs': ['Sound labs', 'Pluck a string, switch valves and tune a drumhead.'],
      orchestra: ['Orchestral forces', 'Compare which instruments play in different works.'],
    },
  },
};

const svgNs = 'http://www.w3.org/2000/svg';

export function createExerciseMenu({ trigger, current, url = location.href }) {
  const doc = trigger.ownerDocument;
  const node = (tag, cls) => {
    const element = doc.createElement(tag);
    if (cls) element.className = cls;
    return element;
  };
  const triggerLabel = node('span', 'exercise-menu-label');
  const icon = doc.createElementNS(svgNs, 'svg');
  icon.setAttribute('viewBox', '0 0 20 20');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');
  const lines = doc.createElementNS(svgNs, 'path');
  lines.setAttribute('d', 'M3.5 5h1.25m3 0H16M3.5 10h1.25m3 0H16M3.5 15h1.25m3 0H16');
  lines.setAttribute('fill', 'none');
  lines.setAttribute('stroke', 'currentColor');
  lines.setAttribute('stroke-width', '1.7');
  lines.setAttribute('stroke-linecap', 'round');
  icon.append(lines);
  trigger.replaceChildren(icon, triggerLabel);
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'exercise-switcher');
  trigger.setAttribute('aria-expanded', 'false');

  const dialog = node('dialog', 'app-dialog exercise-menu-dialog');
  dialog.id = 'exercise-switcher';
  dialog.setAttribute('aria-labelledby', 'exercise-switcher-title');
  const heading = node('div', 'dialog-heading exercise-menu-heading');
  const title = node('h2');
  title.id = 'exercise-switcher-title';
  const close = node('button', 'icon-button exercise-menu-close');
  close.type = 'button';
  close.textContent = '×';
  close.autofocus = true;
  heading.append(title, close);

  const nav = node('nav', 'exercise-menu-groups');
  const rows = new Map();
  const groupTitles = new Map();
  for (const [group, ids] of GROUPS) {
    const groupElement = node('section', 'exercise-menu-group');
    const groupTitle = node('h3');
    groupTitle.id = `exercise-switcher-${group}`;
    groupTitles.set(group, groupTitle);
    groupElement.setAttribute('aria-labelledby', groupTitle.id);
    const list = node('ul', 'exercise-menu-list');
    for (const id of ids) {
      const item = node('li');
      const link = node('a', 'exercise-menu-link');
      const copy = node('span', 'exercise-menu-link-copy');
      const name = node('strong');
      const description = node('span', 'exercise-menu-description');
      description.id = `exercise-description-${id}`;
      link.setAttribute('aria-describedby', description.id);
      name.id = `exercise-name-${id}`;
      link.setAttribute('aria-labelledby', name.id);
      copy.append(name, description);
      link.append(copy);
      let flag;
      if (id === current || (id === 'sound-labs' && LAB_VIEWS.has(current))) {
        link.setAttribute('aria-current', 'page');
        flag = node('span', 'exercise-menu-current');
        flag.setAttribute('aria-hidden', 'true');
        link.append(flag);
      }
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
        if (id === current) event.preventDefault();
        dialog.close();
      });
      item.append(link);
      list.append(item);
      rows.set(id, { link, name, description, flag });
    }
    groupElement.append(groupTitle, list);
    nav.append(groupElement);
  }
  dialog.append(heading, nav);
  doc.body.append(dialog);

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    close.focus({ preventScroll: true });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    if (trigger.isConnected && !doc.querySelector('dialog[open]')) trigger.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog || !dialog.open) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });

  let context;
  let prior;
  const href = target => exerciseUrl(target, { current, url, ...context });
  function update({ language, instrumentIds, quizQuery }) {
    const lang = language === 'en' ? 'en' : 'de';
    const signature = JSON.stringify([lang, instrumentIds, quizQuery?.toString()]);
    if (signature === prior) return;
    prior = signature;
    context = { language: lang, instrumentIds, quizQuery };
    const text = COPY[lang];
    title.textContent = text.title;
    nav.setAttribute('aria-label', text.button);
    triggerLabel.textContent = text.button;
    trigger.setAttribute('aria-label', text.button);
    trigger.title = text.button;
    close.setAttribute('aria-label', text.close);
    close.title = text.close;
    for (const [id, groupTitle] of groupTitles) groupTitle.textContent = text[id];
    for (const [id, { link, name, description, flag }] of rows) {
      link.href = href(id);
      name.textContent = text.items[id][0];
      description.textContent = text.items[id][1];
      if (flag) flag.textContent = text.current;
    }
  }
  update({ language: doc.documentElement.lang });
  return { update, href };
}
