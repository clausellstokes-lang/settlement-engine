/**
 * components/auth/providerMarks.jsx: the two companies' own marks beside the words of "Sign in with Google" and "Sign in
 * with Discord" (the owner's word of 2026-12-24).
 *
 * THEY ARE NOT ICONS OF THE SITE. The shared Button draws its `icon` on the Realm map alone, so a mark handed over that way
 * never showed. These stand among the button's own words and are drawn wherever the button is.
 *
 * EACH IS THE COMPANY'S OWN, UNCHANGED. Google's "G" is its published logo file in the standard colours, half its size
 * (public/signin/google-g.webp); its sign-in rules ask for a white ground, which the button gives (`MARKED_ACTION`).
 * Discord's symbol is the path of its published file in its own blue. Neither is recoloured, stretched or redrawn. The
 * project's list of the art it serves (section 6) says where each comes from.
 *
 * Both are silent to a screen reader: the words beside them say the name already.
 */
import { swatch } from '../theme.js';

/** The look of a button that carries a mark: white behind it, and the room between the mark and the words. */
export const MARKED_ACTION = Object.freeze({ '--sf-btn-bg': swatch.white, gap: 10 });

/** One width for both, so that the two marks and the two lines of words stand under each other. */
const BOX = Object.freeze({ flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 22 });

export function GoogleMark() {
  return (
    <span style={BOX} aria-hidden="true" data-provider-mark="google">
      <img src="/signin/google-g.webp" alt="" width="18" height="18" style={{ objectFit: 'contain' }} />
    </span>
  );
}

export function DiscordMark() {
  return (
    <span style={BOX} aria-hidden="true" data-provider-mark="discord">
      <svg viewBox="0 0 126.644 96" width="21" height="16" focusable="false">
        <path fill="#5865F2" d="M81.15,0c-1.2376,2.1973-2.3489,4.4704-3.3591,6.794-9.5975-1.4396-19.3718-1.4396-28.9945,0-.985-2.3236-2.1216-4.5967-3.3591-6.794-9.0166,1.5407-17.8059,4.2431-26.1405,8.0568C2.779,32.5304-1.6914,56.3725.5312,79.8863c9.6732,7.1476,20.5083,12.603,32.0505,16.0884,2.6014-3.4854,4.8998-7.1981,6.8698-11.0623-3.738-1.3891-7.3497-3.1318-10.8098-5.1523.9092-.6567,1.7932-1.3386,2.6519-1.9953,20.281,9.547,43.7696,9.547,64.0758,0,.8587.7072,1.7427,1.3891,2.6519,1.9953-3.4601,2.0457-7.0718,3.7632-10.835,5.1776,1.97,3.8642,4.2683,7.5769,6.8698,11.0623,11.5419-3.4854,22.3769-8.9156,32.0509-16.0631,2.626-27.2771-4.496-50.9172-18.817-71.8548C98.9811,4.2684,90.1918,1.5659,81.1752.0505l-.0252-.0505ZM42.2802,65.4144c-6.2383,0-11.4159-5.6575-11.4159-12.6535s4.9755-12.6788,11.3907-12.6788,11.5169,5.708,11.4159,12.6788c-.101,6.9708-5.026,12.6535-11.3907,12.6535ZM84.3576,65.4144c-6.2637,0-11.3907-5.6575-11.3907-12.6535s4.9755-12.6788,11.3907-12.6788,11.4917,5.708,11.3906,12.6788c-.101,6.9708-5.026,12.6535-11.3906,12.6535Z" />
      </svg>
    </span>
  );
}
