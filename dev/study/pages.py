"""python dev/study/pages.py PDF private-directory from checkout root"""
import fitz,sys,hashlib,csv,json,base64,re
from pathlib import Path
pdf,folder=map(Path,sys.argv[1:])
assert not folder.resolve().is_relative_to(Path.cwd())
layout=json.loads((folder/'layout.json').read_text())
assert hashlib.sha256(pdf.read_bytes()).hexdigest()==layout['sha256']
doc=fitz.open(pdf)
rows=list(csv.DictReader((folder/'matrix.csv').open(encoding='utf-8-sig')))
print(rows[0].keys(),flush=True)
lessons=Path('dev/study/readings.txt').read_text().splitlines()
assert len(doc)==len(lessons)==len(layout['pages'])==173
out=[];private=[];trace=[]
for p,(page,line) in enumerate(zip(doc,lessons),1):
 n,line=line.split(' ',1)
 ref=f'P{p:03}.{int(n):03}'
 q,a=line.split('|') if '|' in line else line.replace('? ','?|',1).split('|')
 r=[x for x in rows if int(x['Page'])==p]
 assert ref in [x['ID'] for x in r] and len(q)>8 and len(a)>8
 assert len(page.get_text().strip())>0
 chapter=r[[x['ID'] for x in r].index(ref)]['Chapter'].split(':')[0]
 status='पाठ तुलना बाँकी'
 if p in (46,78,121,123,126,127,135,139,160,171):status='मतभेद वा पुष्टि बाँकी'
 elif 156<=p<=166:status='कोशको मस्यौदा'
 out.append(dict(ref=ref,q=q,a=a,topic=chapter,status=status))
 for x in r:
  x['PageExercise']=f'N{p:03}' if x['ID']==ref else ''
  x['PageReview']=status if x['ID']==ref else 'खण्डको समीक्षा बाँकी'
  trace.append([x['ID'],p,x['PageExercise'],x['PageReview']])
 pix=page.get_pixmap(matrix=fitz.Matrix(2,2))
 private.append(dict(image=base64.b64encode(pix.tobytes('jpeg',jpg_quality=83)).decode(),rows=[[x['ID'],x['ExtractedText'],x['CandidateKind']] for x in r]))
assert len(set(x['q'] for x in out))==173 and len(set(x[0] for x in trace))==len(rows)==4257
Path('study/notes/pages.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
with open('dev/study/page-links.csv','w') as f:
 csv.writer(f,lineterminator='\n').writerows([['Block','Page','Exercise','Status']]+trace)
with (folder/'page-review.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
(folder/'reader.json').write_text(json.dumps(dict(source=layout['sha256'],pages=private),ensure_ascii=False))
print('173 pages rendered, 4257 block IDs, 173 distinct prompts')
