"""Create a private, layout-aware study library and a public reference-only index."""
import csv,json,sys,re,collections
from pathlib import Path
root=Path(sys.argv[1]).resolve()
assert not root.is_relative_to(Path.cwd())
read=lambda p:json.loads(p.read_text())
data=read(root/'layout.json')
grid=read(root/'grid.json')
assert data['sha256']=='aa12309346ba0ace849ea98415f1e5b82a1324bcf8b6c470273f894f495e031b'
rows={r['ID']:r for r in csv.DictReader((root/'academic-review.csv').open(encoding='utf-8-sig'))}
extra=read(Path('study/notes/extra.json'))
from charts35 import build
extra+=build(rows)
links=collections.defaultdict(list)
for i,e in enumerate(extra,1):
    for k in e['ref'].split():
        links[k].append(e['id'])
assert all(links[r['ID']] for r in rows.values() if r['CandidateKind'] in ('स्रोत जाँच','समाधान उल्लिखित','खुला प्रश्न'))
def ident(p,n):return f'P{p:03}.{n:03}'
index=[];units=[];mapped=collections.defaultdict(list);counts=collections.Counter()
def record(kind,ids,content,**kw):
    ids=list(dict.fromkeys(ids))
    assert ids
    key=ids[0]+'-'+str(1+len(mapped[ids[0]]))
    u=dict(key=key,kind=kind,ids=ids,content=content,**kw)
    for k in ids:mapped[k].append(key)
    units.append(u)
    counts[kind]+=1
    return u
def compact(t):return ''.join(t.replace('|','').split())
# A visual row may have several line runs or share a PDF block with another row.
for page,tables in zip(data['pages'],grid,strict=True):
    p=page['page']
    buckets=[[[[] for c in rr] for rr in table] for table in tables]
    rest=[]
    for n,b in enumerate(page['blocks'],1):
        k=ident(p,n)
        if k not in rows:continue
        original=''
        for line in b['lines']:
            txt=''.join(s['text'] for s in line['spans']).strip()
            if not txt:continue
            original+=txt
            x,y,right,bottom=line['bbox']
            mid=(y+bottom)/2
            candidates=[(min(right,c[2])-max(x,c[0]),ti,i,j) for ti,table in enumerate(tables) for i,rr in enumerate(table) for j,c in enumerate(rr) if c and c[1]<=mid<c[3] and c[0]<right and x<c[2]]
            if candidates:
                _,ti,i,j=max(candidates)
                buckets[ti][i][j].append((k,txt))
            else:rest.append((k,txt,line))
        assert compact(original)==compact(rows[k]['ExtractedText']),k
    first=len(units)
    graphics={'7.2','16.1','38.3','56.2','56.3','145.2'}
    for ti,table in enumerate(buckets):
        headers=[' '.join(t for _,t in cell) for cell in table[0]]
        for i,rr in enumerate(table):
            ids=[k for cell in rr for k,_ in cell]
            if not ids:continue
            values=[' '.join(t for _,t in cell) for cell in rr]
            tag=f'{p}.{ti+1}'
            record('चित्र अंश' if tag in graphics else 'तालिका' if i else 'स्तम्भ',ids,values,head=[] if tag in graphics else headers,table=tag,number=i)
    chunks=[]
    for k,t,line in rest:
        x,y,x1,y1=line['bbox']
        head=line['spans'][0]
        size=head['size']
        heading=size>=14.9
        caption=bool(re.match(r'^(चित्र|रेखाचित्र)\s',t))
        diagram=(size<11 and x1-x<160 and len(t)<32 and len(line['spans'])==1 and head['color'] not in (0x1e6b34,0xa4161a))
        start=bool(re.match(r'^(?:[०-९0-9]+[.)] |☐|अध्याय |उदाहरण |अभ्यास[: ])',t))
        if chunks:
            prev=chunks[-1]
            gap=y-prev['end']
            # Keep arithmetic lists and headings distinct. Do not join across pages.
            if not (start or heading or caption or diagram or prev['fixed']) and -2<=gap<7 and abs(prev['left']-x)<24:
                prev['texts'].append(t);prev['ids'].append(k);prev['end']=y1
                continue
        chunks.append(dict(ids=[k],texts=[t],left=x,end=y1,fixed=heading or diagram,kind='शीर्षक' if heading else 'चित्र विवरण' if caption else 'चित्र अंश' if diagram else 'पाठ'))
    for c in chunks:
        s=' '.join(c['texts'])
        kind=c['kind']
        if kind=='पाठ':
            if '☐' in s or 'पुष्टि गर्नुपर्ने' in s:kind='पुष्टि'
            elif 'समाधान भयो' in s or 'सच्याइ' in s:kind='सच्याइ'
            elif re.search('उदाहरण|जस्तै|मानौँ',s):kind='उदाहरण'
            elif re.search('अभ्यास|गृहकार्य|[?]',s):kind='प्रश्न'
            elif re.search('तर |बाहेक|अपवाद|परिहार|भिन्न मत',s):kind='सर्त वा भिन्न मत'
            elif '=' in s:kind='गणना'
        record(kind,c['ids'],[s])
    units[first:]=sorted(units[first:],key=lambda x:x['ids'][0])
    for i,box in enumerate(page['images']):
        units.append(dict(key=f'IMG{p:03}.{i+1}',kind='मूल चित्र',ids=[],content=[],box=box,page=p))
    index.append(dict(page=p,images=len(page['images']),tables=sum(f'{p}.{j+1}' not in graphics for j in range(len(tables))),units=len(units)-first))
