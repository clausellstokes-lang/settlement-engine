#!/usr/bin/env python3
# PAGE-TRUTH 128b (2026-11-30, PAGE-TRUTH 2): pt-128b-apply.py <tree root>
# Applies the 26 accepted rewordings (INBOX-128b-WORDING.md; the chair's 128b-1, 08:10 UTC: T1-T12 and F1-F14 accepted,
# F3 and F13 AMENDED) to src/data/traditionProse.js and src/domain/events/factionResponses.js under <tree root>, as each
# line is written in its source (the same file's quoting). Every old text must occur exactly once; nothing else moves.
import sys

ROOT = sys.argv[1]
T = 'src/data/traditionProse.js'
F = 'src/domain/events/factionResponses.js'
ROWS = [
    # TRAD_HOOKS: the party clause deleted, the rest of the line stands
    (T, 'T1', "${x.name} failed badly this year, and the townsfolk are looking for someone to blame; a party could point that anger somewhere, or calm it.",
        "${x.name} failed badly this year, and the townsfolk are looking for someone to blame."),
    (T, 'T2', "The failure of ${x.name} has soured the mood in ${x.town}; muttered blame is hardening into sides, and a clever party could tip it either way.",
        "The failure of ${x.name} has soured the mood in ${x.town}; muttered blame is hardening into sides."),
    (T, 'T3', "${x.name} came apart this year. Someone profited from the disgrace, or arranged it. The party may be the ones to find out who.",
        "${x.name} came apart this year. Someone profited from the disgrace, or arranged it."),
    (T, 'T4', "${x.town} set aside ${x.name} this year, and the older folk call it an ill omen: a rumour a party could confirm, dispel, or exploit.",
        "${x.town} set aside ${x.name} this year, and the older folk call it an ill omen."),
    (T, 'T5', "The setting-aside of ${x.name} has emboldened those who always resented it and alarmed those who need it kept. The party is caught between them.",
        "The setting-aside of ${x.name} has emboldened those who always resented it and alarmed those who need it kept."),
    (T, 'T6', "${x.name} was a triumph this year, and ${x.town} is thick with visitors, coin, and the cut-purses who follow both: the party arrives at the height of it.",
        "${x.name} was a triumph this year, and ${x.town} is thick with visitors, coin, and the cut-purses who follow both."),
    (T, 'T7', "The triumph of ${x.name} has made ${x.town} the envy of its neighbours; someone means to spoil it, and the party may be the only ones who notice in time.",
        "The triumph of ${x.name} has made ${x.town} the envy of its neighbours; someone means to spoil it."),
    (T, 'T8', "${x.name} was traded away under the overlord and now survives only in secret; the party may be asked to help keep it or to stamp it out.",
        "${x.name} was traded away under the overlord and now survives only in secret."),
    (T, 'T9', "The banned rite of ${x.name} is still kept behind closed doors in ${x.town}, and word of it has reached the wrong ears. The party arrives as the net tightens.",
        "The banned rite of ${x.name} is still kept behind closed doors in ${x.town}, and word of it has reached the wrong ears."),
    (T, 'T10', "${x.name} has returned to ${x.town} now the overlord is gone, but the first free keeping stirs up who collaborated and who resisted. The party is in the middle of it.",
        "${x.name} has returned to ${x.town} now the overlord is gone, but the first free keeping stirs up who collaborated and who resisted."),
    (T, 'T11', "${x.name}, brought by newcomers, has taken root in ${x.town}, and it chafes against the older custom; the party may be asked to broker, or to take a side.",
        "${x.name}, brought by newcomers, has taken root in ${x.town}, and it chafes against the older custom."),
    (T, 'T12', "The settlers' rite of ${x.name} has grown too large for the old families of ${x.town} to ignore, and the friction is turning into something a party could be hired over.",
        "The settlers' rite of ${x.name} has grown too large for the old families of ${x.town} to ignore."),
    # factionResponses hookSeeds: where the party is the object, the act becomes the town's own
    (F, 'F1', "A junior factor approaches the party with a fast-money proposition involving 'reorganized' goods.",
        "A junior factor is offering a fast-money proposition involving 'reorganized' goods."),
    (F, 'F2', "A young acolyte begs the party to escort relief carts past hostile checkpoints.",
        "A young acolyte is begging for someone to escort relief carts past hostile checkpoints."),
    (F, 'F3', "A cleric quietly approaches the party with evidence of similar corruption inside the temple itself.",
        "A cleric is quietly offering evidence of similar corruption inside the temple itself."),  # AMENDED by the chair
    (F, 'F4', "A captain offers the party gold to identify whoever set the fire: accuracy not strictly required.",
        "A captain is offering gold to whoever identifies the one who set the fire: accuracy not strictly required."),
    (F, 'F5', "A rookie watch member begs the party for help. They have evidence pointing higher up than anyone wants to look.",
        "A rookie watch member is begging for help. They have evidence pointing higher up than anyone wants to look."),
    (F, 'F6', "A wrongly-accused merchant offers the party a fortune to clear their name before the watch makes the charge stick.",
        "A wrongly-accused merchant is offering a fortune to whoever clears their name before the watch makes the charge stick."),
    (F, 'F7', "A refugee family offers the party shelter in exchange for help getting past the watch checkpoint.",
        "A refugee family is offering shelter in exchange for help getting past the watch checkpoint."),
    (F, 'F8', "The captain offers the party a contract: track the raiders to their hideout.",
        "The captain is offering a contract: track the raiders to their hideout."),
    (F, 'F9', "A senior officer asks the party to look into the new captain\\'s background.",
        "A senior officer wants the new captain\\'s background looked into."),
    (F, 'F10', "A shop owner who used to be untouchable approaches the party: they\\'ll pay anything for protection.",
        "A shop owner who used to be untouchable will pay anything for protection."),
    (F, 'F11', "A cell leader offers the party a cut to silence a witness who saw too much during the granary fire.",
        "A cell leader is offering a cut to whoever silences a witness who saw too much during the granary fire."),
    (F, 'F12', "A guild fixer offers the party impossible coin to escort a caravan along the secret route.",
        "A guild fixer is offering impossible coin for someone to escort a caravan along the secret route."),
    (F, 'F13', "A guild contact wants the party to make sure a specific candidate becomes the next watch captain.",
        "A guild contact is looking for someone to make sure a specific candidate becomes the next watch captain."),  # AMENDED by the chair
    (F, 'F14', "A refugee elder asks the party to help free a young relative from the guild\\'s grip.",
        "A refugee elder is looking for help to free a young relative from the guild\\'s grip."),
]

texts = {}
for path in (T, F):
    with open(f'{ROOT}/{path}', encoding='utf-8') as fh:
        texts[path] = fh.read()
for path, tag, old, new in ROWS:
    n = texts[path].count(old)
    if n != 1:
        sys.exit(f'{tag}: the old text occurs {n} times in {path} (expected exactly one); nothing written')
    texts[path] = texts[path].replace(old, new)
for path in (T, F):
    with open(f'{ROOT}/{path}', 'w', encoding='utf-8') as fh:
        fh.write(texts[path])
print(f'applied {len(ROWS)} rows under {ROOT}')
