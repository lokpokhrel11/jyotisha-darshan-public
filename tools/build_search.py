#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Build the site search indexes: search-index.ne.json (root pages) and search-index.en.json (en/ pages).

Each page's readable blocks (paragraphs, list items, table rows, headings…) are stored with the
address that opens them (chapters as index.html?chapter=N) and a short section label.
Run from the site root:  python3 tools/build_search.py
"""
import json, re, os, sys
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

SKIP_PAGES = {'intake.html'}  # public preview site: 2 demo chapters          # the client form has nothing to look up
BLOCK = ('p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'summary', 'figcaption', 'dt', 'dd', 'blockquote', 'caption', 'tr')
DROP = ('header', 'footer', 'nav', 'script', 'style', 'noscript', 'select', 'option', 'button', 'svg', 'template',
        'input', 'textarea', 'label')
DEVA = re.compile(r'[ऀ-ॿ]')


TITLES = {'ne': ['', 'पञ्चाङ्गका आधार', 'राशि र भाव'], 'en': ['', 'Foundations of the almanac', 'Signs and houses']}


def groups_titles(js, lang):
    """Chapter sections as listed in public-preview.js:  groups={ 1:['pathshala'], 2:[...] }"""
    src = open(js, encoding='utf-8').read()
    body = re.search(r'const groups=\{(.*?)\};', src, re.S).group(1)
    sec2ch = {}
    for ch, ids in re.findall(r'(\d+)\s*:\s*\[([^\]]*)\]', body):
        for sid in re.findall(r"'([^']+)'", ids):
            sec2ch[sid] = int(ch)
    return sec2ch, TITLES[lang]


def clean(t):
    return re.sub(r'\s+', ' ', t).strip()


def page_blocks(path, sec2ch, titles, lang):
    soup = BeautifulSoup(open(path, encoding='utf-8').read(), 'html.parser')
    title = clean(soup.title.get_text()) if soup.title else os.path.basename(path)
    title = title.split(' | ')[0]
    for tag in soup.find_all(DROP):
        tag.decompose()
    for tag in soup.select('[aria-live],[hidden][data-search-skip],.chapter-focus-banner'):
        tag.decompose()
    main = soup.find('main') or soup.body
    name = os.path.basename(path)
    out = []
    head = ''
    for el in main.find_all(True):
        if el.name in ('h1', 'h2', 'h3', 'h4'):
            head = clean(el.get_text(' '))
        is_block = el.name in BLOCK
        # a bold title placed directly in a box (e.g. consult notes) counts as a heading
        if el.name == 'strong' and el.parent and el.parent.name == 'div' and el.parent.find('p', recursive=False):
            is_block = True; head = clean(el.get_text(' '))
        if not is_block:
            continue
        if el.name == 'li' and el.find(['ul', 'ol', 'p']):
            continue
        if el.name == 'p' and el.find_parent('li'):
            continue
        if el.name == 'tr':
            text = ' · '.join(clean(c.get_text(' ')) for c in el.find_all(['td', 'th']))
        else:
            text = clean(el.get_text(' '))
        if len(text) < 2:
            continue
        # address and label
        top = el.find_parent('section')
        while top is not None and top.find_parent('section') is not None:
            top = top.find_parent('section')
        sid = top.get('id') if top is not None else None
        anchor = None
        for p in [el] + list(el.parents):
            if getattr(p, 'get', None) and p.get('id'):
                anchor = p['id']; break
        tiles = any(getattr(a, 'name', None) == 'div' and 'cards' in (a.get('class') or []) and a.parent is not None and a.parent.get('id') == 'pathshala' for a in el.parents)
        if name == 'index.html' and sid in sec2ch and not tiles:
            ch = sec2ch[sid]
            url = f'index.html?chapter={ch}' + (f'#{anchor}' if anchor else '')
            num = str(ch) if lang == 'en' else str(ch).translate(str.maketrans('0123456789', '०१२३४५६७८९'))
            page = ('Chapter ' if lang == 'en' else 'अध्याय ') + num + ': ' + titles[ch]
        else:
            url = name + (f'#{anchor}' if anchor else '')
            page = title
        label = head if head and head != text else ''
        out.append((url, page, label, text))
    return out


def build(lang):
    folder = '.' if lang == 'ne' else 'en'
    sec2ch, titles = groups_titles(os.path.join(folder, 'public-preview.js'), lang)
    pages = sorted(f for f in os.listdir(folder) if f.endswith('.html') and f not in SKIP_PAGES)
    pages.sort(key=lambda f: (f != 'index.html', f))
    rows = []
    for f in pages:
        rows += page_blocks(os.path.join(folder, f), sec2ch, titles, lang)
    study = os.path.join('tools', f'study-search.{lang}.json')   # from tools/extract_study_text.py
    if os.path.exists(study):
        rows += [tuple(r) for r in json.load(open(study, encoding='utf-8'))]
    # compact: page and label tables
    P, Pi, Lb, Li = [], {}, [], {}
    B = []
    seen = set()
    for url, page, label, text in rows:
        key = (url.split('#')[0], text)
        if key in seen:
            continue
        seen.add(key)
        if page not in Pi: Pi[page] = len(P); P.append(page)
        if label not in Li: Li[label] = len(Lb); Lb.append(label)
        B.append([url, Pi[page], Li[label], text])
    terms = json.load(open('tools/search-terms.json', encoding='utf-8'))
    alltext = '\n'.join(b[3] for b in B)
    if lang == 'ne':
        T = [t for t in terms if t[0] in alltext]
    else:
        import unicodedata
        strip = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower()
        low = strip(alltext)
        T = [[t[1], t[0], t[2]] for t in terms if t[1] and len(t[1]) > 2 and re.search(r'\b' + re.escape(strip(t[1])) + r'\b', low)]
    data = {'v': 1, 'pages': P, 'labels': Lb, 'blocks': B, 'terms': T}
    out = f'search-index.{lang}.json'
    json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(out, len(B), 'blocks', len(T), 'terms', os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    for lang in sys.argv[1:] or ['ne', 'en']:
        build(lang)
