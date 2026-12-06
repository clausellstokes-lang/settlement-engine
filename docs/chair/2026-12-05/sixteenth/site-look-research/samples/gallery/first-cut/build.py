# build.py: writes the new side's fragments into the sample folder. Every word is accounted for in WORDS.md.
import os
D = '/tmp/claude-0/s/272501939186/scratchpad/samples/gallery'

GROUPS = [  # heading, values (Create's names where Create names the same value; source in WORDS.md)
  ('Settlement', ['Thorpe', 'Hamlet', 'Village', 'Town', 'City', 'Metropolis']),
  ('Terrain', ['Plains / Farmland', 'Forest / Woodland', 'Rolling Hills', 'River Valley', 'Coastal', 'Mountain', 'Desert / Arid']),
  ('Cultural tradition', ['Germanic-inspired', 'Latin-inspired', 'Celtic-inspired', 'Arabic-inspired', 'Norse-inspired', 'Slavic-inspired',
                          'East-Asian-inspired', 'Mesoamerican-inspired', 'South-Asian-inspired', 'Steppe-inspired', 'Greek-inspired']),
  ('Magic', ['None', 'Low', 'Medium', 'High']),
  ('Prosperity', ['Struggling', 'Poor', 'Moderate', 'Comfortable', 'Prosperous', 'Wealthy']),
  ('Surface', ['Importable', 'Has patron deity', 'Has image', 'Has comments', 'Curated only', 'Featured only']),
]

def filters(checked=(), open_=(), idp=''):
  out = ['<div class="sg-filters">']
  for h, vals in GROUPS:
    out.append(f'<details{" open" if h in open_ else ""}><summary>{h}</summary><ul>')
    for v in vals:
      c = ' checked' if v in checked else ''
      out.append(f'<li><label><input type="checkbox"{c}> {v}</label></li>')
    out.append('</ul></details>')
  out.append('</div>')
  return '\n'.join(out)

PHF = {}
def PH(checked):
  PHF['c'] = checked
  return ''
def head():
  return '''<div class="gx-headrow">
  <header class="sg-head"><h1>Gallery</h1>
  <p class="sg-deck">Settlements other DMs have shared. Browse for inspiration; click a tile to read the full dossier.</p></header>
  <p class="sg-actions"><a class="sg-btn sg-btn--main" href="/create">Forge your own</a></p>
</div>
<nav class="gx-tabs" aria-label="Gallery"><a href="/gallery" aria-current="page">Settlements</a><a href="/gallery?tab=maps">Maps</a><a href="/gallery?tab=campaigns">Campaigns</a></nav>
<div class="gx-find" role="search">
  <div class="sg-field"><label class="sg-vh" for="gx-q">Search settlements</label><input class="gx-input" id="gx-q" type="search" placeholder="Search settlements"></div>
  <div class="sg-field"><label class="sg-vh" for="gx-sort">Sort settlements</label><select id="gx-sort"><option>Most relevant</option><option>Most alive</option><option>Top voted</option><option>Most viewed</option><option>Most discussed</option><option>Newest</option><option>Recently updated</option><option>Population: high to low</option><option>Population: low to high</option><option>A-Z</option></select></div>
  <details class="gx-phonefilters"><summary class="sg-btn sg-btn--plain">Filters</summary>PHONEFILTERS</details>
</div>'''

def browse(results, checked=(), open_=()):
  return PH(checked) + f'''<div class="gx-browse">
<aside class="gx-side" aria-label="Filters">{filters(checked, open_)}</aside>
<div class="gx-results">{results}</div>
</div>'''

def card(name, slug, tier, scene, meta, tags, maker, votes, views, comments):
  by = f'<p class="gx-line">by {maker}</p>' if maker else ''
  return f'''<li class="sg-card gx-card">
<img src="/backgrounds/landing/{scene}-1400.jpg" alt="A painting of a typical {tier}, not of {name} itself.">
<div class="gx-card-body">
<h3><a href="/gallery/{slug}">{name}</a></h3>
<p class="sg-card-meta">{meta}</p>
<p class="gx-line">{tags}</p>
{by}
<p class="gx-line gx-foot"><span>{votes} votes, {views} views, {comments} comments</span><a href="#share">Share</a></p>
</div></li>'''

listed = browse(
  '<p class="sg-applied"><span>Filters: Town</span><button type="button" class="sg-linkbtn">Clear all</button></p>'
  '<p class="gx-count">2 public settlements</p><ul class="sg-cards">'
  + card('Dunham', 'dunham', 'town', 'village', 'Town · River Valley', 'Merchant Council, Low Magic, River Fish', 'QuietCartographer418', 0, 12, 0)
  + card('Mossgate', 'mossgate', 'town', 'village', 'Town · Coastal', 'Coastal trade, Merchant guilds, Religious authority', '', 2, 36, 0)
  + '</ul>', checked=('Town',), open_=('Settlement',))

def fw(name, tier, scene, meta, teaser):
  return f'''<li class="sg-card gx-card">
<img src="/backgrounds/landing/{scene}-1400.jpg" alt="A {tier} of the kind {name} is">
<div class="gx-card-body"><h3>{name}</h3><p class="sg-card-meta">{meta}</p><p>{teaser}</p>
<p class="gx-line gx-foot"><a href="/create">Visit {name}</a></p></div></li>'''

