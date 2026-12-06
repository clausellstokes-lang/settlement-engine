#!/usr/bin/env python3
"""Write manifest.tsv and rubric.tsv for the house bucket from specs.json, tells.jsonl and the inspector's scores
(the dict R below, made from the captures opened as images in view/ and view-tall/)."""
import json, os
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
specs = {s['n']: s for s in json.load(open(os.path.join(H, 'scripts', 'specs.json')))}
tells = {}
for l in open(os.path.join(H, 'tells.jsonl')):
    r = json.loads(l); tells[r['file']] = r

# says_first | primary_action | cta | hero | columns | content_width | ground | inks | accent | boxes | cards | imagery | density | genre | gate | trust | one_line
R = {
 1: ('what,free', 'Forge your first settlement', 2, 'illustration', 1, 'full', 'image', 3, 'action', '4-10', 'no', 80, 'low', 'heavy', 'none', 'none',
     'A dark painted hero with one gold button and "Free. No account needed", then a scroll-drawn film and sample dossier plates; the desktop page runs to about 10,900px while the phone page stops after the hero.'),
 2: ('what,free', 'Forge your first settlement', 2, 'illustration', 1, 'full', 'image', 3, 'action', '4-10', 'no', 80, 'low', 'heavy', 'none', 'none',
     'A signed-in free account gets the same first-visit landing, still offering to forge a first settlement, with no welcome-back or link to its saved town.'),
 3: ('what,free', 'Forge a town', 4, 'interactive', 1, 'medium', 'parchment', 3, 'action', '4-10', 'yes', 30, 'medium', 'light', 'none', 'none',
     'Create opens on a centred plate, "Most generators roll on a table. This one simulates.", with a size gauge showing only Town and three Founding Worlds cards below.'),
 4: ('what', 'Generate a', 3, 'interactive', 1, 'medium', 'parchment', 3, 'action', '4-10', 'yes', 20, 'medium', 'light', 'none', 'none',
     'Signed in, Create greets "Welcome back, Wanderer." over a six-station size gauge and two mode boxes (Basic, Advanced).'),
 5: ('what', 'Generate Draft', 2, 'interactive', 1, 'medium', 'parchment', 4, 'action', '4-10', 'no', 0, 'high', 'light', 'none', 'none',
     'Basic mode is a boxed chip grid of archetypes and three selects over a full-width gold "Generate Draft", with "Roughly 10 to 20 seconds" under it.'),
 6: ('what', 'Generate Draft', 3, 'interactive', 1, 'medium', 'parchment', 5, 'mixed', '10+', 'no', 0, 'high', 'light', 'upsell-inline', 'none',
     'Advanced mode stacks multicoloured priority sliders, disclosures and a navy Upgrade inside "Place in Region", ending in READY TO GENERATE chips that look like buttons.'),
 7: ('none', 'none', 0, 'illustration', 1, 'medium', 'image', 2, 'decoration', '1-3', 'no', 70, 'low', 'heavy', 'none', 'none',
     'The wait is a dark panel "Forging ..." with a monospace step list over a painted road map; the pending steps are too faint to read.'),
 8: ('what', 'Save to Library', 4, 'product-shot', 2, 'wide', 'parchment', 5, 'mixed', '10+', 'no', 10, 'high', 'light', 'upsell-inline', 'none',
     'CONTEXT ONLY: the dossier, with a "Sign in to unlock" pricing card shown to a signed-in free user and a navy "Unlock all exports".'),
 9: ('none', 'Open', 2, 'none', 1, 'wide', 'parchment', 4, 'action', '1-3', 'no', 0, 'medium', 'light', 'upsell-inline', 'none',
     'The Library is an eyebrow, title and italic subtitle over a quota bar, a navy Upgrade and a plain table with an outlined "Open" per row.'),
 10: ('what', 'Sign in', 4, 'none', 1, 'medium', 'parchment', 4, 'action', '4-10', 'yes', 10, 'medium', 'light', 'login-wall', 'none',
     'Signed out, the Library shows a surveyor note and the three samples again as full-width cards with square chips and a pale "Visit" link, the third way the site shows the same samples.'),
 11: ('none', 'none', 2, 'none', 2, 'full', 'parchment', 4, 'mixed', '4-10', 'no', 0, 'medium', 'light', 'none', 'none',
     'INCOMPLETE: the Realm toolbar renders but the terrain engine refuses to run over plain http, so the map body is an error line; an empty pale "Ask the Surveyor" tab sits at the left edge.'),
 12: ('what', 'none', 0, 'none', 3, 'wide', 'parchment', 3, 'decoration', '10+', 'yes', 70, 'low', 'heavy', 'none', 'none',
      'The Compendium is twelve dark painted tiles in a three-by-four grid, one of them a navy "My Custom Content / Available at launch".'),
 13: ('what', 'none', 0, 'none', 5, 'wide', 'parchment', 4, 'decoration', '10+', 'yes', 0, 'high', 'light', 'none', 'none',
      'The institutions section is 282 identical cards in a five-column grid with small capitals labels on each.'),
 14: ('what', 'none', 0, 'none', 1, 'wide', 'parchment', 6, 'status', '1-3', 'no', 0, 'high', 'light', 'none', 'none',
      'An entry link for "Village" lands on the Tiers & Routes table instead of an entry page, with tier names in five rainbow inks.'),
 15: ('none', 'See Cartographer', 2, 'none', 1, 'medium', 'parchment', 4, 'action', '1-3', 'no', 0, 'low', 'light', 'paywall', 'none',
      'The custom content gate is a lavender tinted box with an empty lavender circle, a light-blue Sign in and a navy See Cartographer.'),
 16: ('none', 'Add', 3, 'interactive', 1, 'wide', 'parchment', 5, 'mixed', '4-10', 'no', 0, 'medium', 'light', 'none', 'none',
      'The paid content studio mixes purple labels, a light-blue Add, grey tabs and at least four button styles on one screen.'),
 17: ('what', 'none', 1, 'none', 2, 'wide', 'parchment', 3, 'mixed', '1-3', 'no', 0, 'medium', 'light', 'none', 'none',
      'With no listings the gallery says 0 public settlements beside a sidebar of about forty filter chips that filter nothing.'),
 18: ('price,free', 'Available at launch', 4, 'text-only', 3, 'wide', 'parchment', 5, 'mixed', '10+', 'yes', 0, 'high', 'light', 'none', 'none',
      'Three tier columns (Wanderer free, Cartographer $5.99 marked MOST POPULAR, a light-blue Surveyor card) with every buy button reading "Available at launch".'),
 20: ('none', 'Email support', 1, 'none', 1, 'narrow', 'parchment', 3, 'action', '1-3', 'no', 0, 'low', 'light', 'none', 'none',
      'Arriving with no session, the success page says "We couldn\'t verify this dossier" with one Email support link, while the tab title says Purchase Complete.'),
 21: ('free', 'Continue with Discord', 4, 'none', 1, 'narrow', 'dark', 3, 'action', '4-10', 'no', 0, 'medium', 'light', 'none', 'none',
      'The auth modal has a dark "Welcome back" header, sign-in/register tabs, Discord, Google and an email link, and a "Running in local mode" note.'),
 22: ('none', 'Sign in', 3, 'illustration', 1, 'narrow', 'image', 3, 'action', '1-3', 'no', 60, 'low', 'heavy', 'none', 'none',
      'The sign-in page puts a card over a painting with a faint gold wordmark and offers no link to register; its inputs show no focus mark.'),
 23: ('none', 'Create account', 2, 'illustration', 1, 'narrow', 'image', 3, 'action', '1-3', 'no', 60, 'low', 'heavy', 'none', 'none',
      'The register page links back to sign-in only through a low-contrast gold "Sign in".'),
 24: ('none', 'Send reset link', 3, 'illustration', 1, 'narrow', 'image', 3, 'action', '1-3', 'no', 60, 'low', 'heavy', 'none', 'none',
      'The reset page carries two back links, "Back to sign in" and "Back to Sign In".'),
 25: ('none', 'none', 1, 'illustration', 1, 'narrow', 'image', 3, 'action', '1-3', 'no', 60, 'low', 'heavy', 'none', 'none',
      'Opened without a link, verify-email shows an error over the painting.'),
 26: ('none', 'none', 1, 'illustration', 1, 'narrow', 'image', 3, 'action', '1-3', 'no', 60, 'low', 'heavy', 'none', 'none',
      'The page heads "Email confirmed" and says underneath "We could not confirm this link".'),
 27: ('none', 'Set password', 1, 'illustration', 1, 'narrow', 'image', 3, 'action', '1-3', 'no', 60, 'low', 'heavy', 'none', 'none',
      'Without a recovery token the page still says "You are signed in through your recovery link".'),
 28: ('what', 'Upgrade', 4, 'interactive', 1, 'medium', 'parchment', 3, 'action', '4-10', 'no', 20, 'medium', 'light', 'upsell-inline', 'none',
      'The account menu lists Account, Messages, Manage subscription & credits and a navy Upgrade, but no Sign out.'),
 29: ('none', 'Save profile', 2, 'none', 2, 'medium', 'parchment', 4, 'action', '4-10', 'no', 0, 'medium', 'light', 'none', 'none',
      'The profile is a rounded white card with a side list of seven sections, an "AI model preference: Claude Opus 4.8" select for a free user, and Sign Out as a pink full-width bar.'),
 30: ('none', 'Export', 3, 'none', 2, 'medium', 'parchment', 4, 'mixed', '4-10', 'no', 0, 'high', 'light', 'none', 'none',
      'The data page says research sharing is "on by default" beside toggles drawn in the off position.'),
 31: ('price', 'Buy credits', 5, 'none', 2, 'medium', 'parchment', 6, 'mixed', '10+', 'yes', 0, 'high', 'light', 'none', 'none',
      'The paid subscription page uses green for the plan, purple for credits, a green-grey tile, navy packs and referral and redeem boxes: five colour meanings on one screen.'),
 32: ('none', 'none', 3, 'none', 2, 'wide', 'parchment', 4, 'status', '10+', 'yes', 0, 'high', 'none', 'none', 'none',
      'Admin is dense panels printing raw errors ("Cannot read properties of null (reading \'rpc\')") in local mode.'),
 33: ('none', 'none', 0, 'illustration', 1, 'narrow', 'image', 2, 'status', '0', 'no', 80, 'low', 'heavy', 'none', 'none',
      'A free account at /admin gets "NOT THIS ACCOUNT" on a red rule over a painting, with no way onward.'),
 34: ('what,who', 'none', 1, 'illustration', 1, 'medium', 'image', 4, 'decoration', '4-10', 'yes', 60, 'medium', 'heavy', 'none', 'none',
      'About opens with hero text over a painting of people at low contrast, then an engine-to-play loop diagram and covenant cards with gold left stripes.'),
 35: ('what', 'none', 5, 'text-only', 1, 'medium', 'dark', 4, 'decoration', '4-10', 'yes', 20, 'high', 'light', 'none', 'none',
      'The guide is titled "The Keeper\'s Handbook" (nav: Guide; tab: Practical Guide) and runs a five-box section nav, numbered gold circles and a painted progression infographic.'),
 36: ('none', 'none', 0, 'illustration', 1, 'narrow', 'dark', 3, 'decoration', '1-3', 'no', 40, 'low', 'heavy', 'none', 'none',
      'The Founders\' Hall is a dark slab of prose about thirty chairs with no roll or tally of seats shown.'),
 37: ('none', 'none', 0, 'illustration', 1, 'narrow', 'image', 3, 'decoration', '0', 'no', 70, 'low', 'heavy', 'none', 'none',
      'The First Hundred sets its text straight on a painting.'),
 38: ('none', 'none', 0, 'illustration', 1, 'medium', 'image', 4, 'status', '4-10', 'no', 60, 'medium', 'heavy', 'none', 'none',
      'The roadmap lists "A world that runs while you are away" as being built while Pricing already sells it.'),
 39: ('none', 'none', 0, 'illustration', 1, 'narrow', 'image', 3, 'links', '1-3', 'no', 50, 'medium', 'heavy', 'none', 'none',
      'Terms are marked "v2 · under review ... not yet reviewed legal text" and use browser-default blue links over a painted ground.'),
 40: ('none', 'none', 0, 'illustration', 1, 'narrow', 'image', 3, 'links', '1-3', 'no', 50, 'medium', 'heavy', 'none', 'none',
      'Privacy matches Terms: the under-review notice, default blue links, text over painting.'),
 41: ('none', 'none', 0, 'illustration', 1, 'narrow', 'image', 3, 'decoration', '0', 'no', 60, 'low', 'heavy', 'none', 'none',
      'The Portability Covenant is a short page of promises set over a painting.'),
 42: ('none', 'none', 0, 'illustration', 1, 'narrow', 'image', 3, 'decoration', '0', 'no', 60, 'low', 'heavy', 'none', 'none',
      'The Contradiction Bounty invites reports but never states the reward.'),
 43: ('none', 'none', 0, 'none', 1, 'medium', 'parchment', 3, 'none', '1-3', 'no', 0, 'low', 'light', 'none', 'none',
      'An empty DM Screen says there is nothing pinned and gives no link to the Library to pin something.'),
 44: ('what,free', 'Forge a town', 4, 'interactive', 1, 'medium', 'parchment', 3, 'action', '4-10', 'yes', 30, 'medium', 'light', 'none', 'none',
      'An unknown address silently becomes the Create page: no not-found notice appears at all.'),
 45: ('none', 'none', 0, 'none', 1, 'narrow', 'parchment', 3, 'none', '1-3', 'no', 0, 'medium', 'light', 'none', 'none',
      'The command palette is a centred list that offers "Account" to a signed-out visitor, and nothing on the site tells you Ctrl+K opens it.'),
 46: ('none', 'Send', 1, 'none', 1, 'narrow', 'parchment', 3, 'action', '1-3', 'no', 0, 'low', 'light', 'none', 'none',
      'Feedback opens from the footer only, as an email field, a textarea and a disabled Send.'),
 47: ('none', 'none', 0, 'none', 1, 'full', 'dark', 2, 'links', '1-3', 'no', 0, 'low', 'light', 'none', 'none',
      'The footer is one dark band of six links, a seal and "© 2026 SettlementForge · Simulated, not AI-generated.", pinned to the window bottom on desktop.'),
 48: ('none', 'Reload', 2, 'none', 1, 'medium', 'parchment', 3, 'status', '1-3', 'no', 0, 'low', 'none', 'none', 'none',
      'A failed page load shows a stock pink rounded alert, "This page couldn\'t be loaded", with Reload and Try again.'),
 49: ('none', 'none', 1, 'video', 1, 'full', 'image', 3, 'decoration', '1-3', 'no', 90, 'low', 'heavy', 'none', 'none',
      'Mid-scroll the landing is a scrubbed painted film with captions; the phone gets none of it.'),
 50: ('none', 'Reload', 4, 'none', 1, 'medium', 'parchment', 3, 'status', '1-3', 'no', 0, 'low', 'none', 'none', 'none',
      'A stale deploy shows a dark bottom bar ("SettlementForge was updated while this page was open") and the pink error box together: two prompts in two styles for one event.'),
 51: ('what', 'Forge your own', 2, 'none', 3, 'wide', 'parchment', 4, 'mixed', '10+', 'yes', 30, 'medium', 'light', 'none', 'community',
      'The live gallery is a three-column grid of identical cards with an unlabeled vote box and "1 votes".'),
 52: ('what', 'none', 3, 'illustration', 2, 'wide', 'parchment', 5, 'mixed', '10+', 'no', 30, 'high', 'light', 'none', 'community',
      'The public dossier frame has an image header card, reaction chips, an unlabeled "0" vote box and a comments column, and gives the population two ways ("2.4k" and "2,392 pop.").'),
 53: ('what', 'Open Tonight', 3, 'illustration', 2, 'wide', 'parchment', 5, 'mixed', '10+', 'no', 30, 'high', 'light', 'none', 'none',
      'The party link says "Shared with the players by A game master" but keeps the full site nav and Create chrome around the players\' page.'),
 55: ('what', 'none', 1, 'none', 4, 'wide', 'parchment', 4, 'mixed', '4-10', 'yes', 30, 'medium', 'light', 'none', 'community',
      'A gallery hub ("Settlements at War") switches to four columns, another header and a "← Full gallery" back link where the dossier says "Back to gallery".'),
}
PHONE = {  # phone overrides: phone value, and one_line replacement where the phone differs
 1: ('single-column-stack', 'At 390 the landing is the hero alone (1,125px): no film, no road, no samples.'),
 2: ('single-column-stack', None), 49: ('single-column-stack', 'At 390 there is no film to scrub: the capture shows the hero only.'),
 4: ('broken', 'At 390 the six-station gauge wraps City and Metropolis onto a second row.'),
 11: ('single-column-stack', 'At 390 the Realm is a signpost painting and a notice with no action or link.'),
 12: ('shrink', 'At 390 the Compendium keeps three columns of tiles, shrunk.'),
 13: ('single-column-stack', None),
 15: ('single-column-stack', 'At 390 the gate says "Author custom content on desktop".'),
 32: ('broken', 'At 390 admin says it "works best on desktop" and the Surveyor tab overlaps the text.'),
 47: ('broken', 'At 390 the footer wraps and leaves a dangling "|" at a line end.'),
}
def phone_nav(n):
    return ('top-bar,bottom-bar', 5)
