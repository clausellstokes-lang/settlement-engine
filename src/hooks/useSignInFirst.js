/**
 * useSignInFirst.js: WHETHER A SAMPLE'S PRESS MUST SIGN THE VISITOR IN FIRST (second pass, rows 280 and 777). A sample whose
 * size a visitor is refused (Black Crag is a city) says to sign in, and its press opens the sign-in instead of a forge that
 * would answer nothing. The ceiling alone: a curated sample under the floor (a village) still forges for a visitor.
 */
import { useStore } from '../store/index.js';

export default function useSignInFirst() {
  const visitor = useStore((s) => s.auth?.tier === 'anon');
  const isTierAllowed = useStore((s) => s.isTierAllowed);
  const isTierBelowFloor = useStore((s) => s.isTierBelowFloor);
  const setAuthModalOpen = useStore((s) => s.setAuthModalOpen);
  return {
    signInFirst: (sample) => visitor && isTierAllowed?.(sample.tier) === false && isTierBelowFloor?.(sample.tier) !== true,
    openSignIn: () => setAuthModalOpen?.(true),
  };
}
