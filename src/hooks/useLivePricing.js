import { useEffect, useState } from 'react';
import { fetchLivePricing } from '../config/livePricing.js';

/**
 * Lazy-surface hook for the server-authoritative AI credit schedule.
 *
 * The first render uses shipped constants. A successful get_ai_pricing read
 * updates both this component and pricing.js's session cache, so synchronous
 * action preflights quote the same number the UI just showed. Failures are
 * intentionally silent and retain the shipped fallback.
 */
export default function useLivePricing() {
  const [pricing, setPricing] = useState(null);

  useEffect(() => {
    let active = true;
    fetchLivePricing().then((value) => {
      if (active && value) setPricing(value);
    });
    return () => { active = false; };
  }, []);

  return pricing;
}
