#!/usr/bin/env python3
"""Build the practitioner directory pages (Stage 4, option 1). Dormant by default.

    python3 tools/build_directory.py OUT_DIR              # only if flags.directory is true in shared/offerings.json
    python3 tools/build_directory.py OUT_DIR --preview    # build anyway, marked PREVIEW, for review on your own computer
    add --site-relative when the pages will be copied to the site root (directory.html and en/directory.html)

Writes OUT_DIR/directory.html (Nepali) and OUT_DIR/en/directory.html (English) in the site's own style, listing
only practitioners with status 'listed' and written consent on file (dev/directory/practitioners.json). Nothing is
written into the site itself: copying the pages into the course site is a separate, approved step.
"""
import html, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
off = json.load(open(os.path.join(ROOT, 'shared', 'offerings.json'), encoding='utf8'))
data = json.load(open(os.path.join(ROOT, 'dev', 'directory', 'practitioners.json'), encoding='utf8'))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
preview = '--preview' in sys.argv
if not args:
    sys.exit(__doc__)
if not off['flags'].get('directory') and not preview:
    print('directory: switched off (flags.directory is false in shared/offerings.json); nothing written. Use --preview to review it.')
    sys.exit(0)

SERVICES = {s['id']: s['name'] for s in off['services']}
METHOD = {'paramparagata-panchanga': {'ne': 'परम्परागत पञ्चाङ्ग पद्धति', 'en': 'Traditional pañcāṅga method'},
          'drik-ganana': {'ne': 'दृक् गणना पद्धति', 'en': 'Dṛk (observational) calculation method'}}
LANG = {'ne': {'ne': 'नेपाली', 'en': 'Nepali'}, 'en': {'ne': 'अङ्ग्रेजी', 'en': 'English'}, 'hi': {'ne': 'हिन्दी', 'en': 'Hindi'}}
FORMAT = {'zoom': {'ne': 'Zoom', 'en': 'Zoom'}, 'in-person': {'ne': 'भेटेर', 'en': 'In person'}}
T = {'ne': {'title': 'अभ्यासकर्ता सूची', 'lead': 'ज्योतिष दर्शनका आचारसंहिता स्वीकार गरेका अभ्यासकर्ता। हरेक अभ्यासकर्ताले आफ्नै बुकिङ र भुक्तानी लिन्छन्।',
          'method': 'पद्धति', 'langs': 'भाषा', 'formats': 'सत्र', 'services': 'सेवा', 'book': 'बुक गर्नुहोस्',
          'note': 'ज्योतिषले परम्परागत मार्गदर्शन दिन्छ, वैज्ञानिक रूपमा प्रमाणित भविष्यवाणी होइन। स्वास्थ्य, कानुन र लगानीका निर्णयमा सम्बन्धित विज्ञको सल्लाह लिनुहोस्।',
          'preview': 'पूर्वावलोकन: यो पाना प्रकाशित गरिएको छैन।', 'css': 'style.css', 'fonts': 'fonts/fonts.css'},
     'en': {'title': 'Practitioner directory', 'lead': 'Practitioners who have accepted the Jyotisha Darshan code of conduct. Each takes their own bookings and payments.',
          'method': 'Method', 'langs': 'Languages', 'formats': 'Sessions', 'services': 'Services', 'book': 'Book',
          'note': 'Jyotiṣa offers traditional guidance, not scientifically validated prediction. For health, legal and investment decisions, consult a qualified professional.',
          'preview': 'Preview: this page is not published.', 'css': '../style.css', 'fonts': '../fonts/fonts.css'}}

_svc = open(os.path.join(ROOT, 'services.html'), encoding='utf8').read()
PAGE_CSS = _svc[_svc.index('<style>'):_svc.index('</style>')] + '.dir-facts{display:grid;grid-template-columns:max-content 1fr;gap:.15rem .8rem;margin:.4rem 0;font-size:.92rem}.dir-facts dt{color:var(--muted)}.dir-facts dd{margin:0}.svc-page>.note{margin-top:1rem}</style>'   # the fee page's own card styles, so the directory matches it
listed = [p for p in data['practitioners'] if p['status'] == 'listed' and p['consent'].get('onFile')]
e = html.escape

def page(lang):
    t = dict(T[lang])
    if '--site-relative' not in sys.argv:   # link the site's own CSS from wherever the page is written
        here = os.path.abspath(os.path.join(args[0], 'en') if lang == 'en' else args[0])
        t['css'] = os.path.relpath(os.path.join(ROOT, 'style.css'), here); t['fonts'] = os.path.relpath(os.path.join(ROOT, 'fonts', 'fonts.css'), here)
    cards = []
    for p in listed:
        booking = p['booking']['url']
        if p['booking']['kind'] == 'site' and lang == 'en':
            booking = '../' + booking.replace('services.html', 'en/services.html')
        cards.append(f'''<article class="svc-card" id="{e(p['id'])}"><h3>{e(p['name'][lang])}</h3><p class="what">{e(p['location'][lang])}</p><p>{e(p['about'][lang])}</p>
<dl class="dir-facts"><dt>{t['method']}</dt><dd>{e(METHOD[p['method']][lang])}</dd><dt>{t['langs']}</dt><dd>{e(', '.join(LANG[x][lang] for x in p['languages']))}</dd>
<dt>{t['formats']}</dt><dd>{e(', '.join(FORMAT[x][lang] for x in p['sessionFormats']))}</dd><dt>{t['services']}</dt><dd>{e(', '.join(SERVICES[s][lang] for s in p['services']))}</dd></dl>
<div class="svc-btns"><a class="main" href="{e(booking)}" rel="noopener">{t['book']}</a></div></article>''')
    banner = f'<p class="note" role="note"><strong>{t["preview"]}</strong></p>' if preview and not off['flags'].get('directory') else ''
    return f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t['title']} · {'ज्योतिष दर्शन' if lang == 'ne' else 'Jyotisha Darshan'}</title>
{'<meta name="robots" content="noindex">' if preview and not off['flags'].get('directory') else ''}
<link rel="stylesheet" href="{t['fonts']}"><link rel="stylesheet" href="{t['css']}">{PAGE_CSS}</head>
<body><main class="svc-page">{banner}<h1>{t['title']}</h1><p class="svc-lead">{t['lead']}</p>
<div class="svc-grid">{''.join(cards)}</div>
<p class="note">{t['note']}</p></main></body></html>
'''

out = args[0]
os.makedirs(os.path.join(out, 'en'), exist_ok=True)
open(os.path.join(out, 'directory.html'), 'w', encoding='utf8').write(page('ne'))
open(os.path.join(out, 'en', 'directory.html'), 'w', encoding='utf8').write(page('en'))
print(f'directory: {len(listed)} practitioner(s) listed' + (' (PREVIEW)' if preview and not off['flags'].get('directory') else '') + f' → {out}')