rub_cols = 'file site page_type width auth_state says_first primary_action cta_first_screen nav_model nav_items search hero columns content_width type_families type_sizes display_face ground inks accent_meaning boxes cards imagery_share density genre_dress gate ads trust footer phone one_line'.split()
man = ['file\turl\tsite\tpage_type\twidth\tauth_state\tnote']
rub = ['\t'.join(rub_cols)]
files = sorted(f for f in os.listdir(H) if f.endswith('.png'))
for f in files:
    n = int(f[:2]); w = int(f.split('-')[-1][:-4]); s = specs[n]
    auth = 'signed-in' if s.get('auth') else 'public'
    base = 'http://localhost:4181' if s.get('server') == 'configured' else 'http://localhost:4180'
    note = s.get('note', '')
    if s.get('auth'): note += f" (mock {s['auth']} account)"
    if s.get('server') == 'configured': note += '; Supabase answers stubbed by my script'
    if n == 11: note += '; incomplete: terrain engine refuses http'
    if n == 8: note += '; not scored in the census'
    man.append('\t'.join([f, base + s['path'], 'house', s['type'], str(w), auth, note]))
    (sf, pa, cta, hero, cols, cw, gr, inks, acc, box, cards, img, den, genre, gate, trust, one) = R[n]
    t = tells.get(f)
    fams = t['d']['fontFamilyCount'] if t else 3
    sizes = min(6, t['d']['fontSizeCount']) if t else 6
    if w == 390:
        nav, items = phone_nav(n); ph, one2 = PHONE.get(n, ('single-column-stack', None)); one = one2 or one
        cols = 1 if n not in (12,) else 3
        cw = 'full'
    else:
        nav, items, ph = 'top-bar', 6, 'n/a'
    if n in (21, 45, 46): nav = nav  # modal over the page
    search = 'present' if n in (17, 51, 55, 13, 45) else 'none'
    if n == 45: search = 'prominent'
    footer = 'minimal'
    disp = 'serif'
    rub.append('\t'.join(map(str, [f, 'house', s['type'], w, auth, sf, pa, cta, nav, items, search, hero, cols, cw, fams, sizes, disp, gr, inks, acc, box, cards, img, den, genre, gate, 'none', trust, footer, ph, one])))
open(os.path.join(H, 'manifest.tsv'), 'w').write('\n'.join(man) + '\n')
open(os.path.join(H, 'rubric.tsv'), 'w').write('\n'.join(rub) + '\n')
print(len(man) - 1, len(rub) - 1)
