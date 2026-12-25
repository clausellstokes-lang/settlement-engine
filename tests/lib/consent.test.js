/**
 * @vitest-environment jsdom
 *
 * consent.test.js: consent model v4 (the owner's word of 2026-12-25).
 *
 * RE-POINTED FROM v3 on purpose: v3 pinned research and market OFF for whoever had not chosen. By the owner's word all
 * three switches are on for an account until it turns them off, and without an account there is no research at all.
 *   - with an account and no recorded choice: essential, research and market ON, the reserved ai_prose OFF;
 *   - without one: essential ON, research and market OFF, whatever a record in the browser says, and the record is kept;
 *   - a recorded choice (updatedAt > 0) is honoured VERBATIM in both directions;
 *   - what an account's row has off by nobody's choice is held for that account alone, and is never a choice;
 *   - DNT is a hard override of all three.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import {
  CONSENT_KEY, CONSENT_MODEL_VERSION, HELD_KEY, MARKET_INSIGHTS_DEFAULT, CONSENT_TIERS,
  getConsent, setConsent, consentRecord, holdOff, isClassAllowed, onConsentChange, setConsentAccount, accountHeard, consentShown, heldOff,
} from '../../src/lib/consent.js';

function setDNT(on) {
  try { Object.defineProperty(navigator, 'doNotTrack', { value: on ? '1' : null, configurable: true }); } catch { /* ignore */ }
}

/** Who is signed in: an account's id, or null. */
let account = null;

beforeEach(() => {
  localStorage.clear();
  setDNT(false);
  account = 'user-1';
  setConsentAccount(() => account);
  // The row of these two has been read; the case below holds what stands until then.
  accountHeard('user-1'); accountHeard('user-2');
});
afterEach(() => { vi.restoreAllMocks(); setConsentAccount(null); });

describe('consent model v4: on until turned off, with an account', () => {
  it('all three switches are ON for an account that has not chosen; the reserved fourth stays OFF', () => {
    const c = getConsent();
    expect(c).toEqual({ essential: true, research: true, ai_prose: false, market: true, updatedAt: 0 });
    expect(isClassAllowed('research', c)).toBe(true);
    expect(isClassAllowed('essential', c)).toBe(true);
  });

  it('until the account\'s row has been read in this visit nothing of research or market goes out, and the page shows the switches as they stand', () => {
    account = 'user-unread';
    expect(getConsent()).toMatchObject({ essential: true, research: false, market: false });
    expect(consentShown()).toMatchObject({ essential: true, research: true, market: true });
    setConsent({ market: true }); // a choice made here does not make the row known
    expect(getConsent()).toMatchObject({ research: false, market: false });
    accountHeard('user-unread');
    expect(getConsent()).toMatchObject({ essential: true, research: true, market: true });
  });

  it('names what is held off for the signed-in account, and for no other', () => {
    holdOff('user-1', ['research']);
    expect(heldOff()).toEqual(['research']);
    account = 'user-2';
    expect(heldOff()).toEqual([]);
    account = null;
    expect(heldOff()).toEqual([]);
  });

  it('without an account research and market are OFF and product analytics is ON', () => {
    account = null;
    expect(getConsent()).toEqual({ essential: true, research: false, ai_prose: false, market: false, updatedAt: 0 });
  });

  it('with no reader of the account, or one that throws, nobody is signed in', () => {
    for (const reader of [null, () => { throw new Error('no store'); }, () => undefined, () => '']) {
      setConsentAccount(reader);
      expect(getConsent()).toMatchObject({ essential: true, research: false, market: false });
    }
  });

  it('a record left by an earlier sign-in runs no research for a signed-out visitor, and is kept as it is', () => {
    setConsent({ research: true, market: true });
    const stored = localStorage.getItem(CONSENT_KEY);
    account = null;
    expect(getConsent()).toMatchObject({ essential: true, research: false, market: false });
    expect(localStorage.getItem(CONSENT_KEY)).toBe(stored);
    account = 'user-1';
    expect(getConsent()).toMatchObject({ research: true, market: true });
  });

  it('a recorded "off" of all three stands, signed in, signed out and signed in again', () => {
    setConsent({ essential: false, research: false, market: false });
    for (const who of ['user-1', null, 'user-1', 'user-2']) {
      account = who;
      expect(getConsent()).toMatchObject({ essential: false, research: false, market: false });
    }
  });

  it('a record of before that names no market has market OFF: it was never granted', () => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ essential: true, research: true, ai_prose: false, updatedAt: 3 }));
    expect(getConsent()).toMatchObject({ research: true, market: false });
  });

  it('an "off" the browser cannot store holds for the visit', () => {
    setConsent({ research: true });
    const refuse = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    setConsent({ research: false });
    expect(getConsent().research).toBe(false);
    refuse.mockRestore();
    setConsent({ market: false });
    expect(JSON.parse(localStorage.getItem(CONSENT_KEY))).toMatchObject({ research: false, market: false });
  });

  it('DNT is not written down as somebody\'s "off"', () => {
    setDNT(true);
    expect(getConsent()).toMatchObject({ essential: false, research: false, market: false });
    setConsent({ market: false });
    setDNT(false);
    expect(getConsent()).toMatchObject({ essential: true, research: true, market: false });
  });

  it('DNT is a hard override of every trackable tier', () => {
    setConsent({ essential: true, research: true, market: true }); // explicit grants
    setDNT(true);
    const c = getConsent();
    expect(c.essential).toBe(false);
    expect(c.research).toBe(false);
    expect(c.market).toBe(false);
    expect(isClassAllowed('research', c)).toBe(false);
    expect(isClassAllowed('essential', c)).toBe(false);
  });

  it('honors an explicit research opt-OUT verbatim', () => {
    setConsent({ research: false });
    expect(getConsent().research).toBe(false);
    expect(getConsent().research).toBe(false);
  });

  // THE OTHER WAY ROUND SINCE v4: the "off" recorded under v3 must not be reached by the new default.
  it('honors an "off" recorded under v3, every key of it', () => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ essential: true, research: false, ai_prose: false, market: false, updatedAt: 1 }));
    expect(getConsent()).toEqual({ essential: true, research: false, ai_prose: false, market: false, updatedAt: 1 });
  });

  it('honors an explicit research opt-IN verbatim', () => {
    setConsent({ research: true });
    expect(getConsent().research).toBe(true);
    // Re-reading (as if after the default flipped under them) must not silently opt them out.
    expect(getConsent().research).toBe(true);
  });

  // RE-POINTED (v4): the value carried into the record is the default in force, now ON.
  it('toggling essential carries the current research value into the record', () => {
    setConsent({ essential: false });
    const c = getConsent();
    expect(c.essential).toBe(false);
    expect(c.research).toBe(true);
  });

  // RE-POINTED (v4): the phantom this guards against turns with the default, so here it is a phantom `false`.
  it('a stored record with updatedAt === 0 is treated as untouched → new default', () => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ essential: true, research: false, ai_prose: false, updatedAt: 0 }));
    expect(getConsent().research).toBe(true); // default applies, not the phantom false
  });

  it('setConsent stamps a positive updatedAt (marks the record as user-touched)', () => {
    const next = setConsent({ research: true });
    expect(next.updatedAt).toBeGreaterThan(0);
  });

  it('exposes CONSENT_MODEL_VERSION = 4', () => {
    expect(CONSENT_MODEL_VERSION).toBe(4);
  });

  // The v2 lesson, pinned as a property rather than a comment: the storage key is
  // NOT bumped by a model revision, because bumping it discards every stored record
  // and silently re-decides for users who had explicitly chosen.
  it('does NOT bump CONSENT_KEY across the model revision', () => {
    expect(CONSENT_KEY).toBe('sf_consent_v1');
  });
});

