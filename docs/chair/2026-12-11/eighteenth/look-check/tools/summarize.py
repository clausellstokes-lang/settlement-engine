# summarize.py: prints, for every pane look-pictures.mjs shot, its height, its town, the typeface proof and the places
# found, as the README's tables were written from it.
#   python3 -I summarize.py <paneDir>
import glob
import json
import os
import sys

for path in sorted(glob.glob(os.path.join(sys.argv[1], '*.json'))):
    d = json.load(open(path))
    name = os.path.basename(path)[:-5]
    if 'seen' in d:
        print(name, json.dumps(d['seen']))
        continue
    faces = d['typefaces']['asked']
    own = all(r['drawnInOwnFace'] and r['loadedFaceUsed'] for r in faces if r['family'] not in ('Arial',))
    print(f"{name}: {d['height']} px, town {d.get('townName')}, stripes {d['stripes']['count']}, every face its own: {own}")
    for r in faces:
        print(f"   {r['family']} {r['weight']} {r['style']}: {r['chars']} chars, face used {r['loadedFaceUsed']}, "
              f"own {r['ownWidth']} vs monospace {r['monospaceWidth']}, file {r['fileOfFamily']}, e.g. {r['example']!r}")
    for k, v in d['found'].items():
        if v['count']:
            print(f"   find {k}: {v['count']}; first {[(h['y'], h['text'][:30], h['fontSize']) for h in v['first'][:3]]}")
