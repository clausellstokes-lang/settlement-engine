/**
 * pricing/AvailableAtLaunchMark.jsx: "Available at launch" beside a price or a heading of the Pricing page, drawn as "Under
 * development" is (UnderDevelopmentMark.jsx): italic, at the size of its line, in the same gold (sheet 7, rows 727 and 756).
 * It hangs on the switch the buttons hang on (lib/launchGate.js purchasesOpen) and goes by itself the day purchases open.
 * On a button the words stay the pill's (primitives/AvailableAtLaunchPill.jsx), whose words these are.
 */
import { NotYetWords } from '../UnderDevelopmentMark.jsx';
import { AVAILABLE_AT_LAUNCH } from '../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';

export default function AvailableAtLaunchMark() {
  return purchasesOpen() ? null : <NotYetWords data-launch-pill="">{AVAILABLE_AT_LAUNCH}</NotYetWords>;
}
