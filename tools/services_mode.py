#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""One switch for the paid services, in the app and on the website.

    python3 tools/services_mode.py soon    no prices, orders or payments; a short note says what is planned
    python3 tools/services_mode.py open    everything back as it was

In the app the switch is data-services on <html> in kundali/index.html. On the website, text for one state sits between
<!--svc--> … <!--/svc--> (services open) or <!--soon--> … <!--/soon--> (services off); the one not in use is kept in a
<template>, which browsers and the site search do not show. Run it after make_policies.py, then build the search index.
"""
import glob, os, re, sys

mode = sys.argv[1] if len(sys.argv) > 1 else ''
if mode not in ('soon', 'open'): sys.exit(__doc__)
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

SALES = re.compile(r'(?<!<!--svc-->)(?<!<template>)(<a href="(?:\.\./)?(?:products|terms|refunds|cancellation)\.html"[^>]*>[^<]*</a>)')
def footers(s):   # the footer links written by make_policies.py
    return re.sub(r'<!--sales-->.*?<!--/sales-->', lambda m: SALES.sub(r'<!--svc-->\1<!--/svc-->', m.group(0)), s, flags=re.S)

def block(s, name, on):
    def one(m):
        x = m.group(1)
        if x.startswith('<template>') and x.endswith('</template>'): x = x[10:-11]
        return f'<!--{name}-->' + (x if on else f'<template>{x}</template>') + f'<!--/{name}-->'
    return re.sub(rf'<!--{name}-->(.*?)<!--/{name}-->', one, s, flags=re.S)

changed = 0
for f in sorted(glob.glob('*.html') + glob.glob('en/*.html') + glob.glob('study/*.html')):
    s = open(f, encoding='utf-8').read()
    n = block(block(footers(s), 'svc', mode == 'open'), 'soon', mode == 'soon')
    if n != s: open(f, 'w', encoding='utf-8').write(n); changed += 1
p = 'kundali/index.html'; s = open(p, encoding='utf-8').read()
n, k = re.subn(r'(<html lang="ne" data-services=")(?:soon|open)(")', rf'\g<1>{mode}\2', s)
if k != 1: sys.exit('data-services not found in ' + p)
if n != s: open(p, 'w', encoding='utf-8').write(n); changed += 1
print(f'services: {mode}, {changed} files changed')
