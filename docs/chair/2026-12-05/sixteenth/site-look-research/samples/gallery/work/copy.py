# copy.py: put the captured pictures where the brief lists them (second pass)
import os, shutil
G = '/tmp/claude-0/s/272501939186/scratchpad/samples/gallery'; O = G + '/work/out'
def cp(src, dst):
    s = os.path.join(O, src)
    if not os.path.exists(s): print('missing', src); return
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(s, dst)
for w in (1440, 390):
    for pg in ('gallery', 'gallery-empty', 'frame', 'players', 'notice'):
        for side in ('old', 'new'):
            cp(f'{pg}-{side}-{w}-first.png', f'{G}/{pg}-{side}-{w}.png'); cp(f'{pg}-{side}-{w}-full.png', f'{G}/{pg}-{side}-{w}-full.png')
        cp(f'{pg}-new-sheet-{w}-first.png', f'{G}/alt-sheet/{pg}-new-sheet-{w}.png')
    cp(f'frame-noname-new-{w}-first.png', f'{G}/frame-noname-new-{w}.png')
    cp(f'frame-noname-new-sheet-{w}-first.png', f'{G}/alt-sheet/frame-noname-new-sheet-{w}.png')
    for a in ('players-plain', 'notice-road'):
        cp(f'{a}-new-{w}-first.png', f'{G}/alt/{a}-new-{w}.png'); cp(f'{a}-new-{w}-full.png', f'{G}/alt/{a}-new-{w}-full.png')
        cp(f'{a}-new-sheet-{w}-first.png', f'{G}/alt-sheet/{a}-new-sheet-{w}.png')
    cp(f'gallery-new-{w}-first.png', f'{G}/strengths/gallery-veil62-{w}.png')
    for v in (70, 76): cp(f'gallery-new-veil{v}-{w}-first.png', f'{G}/strengths/gallery-veil{v}-{w}.png')
print('copied')