empty = browse(
  '<p class="sg-notice">No public dossiers yet.</p>'
  '<section class="gx-fw" aria-labelledby="gx-fw-h" style="margin-top:32px"><h2 id="gx-fw-h">Founding Worlds</h2>'
  '<div class="sg-prose"><p>Start somewhere already alive. Fork one of these curated settlements into your own draft: no two the same, all deterministic from their seed.</p></div>'
  '<ul class="sg-cards gx-cards3">'
  + fw('Cnocby', 'village', 'village', 'Village · Mountain', 'A mountain village on a through road, where the good timber has been cut faster than it can grow back, and the farms, the common grazing and the mill keep the place.')
  + fw('Mossgate', 'town', 'village', 'Town · Coastal', 'A harbour town with docks and a harbour master, where the merchant guilds and the religious authorities both hold power.')
  + fw('Black Crag', 'city', 'city', 'City · Mountain', 'A mountain city built on iron, where the merchant guilds hold power and the mines now give up too little ore.')
  + '</ul></section>')

def w(name, body):
  open(os.path.join(D, name), 'w').write(f'<!-- {name}: sample 5, the new side. Private working material. -->\n<div class="sg-sheet">\n{body}\n</div>\n')

w('gallery-new.html', (head() + '\n' + listed).replace('PHONEFILTERS', filters(('Town',), ())))
w('gallery-empty-new.html', (head() + '\n' + empty).replace('PHONEFILTERS', filters((), ())))

def frame(maker):
  shared = f'Nov 1, 2026 by {maker}' if maker else 'Nov 1, 2026'
  return f'''<p class="gx-back"><a href="/gallery">Back to gallery</a></p>
<div class="gx-top">
  <figure class="sg-plate gx-pic"><div class="sg-plate-ring"><img src="/backgrounds/landing/village-1400.jpg" alt="A painting of a typical town, not of Dunham itself."></div></figure>
  <div>
    <h1>Dunham</h1>
    <dl class="sg-fields">
      <div><dt>Settlement</dt><dd>Town</dd></div>
      <div><dt>Population</dt><dd>2,392</dd></div>
      <div><dt>Terrain</dt><dd>River Valley</dd></div>
      <div><dt>Shared</dt><dd>{shared}</dd></div>
    </dl>
    <p class="sg-actions"><a class="sg-btn sg-btn--main" href="/create">Forge your own</a><button type="button" class="sg-btn sg-btn--plain">Upvote</button><button type="button" class="sg-btn sg-btn--plain">Share</button><button type="button" class="sg-btn sg-btn--plain">Report</button></p>
    <p class="gx-line gx-figs">0 votes, 12 views</p>
    <p class="gx-react"><button type="button" class="sg-btn sg-btn--plain">A world worth walking</button><button type="button" class="sg-btn sg-btn--plain">Finely wrought</button><button type="button" class="sg-btn sg-btn--plain">Steeped in history</button><button type="button" class="sg-btn sg-btn--plain">I'd run a campaign here</button><button type="button" class="sg-btn sg-btn--plain">The map speaks</button><button type="button" class="sg-btn sg-btn--plain">True to life</button></p>
  </div>
</div>
</div>
<div class="gx-dwrap"><div id="gx-dossier"></div></div>
<div class="sg-sheet"><section class="gx-comments" aria-labelledby="gx-c"><h2 id="gx-c">Comments</h2>
<p>Sign in to comment. Anyone can read the discussion.</p><p>No comments yet.</p></section>'''

w('frame-new.html', frame('QuietCartographer418'))
w('frame-noname-new.html', frame(''))

def players(plain, maker='QuietCartographer418'):
  kicker = '<p class="sg-kicker"><a href="/">SettlementForge</a></p>' if plain else ''
  line = f'Shared with the players by {maker}. ' if maker else 'Shared with the players. '
  foot = ('<p class="sg-actions gx-endrow"><a class="sg-btn sg-btn--main" href="/create">Forge your own</a><button type="button" class="sg-btn sg-btn--plain">Report</button></p>'
          if plain else '<p class="sg-actions gx-endrow"><button type="button" class="sg-btn sg-btn--plain">Report</button></p>')
  return f'''<header class="sg-head">{kicker}<h1>Dunham</h1></header>
<div class="sg-prose"><p>{line}This link is private; the town is not listed in the gallery through it.</p></div>
</div>
<div class="gx-dwrap"><div id="gx-dossier"></div></div>
<div class="sg-sheet">{foot}'''

w('players-new.html', players(False))
w('players-plain-new.html', players(True))

def notice(body):
  return f'''<div class="sg-notice gx-notice" role="status"><p class="sg-label gx-rubric">No such page</p><p>{body}</p>
<p class="sg-actions"><button type="button" class="sg-btn sg-btn--plain">Close</button></p></div>'''
open(os.path.join(D, 'notice-new.html'), 'w').write('<!-- notice-new.html: the notice already in source (copy/en.js 550-553), set in the grammar\'s notice -->\n<div class="sg-sheet sg-sheet--reading">\n' + notice('There is no page at /no-such-page, so this is the Create page instead. The address may be mistyped, or the link that sent you here may have gone stale.') + '\n</div>\n')
open(os.path.join(D, 'notice-road-new.html'), 'w').write('<!-- notice-road-new.html: NEW wording, one device from our own subject (the road) -->\n<div class="sg-sheet sg-sheet--reading">\n' + notice('No road leads to /no-such-page. The address may be mistyped, or the link may have gone stale.') + '\n</div>\n')
print('ok')
