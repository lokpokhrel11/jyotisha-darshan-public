#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""One switch for the optional reading of a chinā photo with Claude, in the app and on the privacy pages.

    python3 tools/photo_mode.py off    the photo box is gone and the app may not connect to any other site
    python3 tools/photo_mode.py on     the photo box and its connection are back

Text for one state sits between <!--photo--> … <!--/photo--> (on) or <!--nophoto--> … <!--/nophoto--> (off); the one
not in use is kept in a <template>. Run it before make_sw.py, the offline build and the search index.
"""
import os, re, sys

mode = sys.argv[1] if len(sys.argv) > 1 else ''
if mode not in ('on', 'off'): sys.exit(__doc__)
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
API = ' https://api.anthropic.com'

def block(s, name, on):
    def one(m):
        x = m.group(1)
        if x.startswith('<template>') and x.endswith('</template>'): x = x[10:-11]
        return f'<!--{name}-->' + (x if on else f'<template>{x}</template>') + f'<!--/{name}-->'
    return re.subn(rf'<!--{name}-->(.*?)<!--/{name}-->', one, s, flags=re.S)

changed = 0
for f in ('kundali/index.html', 'privacy.html', 'en/privacy.html'):
    s = open(f, encoding='utf-8').read()
    n, a = block(s, 'photo', mode == 'on'); n, b = block(n, 'nophoto', mode == 'off')
    if not a or not b: sys.exit('photo blocks not found in ' + f)
    if f.startswith('kundali/'):
        n, k = re.subn(r"connect-src 'self'(?: https://api\.anthropic\.com)?;", "connect-src 'self'" + (API if mode == 'on' else '') + ';', n)
        if k != 1: sys.exit('connect-src not found in ' + f)
    if n != s: open(f, 'w', encoding='utf-8').write(n); changed += 1
print(f'photo reading: {mode}, {changed} files changed')
