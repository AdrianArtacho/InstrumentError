const COPY = {
  de: {
    enter: 'Vollbild', start: 'Vollbild starten', exit: 'Vollbild beenden',
    unavailable: 'Vollbild ist in diesem Browser-Fenster nicht verfügbar.',
  },
  en: {
    enter: 'Fullscreen', start: 'Start fullscreen', exit: 'Exit fullscreen',
    unavailable: 'Fullscreen is unavailable in this browser window.',
  },
};

export function fullscreenOffered(params) {
  return ['1', 'true'].includes(params.get('fullscreen'));
}

/** Use the native API directly from a click, and keep the labels in sync when
 * the browser exits fullscreen independently of the exercise controls. */
export function createFullscreenControl({ button, offered = false, offerButton, status, onUnavailable }) {
  const doc = button.ownerDocument;
  const visibleLabel = button.querySelector('[data-fullscreen-label]');
  let language = doc.documentElement.lang === 'en' ? 'en' : 'de';
  let unavailable = false;
  let pending = false;

  function render() {
    const text = COPY[language];
    const active = Boolean(doc.fullscreenElement);
    const label = active ? text.exit : offered && !offerButton ? text.start : text.enter;
    if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    if (button.title !== label) button.title = label;
    if (button.dataset.fullscreenActive !== String(active)) button.dataset.fullscreenActive = String(active);
    if (visibleLabel && visibleLabel.textContent !== label) visibleLabel.textContent = label;
    if (offerButton) offerButton.hidden = !offered || active;
    if (status) {
      status.hidden = !unavailable;
      const message = unavailable ? text.unavailable : '';
      if (status.textContent !== message) status.textContent = message;
    }
  }

  async function toggle() {
    if (pending) return;
    pending = true;
    unavailable = false;
    try {
      // Call the native method before awaiting so it receives user activation.
      if (doc.fullscreenElement) await doc.exitFullscreen();
      else await doc.documentElement.requestFullscreen();
    } catch {
      unavailable = true;
      onUnavailable?.();
    } finally {
      pending = false;
      render();
    }
  }

  button.addEventListener('click', toggle);
  offerButton?.addEventListener('click', toggle);
  doc.addEventListener('fullscreenchange', () => {
    unavailable = false;
    render();
  });
  render();

  return {
    update(nextLanguage) {
      language = nextLanguage === 'en' ? 'en' : 'de';
      render();
    },
  };
}
