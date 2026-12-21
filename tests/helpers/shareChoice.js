/**
 * shareChoice.js: the share settings' three choices as a test reaches them (SHARE MODEL, S2 (b)). A test chooses
 * a way by its radio ("Public", "Private link", "Stop sharing") and presses the one apply button by its words
 * ("Share", "Save", "Switch to Public", "Switch to private link", "Stop sharing").
 */
import { fireEvent, screen } from '@testing-library/react';

/** Choose a way by its words. */
export function choose(words) {
  fireEvent.click(screen.getByRole('radio', { name: words }));
}

/** The apply button, found by its exact words. */
export function applyButton(words) {
  return screen.getByRole('button', { name: new RegExp(`^${words}$`, 'i') });
}

/** Choose a way and press the apply button. */
export function chooseAndApply(choice, words) {
  choose(choice);
  fireEvent.click(applyButton(words));
}
