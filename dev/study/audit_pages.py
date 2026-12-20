"""Run after pages.py and applied.py with PDF path and private folder."""
import json,csv,sys,fitz,unicodedata,collections
from pathlib import Path
pdf,folder=map(Path,sys.argv[1:])
assert not folder.resolve().is_relative_to(Path.cwd())
def compact(t):
 return ''.join(unicodedata.normalize('NFC',t).replace('|','').split())
doc=fitz.open(pdf)
texts=[compact(p.get_text()) for p in doc]
rows=list(csv.DictReader((folder/'page-review.csv').open(encoding='utf-8-sig')))
links=collections.defaultdict(list)
for kind in ['pages','applied']:
 for i,item in enumerate(json.load(open('study/notes/'+kind+'.json'))):
  for ref in item['ref'].split():
   links[ref].append(item.get('id',f'N{i+1:03}'))
for x in rows:
 x['TextLayerMatch']=int(compact(x['ExtractedText']) in texts[int(x['Page'])-1])
 x['NewExerciseIDs']=' '.join(links.get(x['ID'],[]))
 x['AnswerSource']=' '.join(sorted({'study/notes/'+('pages' if s.startswith('N') else 'applied')+'.json' for s in links.get(x['ID'],[])}))
assert set(links)<={x['ID'] for x in rows}
with (folder/'academic-review.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
with open('dev/study/academic-links.csv','w') as f:
 keys='ID Page TextLayerMatch NewExerciseIDs AnswerSource PageReview'.split()
 w=csv.DictWriter(f,fieldnames=keys,extrasaction='ignore',lineterminator='\n');w.writeheader();w.writerows(rows)
print('PDF text layer matches',sum(r['TextLayerMatch'] for r in rows),'of',len(rows))
print('Unique references in new sets',len(links))
print('Unique blocks with existing or new question links',sum(bool(x['Question'] or x['NewExerciseIDs']) for x in rows))
