"""Additional conditional drills on the fixed 120 calculated charts."""
import json,csv
from pathlib import Path
def build(rows):
    db=json.load(open('practical/cases.json'))
    P,S=db['P'],db['S']
    rulers=[P.index(rows[f'P018.{n:03}']['ExtractedText'].split(' | ')[2]) for n in range(3,15)]
    assert rulers==[3,6,4,2,1,4,6,3,5,7,7,5]
    def ne(n):return str(n).translate(str.maketrans('0123456789','०१२३४५६७८९'))
    def seq(p,a,b):return [f'P{p:03}.{i:03}' for i in range(a,b+1)]
    exercises=[]
    for i,c in enumerate(db['cases']):
        h=c['house'];z=c['sign']
        assert all(h[k]==(z[k]-z[0])%12+1 for k in range(10))
        def add(mode,topic,refs,q,a):
            assert all(r in rows for r in refs)
            exercises.append(dict(id=c['id']+'-'+mode,topic=topic,ref=' '.join(refs),q=c['name']+' · '+q,a=a,level=3,status='काल्पनिक गणितीय चिना · कक्षाको नियम',case=c['id']))
        def names(ids):return ' र '.join(P[k] for k in ids) or 'कुनै ग्रह छैन'
        def occupants(b):return [k for k in range(1,10) if h[k]==b]
        def sign(b):return (z[0]+b-1)%12
        vacant=[b for b in range(1,13) if not occupants(b)]
        # Prefer a different branch of the rule across charts.
        def branch(b):
            others=[j for j in range(1,13) if j!=b and rulers[sign(j)]==rulers[sign(b)]]
            return 0 if not others else 1 if occupants(others[0]) else 2
        b=next((j for j in vacant if branch(j)==i%3),vacant[0])
        s=sign(b);lord=rulers[s]
        partner=next((j for j in range(1,13) if j!=b and rulers[sign(j)]==lord),None)
        incoming=[k for k in range(1,8) if b in c['outgoing'][k]]
        head=f'{S[s]}को स्वामी {P[lord]} भाव {ne(h[lord])} मा छ। '
        refs=seq(89,6,10)+seq(35,30,33)+[f'P018.{s+3:03}']
        if partner:
            head+=f'अर्को राशि {S[sign(partner)]} भाव {ne(partner)} मा छ। त्यहाँ {names(occupants(partner))}। '
            refs.append(f'P018.{sign(partner)+3:03}')
        else:head+='यस स्वामीको दोस्रो राशि छैन। अर्को घरको नियम यहाँ लागू हुँदैन। '
        head+=f'खाली भावमा पूर्ण दृष्टि दिने सूची — {names(incoming)}। नोडको दृष्टि जोडिएको छैन। अर्को घरको प्रभाव र प्रत्यक्ष दृष्टि छुट्टाछुट्टै आधार हुन्।'
        add('V','खाली भाव',refs,f'D1 को भाव {ne(b)} खाली छ। यसको स्वामीको अर्को राशि र यो भावमा आउने पूर्ण दृष्टि तुलना गर्नुहोस्।',head)
        strict=[(1,8),(2,9)]
        broad=strict+[(1,9),(2,8)]
        def matches(pairs):
            return ', '.join(f'{P[x]}–{P[y]} ({ne(h[x])})' for x,y in pairs if h[x]==h[y]) or 'जोडी छैन'
        positions=', '.join(f'{P[k]} {ne(h[k])}' for k in (1,2,8,9))
        add('E','ग्रहण योग',seq(87,19,20)+seq(95,6,7)+['P148.003'],
            'सूर्य, चन्द्र र नोडको भाव हेरी कक्षाको दुई जोडी र विस्तृत चार जोडीको परिणाम तुलना गर्नुहोस्।',
            f'भावहरू — {positions}। कक्षाको सूर्य–राहु वा चन्द्र–केतु सर्तमा {matches(strict)}। दुवै ज्योतिसँग कुनै पनि नोड मान्दा {matches(broad)}। यो भावगत परीक्षणले वास्तविक ग्रहण वा कुनै घटना निश्चित गर्दैन।')
        # Only use the five consistently listed malefics, never infer lunar phase here.
        b=c['h']
        l=(b-2)%12+1;r=b%12+1
        left,right=([k for k in occupants(v) if k in [1,3,7,8,9]] for v in [l,r])
        status='दुवैतिर सर्त भेटियो' if left and right else 'दुवैतिरको सर्त पूरा भएन'
        add('K','पापकर्तरी',seq(30,6,11)+seq(87,17,18)+seq(90,40,41),
            f'भाव {ne(b)} वरिपरि पापकर्तरीको आधारभूत सर्त छ? सूर्य, मङ्गल, शनि, राहु र केतुको स्थिर सूची प्रयोग गर्नुहोस्।',
            f'अघिल्लो भाव {ne(l)} मा सूचीबाट {names(left)}। पछिल्लो भाव {ne(r)} मा सूचीबाट {names(right)}। {status}। बीचको ग्रह वा टाढाको दृष्टि यस गन्तीमा पर्दैन। बुधको सङ्गत र चन्द्रको पक्ष यो अभ्यासमा समावेश छैन।')
    assert len(exercises)==360
    Path('study/notes/conditions.json').write_text(json.dumps(exercises,ensure_ascii=False,indent=1)+'\n')
    return exercises
