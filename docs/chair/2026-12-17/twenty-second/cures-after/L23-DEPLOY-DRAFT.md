HEAD LINE (replaces only the filename): **Current migration head: `224_gallery_from_the_maker.sql`**

ENTRIES (after 217's paragraph, before "Read these preambles"):

`218` to `224` are authored, never applied by a builder: the owner applies each by his own hands.

`218_gallery_comment_votes.sql` (GALLERY VISITOR 1, unit 2) adds one up vote on a live Gallery comment, given and taken
back by a signed-in reader through one function that re-checks sign-in and account status under its own rate key. The
read gives each live comment's count and whether the caller voted, and names no voter. There is no down vote. Additive.
Push it after 125, 169 and 172; until it is pushed the client's switch `GALLERY_COMMENT_VOTES_ON` stays off.

`219_gallery_reaction_one_pick.sql` (GALLERY VISITOR 1, unit (48)) makes "Readers say" one pick per signed-in account per
settlement: another phrase moves the pick, the same phrase takes it off, and the settlement's maker cannot pick on it.
Where an account holds several rows on one settlement, its newest is kept and the rest removed (its rollback does not
restore them). Push it after 145, 125 and 213, before the deploy.

`220_gallery_maker_identity.sql` (GALLERY VISITOR 1, units (52) and (53)) re-creates `get_gallery_dossier` with one more
column, `maker_name`: the maker's public name only when the maker opted in to a public identity, else null. Its grants
stand as 204 left them; nothing else is served or changed.

`221_gallery_comment_replies.sql` (COMMUNITY REPLIES 1) adds one level of replies to a live Gallery comment, written under
the same gates as a comment; @names that make a notice only for an account that may be named on that settlement; notices
read, marked read and cleared only by their own account, through functions alone; the maker's one pin; and comments
paged 20 at a time. Additive. Push it after 220, and after 125, 169, 172, 195 and 218.

`222_share_one_way.sql` (SHARE MODEL 1) shares a saved settlement one way at a time: Public, a private link, or not shared,
never two at once. A private link made Public is parked and comes back when the settlement is made a private link again.
No switch deletes anything of the community, and nothing of it is served or written while the settlement is not Public.
It adds the Summary (160 characters) beside the Description (4,000 visible characters), each limit held on every write.
Push it after 220 and 221; its rollback is by hand, in the file's order.

`223_gallery_maker_picture.sql` (GALLERY VISITOR 1, unit (54)) adds `profiles.avatar_key`, a random key per profile that
no user can write, keys the avatars bucket's four rules to the caller's own key, and re-creates `get_gallery_dossier` with
one more column, `maker_avatar`, served only when the maker opted in and the picture is the maker's own upload. It grants
nothing new. Push it with or after 222.

`224_gallery_from_the_maker.sql` (GALLERY VISITOR 1) adds `list_gallery_from_maker`: the maker's other settlements listed in
the Gallery, 20 a page, most liked and viewed first, each only while listed and in good standing. It serves no maker name
and no field the older read does not serve; its execute grant is the older read's. Push it after 223.
