# Build controls.tsv from anatomy.jsonl (1440 rows; 390-only differences noted) + hand rows for the Create form's
# non-native controls (chips, gauge, mode pill, disclosures) read from deep-open.json and the source.
import json,re
R=[json.loads(l) for l in open('/home/user/wt/site-look/house/anatomy.jsonl')]
HDR=['file','site','page_type','kind','label','options_n','options','default','order','grouping','any_or_random','help','note']
ORDER={'POPULATION':'by size or rank','TRADE ROUTE':'none seen','TERRAIN':'none seen','CULTURAL TRADITION':'none seen','Generated themes':'by size or rank','AGE':'logical sequence','Regional Threat':'by size or rank','Magic in the World':'logical sequence'}
HELP={'CULTURAL TRADITION':'"?" popover + helper line','Generated themes':'helper line, no "?"','Regional Threat':'"?" popover + helper line'}
rows=[]
def anyr(opts):
    for o in opts:
        if re.match(r'(?i)^(random|any|all|auto|default|none|no |not set|choose|select|pick|–|-)',o): return o
    return ''
seen=set()
for r in R:
    if r.get('res')!='OK': continue
    a=r['a']; c=a['controls']; f=r['file']; pt=r['page_type']
    if r['width']!=1440 and not f.startswith(('11',)): continue
    for s in c['selects']:
        lab=re.sub(r'\s*\?$','',s['label']).strip()
        key=lab.split(' ?')[0]
        order='alphabetical' if s['alpha'] else ORDER.get(key, ORDER.get(lab,'none seen'))
        help_='"?" popover' if s['label'].endswith('?') else 'none'
        help_=HELP.get(key,help_)
        rows.append([f,'house',pt,'select',lab,s['n'],' | '.join(s['options'][:30]),s['selected'],order,('optgroups: '+', '.join(s['groups'])) if s['groups'] else 'none',anyr(s['options']),help_,'' if s['shown'] else 'present but hidden'])
    for o in c.get('opened') or []:
        if 'err' in o or not o.get('n'): continue
        kind='nav-dropdown'
        rows.append([f,'house',pt,kind,o['label'],o['n'],' | '.join(o['options'][:30]),'','none seen','none','','none','opened by anatomy --open; nothing chosen'])
    for g in c['ranges']:
        rows.append([f,'house',pt,'slider',g['label'],'',f"{g['min']}–{g['max']} step {g['step'] or '1'}",g['value'],'logical sequence','none','','band word + number beside it' if pt=='creator' else 'none',''])
    if c['tabs']:
        rows.append([f,'house',pt,'tabs','tab set',len(c['tabs']),' | '.join(c['tabs'][:30]),c['tabs'][0],'logical sequence','none','','none',''])
    if c['search']:
        rows.append([f,'house',pt,'search',' / '.join(a['language']['placeholders'][:2]),'','','','','','','placeholder',''])
    txt=[k for k,n in c['inputs'] if k in ('text','email','password','number','textarea','tel','url')]
    for k,n in c['inputs']:
        if k in ('email','password','number','textarea','checkbox'):
            rows.append([f,'house',pt,'checkbox-group' if k=='checkbox' else ('number' if k=='number' else 'text'),k+' fields',n,'','','','','','',''])
    if c['radioGroups']:
        rows.append([f,'house',pt,'radio-group','radio groups',c['radioGroups'],'','','','','','',''])
