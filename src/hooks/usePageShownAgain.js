/**
 * usePageShownAgain.js: the browser's Back shows a kept page as it was left (pageshow, `persisted`). The pages a person buys on
 * use it to give back the press that opened the payment page or the billing page (PAGES 1, A3).
 */
import { useEffect } from 'react';

/** @param {() => void} again called each time the kept page is shown again */
export default function usePageShownAgain(again) {
  useEffect(() => {
    const shown = (/** @type {PageTransitionEvent} */ event) => { if (event.persisted) again(); };
    window.addEventListener('pageshow', shown);
    return () => window.removeEventListener('pageshow', shown);
  }, [again]);
}
