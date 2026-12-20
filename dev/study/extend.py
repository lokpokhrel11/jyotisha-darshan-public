"""Rebuild the additional note exercises from the 173-page private audit."""
import csv, json, re, sys
from pathlib import Path
from collections import Counter
from itertools import product

private = Path(sys.argv[1]).resolve()
assert not private.is_relative_to(Path.cwd())
rows = {r['ID']: r for r in csv.DictReader((private/'academic-review.csv').open(encoding='utf-8-sig'))}
assert len(rows)==4257
def idof(p,n):
    return f'P{p:03}.{n:03}'
def seq(p,a,b=None):
    return [idof(p,n) for n in range(a,(b or a)+1)]
def row(k):
    return rows[k]['ExtractedText'].split(' | ')
def ne(x):
    return str(x).translate(str.maketrans('0123456789','०१२३४५६७८९'))
def clean(x):
    return x.replace('द्वाा','द्वा').replace('सल्याा','सल्या').replace('कुस्माा','कुस्मा')
out=[]
def add(tag,refs,q,a,mode='नोटको तालिका',level=2):
    refs=list(dict.fromkeys(refs))
    assert refs and set(refs)<=rows.keys()
    out.append(dict(id='R'+refs[0][1:].replace('.','-')+'-'+str(1+sum(e['ref'].split()[0]==refs[0] for e in out)),ref=' '.join(refs),q=clean(q),a=clean(a),topic=tag,status=mode,level=level))
# Compare the signed district table with the worked convention in 4.3 and 5.6.
districts=[]
for start,end,count in [(2,3,14),(4,4,8),(5,6,13),(7,8,11),(9,10,12),(11,12,10),(13,13,9)]:
    rr=seq(45,start,end)
    text=' '.join(rows[r]['ExtractedText'] for r in rr).split(' | ',1)[1].replace(' | ',' ').replace('। ','।')
    cells=text.split('; ')
    assert len(cells)==count
    for part in cells:
        m=re.fullmatch(r'(.+?) ([+−])(\d+)।(\d\d)( \(\?\))?',part)
        assert m,part
        district,sign,mm,ss,flag=m.groups()
        off=(int(mm)*60+int(ss))*(1 if sign=='+' else -1)
        assert int(ss)<60
        districts.append((district,off,bool(flag)))
        delta=-224-off
        h,rem=divmod(6*3600+delta,3600)
        t=ne(f'{h}:{rem//60:02}:{rem%60:02}')
        note=' तालिकामा प्रश्नचिह्न छ। यो मान प्रयोगको अभ्यास मात्रै हो।' if flag else ''
        add('स्थानीय सूर्योदय',rr+seq(65,13,16)+seq(168,25,26),
            f'काठमाडौँको पात्रोमा ६:०० छ। {district} को समयान्तर {sign}{mm} मिनेट {ss} सेकेन्ड भए कक्षाको विधिले स्थानीय समय कति आउँछ?',
            f'पहिले ३ मिनेट ४४ सेकेन्ड घटाउँदा ५:५६:१६। अब चिह्नसहितको समयान्तर घटाउने। कुल फरक {ne(delta)} सेकेन्ड, उत्तर {t}। यो देशान्तर मात्र सच्याएको अनुमान हो। अक्षांश, उचाइ र क्षितिजले वास्तविक सूर्योदय बदल्न सक्छन्।'+note,
            'तालिकाको अङ्क पुष्टि बाँकी' if flag else 'गणना · कल्पित आधार समय')
