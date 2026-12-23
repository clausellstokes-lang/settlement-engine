/**
 * privateMessages.js: THE WORDS OF THE MESSAGES PAGE (MESSAGES 2; the twenty-sixth chair's order of 2026-12-23, its point 3, each
 * sentence letter for letter as the order gives it).
 */
export const MAIL_WORDS = Object.freeze({
  inbox: 'Inbox', sent: 'Sent', archive: 'Archive',
  all: 'All', person: 'Other people', site: 'SettlementForge', reply: 'Replies to your comments',
  write: 'Write a message',
  unread: 'Unread', selectAll: 'Select all', earlier: 'Show earlier messages', loadingEarlier: 'Loading earlier messages\u2026',
  markRead: 'Mark read', markUnread: 'Mark unread', toArchive: 'Archive', toInbox: 'Move to inbox', remove: 'Delete',
  back: 'Back to messages', answer: 'Reply', forward: 'Forward', block: 'Block', unblock: 'Unblock', report: 'Report',
  send: 'Send', sending: 'Sending\u2026', cancel: 'Cancel', find: 'Find', to: 'To', toHint: 'Public name or account ID', subject: 'Subject', message: 'Message',
  forwarded: 'Forwarded message',
  you: 'You',
  loading: 'Loading your messages\u2026', retry: 'Try again',
  loadFailed: 'Your messages did not load.', earlierFailed: 'Earlier messages did not load.', openFailed: 'This message did not load.',
  notChanged: 'This was not changed. Try again.',
  noOne: "No one found. Check the spelling. Some people don't take messages.",
  sentSaid: 'Sent.',
  blockedSaid: 'Blocked.',
  reportedSaid: 'Reported. Staff can read this message.',
  gone: 'The forwarded message is gone: its writer closed their account.',
  whoName: 'Who can write to you', anyone: 'Anyone', id: 'People with my account ID', nobody: 'No one',
  idLine: 'Only people who have your account ID can start a conversation with you.',
  nobodyLine: "No one can find you or write to you, and you can't write to anyone. SettlementForge can still write to you.",
  yourId: 'Your account ID', yourIdUse: 'Give it to people who should be able to write to you.', copy: 'Copy', copied: 'Copied',
  blockedPeople: 'Blocked',
  openTicket: 'Open the ticket',
  reason: 'Reason', notes: 'Notes', sendReport: 'Send report',
  leaveTitle: 'Leave this page?', leaveBody: 'Your changes are not saved and will be lost.', keep: 'Keep editing', discard: 'Discard changes',
});

export const EMPTY_WORDS = Object.freeze({
  inbox: 'No messages. What people and SettlementForge write to you, and replies to your comments, appear here.',
  sent: 'No sent messages.',
  archive: 'Nothing archived.',
});

const HOUR = "That's a lot in one hour. Try again later.";
const REFUSED = Object.freeze({
  mail_off: "You've chosen \u201cNo one\u201d under \u201cWho can write to you\u201d. Choose another to write.",
  mail_wait: "You've already written to this person. You can write again once they answer.",
  mail_closed: "This person can't receive messages right now.",
  mail_not_found: MAIL_WORDS.noOne,
  mail_limit_new: "You've written to 10 new people in a day. Try again tomorrow.",
  mail_limit: HOUR, mail_limit_find: HOUR, mail_limit_report: HOUR,
  mail_body: 'Write a message of 5,000 characters or fewer.',
  mail_subject: 'Write a subject of 80 characters or fewer.',
  mail_words: "This message can't be sent. If this is wrong, write to Support.",
});

/**
 * The page's line for a refusal, by its code; a code it does not know says `other` (a message not sent, unless the act was another).
 * @param {string|null|undefined} code @param {string} [other]
 */
export function refusalWords(code, other = "Your message wasn't sent. Try again.") {
  return (code && Object.hasOwn(REFUSED, code)) ? REFUSED[/** @type {keyof typeof REFUSED} */ (code)] : other;
}

/** The line of each choice of who can write. @param {'anyone'|'id'|'nobody'} from @param {string} name one's own public name */
export function whoLine(from, name) {
  if (from === 'anyone') return `People can find you by your public name, ${name}, or by your account ID.`;
  return from === 'id' ? MAIL_WORDS.idLine : MAIL_WORDS.nobodyLine;
}

/** While one's messages are paused: the number of the ticket that decides. @param {string} ticket */
export const pausedWords = (ticket) => `You can't send private messages until your ticket ${ticket} is resolved.`;
/** To the one who wrote by a public name and waits for the answer. @param {string} name */
export const waitsWords = (name) => `You can write again once ${name} answers.`;
/** To the one who was written to by their public name and has not answered. @param {string} name */
export const byNameWords = (name) => `${name} found you by your public name and can't write again until you answer.`;

/** What is asked before things are deleted. @param {number} count @param {boolean} [conversation] the one thing is a conversation */
export function deleteWords(count, conversation = true) {
  if (count > 1) return { title: `Delete ${count} messages?`, body: 'Only your copies go.' };
  return { title: conversation ? 'Delete this conversation?' : 'Delete this message?', body: 'Only your copy goes.' };
}

/** @param {string} name */
export const blockWords = (name) => ({ title: `Block ${name}?`, body: "They can't write to you any more, and they aren't told." });

/** @param {string} from @param {string} date */
export const forwardedFrom = (from, date) => (date ? `From ${from}, ${date}` : `From ${from}`);

/** A reply's or a mention's line, after its writer's name (the words approved at 10:44 UTC on 2026-12-16). @param {string} kind @param {string} settlement */
export const noticeWords = (kind, settlement) => (kind === 'mention' ? `mentioned you on ${settlement}` : `replied to your comment on ${settlement}`);
