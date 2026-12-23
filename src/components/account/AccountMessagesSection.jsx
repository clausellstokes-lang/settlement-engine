/**
 * AccountMessagesSection.jsx: THE MESSAGES PAGE (MESSAGES 2; the owner's order of 2026-12-23, "basically treat it almost like a mini
 * email system but only on this website"). Inbox, Sent and Archive; what people write, what SettlementForge writes and the replies
 * to one's comments in one list; a conversation opened, a message written; at the foot who can write to one, one's own account ID
 * and the people blocked. The writing page can be opened by the address, with a public name filled in (`to`). On the account's paper, in its own parts: no box, no card. Opening a thing, not visiting the page, marks it read.
 * A folder, a source, an opened conversation and the writing page are each a screen for the browser's Back (hooks/useScreenSteps.js).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import '../../styles/accountMail.css';
import { screenHere, useScreenSteps } from '../../hooks/useScreenSteps.js';
import Button from '../primitives/Button.jsx';
import Section from './AccountSection.jsx';
import { useOperatorMessages } from './OperatorMessagesProvider.jsx';
import UnreadMessageBadge, { unreadMessagesLabel } from './UnreadMessageBadge.jsx';
import useMailList from './mail/useMailList.js';
import MailList from './mail/MailList.jsx';
import MailConversation from './mail/MailConversation.jsx';
import MailWriting from './mail/MailWriting.jsx';
import MailSettings from './mail/MailSettings.jsx';
import { Choice, Paused, Said, TALL } from './mail/MailParts.jsx';
import { MAIL_WORDS as W, refusalWords } from '../../copy/privateMessages.js';
import { GHOST_LINE } from './accountTheme.js';
import { isPublicName } from '../../lib/routes.js';

const FOLDERS = /** @type {const} */ (['inbox', 'sent', 'archive']);
const SOURCES = /** @type {const} */ (['person', 'site', 'reply']);
/** @typedef {{ folder: string, source: string|null, open: null|{ source: string, id: string, unread: boolean, archived: boolean }, writing: null|{ forward: any, to?: string } }} Screen */

/** A screen's name in the browser's entry: which folder, source, conversation and page of writing, with the public name it was opened with. Never a word of a message. @param {Screen} s */
const nameOf = ({ folder, source, open, writing }) => [folder, source || '', open ? `${open.source}:${open.id}` : '',
  writing ? `write${writing.forward ? `:${writing.forward.id}` : writing.to ? `@${writing.to}` : ''}` : ''].join('|');

/** The screen of a name kept from before the page was loaded again, or null. What was forwarded is not kept: its conversation is. @param {string} name */
function screenOf(name) {
  const [folder, source, opened, wrote] = name.split('|');
  if (!FOLDERS.includes(/** @type {any} */ (folder)) || (source && !SOURCES.includes(/** @type {any} */ (source)))) return null;
  const [from, id] = (opened || '').split(':');
  const [write, to] = (wrote || '').split('@');
  return {
    folder, source: source || null,
    open: id && (from === 'person' || from === 'site') ? { source: from, id, unread: true, archived: folder === 'archive' } : null,
    writing: write === 'write' && (to === undefined || isPublicName(to)) ? { forward: null, ...(to ? { to } : {}) } : null,
  };
}

/** A row after an act on it: gone from this folder, or read or unread. @param {any} row @param {string} state @param {string} folder */
function after(row, state, folder) {
  if (state === 'deleted' || (folder === 'inbox' && state === 'archived') || (folder === 'archive' && state === 'inbox')) return null;
  if (state === 'read' || state === 'unread') return { ...row, unread: state === 'unread' };
  return { ...row, archived: state === 'archived' };
}

