#!/usr/bin/env python3
"""anat_digest.py: turn anatomy.jsonl (one measured page per line) into rows that compare.

  python3 anat_digest.py <anatomy.jsonl> [more.jsonl ...] --out <dir> [--print]

Writes into <dir>:
  anatomy-pages.tsv   one row per page (type, colour, icons, pictures, wording, controls, layout, furniture)
  anatomy-sites.tsv   one row per site: medians, most common values, and the share of pages carrying each piece of furniture
  controls-native.tsv one row per native select found by the tool (label, number of choices, the choices, the chosen one)

Nothing is fetched. It reads only the files named. It runs the same way on any machine with Python 3.
"""
import json, sys, os, statistics, collections

FURN = ['search', 'footer', 'breadcrumbs', 'cookieNotice', 'chatWidget', 'newsletter', 'pricingLink',
        'loginLink', 'signupCta', 'testimonials', 'video', 'carousel', 'ads', 'languageSwitch',
        'themeToggle', 'backToTop', 'badgeNew', 'popupOnLoad', 'skipLink', 'printStyles',
        'metaDescription', 'shareImage', 'favicon', 'contact', 'news', 'helpLink']


def g(o, *path, default=None):
    for p in path:
        if isinstance(o, dict) and p in o:
            o = o[p]
        else:
            return default
    return default if o is None else o


def pct(x):
    try:
        return '%d' % round(float(x) * 100)
    except Exception:
        return ''


def clean(s):
    return ' '.join(str(s).replace('\t', ' ').split())


def flat(x):
    if isinstance(x, (list, tuple)):
        return ' '.join(flat(i) for i in x)
    if isinstance(x, dict):
        return ' '.join('%s:%s' % (k, flat(v)) for k, v in x.items())
    return '' if x is None else str(x)


def pairs(lst, n, fmt):
    out = []
    for it in (lst or [])[:n]:
        try:
            out.append(fmt(it))
        except Exception:
            pass
    return ' '.join(out)


