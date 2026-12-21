"""Private PDF audit. Run outside the public checkout. Requires PyMuPDF."""
import csv,hashlib,sys,json,html,re
from pathlib import Path
import fitz
src=Path(sys.argv[1])
digest=hashlib.sha256(src.read_bytes()).hexdigest()
assert digest=='aa12309346ba0ace849ea98415f1e5b82a1324bcf8b6c470273f894f495e031b'
doc=fitz.open(src)
chapter='भूमिका'
section=''
rows=[]
pages=[]
for page in doc:
 p=page.number+1
 blocks=page.get_text('dict',flags=0)['blocks']
 pages.append(dict(page=p,images=[list(i['bbox']) for i in page.get_image_info()],blocks=blocks))
 for n,b in enumerate(blocks,1):
  spans=[s for l in b['lines'] for s in l['spans']]
  head=spans[0]
  text=' | '.join(''.join(s['text'] for s in l['spans']).strip() for l in b['lines']).strip()
  if not text:continue
  if head['size']>18 and re.match('अध्याय |परिशिष्ट |भूमिका',text):
   chapter=text
   section=''
  elif round(head['size'],1)==15 and head['color']==0x1d4f6e:section=text
  tags=' / '.join(dict.fromkeys(s['text'].strip() for s in spans if s['size']<10 and s['text'].strip() in ['गुरुजी','शास्त्रीय','पञ्चाङ्ग','मूल कापी','गणना','पुष्टि भयो','सम्भवतः','पुष्टि गर्नुपर्ने']))
  kind='समाधान उल्लिखित' if 'समाधान भयो' in text else 'खुला प्रश्न' if '☐' in text else 'स्रोत जाँच' if 'पुष्टि गर्नुपर्ने' in text else 'उदाहरण' if 'उदाहरण' in text else 'प्रश्न' if '?' in text else 'पाठ'
  rows.append([f'P{p:03}.{n:03}',src.name,p,chapter,section,tags,kind,text,'','','','','जाँच बाँकी','चित्र, तालिका र जोडिएका पङ्क्ति मूलसँग जाँच्ने'])
assert len(doc)==173
Path('layout.json').write_text(json.dumps(dict(sha256=digest,pages=pages),ensure_ascii=False))
with open('inventory.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f)
 w.writerow('ID Source Page Chapter Section LocalBadge CandidateKind ExtractedText Case Question Level Answer Status Issue'.split())
 w.writerows(rows)
with open('review.html','w') as f:
 f.write('''<!doctype html><html lang="ne"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>स्रोत समीक्षा</title><style>body{max-width:950px;margin:auto;background:#fffcf3;color:#142b45;font:18px/1.7 sans-serif;padding:1em}header{position:sticky;top:0;background:#142b45;color:white;padding:1em}input,select{max-width:95%;padding:.5em;font:inherit}article{border-bottom:1px solid tan;padding:.5em}small{color:#784f10}</style><h1>अध्ययन नोट · १७३ पृष्ठ</h1><p>यो स्वचालित पाठ सूची हो। तालिका, चित्र र पङ्क्ति विभाजन मूलसँग जाँच्नुहोस्। स्रोत चिह्न सोही खण्डमा भेटिएको भए मात्र देखिन्छ।</p><header><input type=search placeholder="शब्द वा P089 खोज्नुहोस्" aria-label="खोज"><select aria-label="प्रकार"><option value="">सबै</option>''')
 for v in sorted(set(r[6] for r in rows)):f.write('<option>'+v+'</option>')
 f.write('</select> <output></output></header>')
 for r in rows:
  f.write('<article data-kind="'+r[6]+'"><small>'+html.escape(' · '.join(filter(None,[r[0],*r[3:6]])))+'</small><br>'+html.escape(r[7])+'</article>')
 f.write('''<script>const a=[...document.querySelectorAll('article')],q=document.querySelector('input'),k=document.querySelector('select');function filter(){let n=0;for(let e of a){e.hidden=!!((k.value&&k.value!==e.dataset.kind)||!e.textContent.includes(q.value));if(!e.hidden)n++}document.querySelector('output').value=n}q.oninput=k.onchange=filter;filter()</script></html>''')
print(len(rows),'text blocks',len(set(r[2] for r in rows)),'pages with text',sum(len(p['images']) for p in pages),'image placements',sum(r[6]=='खुला प्रश्न' for r in rows),'checkbox blocks')
# Join private source fragments to the public question index.
from collections import defaultdict
links=defaultdict(list)
with open(Path(__file__).with_name('coverage.csv'),encoding='utf-8-sig') as f:
 for row in list(csv.reader(f))[1:]:
  if row[4]=='—':continue
  pg,suffix=row[1].split('.')
  a,*z=suffix.split('–')
  for i in range(int(a),int(z[0] if z else a)+1):
   links[f'{pg}.{i:03}'].append(row)
assert links.keys()<=set(r[0] for r in rows)
assert len({r[5] for group in links.values() for r in group})==600
with open('matrix.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f)
 w.writerow('ID Source Page Chapter Section LocalBadge CandidateKind ExtractedText Case Question Level Answer Status Issue'.split())
 for r in rows:
  if r[0] in links:
   ref=links[r[0]]
   for i in range(3):r[8+i]=' '.join(dict.fromkeys(item[4+i] for item in ref))
   r[11]='cases.json → cases[].questions[] → id → answer'
   r[12]='आंशिक सन्दर्भ'
  w.writerow(r)
print(len(links),'referenced blocks including table headings and continuations')
# Weekly exercises and generated full-aspect prompts. No implied attribution for
# unaudited recall or fractional prompts. Keep the raw page inventory intact.
trace=Path(__file__).resolve().parents[1]/'dev/study/trace.csv'
with trace.open(encoding='utf-8-sig') as f:
 extra=list(csv.DictReader(f))
lookup={r[0]:r for r in rows}
for e in extra:
 if not e['Source block']:continue
 pg,rng=e['Source block'].split('.')
 bounds=rng.split('–')
 for n in range(int(bounds[0]),int(bounds[-1])+1):
  r=lookup[f'{pg}.{n:03}']
  r[9]=(r[9]+' '+e['ID']).strip()
  if 'trace.csv' not in r[11]:r[11]=(r[11]+' · dev/study/trace.csv ID → Answer').strip(' ·')
  r[12]='आंशिक सन्दर्भ'
with open('matrix.csv','r',encoding='utf-8-sig') as f:
 headings=next(csv.reader(f))
for name,records in [('matrix',rows),('review-queue',[r for r in rows if r[6] in ('खुला प्रश्न','स्रोत जाँच')])]:
 with open(name+'.csv','w',encoding='utf-8-sig') as f:
  w=csv.writer(f);w.writerow(headings);w.writerows(records)
print(sum(bool(r[9]) for r in rows),'blocks with at least one question reference')
