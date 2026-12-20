"""Recompute additional chart drills from the source longitudes and fixed signs."""
import json,collections
from pathlib import Path
db=json.loads(Path('practical/cases.json').read_text())
q=json.loads(Path('study/notes/conditions.json').read_text())
assert len(q)==len({x['id'] for x in q})==360
stats=collections.Counter()
for i,c in enumerate(db['cases']):
    vacancy,eclipse,scissors=q[3*i:3*i+3]
    assert all(x['case']==c['id'] for x in (vacancy,eclipse,scissors))
    signs=[n//108000000 for n in c['a']]
    houses=[(n-signs[0])%12+1 for n in signs]
    assert houses==c['house']
    b=int(vacancy['q'].split('भाव ')[1].split()[0])
    assert b not in houses[1:]
    ruler=[3,6,4,2,1,4,6,3,5,7,7,5][(b+signs[0]-1)%12]
    assert vacancy['a'].startswith(db['S'][(signs[0]+b-1)%12]+'को स्वामी '+db['P'][ruler])
    assert ('दोस्रो राशि छैन' in vacancy['a'])==(ruler in (1,2))
    stats['single ruler' if ruler<=2 else 'dual ruler']+=1
    for k in range(1,8):
        delta=(b-houses[k])%12
        actual=delta in {3:[3,6,7],5:[4,6,8],7:[2,6,9]}.get(k,[6])
        assert (db['P'][k] in vacancy['a'].split('सूची — ')[1].split('।')[0])==actual
    small=signs[1]==signs[8] or signs[2]==signs[9]
    large=not set(signs[1:3]).isdisjoint(signs[8:])
    assert eclipse['a'].count('जोडी छैन')==2-int(small)-int(large)
    stats['strict' if small else 'broad only' if large else 'neither']+=1
    flank={(v-c['h'])%12 for k,v in enumerate(houses) if k in (1,3,7,8,9)}
    both={1,11}<=flank
    assert ('दुवैतिर सर्त भेटियो' in scissors['a'])==both
    stats['both flanks' if both else 'other']+=1
    if c['h'] in (1,12):stats['boundary']+=1
assert min(stats[k] for k in ['single ruler','dual ruler','strict','broad only','neither','both flanks','other','boundary'])>0
print('360 chart checks from longitudes',dict(stats))
