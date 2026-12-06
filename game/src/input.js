// Pointer and keyboard input. Pointer position is converted to the game's logical
// coordinates; hover is reported every frame, clicks are queued once and taken by the loop,
// so a press between two frames is never lost and never counted twice.
import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_CYCLE = 4;

const PAUSE = new Set(['KeyP', 'Escape']);
const CONFIRM = new Set(['Space', 'Enter']);
const CYCLE = new Set(['Tab']);

export function createInput(canvas, toLogical) {
  let actions = 0;
  let hover = { x: -1, y: -1, inside: false };
  let clicked = null;

  canvas.addEventListener('pointermove', (event) => {
    hover = toLogical(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerleave', () => {
    hover = { x: -1, y: -1, inside: false };
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    if (point.inside) clicked = point;
    actions |= ACTION_CONFIRM;
  });

  window.addEventListener('keydown', (event) => {
    if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (CYCLE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CYCLE;
      event.preventDefault();
      return;
    } else if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
      clicked = { hotkey: Number(event.code.slice(-1)) - 1 };
      return;
    } else return;
    event.preventDefault();
  });

  return {
    hover() {
      return hover;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The queued scene click (or hotkey pick) since the last call, or null. */
    takeClick() {
      const taken = clicked;
      clicked = null;
      return taken;
    },
  };
}