describe('market-insights consent plane (design §5, plane 3)', () => {
  it('is ON by default for an account (the owner\'s word of 2026-12-25), via the single MARKET_INSIGHTS_DEFAULT constant', () => {
    expect(MARKET_INSIGHTS_DEFAULT).toBe(true);
    expect(getConsent().market).toBe(true);
  });

  it('is exposed as a tier, and a recorded choice counts only as an explicit true', () => {
    expect(CONSENT_TIERS).toContain('market');
    setConsent({ market: true });
    expect(getConsent().market).toBe(true);
    setConsent({ market: false });
    expect(getConsent().market).toBe(false);
  });

  it('is a distinct plane — enabling market does not change research/essential and vice-versa', () => {
    setConsent({ market: true, research: false });
    const c = getConsent();
    expect(c.market).toBe(true);
    expect(c.research).toBe(false);
    expect(c.essential).toBe(true);
  });

  it('DNT hard-overrides market to false regardless of a stored grant', () => {
    setConsent({ market: true });
    setDNT(true);
    expect(getConsent().market).toBe(false);
  });

  it('does not gate a client event class (market is a corpus-inclusion flag, not an event class)', () => {
    // isClassAllowed only knows essential/research/ai_prose; an unknown class falls to
    // the essential gate. market never silences or admits an event class.
    setConsent({ market: false });
    expect(isClassAllowed('essential', getConsent())).toBe(true);
  });
});

describe('what an account\'s row has off by nobody\'s choice (accounts opened before migration 267)', () => {
  it('is off for that account alone, writes no choice, and is let go of', () => {
    holdOff('user-1', ['research', 'market']);
    expect(getConsent()).toEqual({ essential: true, research: false, ai_prose: false, market: false, updatedAt: 0 });
    expect(localStorage.getItem(CONSENT_KEY)).toBeNull();
    account = 'user-2';
    expect(getConsent()).toMatchObject({ research: true, market: true });
    account = 'user-1';
    holdOff('user-1', []);
    expect(getConsent()).toMatchObject({ research: true, market: true });
    expect(localStorage.getItem(HELD_KEY)).toBeNull();
  });

  it('goes into the record with the first choice made there: turning one switch turns no other on', () => {
    holdOff('user-1', ['research', 'market']);
    setConsent({ market: true });
    expect(consentRecord()).toMatchObject({ essential: true, research: false, market: true });
    expect(localStorage.getItem(HELD_KEY)).toBeNull();
    expect(getConsent()).toMatchObject({ research: false, market: true });
  });

  it('a watcher hears of the hold and of the choice, until it stops listening', () => {
    const heard = vi.fn();
    const stop = onConsentChange(heard);
    holdOff('user-1', ['market']);
    setConsent({ market: true });
    expect(heard).toHaveBeenCalledTimes(2);
    stop();
    setConsent({ market: false });
    expect(heard).toHaveBeenCalledTimes(2);
  });
});
