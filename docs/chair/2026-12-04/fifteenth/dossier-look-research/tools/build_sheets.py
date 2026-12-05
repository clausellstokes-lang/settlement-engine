#!/usr/bin/env python3
"""build_sheets.py: compose the owner's before/after sheets from pairs/before and pairs/after."""
import json, subprocess, sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
B, A, S = 'pairs/before', 'pairs/after', 'pairs/owner'
os.makedirs(S, exist_ok=True)
notes = json.load(open(f'{A}/_notes.json'))

def seg(name):
    """(main_y0, main_y1, tail_y0) in capture px for a sample capture."""
    d = notes[name]; r = d['notes']; h = d['h']
    top_end = r[0][1]; i = 1
    while i < len(r) and r[i][0] - top_end < 200:
        top_end = r[i][1]; i += 1
    nxt = r[i][0] if i < len(r) else h
    return top_end + 14, nxt - 10, (nxt if i < len(r) else None)

def today(town, aud, tab, w):
    if aud == 'owner':
        p = f'pairs/today/live-{town}-{tab}-{w}.png'
    else:
        p = f'{B}/{town}-{aud}-{w}/{town}-{aud}-{tab}-{w}.png'
    im = Image.open(p)
    if w == 1440 and aud == 'owner':
        return f'{p}::{{cap}}::220,230,2440,{im.height-230}'
    return f'{p}::{{cap}}::0,0,{im.width},{im.height}'

def sample(sid, w):
    name = f'{sid}-{w}.png'; y0, y1, _ = seg(name)
    if w == 1440:
        return f'{A}/{name}::{{cap}}::320,{y0},2240,{y1-y0}'
    return f'{A}/{name}::{{cap}}::0,{y0},780,{y1-y0}'

def sheet(out, title, cols, colw, maxh):
    args = ['python3', 'tools/pairsheet.py', '--out', f'{S}/{out}', '--title', title, '--col-width', str(colw), '--max-height', str(maxh)]
    for spec, cap in cols:
        args += ['--col', spec.replace('{cap}', cap)]
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL)
    print(out, Image.open(f'{S}/{out}').size)

def tail(out, sid, w, scale):
    name = f'{sid}-{w}.png'; _, _, t = seg(name)
    im = Image.open(f'{A}/{name}')
    c = im.crop((320 if w == 1440 else 0, t - 6, 2560 if w == 1440 else 780, im.height))
    c = c.resize((int(c.width*scale), int(c.height*scale)), Image.LANCZOS)
    c.save(f'{S}/{out}'); print(out, c.size)

D = 1050; H = 3000
sheet('01-overview-city-desktop.png', 'Overview, the city, desktop: today (left) and the sample (right)',
      [(today('city','owner','overview',1440),'TODAY'), (sample('look-overview-city',1440),'SAMPLE')], D, H)
tail('02-choices-head-rating-case.png', 'look-overview-city', 1440, 0.7)
sheet('03a-institutions-city-desktop.png', 'Institutions, the city, desktop: today (left) and the sample (right, form B)',
      [(today('city','owner','institutions',1440),'TODAY'), (sample('look-institutions-city-b',1440),'SAMPLE')], D, H)
def closeup(sid):
    name = f'{sid}-1440.png'; y0, _, _ = seg(name)
    return f'{A}/{name}::{{cap}}::320,{y0},1500,1500'
sheet('03b-choice-accents.png', 'Your choice: the coloured accents, in three forms (the same houses)',
      [(closeup('look-institutions-city-a'),'A: every stripe kept, as today'), (closeup('look-institutions-city-b'),'B: the kind as a margin word, no stripe'),
       (closeup('look-institutions-city-c'),'C: a stripe only for a status, with its key')], 900, 1300)
sheet('04-economics-city-desktop-yours.png', 'Economics, the city, desktop, your page: today (left) and the sample (right)',
      [(today('city','owner','economics',1440),'TODAY'), (sample('look-economics-city',1440),'SAMPLE')], D, 3400)
sheet('05-economics-city-desktop-players.png', 'Economics, the city, desktop, the players\' page: today (left) and the sample (right)',
      [(today('city','players','economics',1440),'TODAY'), (sample('look-economics-players-city',1440),'SAMPLE')], D, 3400)
tail('06-choices-economics-words.png', 'look-economics-city', 1440, 0.7)
sheet('07-history-city-desktop.png', 'History, the city, desktop: today (left) and the sample (right)',
      [(today('city','owner','history',1440),'TODAY'), (sample('look-history-city',1440),'SAMPLE')], D, H)
sheet('08-people-city-desktop.png', 'People, the city, desktop: today (left) and the sample (right)',
      [(today('city','owner','npcs',1440),'TODAY'), (sample('look-people-city',1440),'SAMPLE')], D, H)
sheet('09-notes-city-desktop.png', 'Notes, the city, desktop: today\'s three note tabs, then the sample',
      [(today('city','owner','dm_notes',1440),'TODAY  DM Notes'), (today('city','owner','ai_notes',1440),'TODAY  AI Notes'),
       (today('city','owner','chronicle',1440),'TODAY  Chronicle'), (sample('look-notes-city',1440),'SAMPLE  the three in turn')], 760, 2200)
P = 540
sheet('10-phone-city-overview-institutions.png', 'On a phone, the city: Overview and Institutions, today and the sample',
      [(today('city','owner','overview',390),'TODAY  Overview'), (sample('look-overview-city',390),'SAMPLE  Overview'),
       (today('city','owner','institutions',390),'TODAY  Institutions'), (sample('look-institutions-city-b',390),'SAMPLE  Institutions (form B)')], P, 3200)
sheet('11-phone-city-economics-people.png', 'On a phone, the city: Economics and People, today and the sample',
      [(today('city','owner','economics',390),'TODAY  Economics'), (sample('look-economics-city',390),'SAMPLE  Economics'),
       (today('city','owner','npcs',390),'TODAY  People'), (sample('look-people-city',390),'SAMPLE  People')], P, 3200)
sheet('12-thorp-desktop-overview-institutions.png', 'The small town (a thorp), desktop: Overview and Institutions, today and the sample',
      [(today('thorp','owner','overview',1440),'TODAY  Overview'), (sample('look-overview-thorp',1440),'SAMPLE  Overview'),
       (today('thorp','owner','institutions',1440),'TODAY  Institutions'), (sample('look-institutions-thorp-b',1440),'SAMPLE  Institutions (form B)')], 800, 2600)
sheet('13-thorp-desktop-economics-history.png', 'The small town (a thorp), desktop: Economics and History, today and the sample',
      [(today('thorp','owner','economics',1440),'TODAY  Economics'), (sample('look-economics-thorp',1440),'SAMPLE  Economics'),
       (today('thorp','owner','history',1440),'TODAY  History'), (sample('look-history-thorp',1440),'SAMPLE  History')], 800, 2600)