assert set(rows)==set(mapped)
assert len(rows)==4257 and len(index)==173
# Text preservation check across groups (without counting repeated column labels).
assert collections.Counter(compact(''.join(t for u in units for t in u['content'])))==collections.Counter(compact(''.join(r['ExtractedText'] for r in rows.values())))
for k,r in rows.items():
    old=bool(r['Question'] or r['NewExerciseIDs'])
    ids=links.get(k,[])
    r.update(Context=' '.join(mapped[k]),PreviousLink=int(old),Extra=' '.join(ids),
             Review='स्रोत प्रश्न खुला' if r['CandidateKind'] in ('खुला प्रश्न','स्रोत जाँच') else 'प्रश्नसँग जोडिएको' if ids or old else 'अर्थ जाँच बाँकी')
for u in units:
    if not u['ids']:continue
    r=rows[u['ids'][0]]
    u['pending']=[k for k in u['ids'] if not rows[k]['PreviousLink'] and not rows[k]['Extra']]
    u.update(page=int(r['Page']),chapter=r['Chapter'],section=r['Section'],badges=list(dict.fromkeys(rows[k]['LocalBadge'] for k in u['ids'] if rows[k]['LocalBadge'])),extra=list(dict.fromkeys(s for k in u['ids'] for s in links.get(k,[]))))
for dest,fields in [(root/'review35.csv',list(next(iter(rows.values())))),(Path('dev/study/matrix35.csv'),'ID Page Context PreviousLink Extra Review'.split())]:
    with dest.open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore',lineterminator='\n');w.writeheader();w.writerows(rows.values())
(root/'library.json').write_text(json.dumps(dict(source=data['sha256'],units=units),ensure_ascii=False))
Path('study/notes/catalog.json').write_text(json.dumps(index,indent=1)+'\n')
print('Original unlinked',sum(not r['PreviousLink'] for r in rows.values()),'Newly associated',sum(not r['PreviousLink'] and bool(r['Extra']) for r in rows.values()))
print('No question link',sum(not r['PreviousLink'] and not r['Extra'] for r in rows.values()),'Layout units',len(units),counts)
print('Images',sum(p['images'] for p in index),'tables',sum(p['tables'] for p in index))
reader=read(root/'reader.json')
assert reader['source']==data['sha256']
(root/'source35.json').write_text(json.dumps(dict(source=data['sha256'],units=units,rows=[p['rows'] for p in reader['pages']],images=[p['image'] for p in reader['pages']]),ensure_ascii=False))
