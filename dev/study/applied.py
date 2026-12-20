"""Generate applied questions from the private table rows and published calculated charts."""
import json,csv,sys
from pathlib import Path
def ne(x):return str(x).translate(str.maketrans('0123456789','०१२३४५६७८९'))
db=json.load(open('practical/cases.json'))
table={r['ID']:[s.strip() for s in r['ExtractedText'].split('|')] for r in csv.DictReader(open(sys.argv[1],encoding='utf-8-sig'))}
out=[]
for i,c in enumerate(db['cases']):
 def add(ref,topic,q,a):
  assert all(k in table for k in ref.split())
  out.append(dict(id=c['id']+'-N'+str(len(out)%4+1),ref=ref,q=c['name']+' · '+q,a=a,topic=topic,status='गणितीय अभ्यास · नोटमा आधारित'))
 pos=c['a']
 assert c['sign']==[x//108000000 for x in pos]
 diff=(pos[2]-pos[1])%1296000000
 t=diff//43200000+1
 half=(t-1)%15+1
 ref=f'P004.{(half-1)%5+2:03}'
 group=table[ref]
 assert ne(half) in group[0].split(', ')
 side='शुक्ल' if t<=15 else 'कृष्ण'
 add('P003.005 '+ref,'पञ्चाङ्ग','जन्मक्षणमा चन्द्र र सूर्यको भोगांशबाट पक्ष, तिथि अङ्क र समूह निकाल्नुहोस्।',f'चन्द्रबाट सूर्यको भोगांश घटाई ३६०° भित्र ल्याउँदा {ne(round(diff/3600000,5))}°। १२° का {ne(t-1)} खण्ड पूरा भए। त्यसैले {side} पक्ष, क्रम {ne(half)}। {group[0]} को समूह {group[1]} हो।')
 planets=[]
 for k in range(1,8):
  ref=f'P031.{48+k:03}'
  planet,own,high,low=table[ref]
  assert planet==db['P'][k]
  sign=c['sign'][k]
  assert (int(high.split()[0])+5)%12==int(low.split()[0])-1
  tags=[label for label,field in zip(['स्वगृही','उच्च','नीच'],[own,high,low]) if sign+1 in [int(v.split()[0]) for v in field.split(',')]]
  planets.append((ref,planet,db['S'][sign],own,high,low,tags))
 ref,planet,sign,own,high,low,tags=next((x for x in planets[i%7:]+planets[:i%7] if x[-1]),planets[i%7])
 desc=' र '.join(tags) or 'तीनमध्ये कुनै वर्गमा पर्दैन'
 add(ref,'ग्रहबल',f'D1 मा {planet} को राशि जाँच्नुहोस्। स्वगृही, उच्च वा नीचमध्ये कुन सर्त मिल्छ?',f'{planet} {sign}मा छ। आफ्ना राशि {own}, उच्च {high}, नीच {low}। तुलना गर्दा निष्कर्ष — {desc}। यो पूर्ण ग्रहबलको हिसाब होइन।')
 ref=f'P100.{[4,5,6,8,9][i%5]:03}'
 who,lag,planet,distance=table[ref]
 h=c['house'][db['P'].index(planet)]
 target=(h+int(distance)-2)%12+1
 add(ref,'नाता',f'{who} को प्रसङ्गमा लग्न र कारक दुवैबाट भाव गन्नुहोस्। गणना कहाँ पुग्छ?',f'लग्नबाट भाव {lag}। {planet} भाव {ne(h)} मा छ। त्यहीँबाट {distance} गन्दा ({ne(h)} + {distance} − १) ले चक्रमा भाव {ne(target)} दिन्छ। यो भाव पहिचान मात्र हो।')
 n=pos[2]//48000000+1
 ref=f'P156.{28+n:03}' if n<=3 else f'P157.{n-2:03}'
 num,star,lord,god,gana,yoni,nadi,nature,face=table[ref]
 assert int(num)==n and c['pada']==pos[2]//12000000%4+1
 assert c['dasha'].split(' / ')[0]==lord
 add(ref,'नक्षत्र कोश','चन्द्रको भोगांशबाट नक्षत्र क्रम र चरण निकालेर दशास्वामी र देवता छुट्याउनुहोस्।',f'चन्द्र {ne(round(pos[2]/3600000,5))}°। १३°२०′ का {ne(n-1)} खण्ड पूरा भएकाले {num} औँ {star}। बाँकी भागमा ३°२०′ को क्रमले चरण {ne(c["pada"])}। कोशको मस्यौदामा स्वामी {lord}, देवता {god}।')
assert len(out)==len(set(r['id'] for r in out))==480
Path('study/notes/applied.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