# hand rows: Create form non-native controls (see CONTROLS-INVENTORY.md §1)
H=[
['03-house-creator-1440.png','creator','stepper','Settlement size (gauge)',1,'Town 300–2,500','Town','by size or rank','none','','note under it','anon sees one station; HomeHero.jsx:405'],
['04-house-creator-1440.png','creator','stepper','Settlement size (gauge)',6,'Thorpe 5–30 | Hamlet 20–100 | Village 75–400 | Town 300–2,500 | City 2,000–15,000 | Metropolis 15,000+','Town','by size or rank','none','none','none','signed in; no Random station'],
['04-house-creator-1440.png','creator','other','mode doors',2,'Basic Generate | Advanced Generate','','logical sequence','none','','one-line description each','ModeSelector.jsx'],
['05-house-creator-1440.png','creator','tabs','Create mode pill',2,'Basic | Advanced','Basic','logical sequence','none','','none','ChangeModeBar.jsx:18'],
['05-house-creator-1440.png','creator','filter-chips','Character (archetype)',17,'Balanced | Merchant Republic | Trade Crossroads | Mining Colony | Military Fortress | Frontier Outpost | Besieged Holdout | Embattled: Creature Threat | Theocracy | Holy Sanctuary | Crusader Chapter | Mage City | Arcane Academy | Monster Hunters\' Lodge | Lawless Frontier | Criminal Haven | Safe Province Capital','✓ Balanced','none seen','7 caps groups: Neutral, Economic, Military, Religious, Arcane, Criminal, Civic','none','title tooltip per chip + helper line','single choice; CharacterPresetCard.jsx'],
['06-house-creator-1440.png','creator','filter-chips','Character (archetype)',19,'Random | Balanced | Merchant Republic | Trade Crossroads | Mining Colony | Military Fortress | Frontier Outpost | Besieged Holdout | Embattled: Creature Threat | Theocracy | Holy Sanctuary | Crusader Chapter | Mage City | Arcane Academy | Monster Hunters\' Lodge | Lawless Frontier | Criminal Haven | Safe Province Capital | Custom','✓ Random','none seen','7 groups, Random first, Custom last','✓ Random','title tooltip per chip + helper line','Advanced'],
['06-house-creator-1440.png','creator','other','Fine-tune: resources and stress (disclosure)',2,'Nearby Resources | Settlement Stress','closed','logical sequence','none','Random ON (both)','hint "Optional"','opened by my state script: 33 resource chips, each cycles Off/Allow/Abundant/Depleted'],
['06-house-creator-1440.png','creator','filter-chips','Nearby Resources',33,'alpine pasture | camel herds | river clay | shipbuilding timber | date palms | grain fields | fertile floodplain | hunting grounds | managed forest | marshlands | mountain timber | grazing land | salt flats | foraging areas | ancient grove | ancient ruins | hot springs | magical node | hot springs mineral | defended pass | oasis water | crossroads position | coal deposits | glass sand | gemstone deposits | iron deposits | precious metals | desert salt | stone quarry | deep harbour','all in random pool','alphabetical','by category (A→Z)','Random ON','title tooltip per state + legend','inside Fine-tune; disabled while Random ON'],
['06-house-creator-1440.png','creator','toggle','Settlement Stress: Random',2,'Random ON | Random','Random ON','','','Random ON','helper line','off reveals All / None + one toggle per stress type'],
['06-house-creator-1440.png','creator','other','Institutions (disclosure)',11,'Adventuring 6 | Crafts 55 | Criminal 22 | Defense 19 | Economy 80 | Entertainment 16 | Exotic 7 | Government 20 | Infrastructure 22 | Magic 11 | Religious 24','all allowed','alphabetical','11 categories, 282 institutions','none','hint "Force or forbid" + helper line','strip: search, Force All, Reset, Exclude All, Expand All, Collapse All, All/Forced/Excluded pills'],
['06-house-creator-1440.png','creator','other','Available Services (disclosure)',264,'Academy of magic | Access to external mill | Access to parish church | Advanced water infrastructure | … (264 rows, A→Z)','all allowed','alphabetical','by institution','none','hint "Guarantee or forbid" + helper line','same 9-control strip'],
['06-house-creator-1440.png','creator','other','Trade Dynamics (disclosure)',2,'Export Goods 57 | Import Goods 57','all allowed','logical sequence','2 groups','none','hint "Exports & imports" + helper line','same 9-control strip'],
['06-house-creator-1440.png','creator','filter-chips','Deep-constraint filter pills',3,'All | Forced (0) | Excluded (0)','All','logical sequence','none','All','none','repeated in each of the three disclosures'],
['06-house-creator-1440.png','creator','other','Place in Region (premium card)',1,'Upgrade · Available at launch','','','','','one-line description','paid state has 2 selects (campaign, deity), not reached'],
]

for gf in ('17-house-browse-1440.png','51-house-browse-1440.png'):
    for lab,opts,order in [('TIER','Thorpe | Hamlet | Village | Town | City | Metropolis','by size or rank'),('TERRAIN','Plains | Hills | Forest | Riverside | Coastal | Mountain | Desert','none seen'),('MAGIC','None | Low | Medium | High','by size or rank'),('CULTURE','Germanic | Latin | Celtic | Arabic | Norse | Slavic | East Asian | Mesoamerican | South Asian | Steppe | Greek','none seen'),('PROSPERITY','Struggling | Poor | Moderate | Comfortable | Prosperous | Wealthy','by size or rank')]:
        H.append([gf,'browse','filter-chips','Gallery filter: '+lab,len(opts.split(' | ')),opts,'none pressed',order,'sidebar heading "Filters"','none (no chip pressed = any)','none','multi-select toggle chips; GallerySidebar.jsx'])
    H.append([gf,'browse','checkbox-group','Gallery filter: SURFACE',6,'Importable | Has patron deity | Has image | Has comments | Curated only | Featured only','all off','none seen','sidebar','','none',''])
    H.append([gf,'browse','tabs','Gallery kind',2,'Settlements | Maps','Settlements','logical sequence','none','','none',''])
H.append(['11-house-map-1440.png','map','other','Realm toolbar',10,'View | Terrain | Annotate | Routes | Choose a campaign to begin (select) | Layers | Fit | Help | ? | More','','logical sequence','none','','Help + ? both present','menus behind View/Terrain/Annotate not read (not role=menu)'])
for h in H: rows.append([h[0],'house',h[1],h[2],h[3],h[4],h[5],h[6],h[7],h[8],h[9],h[10],h[11]])
with open('/home/user/wt/site-look/house/controls.tsv','w') as fo:
    fo.write('\t'.join(HDR)+'\n')
    for r in rows: fo.write('\t'.join(str(x).replace('\t',' ').replace('\n',' ') for x in r)+'\n')
print(len(rows))
