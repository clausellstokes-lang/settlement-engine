/** CopyButton.jsx - one press that copies a text and says so. */
import { useState } from 'react';
import Button from '../../primitives/Button.jsx';

/** @param {{ text: string, words?: string }} props */
export default function CopyButton({ text, words = 'Copy' }) {
  const [said, setSaid] = useState(words);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setSaid('Copied'); } catch { setSaid('Not copied. Try again.'); }
  };
  return <Button variant="secondary" size="sm" onClick={copy}>{said}</Button>;
}
