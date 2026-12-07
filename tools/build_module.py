#!/usr/bin/env python3
"""Check and build a learning module (Stage 3 structure). See dev/modules/README.md.

    python3 tools/build_module.py MODULE_DIR OUT_DIR

Writes OUT_DIR/<id>/ (index.html + one page per lesson, self-contained) and OUT_DIR/<id>.zip.
Refuses to write inside this repository except under dist-preview/, so paid lessons never land in the public site.
Exit 1 if the module fails its checks.
"""
import html, json, os, re, sys, zipfile
import markdown

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) < 3:
    sys.exit(__doc__)
src, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
inside = os.path.commonpath([ROOT, out]) == ROOT
if inside and os.path.commonpath([os.path.join(ROOT, 'dist-preview'), out]) != os.path.join(ROOT, 'dist-preview'):
    sys.exit('build_module: refusing to write inside the public repository (use a folder outside it, or dist-preview/).')

mod = json.load(open(os.path.join(src, 'module.json'), encoding='utf8'))
gloss = json.load(open(os.path.join(ROOT, 'shared', 'glossary.json'), encoding='utf8'))['terms']
NOT_PREDICTION = {'ne': 'यहाँका फलादेशका नियम परम्परागत मान्यता हुन्, वैज्ञानिक रूपमा प्रमाणित भविष्यवाणी होइनन्।',
                  'en': 'The interpretive rules here are traditional teaching, not scientifically validated prediction.'}
problems = []

def front(text):
    m = re.match(r'^---\n(.*?)\n---\n(.*)$', text, re.S)
    if not m:
        return {}, text
    meta = dict(re.findall(r'^([a-z_]+):\s*(.*)$', m.group(1), re.M))
    return meta, m.group(2)

if mod.get('format') != 'jyotisha-module' or mod.get('version') != 1:
    problems.append('module.json: format must be jyotisha-module, version 1')
for k in ('id', 'title', 'summary', 'lessons', 'sources'):
    if not mod.get(k):
        problems.append(f'module.json: {k} is missing')
cites_notes = any(re.search(r'notes|टिपोट|नोट', s, re.I) for s in mod.get('sources', []))
if cites_notes and mod.get('status') != 'draft' and not mod.get('permissions', {}).get('teacherMaterial'):
    problems.append('module.json: cites class notes but teacher permission is not recorded; it must stay a draft')

lessons = []
for name in mod.get('lessons', []):
    text = open(os.path.join(src, name), encoding='utf8').read()
    meta, body = front(text)
    for k in ('id', 'title_ne', 'title_en', 'objectives_ne', 'objectives_en', 'sources'):
        if not meta.get(k):
            problems.append(f'{name}: {k} is missing')
    for t in gloss:
        for bad in t.get('avoid_ne', []):
            if re.search(re.escape(bad) + '(?![\u0900-\u0903\u093A-\u094F\u0962\u0963])', text):   # not followed by a vowel sign or virama
                problems.append(f'{name}: «{bad}» — use «{t["ne"]}»')
        for bad in t.get('avoid_en', []):
            if re.search(r'(?<![\wĀ-ɏḀ-ỿ])' + re.escape(bad) + r'(?![\wĀ-ɏḀ-ỿ])', text):
                problems.append(f'{name}: «{bad}» — use «{t["en"]}»')
    interpretive = meta.get('interpretive', 'no').strip().lower() == 'yes'
    lessons.append((name, meta, body, interpretive))

if problems:
    print('build_module: FAIL'); [print('  ' + p) for p in problems]; sys.exit(1)

svc = open(os.path.join(ROOT, 'style.css'), encoding='utf8').read()
CSS = '<style>' + svc + '\nmain.lesson{max-width:46rem;margin:0 auto;padding:2rem 1rem 4rem}.lesson .meta{color:var(--muted)}.lesson .tradition{margin-top:1.5rem;padding:.8rem 1rem;border-left:4px solid var(--gold);background:var(--soft)}</style>'
e = html.escape

def page(title, inner, lang='ne'):
    return f'<!doctype html>\n<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>{e(title)}</title>{CSS}</head><body><main class="lesson">{inner}</main></body></html>\n'

base = os.path.join(out, mod['id'])
os.makedirs(base, exist_ok=True)
items = []
for name, meta, body, interpretive in lessons:
    html_body = markdown.markdown(body, extensions=['tables'])
    if interpretive:
        html_body += f'<p class="tradition">{e(NOT_PREDICTION["ne"])}<br>{e(NOT_PREDICTION["en"])}</p>'
    inner = (f'<p class="meta">{e(mod["title"]["ne"])} · {e(mod["title"]["en"])}</p><h1>{e(meta["title_ne"])}</h1><p class="meta">{e(meta["title_en"])}</p>'
             f'<p><strong>उद्देश्य · Objectives:</strong> {e(meta["objectives_ne"])} {e(meta["objectives_en"])}</p>{html_body}'
             f'<p class="meta">स्रोत · Sources: {e(meta["sources"])}</p>')
    fn = meta['id'] + '.html'
    open(os.path.join(base, fn), 'w', encoding='utf8').write(page(meta['title_ne'], inner))
    items.append((fn, meta))
index = (f'<h1>{e(mod["title"]["ne"])}</h1><p class="meta">{e(mod["title"]["en"])}</p><p>{e(mod["summary"]["ne"])}</p><p class="meta">{e(mod["summary"]["en"])}</p><ol>'
         + ''.join(f'<li><a href="{fn}">{e(m["title_ne"])}</a> · {e(m["title_en"])}</li>' for fn, m in items) + '</ol>'
         + f'<p class="meta">स्रोत · Sources: {e("; ".join(mod["sources"]))}</p>')
open(os.path.join(base, 'index.html'), 'w', encoding='utf8').write(page(mod['title']['ne'], index))
with zipfile.ZipFile(os.path.join(out, mod['id'] + '.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    for fn in ['index.html'] + [f for f, _ in items]:
        z.write(os.path.join(base, fn), os.path.join(mod['id'], fn))
print(f'build_module: {mod["id"]} ({mod.get("status")}), {len(items)} lesson(s) → {base} and {mod["id"]}.zip')