def page_row(o):
    a = o.get('a') or {}
    t, c, ic, im, lg, ct, ly, fu = (a.get(k) or {} for k in
                                    ('type', 'colour', 'icons', 'images', 'language', 'controls', 'layout', 'furniture'))
    fams = t.get('families') or []
    body = t.get('body') or {}
    h1 = t.get('h1') or {}
    btn = c.get('primaryButton') or {}
    svg = ic.get('svg') or {}
    row = collections.OrderedDict()
    row['file'] = o.get('file') or o.get('id') or ''
    row['site'] = o.get('site', '')
    row['page_type'] = o.get('page_type', '')
    row['width'] = o.get('width', '')
    row['res'] = o.get('res', '')
    row['families'] = ' | '.join('%s %s%%' % (f.get('name'), pct(f.get('share'))) for f in fams[:3])
    row['family_count'] = t.get('familyCount', '')
    row['body'] = '%s %s/%s w%s' % (body.get('family', ''), body.get('size', ''), body.get('lineHeight', ''), body.get('weight', '')) if body else ''
    row['body_size'] = body.get('size', '')
    row['measure'] = t.get('measure', '')
    row['size_count'] = t.get('sizeCount', '')
    row['sizes'] = pairs(t.get('sizes'), 5, lambda p: '%s:%s%%' % (p[0], pct(p[1])))
    row['italic_pct'] = pct(t.get('italicShare', 0))
    row['caps_pct'] = pct(t.get('capsShare', 0))
    row['h1'] = ('%s %s w%s%s%s' % (h1.get('family', ''), h1.get('size', ''), h1.get('weight', ''),
                                    ' italic' if h1.get('italic') else '', ' caps' if h1.get('upper') else '')) if h1 else ''
    row['font_hosts'] = flat(t.get('fontHosts') or [])
    row['ground'] = c.get('ground', '')
    row['scheme'] = c.get('scheme', '')
    row['text_colours'] = c.get('textColours', '')
    row['inks'] = pairs(c.get('text'), 3, lambda p: '%s:%s%%' % (p[0], pct(p[1])))
    row['accents'] = pairs(c.get('accents'), 5, lambda x: '%s@%s/%s' % (x.get('hex'), x.get('hue'), x.get('where')))
    row['hue_families'] = c.get('hueFamilies', '')
    row['gradients'] = c.get('gradients', '')
    row['button'] = clean('%s | %s on %s | r%s%s' % (btn.get('text', ''), btn.get('ink', ''), btn.get('ground', ''),
                                                    btn.get('radius', ''), ' caps' if btn.get('upper') else '')) if btn else ''
    row['icons_total'] = ic.get('total', '')
    row['svg_stroke'] = svg.get('stroke', '')
    row['svg_filled'] = svg.get('filled', '')
    fonts = ic.get('fonts') or {}
    row['icon_fonts'] = ' '.join('%s:%s' % (k, v) for k, v in fonts.items()) if isinstance(fonts, dict) else clean(fonts)
    row['small_images'] = ic.get('smallImages', '')
    row['emoji_chrome'] = ic.get('emojiInChrome', '')
    wh = ic.get('where') or {}
    row['icons_where'] = ' '.join('%s:%s' % (k, v) for k, v in wh.items() if v)
    row['img_count'] = im.get('count', '')
    row['img_area_pct'] = pct(im.get('areaShare', 0))
    row['css_bg_pct'] = pct(im.get('cssBgShare', 0))
    row['media_pct'] = pct(im.get('mediaShare', 0))
    row['first_screen_media_pct'] = pct(im.get('firstScreenMediaShare', 0))
    row['img_formats'] = pairs(im.get('formats'), 4, lambda p: '%s:%s' % (p[0], p[1]))
    row['alt_missing'] = im.get('altMissing', '')
    row['video'] = im.get('video', '')
    row['canvas'] = im.get('canvas', '')
    row['iframes'] = im.get('iframes', '')
    row['big_svg'] = im.get('bigSvg', '')
    row['words'] = lg.get('words', '')
    row['avg_sentence'] = lg.get('avgSentence', '')
    row['reading_ease'] = lg.get('readingEase', '')
    row['you_per_1000'] = lg.get('you', '')
    row['we_per_1000'] = lg.get('we', '')
    row['questions'] = lg.get('questions', '')
    row['exclaims'] = lg.get('exclaims', '')
    row['cta_kinds'] = lg.get('ctaKinds', '')
    row['first_screen_ctas'] = lg.get('firstScreenCtas', '')
    row['cta_first_words'] = pairs(lg.get('ctaFirstWords'), 8, lambda p: '%s:%s' % (p[0], p[1]))
    row['ctas'] = clean(' | '.join(str(p[0]) for p in (lg.get('ctas') or [])[:8]))
    row['headings_n'] = len(lg.get('headings') or [])
    row['nav'] = clean(' | '.join(flat(x) for x in (lg.get('nav') or [])[:14]))
    row['selects'] = ct.get('selectCount', '')
    row['select_median'] = ct.get('selectOptionsMedian', '')
    row['select_max'] = ct.get('selectOptionsMax', '')
    row['custom_dropdowns'] = len(ct.get('custom') or [])
    row['inputs'] = len(ct.get('inputs') or [])
    row['ranges'] = len(ct.get('ranges') or [])
    row['radio_groups'] = ct.get('radioGroups', '')
    row['switches'] = ct.get('switches', '')
    row['tabs'] = len(ct.get('tabs') or [])
    row['details'] = ct.get('detailsCount', '')
    row['buttons'] = ct.get('buttons', '')
    row['forms'] = len(ct.get('forms') or [])
    row['tooltip_hooks'] = ct.get('tooltipHooks', '')
    row['tables'] = ct.get('tables', '')
    row['search_boxes'] = ct.get('search', '')
    menus = ct.get('navMenus') or []
    tops = []
    for m in menus:
        tops.extend(m if isinstance(m, list) else [m])
    row['nav_tops'] = len(tops)
    row['nav_menus_open'] = sum(1 for m in tops if isinstance(m, dict) and m.get('n'))
    row['nav_items_max'] = max([m.get('n', 0) for m in tops if isinstance(m, dict)] or [0])
    row['screens'] = ly.get('screens', '')
    row['content_max'] = ly.get('contentMax', '')
    row['header_h'] = ly.get('headerH', '')
    row['header_pinned'] = 1 if ly.get('headerPinned') else 0
    row['footer_links'] = ly.get('footerLinks', '')
    row['side_scroll'] = 1 if ly.get('sideScroll') else 0
    row['has'] = ' '.join(k for k in FURN if fu.get(k))
    row['lacks'] = ' '.join(k for k in FURN if k in fu and not fu.get(k))
    row['social'] = flat(fu.get('social') or [])
    row['stat_figures'] = fu.get('statFigures', '')
    row['h1_count'] = fu.get('h1Count', '')
    row['maker_line'] = clean(fu.get('makerLine') or '')[:120]
    return row