function MessagesPage({ onReply, onTicket, to }) {
  const { owner, counts, unreadCount, refresh, drop, mail, readSiteMessage } = useOperatorMessages();
  // a name in the address opens the writing page, once: loaded again or come back to, the entry's own screen stands
  const [screen, setScreen] = useState(() => /** @type {Screen} */ ({ folder: 'inbox', source: null, open: null,
    writing: isPublicName(to) && !screenHere('messages', owner || '') ? { forward: null, to } : null }));
  const { folder, source, open, writing } = screen;
  const [said, setSaid] = useState(/** @type {null|{ words: string, bad?: boolean }} */ (null));
  const [settings, setSettings] = useState(/** @type {any} */ (null));
  const off = settings?.messagesFrom === 'nobody';
  // the number of the ticket one's messages are paused by, from the settings or from the answer of the send that began it
  const [paused, setPaused] = useState(/** @type {string|null} */ (null));
  const [settingsFailed, setSettingsFailed] = useState(false);
  const [blocks, setBlocks] = useState(/** @type {any[]} */ ([]));
  const leaveRef = useRef(/** @type {any} */ (null));
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const list = useMailList({ mail, folder, source, onAgain: refresh });
  const { rows, change, load } = list;

  const been = useRef(/** @type {Record<string, Screen>} */ ({}));
  const steps = useScreenSteps('messages', {
    at: nameOf(screen),
    of: owner || '',
    show: (name, fromHistory) => {
      const next = been.current[name] || screenOf(name);
      setSaid(null);
      if (!next) return false;
      // a conversation come back to is read again: what has come in it since is seen
      setScreen(fromHistory && next.open ? { ...next, open: { ...next.open, unread: true } } : next);
      return nameOf(next) === name;
    },
    // a draft half written asks before Back leaves it
    holds: (leave) => { if (!leaveRef.current) return false; leaveRef.current(leave); return true; },
  });
  const named = (/** @type {Partial<Screen>} */ next) => {
    const to = { ...screen, ...next };
    been.current[nameOf(to)] = to;
    return nameOf(to);
  };
  const go = (/** @type {Partial<Screen>} */ next, /** @type {{ replace?: boolean }} */ how) => { setSaid(null); steps.go(named(next), how); };
  /** Closed by its own press: the browser's entry it added is left too. */
  const close = (/** @type {Partial<Screen>} */ next) => steps.back(named(next));

  const readBlocks = useCallback(() => mail.listMyMailBlocks().then((/** @type {any[]} */ b) => { if (alive.current) setBlocks(b); })
    .catch((/** @type {any} */ e) => console.error('Messages, the people blocked:', e)), [mail]);
  const readSettings = useCallback(() => {
    setSettingsFailed(false);
    return mail.getMyMailSettings().then((/** @type {any} */ s) => { if (alive.current) { setSettings(s); setPaused(s.paused); } })
      .catch((/** @type {any} */ e) => { console.error('Messages, the settings:', e); if (alive.current) setSettingsFailed(true); });
  }, [mail]);
  useEffect(() => { readSettings(); readBlocks(); }, [readBlocks, readSettings]);

  const sentOne = (/** @type {any} */ sent) => { if (sent?.paused) setPaused(sent.paused); load(); };

  // back on the list, the keyboard stands where it was: on the row that was opened
  const cameFrom = useRef(/** @type {string|null} */ (null));
  useEffect(() => {
    if (open) cameFrom.current = `mail-row-${open.source}:${open.id}`;
    else if (writing) cameFrom.current = cameFrom.current || 'mail-write';
    else if (cameFrom.current) {
      (document.getElementById(cameFrom.current) || document.getElementById('mail-write'))?.focus();
      cameFrom.current = null;
    }
  }, [open, writing]);

  /** Mark, move or delete: drawn at once, sent, then asked for again; a refusal puts the list back as the server has it. */
  const act = async (/** @type {string} */ from, /** @type {string[]} */ ids, /** @type {string} */ state) => {
    const hit = new Set(ids.map((id) => `${from}:${id}`));
    const were = rows.filter((/** @type {any} */ r) => hit.has(r.key));
    const falls = were.filter((/** @type {any} */ r) => r.unread && !r.archived && state !== 'unread').length;
    if (falls && folder === 'inbox') drop(from, falls);
    if (state !== 'deleted') change((now) => now.map((r) => (hit.has(r.key) ? after(r, state, folder) : r)).filter(Boolean));
    try {
      await mail.setMyMailState(from, ids, state);
      if (state === 'deleted') change((now) => now.filter((r) => !hit.has(r.key)));
    } catch (caught) {
      console.error('Messages were not changed:', caught);
      throw caught;
    } finally {
      if (alive.current) load();
      refresh({ anew: true });
    }
  };

  if (writing) {
    return (
      <div className="mail">
        <h3 className="mail-subject">{writing.forward ? W.forward : W.write}</h3>
        {paused ? (
          <>
            <Button variant="ghost" onClick={() => close({ writing: null })} style={{ alignSelf: 'flex-start', ...GHOST_LINE.md, ...TALL }}>{W.back}</Button>
            <Paused ticket={paused} onTicket={onTicket} />
          </>
        ) : <MailWriting mail={mail} forward={writing.forward} begin={writing.to} off={off} leaveRef={leaveRef} onPaused={readSettings} onCancel={() => close({ writing: null })}
          onSent={(sent) => {
            leaveRef.current = null;
            // a forward sent ends on the list, and Back from there is the conversation it came from
            if (open) go({ writing: null, open: null }, { replace: true }); else close({ writing: null });
            setSaid({ words: W.sentSaid }); sentOne(sent);
          }} />}
      </div>
    );
  }
  if (open) {
    return (
      <div className="mail">
        <MailConversation key={`${open.source}:${open.id}`} mail={mail} readSiteMessage={readSiteMessage} open={open} act={act} messagesOn={settings ? !off : null} paused={paused} onTicket={onTicket} onPaused={readSettings}
          leaveRef={leaveRef} onBack={() => close({ open: null })} onForward={(forward) => go({ writing: { forward } })} onReplyInSupport={onReply}
          onAnswered={sentOne} onBlocked={() => { readBlocks(); refresh({ anew: true }); }} />
      </div>
    );
  }
  const numbers = { person: counts.people, site: counts.site, reply: counts.replies };
  return (
    <div className="mail">
      <div className="mail-top">
        <div role="group" aria-label="Messages" className="mail-choices">
          {FOLDERS.map((f) => (
            <Choice key={f} on={folder === f} label={f === 'inbox' ? unreadMessagesLabel(W.inbox, unreadCount) : undefined}
              onClick={() => { if (f !== folder) go({ folder: f, source: null }); }}>
              {W[f]}{f === 'inbox' && <UnreadMessageBadge count={unreadCount} />}
            </Choice>
          ))}
        </div>
        <Button id="mail-write" variant="primary" style={TALL} onClick={() => {
          if (off) setSaid({ words: refusalWords('mail_off'), bad: true });
          else go({ writing: { forward: null } });
        }}>{W.write}</Button>
      </div>
      {folder !== 'sent' && (
        <div role="group" aria-label={W[/** @type {'inbox'|'archive'} */ (folder)]} className="mail-choices">
          <Choice on={source === null} onClick={() => go({ source: null })}>{W.all}</Choice>
          {SOURCES.map((s) => (
            <Choice key={s} on={source === s} label={folder === 'inbox' ? unreadMessagesLabel(W[s], numbers[s]) : undefined} onClick={() => go({ source: s })}>
              {W[s]}{folder === 'inbox' && <UnreadMessageBadge count={numbers[s]} />}
            </Choice>
          ))}
        </div>
      )}
      <Said said={said} />
      <MailList key={`${folder} ${source}`} folder={folder} list={list} act={act} onOpen={(row) => {
        if (row.source === 'reply') { if (row.unread) act('reply', [row.id], 'read').catch(() => {}); return; }
        go({ open: { source: row.source, id: row.id, unread: row.unread || folder === 'sent', archived: row.archived } });
      }} />
      <MailSettings settings={settings} failed={settingsFailed} retry={readSettings} blocks={blocks}
        onChoose={async (from) => {
          const now = await mail.setMyMailFrom(from);
          setSaid(null);
          setSettings((/** @type {any} */ s) => ({ ...s, messagesFrom: now }));
        }}
        onUnblock={async (id) => { await mail.unblockPersonInMail(id); setBlocks((b) => b.filter((x) => x.id !== id)); refresh({ anew: true }); }} />
    </div>
  );
}

/** Another person signed in begins the page anew: nothing of the one before stays drawn. */
export default function AccountMessagesSection({ onReply, onTicket, to }) {
  const { epoch } = useOperatorMessages();
  return <Section title="Messages"><MessagesPage key={epoch} onReply={onReply} onTicket={onTicket} to={to} /></Section>;
}
