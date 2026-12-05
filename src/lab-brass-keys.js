const DIRECTIONS = new Map([
  ['ArrowUp', 1], ['ArrowRight', 1], ['ArrowDown', -1], ['ArrowLeft', -1],
]);

const EDITOR = 'textarea, select, [role="textbox"], [role="spinbutton"], [role="combobox"], [role="listbox"], [role="grid"], [role="menu"], [role="tablist"]';
const ACTIVATE = 'a, button, input, summary, audio[controls], video[controls], [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="slider"]';

/** Return the sound action for a lab shortcut, leaving native controls alone. */
export function brassKeyAction(event, currentPartial, { min = 1, max = 16 } = {}) {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return null;

  const { key, repeat, target } = event;
  const closest = selector => target?.closest?.(selector);
  const input = closest('input');
  const range = input?.type === 'range' || closest('[role="slider"]');
  if (target?.isContentEditable || closest(EDITOR) || (input && !range)) return null;

  let partial;
  if (DIRECTIONS.has(key)) {
    if (range) return null;
    partial = currentPartial + DIRECTIONS.get(key);
  } else if (repeat) {
    return null;
  } else if (/^[0-9]$/.test(key)) {
    partial = Number(key) || 10;
  } else if ((key === ' ' || key === 'Spacebar') && !closest(ACTIVATE)) {
    partial = currentPartial;
  }

  return Number.isInteger(partial) && partial >= min && partial <= max ? { partial, play: true } : null;
}