def med(vals):
    v = []
    for x in vals:
        try:
            v.append(float(x))
        except Exception:
            pass
    if not v:
        return ''
    m = statistics.median(v)
    return ('%g' % round(m, 1))


def common(vals, n=1):
    c = collections.Counter(x for x in vals if x not in ('', None))
    return ' | '.join('%s (%d)' % (k, v) for k, v in c.most_common(n))


def site_rows(objs, rows):
    by = collections.OrderedDict()
    for o, r in zip(objs, rows):
        if r['res'] != 'OK' or not o.get('a'):
            continue
        by.setdefault(r['site'], []).append((o, r))
    out = []
    for site, items in by.items():
        wide = [(o, r) for o, r in items if str(r['width']) != '390'] or items
        rs = [r for _, r in wide]
        fu = [(o.get('a') or {}).get('furniture') or {} for o, _ in wide]
        d = collections.OrderedDict()
        d['site'] = site
        d['pages'] = len(items)
        d['pages_wide'] = len(wide)
        d['body_face'] = common([(g(o, 'a', 'type', 'body', 'family') or '') for o, _ in wide], 2)
        d['body_size'] = med(r['body_size'] for r in rs)
        d['measure'] = med(r['measure'] for r in rs)
        d['family_count'] = med(r['family_count'] for r in rs)
        d['size_count'] = med(r['size_count'] for r in rs)
        d['h1_face'] = common([(g(o, 'a', 'type', 'h1', 'family') or '') for o, _ in wide], 2)
        d['ground'] = common([r['ground'] for r in rs], 2)
        d['scheme'] = common([r['scheme'] for r in rs], 2)
        d['text_colours'] = med(r['text_colours'] for r in rs)
        d['hue_families'] = med(r['hue_families'] for r in rs)
        acc = collections.Counter()
        for o, _ in wide:
            for x in (g(o, 'a', 'colour', 'accents') or [])[:4]:
                acc[x.get('hex')] += 1
        d['accents_common'] = ' '.join('%s(%d)' % kv for kv in acc.most_common(5))
        d['gradients'] = med(r['gradients'] for r in rs)
        d['icons_total'] = med(r['icons_total'] for r in rs)
        d['svg_stroke'] = med(r['svg_stroke'] for r in rs)
        d['svg_filled'] = med(r['svg_filled'] for r in rs)
        d['icon_fonts'] = common([r['icon_fonts'].split(':')[0] for r in rs if r['icon_fonts']], 2)
        d['emoji_chrome'] = med(r['emoji_chrome'] for r in rs)
        d['img_area_pct'] = med(r['img_area_pct'] for r in rs)
        d['media_pct'] = med(r['media_pct'] for r in rs)
        d['first_screen_media_pct'] = med(r['first_screen_media_pct'] for r in rs)
        d['words'] = med(r['words'] for r in rs)
        d['avg_sentence'] = med(r['avg_sentence'] for r in rs)
        d['reading_ease'] = med(r['reading_ease'] for r in rs)
        d['you_per_1000'] = med(r['you_per_1000'] for r in rs)
        d['we_per_1000'] = med(r['we_per_1000'] for r in rs)
        d['exclaims'] = med(r['exclaims'] for r in rs)
        d['first_screen_ctas'] = med(r['first_screen_ctas'] for r in rs)
        verbs = collections.Counter()
        for o, _ in wide:
            for p in (g(o, 'a', 'language', 'ctaFirstWords') or []):
                try:
                    verbs[p[0]] += p[1]
                except Exception:
                    pass
        d['button_first_words'] = ' '.join('%s:%d' % kv for kv in verbs.most_common(10))
        d['selects_total'] = sum(int(r['selects'] or 0) for r in rs)
        d['select_median'] = med(r['select_median'] for r in rs if str(r['selects']) not in ('', '0'))
        d['select_max'] = max([int(r['select_max'] or 0) for r in rs] or [0])
        d['custom_dropdowns'] = sum(int(r['custom_dropdowns'] or 0) for r in rs)
        d['ranges'] = sum(int(r['ranges'] or 0) for r in rs)
        d['switches'] = sum(int(r['switches'] or 0) for r in rs)
        d['tooltip_hooks'] = med(r['tooltip_hooks'] for r in rs)
        d['screens'] = med(r['screens'] for r in rs)
        d['content_max'] = med(r['content_max'] for r in rs)
        d['header_pinned_pct'] = pct(sum(int(r['header_pinned']) for r in rs) / max(1, len(rs)))
        d['footer_links'] = med(r['footer_links'] for r in rs)
        for k in FURN:
            have = [f for f in fu if k in f]
            d['f_' + k] = pct(sum(1 for f in have if f.get(k)) / len(have)) if have else ''
        d['social'] = common([flat(s) for f in fu for s in (f.get('social') or [])], 6)
        d['stat_figures'] = med(f.get('statFigures', 0) for f in fu)
        out.append(d)
    return out


