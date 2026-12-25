/**
 * calmScroll.js: HOW THE PAGE MOVES AT A PRESS. Smoothly, and at once where the reader asked for less motion: the one place that
 * asks (the home page's "Scroll down" lines, the corner's "Back to top", the phone bar's last seat).
 */
/** @returns {ScrollBehavior} */
export const calmScroll = () => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** To the page's top. */
export const goToTop = () => window.scrollTo({ top: 0, behavior: calmScroll() });
