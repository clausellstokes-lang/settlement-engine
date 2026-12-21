/**
 * config/galleryCommentVotes.js: THE ONE SWITCH of a Gallery comment's up vote (GALLERY VISITOR 1, unit 2; the owner's words of
 * 2026-12-15, "comments get up votes as well" and "actually no downvote"; the twenty-first chair's X-5 point 2 (a)).
 *
 * OFF until the owner has applied `supabase/migrations/218_gallery_comment_votes.sql` by his own hands: while it is off no
 * comment draws an arrow or a count and no vote is read or written, so that nothing promises a vote that cannot be stored. It is
 * a constant of the code, not a flag of the flag registry, so that no address and no stored setting can turn it on before the
 * table stands. The owner turns it on by this one line, after the migration.
 */
export const GALLERY_COMMENT_VOTES_ON = false;
