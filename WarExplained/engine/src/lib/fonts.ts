import '@fontsource/patrick-hand/400.css';
import '@fontsource/luckiest-guy/400.css';
import '@fontsource/special-elite/400.css';
import {continueRender, delayRender} from 'remotion';

export const HAND = '"Patrick Hand", "Comic Sans MS", cursive';
export const COMIC = '"Luckiest Guy", Impact, sans-serif';
export const TYPE = '"Special Elite", "Courier New", monospace';

// wait for the web fonts before the first frame is captured
const handle = delayRender('fonts');
Promise.all([
  document.fonts.load(`64px ${HAND}`),
  document.fonts.load(`64px ${COMIC}`),
  document.fonts.load(`64px ${TYPE}`),
])
  .catch(() => undefined)
  .finally(() => continueRender(handle));
