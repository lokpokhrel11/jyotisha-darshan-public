# SPDX-License-Identifier: AGPL-3.0-or-later
"""Render the study area once and save its searchable text to tools/study-search.ne.json.

The study pages are drawn by JavaScript, so tools/build_search.py cannot read them
from the HTML. This script opens study/ in Chrome, walks every card deck (the same
way study/test.py does), reads each week and each module's introduction, and writes
rows of [url, page, label, text]. The exam bank is not indexed, so search does not
give answers away. Run from the repository root, then run tools/build_search.py.
"""
import functools, http.server, json, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    t = b.new_page()
    t.goto(f'http://127.0.0.1:{srv.server_address[1]}/study/')
    t.wait_for_function('window.JDChapterDecks && document.querySelector("#weeks details")')
    rows = t.evaluate(r'''() => {
      const rows = [], clean = s => (s || '').replace(/\s+/g, ' ').trim();
      const label = el => clean((el.querySelector(':scope > summary') || el.querySelector('h2,h3') || {}).textContent).slice(0, 80);
      // weeks
      document.querySelectorAll('#weeks > details').forEach((d, i) => {
        const n = i + 1, lesson = window.coursePath[i];
        const reading = [...d.querySelectorAll('.week-goals li, .week-grid .chips li')].map(el => el.textContent);
        const txt = clean([lesson.title, lesson.ref, ...reading, lesson.teach, lesson.given, lesson.recall[0]].join(' '));
        if (txt) rows.push([`study/#week-${n}`, 'अध्ययन कक्ष', label(d) || `हप्ता ${n}`, txt.slice(0, 1600)]);
      });
      for (const el of document.querySelectorAll('#problems [data-reading]'))
        rows.push(['study/#'+el.id, 'अध्ययन कक्ष', 'प्रश्नबाट चिना पढौँ', clean(el.dataset.reading)]);
      // decks: one row per card
      for (const panel of document.querySelectorAll('.study-panel[id]')) {
        if (panel.id === 'bhava-exam' || panel.id === 'source-audit') continue;
        const lab = label(panel), note = panel.querySelector(':scope > p.note, :scope > p');
        if (note && clean(note.textContent)) rows.push([`study/#${panel.id}`, 'अध्ययन कक्ष', lab, clean(note.textContent).slice(0, 600)]);
        for (const prefix of ['', 'ng-', 'l-', 'r-']) {
          const get = n => panel.querySelector('[data-' + prefix + n + ']');
          const act = a => panel.querySelector('[data-' + prefix + 'action="' + a + '"]');
          if (!act('next')) continue;
          const size = Number(get('progress').textContent.split('/')[1].split(' ')[0]);
          for (let i = 0; i < size; i++) {
            const q = clean(get(prefix ? 'q' : 'question').textContent), a = clean(get(prefix ? 'a' : 'answer').textContent);
            rows.push([`study/#${panel.id}`, 'अध्ययन कक्ष', lab, (q + ' — ' + a).slice(0, 400)]);
            act('next').click();
          }
        }
      }
      // hand calculation module: its introduction and Guruji's example titles
      const g = document.getElementById('ganana-study');
      if (g) rows.push(['study/#ganana-study', 'अध्ययन कक्ष', label(g),
        clean(g.querySelector('.note').textContent) + ' इष्टकाल, भयात, भभोग, चरण, घडी, पला, विपला, वेलान्तर, समयान्तर, सूर्योदय। ' +
        Object.values(window.JDGanana.EX).flat().map(x => x.label).join('; ')]);
      return rows;
    }''')
    b.close()
srv.shutdown()
out = ROOT / 'tools' / 'study-search.ne.json'
json.dump(rows, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(out.name, len(rows), 'rows')
