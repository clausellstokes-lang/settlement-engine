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
  noOne: "No one found. Check the spelling. Some people do not take messages.",
  sentSaid: 'Sent.',
  reportedSaid: 'Reported. Staff can read this message.',
  gone: 'The forwarded message is gone: its writer closed their account.',
  whoName: 'Who can write to you', anyone: 'Anyone', id: 'People with my account ID', nobody: 'No one',
  idLine: 'Only people who have your account ID can start a conversation with you.',
  nobodyLine: "No one can find you or write to you, and you cannot write to anyone. SettlementForge can still write to you.",
  yourId: 'Your account ID', copy: 'Copy', copied: 'Copied',
  blockedPeople: 'Blocked',
  openTicket: 'See your tickets',
  reason: 'Reason', notes: 'Notes', sendReport: 'Send report',
  leaveTitle: 'Leave this page?', leaveBody: 'Your message is not sent and will be lost.', keep: 'Keep writing', discard: 'Discard message',
});

export const EMPTY_WORDS = Object.freeze({
  inbox: 'No messages. What people and SettlementForge write to you, and replies to your comments, appear here.',
  sent: 'No sent messages.',
  archive: 'Nothing archived.',
});

const REFUSED = Object.freeze({
  mail_off: "“Who can write to you” is set to “No one”, so you cannot write either. Change it at the foot of Messages.",
  mail_wait: "You have already written to this person. You can write again once they answer.",
  mail_closed: "This person cannot receive messages right now.",
  mail_not_found: MAIL_WORDS.noOne,
  mail_limit_new: "Your message was not sent: 10 new people in 24 hours is the limit. Try again later.",
  mail_limit: 'Your message was not sent: too many this hour. Try again later.',
  mail_limit_find: 'Too many searches this hour. Try again later.',
  mail_limit_report: 'The report was not sent: too many this hour. Try again later.',
  mail_body: 'Write a message of 5,000 characters or fewer.',
  mail_subject: 'Write a subject of 80 characters or fewer.',
  mail_words: "That wording cannot be sent. If this is wrong, write to Support.",
  mail_gone: 'This conversation is gone, so nothing was sent.',
  mail_forward: 'The message you are forwarding is gone, so nothing was sent.',
  mail_paused: 'Your message was not sent: your private messages are paused. Your ticket is under “Support”.',
});

/**
 * The page's line for a refusal, by its code; a code it does not know says `other` (a message not sent, unless the act was another).
 * @param {string|null|undefined} code @param {string} [other]
 */
export function refusalWords(code, other = "Your message was not sent. Try again.") {
  return (code && Object.hasOwn(REFUSED, code)) ? REFUSED[/** @type {keyof typeof REFUSED} */ (code)] : other;
}

/** The line of each choice of who can write. @param {'anyone'|'id'|'nobody'} from @param {string} name one's own public name */
export function whoLine(from, name) {
  if (from === 'anyone') return `People can find you by your public name, ${name}, or by your account ID.`;
  return from === 'id' ? MAIL_WORDS.idLine : MAIL_WORDS.nobodyLine;
}

/** While one's messages are paused: the number of the ticket that decides. @param {string} ticket */
export const pausedWords = (ticket) => `You cannot send private messages until your ticket ${ticket} is resolved.`;
/** In a conversation with a person one has blocked, where "Reply" would stand. @param {string} name */
export const blockedWords = (name) => `You blocked ${name}. To write again, unblock them at the foot of Messages.`;
/** To the one who wrote by a public name and waits for the answer. @param {string} name */
export const waitsWords = (name) => `You can write again once ${name} answers.`;
/** To the one who was written to by their public name and has not answered. @param {string} name */
export const byNameWords = (name) => `${name} found you by your public name and cannot write again until you answer.`;

/** What is asked before things are deleted. @param {number} count @param {boolean|'some'} [conversation] the things are conversations: all, none or some of them */
export function deleteWords(count, conversation = true) {
  if (count > 1) {
    const title = conversation === 'some' ? `Delete the ${count} you selected?` : conversation ? `Delete ${count} conversations?` : `Delete ${count} messages?`;
    return { title, body: 'Only your copies go.' };
  }
  return { title: conversation ? 'Delete this conversation?' : 'Delete this message?', body: 'Only your copy goes.' };
}

/** @param {string} name */
export const blockWords = (name) => ({ title: `Block ${name}?`, body: "Neither of you can write to the other, and they are not told." });

/** @param {string} from @param {string} date */
export const forwardedFrom = (from, date) => (date ? `From ${from}, ${date}` : `From ${from}`);

/** A reply's or a mention's line, after its writer's name (the words approved at 10:44 UTC on 2026-12-16). @param {string} kind @param {string} settlement */
export const noticeWords = (kind, settlement) => (kind === 'mention' ? `mentioned you on ${settlement}` : `replied to your comment on ${settlement}`);
