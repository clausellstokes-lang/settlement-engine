/**
 * accountShares.js — the words of the Account page's take-down for a person's shared maps
 * and campaigns (components/account/AccountShareTakeDown.jsx; the owner's word of
 * 2026-12-06, "And yes to the account page"). The chair's words, built exactly.
 */
export const ACCOUNT_SHARES = Object.freeze({
  /** The heading over the list. */
  heading: 'Shared maps and campaigns',
  /** The kinds: a campaign is a map shared with its campaign. */
  kindMap: 'Map',
  kindCampaign: 'Campaign',
  /** The states: listed in the gallery, or shared by a party link. */
  stateListed: 'In the gallery',
  stateLinked: 'Party link',
  /** A map with no title. */
  untitled: 'Untitled map',
  /** The controls, one per share. */
  removeControl: 'Remove from the gallery',
  endControl: 'End link',
  /** The line under each confirm question. */
  confirmNote: 'It cannot be shared again while sharing is under development.',
  /** The confirm step's buttons. */
  removeConfirm: 'Remove',
  endConfirm: 'End link',
  cancel: 'Cancel',
  /** A call running. */
  working: 'Working…',
  /** Said once done, in a polite live region. */
  removed: 'Removed from the gallery.',
  ended: 'Link ended.',
  /** A failed call (never the server's own message). */
  removeFailed: 'Could not remove it. Try again.',
  endFailed: 'Could not end the link. Try again.',
  /** The list could not be read. */
  loadFailed: 'Could not load your shared maps.',
  retry: 'Try again',
});

/** The confirm question for ending a gallery listing. */
export function removeQuestion(name) {
  return `Remove ${name} from the gallery?`;
}

/** The confirm question for ending a party link. */
export function endQuestion(name) {
  return `End the party link to ${name}?`;
}

/** A control's accessible name: its own words, then the title it acts on. */
export function controlLabel(control, name) {
  return `${control}: ${name}`;
}