assert len(set(x[0] for x in districts))==77 and sum(x[2] for x in districts)==4
# Relations are directed.
for k in seq(32,7,13):
    planet,*groups=row(k)
    friends={p:label for label,g in zip(['मित्र','सम','शत्रु'],groups) for p in g.split(', ') if not p.startswith('(')}
    assert len(friends)==6
    for other,value in friends.items():
        reverse=next(r for r in seq(32,7,13) if row(r)[0]==other)
        back=next(label for label,g in zip(['मित्र','सम','शत्रु'],row(reverse)[1:]) if planet in g.split(', '))
        issue=' हस्तलिखित पानामा बृहस्पतिको सम कोठामा सूर्य पनि देखिन सक्ने भएकाले त्यो पढाइ खुला छ।' if {planet,other}=={'सूर्य','बृहस्पति'} else ''
        add('ग्रह मैत्री',[k,reverse]+(seq(32,20,21) if issue else []),
            f'मानक तालिकामा {planet}ले {other}लाई कुन वर्गमा राख्छ? दिशा उल्ट्याउँदा के हुन्छ?',
            f'{planet}को पङ्क्तिमा {other} {value} हो। {other}को पङ्क्तिमा {planet} {back} हो। सम्बन्ध पढ्दा पहिले पङ्क्तिको ग्रह छुट्याउने।'+issue,'मानक तालिका · पृ. ३२')
# Cross-check the two nakshatra lists without silently substituting synonyms.
for i,k in enumerate(seq(156,29,31)+seq(157,2,25)):
    n,name,lord,god,gana,yoni,nadi,nature,face=row(k)
    r=(seq(66,31)+seq(67,2,21)+seq(67,23,28))[i]
    star,syll,g2,n2,y2=row(r)
    assert int(n)==i+1 and name==star.split()[0],(name,star)
    assert len(syll.split())==4
    diff=''.join(f' {label}मा {a} र {b} फरक पाठ छन्।' for label,a,b in zip(['गण','नाडी','योनि'],[g2,n2,y2],[gana,nadi,yoni]) if a!=b)
    add('नक्षत्र तुलना',[k,r]+seq(156,1),f'{name}को अवकहडा र कोशमा गण, नाडी र योनि तुलना गर्नुहोस्। चरणका अक्षर कहाँ हेर्ने?',
        f'अवकहडामा {g2}, {n2}, {y2} र अक्षर {syll}। कोशमा {gana}, {nadi}, {yoni}।'+(diff+' शब्द र वर्गको भेद मूल संस्करणसँग जाँच्ने।' if diff else ' तीनै स्तम्भ मिल्छन्।'),'मस्यौदा र पञ्चाङ्ग तुलना',3)
    add('नक्षत्र कोश',[k]+seq(156,1),f'{name}मा दशा चलाउने ग्रह र देवता कुन हुन्? स्वभाव र मुख कुन स्तम्भमा पर्छन्?',
        f'क्रम {n} मा दशास्वामी {lord} र देवता {god}। तालिकामा स्वभाव {nature}, मुख {face}। यी परम्परागत वर्ग हुन्। व्यक्तिको चरित्रको निष्कर्ष होइन।','कोशको मस्यौदा',1)
for k in seq(95,23,30)+seq(96,2,5):
    name,moon,tithi,day,star,yoga,karana,asc=row(k)
    other=next(r for r in seq(95,10,16) if name in row(r)[1].split(', '))
    assert row(other)[0].startswith(day)
    add('सर्वघात चक्र',[k,other]+seq(95,19,22),f'{name} जन्मराशिको घातबार दुवै सूचीमा मिल्छ? अरू छ स्तम्भ कसरी पढ्ने?',
        f'वार सूचीमा {row(other)[0]} र चक्रमा {day} मिल्छन्। चन्द्र {moon}, तिथि समूह {tithi}, नक्षत्र {star}, योग {yoga}, करण {karana}, लग्न {asc}। मुहूर्तको यो वर्गीकरण दुर्घटनाको प्रमाण होइन।','नोटमा उद्धृत सूर्य पञ्चाङ्ग')
for k in seq(153,7,13):
    planet,low,lowLord,high,highLord=row(k)
    dignity=next(r for r in seq(31,49,55) if row(r)[0]==planet)
    assert row(dignity)[-1].split()[1]==low and row(dignity)[-2].split()[1]==high
    refs=[next(r for r in seq(18,3,14) if row(r)[1]==s) for s in (low,high)]
    assert [row(r)[2] for r in refs]==[lowLord,highLord.split()[0]]
    add('नीचभङ्ग',[k,dignity]+refs+seq(153,16,19)+seq(153,25,28),
        f'{planet} {low}मा छ। नीचभङ्गको पहिलो र चौथो विधिमा कसको अवस्था जाँच्ने?',
        f'नीच राशि {low}को स्वामी {lowLord}को बल पहिले हेर्ने। उच्च राशि {high}को स्वामी {highLord}को केन्द्र सम्बन्ध चौथो विधिमा हेर्ने। ती ग्रहको वास्तविक स्थान नदिएकाले भङ्ग निश्चित छैन।','कक्षाको विधि · व्याख्याको केही अंश खुला',3)
