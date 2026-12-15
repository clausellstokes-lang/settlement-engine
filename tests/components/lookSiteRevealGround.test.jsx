/** @vitest-environment jsdom */
/**
 * lookSiteRevealGround.test.jsx (LOOK SITE 3, find F2 of the seating): THE PASSWORD FIELD'S REVEAL STANDS ON THE
 * FIELD'S OWN GROUND.
 *
 * The reveal ("Show" / "Hide", inside the password field at its far end) is the shared button's quiet form, and the
 * shared button's hover rule (`src/styles/a11y.css`, `.sf-btn:hover`) laid an ink tint under it: a grey tile inside the
 * field under the pointer, which on a phone stays after a tap. The reveal publishes its hover ground as none
 * (`--sf-btn-hover-bg: transparent`, the custom property that rule reads first), so the word stands on the field's own
 * ground in every state; its target's 44 px height is kept; its word, spoken name, pressed state and handler are
 * unchanged. Both reveals: the sign-in's sheet (`auth/sheetControls.jsx`) and the auth pages' field (`auth/authUI.jsx`).
 * The rule's own reading is checked in the sheet; the drawn ground is measured in a browser (LOOK SITE 3's STATE).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { useState } from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { SheetInput } from '../../src/components/auth/sheetControls.jsx';
import { Input } from '../../src/components/auth/authUI.jsx';

afterEach(cleanup);

test('the shared button\'s hover rule reads its hover ground from the custom property first', () => {
  const css = readFileSync(join(__dirname, '..', '..', 'src/styles/a11y.css'), 'utf8');
  expect(css).toMatch(/\.sf-btn:hover:not\(:disabled\)\s*\{\s*background-color:\s*var\(--sf-btn-hover-bg,/);
});

const parts = [['the sign-in\'s sheet', SheetInput], ['the auth pages\' field', Input]];
for (const [name, Field] of parts) {
  describe(`${name}: the reveal stands on the field's own ground`, () => {
    function Host() {
      const [value, setValue] = useState('secret-words');
      return <Field type="password" placeholder="Password" value={value} onChange={setValue} label="Password" />;
    }
    test('no ground at rest, under the pointer or pressed; the 44 px target and the words kept', () => {
      render(<Host />);
      const show = screen.getByRole('button', { name: 'Show password' });
      expect(show.textContent.trim()).toBe('Show');
      expect(show.style.getPropertyValue('--sf-btn-bg'), 'no ground at rest').toBe('transparent');
      expect(show.style.getPropertyValue('--sf-btn-hover-bg'), 'no ground under the pointer').toBe('transparent');
      expect(show.style.background || show.style.backgroundColor, 'nothing laid inline').toBe('');
      expect(show.style.minHeight).toBe('44px');
      fireEvent.click(show);
      const hide = screen.getByRole('button', { name: 'Hide password' });
      expect(hide.getAttribute('aria-pressed')).toBe('true');
      expect(hide.textContent.trim()).toBe('Hide');
      expect(hide.style.getPropertyValue('--sf-btn-hover-bg'), 'pressed, still no ground').toBe('transparent');
      expect(hide.style.minHeight).toBe('44px');
    });
  });
}