def select_rows(objs):
    out = []
    for o in objs:
        for s in (g(o, 'a', 'controls', 'selects') or []):
            if not isinstance(s, dict):
                continue
            out.append(collections.OrderedDict([
                ('file', o.get('file') or o.get('id') or ''), ('site', o.get('site', '')), ('page_type', o.get('page_type', '')),
                ('label', clean(s.get('label', ''))), ('shown', clean(s.get('shown', ''))), ('options_n', s.get('n', '')),
                ('groups', s.get('groups', '')), ('selected', clean(s.get('selected', ''))),
                ('alphabetical', s.get('alpha', '')), ('special', clean(s.get('special', ''))),
                ('multiple', s.get('multiple', '')), ('options', clean(' | '.join(str(x) for x in (s.get('options') or [])[:30])))]))
    return out


def write(path, rows):
    if not rows:
        open(path, 'w').close()
        return
    cols = list(rows[0].keys())
    with open(path, 'w') as f:
        f.write('\t'.join(cols) + '\n')
        for r in rows:
            f.write('\t'.join(clean(r.get(c, '')) for c in cols) + '\n')


def main():
    args = sys.argv[1:]
    out = '.'
    show = False
    files = []
    i = 0
    while i < len(args):
        if args[i] == '--out':
            out = args[i + 1]
            i += 2
        elif args[i] == '--print':
            show = True
            i += 1
        else:
            files.append(args[i])
            i += 1
    objs = []
    for p in files:
        with open(p) as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    objs.append(json.loads(line))
                except Exception as e:
                    sys.stderr.write('bad line in %s: %s\n' % (p, e))
    rows = [page_row(o) for o in objs]
    os.makedirs(out, exist_ok=True)
    write(os.path.join(out, 'anatomy-pages.tsv'), rows)
    sites = site_rows(objs, rows)
    write(os.path.join(out, 'anatomy-sites.tsv'), sites)
    sel = select_rows(objs)
    write(os.path.join(out, 'controls-native.tsv'), sel)
    print('%d pages, %d measured, %d sites, %d native selects -> %s' % (
        len(rows), sum(1 for r in rows if r['res'] == 'OK'), len(sites), len(sel), out))
    if show:
        for r in rows:
            print('\n## %s %s %s w%s %s' % (r['file'], r['site'], r['page_type'], r['width'], r['res']))
            for k, v in r.items():
                if k in ('file', 'site', 'page_type', 'width', 'res') or v in ('', 0, '0'):
                    continue
                print('  %s: %s' % (k, v))


if __name__ == '__main__':
    main()