for k,r in zip(seq(36,4,11),seq(144,25,27)+seq(145,2,6)):
    direction,planet=row(k)
    dr,p,example=row(r)
    assert (direction,planet)==(dr,p)
    add('वास्तु',[k,r],f'{direction}को ग्रह कुन हो? वास्तुको पानामा एउटा प्रयोग खोज्नुहोस्।',f'दिशा तालिकामा {planet}। वास्तु सूचीको एउटा उदाहरण {example.split(",")[0].split(";")[0]} हो। घरको वास्तविक योजना सुरक्षा र भवन मापदण्डअनुसार बनाउने।','कक्षाको परम्परा',1)
for k in seq(128,22,24):
    level,indicator=row(k)
    add('शिक्षा',[k]+seq(128,25,26),f'{level} तहको अध्ययनमा कुन भाव र ग्रहबाट सुरु गर्ने?',f'तालिकाले {indicator} जोड्छ। भाव, भावेश र कारक अलग जाँचेपछि विद्यार्थीको रुचि, अवसर र उपलब्धि सोध्ने। यसले पढाइको सीमा तोक्दैन।')
for k in seq(137,5,9):
    seed,sound,element=row(k)
    add('मन्त्र अध्ययन',[k],f'{seed}को IAST लिपि र तत्त्व के हो?',f'लिप्यन्तरण {sound} हुन्छ। तत्त्वको छुट्टै स्तम्भमा {element} छ।','धार्मिक परम्परा',1)
for k in seq(12,11,16):
    season,months=row(k)
    add('ऋतु',[k],f'{season} ऋतुमा कुन दुई महिना पर्छन्?',f'क्रमले {months}। यी दुई सौर महिना हुन्। तिथिको पक्षसँग नमिसाउने।','पात्रो',1)
for k in seq(80,3,11):
    n,planet,years,stars=row(k)
    months=int(years)*8
    add('त्रिभागी',[k]+seq(81,8,11)+seq(168,15)+seq(169,8,9),
        f'{planet}को पूरा विंशोत्तरी {years} वर्ष छ। कक्षाको त्रिभागीमा कति समय हुन्छ?',
        f'{years} × १२ × २/३ = {ne(months)} महिना अर्थात् {ne(months//12)} वर्ष {ne(months%12)} महिना। जन्ममा शेष मात्र लिनुपर्छ। कुन दशा प्राथमिक मान्ने भन्ने प्रश्न खुला छ।','गुरुजीको ८० वर्षे चक्र')
