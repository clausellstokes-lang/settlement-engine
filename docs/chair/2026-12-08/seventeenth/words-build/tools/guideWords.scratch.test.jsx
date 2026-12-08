/** @vitest-environment jsdom */
// SCRATCH, never committed: prints the Guide's printed words (textContent of the page as AppViews mounts it).
import { it } from 'vitest';
import fs from 'node:fs';
import { render } from '@testing-library/react';
import HowToUse from '../../src/components/HowToUse.jsx';
it('counts', () => {
  const { container } = render(<HowToUse />);
  const text = container.textContent.replace(/\s+/g, ' ').trim();
  const words = text.split(' ').filter((w) => /[A-Za-z0-9]/.test(w)).length;
  fs.writeFileSync(process.env.WC_OUT, String(words) + '\n' + text);
});