assert sum(int(row(k)[2]) for k in seq(80,3,11))==120
def write():
    assert len({x['q'] for x in out})==len(out),Counter(x['q'] for x in out).most_common(3)
    Path('study/notes/extra.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
    print(len(out),Counter(x['topic'] for x in out))
def triple(value,sep='/'):
    return ne(f'{value//3600}{sep}{value//60%60:02}{sep}{value%60:02}')
def gh(seconds):
    assert seconds%2==0
    return triple(seconds*5//2)
for place,rise,birth,offset,source in [
    ('झापा',317,855,436,seq(49,3,18)+seq(168,8,10)+seq(168,22,24)),
    ('पाल्पा',321,660,-568,seq(51,1,12)+seq(50,2,4)),
    ('पोखरा',320,480,-544,seq(53,1,10)+seq(52,2,4)),
    ('मोरङ',318,180,248,seq(53,11,26)+seq(169,22)),
    ('काभ्रे',324,660,-164,seq(65,1,16)+seq(64,3,6))]:
    local=rise*60-224-offset
    adjusted=birth*60+(86400 if birth*60<local else 0)
    elapsed=adjusted-local
    coarse=adjusted-60*(rise-4-round(offset/60))
    note=' सूर्योदयअघि जन्म भएकाले अघिल्लो दिनको सूर्योदय चाहिन्छ। ५:१८ को मिति पुष्टि बाँकी छ।' if place=='मोरङ' else ''
    add('इष्टकाल',source+seq(169,19),
        f'{place}मा जन्म {triple(birth*60,":")}। पात्रोको सूर्योदय {triple(rise*60,":")} र समयान्तर {ne(offset)} सेकेन्ड। सेकेन्ड राख्दा र नजिकको मिनेट लिँदा इष्टकाल निकाल्नुहोस्।',
        f'पात्रोबाट २२४ सेकेन्ड र चिह्नसहितको समयान्तर घटाउँदा स्थानीय सूर्योदय {triple(local,":")}। अन्तर {triple(elapsed,":")} हो। एक सेकेन्डमा २.५ विपला हुँदा इष्टकाल {gh(elapsed)}। चार मिनेट र पूर्ण मिनेटको समयान्तर लिँदा {gh(coarse)}। फरक {ne(abs(elapsed-coarse))} सेकेन्ड।'+note,'कक्षाको समय विधि · गणितीय जाँच',3)
# Arithmetic on the printed displacement, not an astronomical ephemeris.
for k in seq(73,24,30):
    planet,origin,rate,delta,final,label=row(k)
    sign,d,m,s=map(int,origin.split('/'))
    symbol,deg,minutes,seconds=re.fullmatch(r'([+−])(?:(\d+)°)?(?:(\d+)′)?(\d+)″',delta).groups()
    disp=int(deg or 0)*3600+int(minutes or 0)*60+int(seconds)
    base=((sign*30+d)*60+m)*60+s
    calc=base+disp*(1 if symbol=='+' else -1)
    z,rest=divmod(calc,108000)
    assert [z,rest//3600,rest//60%60,rest%60]==list(map(int,final.split('/')))
    add('ग्रह स्पष्ट',[k]+seq(73,23)+seq(70,1),f'{planet}को स्पष्ट {origin} मा चालन {delta} लगाउँदा कुन राशि र अंश आउँछ?',
        f'राशि अङ्क शून्यबाट सुरु हुन्छ। कुल {ne(base)} विकलामा {symbol}{ne(disp)} विकला लागू गर्दा {ne(calc)} विकला। १०८००० विकलाको एक राशि मानी छुट्याउँदा {final}। तालिकाको सङ्क्षिप्त मान {label}।','गणना · प्रकाशित चालन मानेर',3)
for p in [171,172,173]:
    for k,r in rows.items():
        if int(r['Page'])!=p or k<'P171.010' or len(row(k))!=4:continue
        term,latin,sound,meaning=row(k)
        if not re.search('[a-z]',latin) or len(meaning)<3:continue
        rr=[k]
        if k=='P173.006':continue
        if k=='P172.031':rr+=seq(173,6)
        if k=='P172.006':
            rr+=seq(41,1,3)
            meaning+='। पृ. ४१ मा जिल्लाको समयान्तरका लागि पनि यही शब्द छ। आधार र सन्दर्भ नखुलाई एकअर्काको ठाउँमा प्रयोग नगर्ने'
        if k=='P172.032':
            rr+=seq(172,33)
            meaning+=row(rr[-1])[0]
        if k=='P172.035':
            rr+=seq(172,36)
            meaning=row(rr[-1])[0]
        add('शब्दावली',rr,f'शब्दावलीमा {latin} कुन शब्द हो? यस प्रसङ्गमा के जनाउँछ?',f'{term}। नोटको यस प्रयोगमा अर्थ — {meaning}।','शब्दावली · नोटको लिप्यन्तरण',1)
for line in Path('dev/study/examples.txt').read_text().splitlines():
    if not line:continue
    topic,parts,q,a=line.split('|')
    rr=[]
    for part in parts.split():
        p,b=part.split('.')
        rr.extend(seq(int(p),*map(int,b.split('-'))))
    add(topic,rr,q,a,'पुष्टि बाँकी' if topic=='खुला प्रश्न' else 'सम्पादकीय अभ्यास · स्रोत तुलना',3)
write()
