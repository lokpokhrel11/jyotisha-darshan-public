"""Produce the personal evidence register from source contexts and published questions."""
import csv,json,sys,collections
from pathlib import Path
import xlsxwriter
root=Path(sys.argv[1]).resolve()
assert not root.is_relative_to(Path.cwd())
data=list(csv.DictReader((root/'review35.csv').open(encoding='utf-8-sig')))
book=json.loads((root/'library.json').read_text())
units={u['key']:u for u in book['units']}
questions={}
for bank in ['pages','applied','extra','conditions']:
    for i,q in enumerate(json.loads(Path(f'study/notes/{bank}.json').read_text()),1):
        key=q.get('id',f'N{i}')
        assert key not in questions
        questions[key]=[key,q.get('case',key[:4] if key.startswith('F') else ''),q.get('topic',''),q.get('level',''),q['q'],q['a'],q['ref'],q.get('status',''),bank]
w=xlsxwriter.Workbook(root/'Academic-35.xlsx',{'strings_to_urls':False,'strings_to_formulas':False})
heading=w.add_format(dict(font_color='#FFEDBA',bg_color='#132D48',bold=True,valign='vcenter'))
body=[w.add_format(dict(text_wrap=True,valign='top',bg_color=c)) for c in ['#FFF9EF','#FFFFFF']]
def sheet(name,cols,widths,values,freeze=2):
    s=w.add_worksheet(name)
    s.freeze_panes(1,freeze)
    for i,n in enumerate(widths):s.set_column(i,i,n)
    s.write_row(0,0,cols.split('|'),heading)
    s.set_row(0,30)
    for n,line in enumerate(values,1):
        assert len(line)==len(widths)
        for j,v in enumerate(line):
            assert s.write(n,j,v,body[n%2])==0
        s.set_row(n,min(405,25+19*max(int(len(str(v))*1.4/b) for v,b in zip(line,widths))))
    s.autofilter(0,0,n,len(widths)-1)
    return s
pending=lambda r:r['PreviousLink']=='0' and not r['Extra']
summary=[]
for p in range(1,174):
    rows=[r for r in data if int(r['Page'])==p]
    summary.append([p,rows[0]['Chapter'],len(rows),sum(pending(r) for r in rows),sum(r['CandidateKind']=='खुला प्रश्न' for r in rows),'N'+str(p),questions['N'+str(p)][4]])
sheet('पृष्ठ','पृष्ठ|अध्याय|खण्ड|अभ्यास बाँकी|खुला प्रश्न|अभ्यास|पृष्ठको प्रश्न',[9,40,12,18,18,12,75],summary)
sheet('खण्ड','खण्ड|पृष्ठ|अर्थ समीक्षा|मूल अंश|सन्दर्भ सङ्केत|अध्याय|खण्ड शीर्षक|स्रोत|परम्परा|पुरानो प्रश्न|थप प्रश्न|नयाँ प्रश्न|मुद्दा|सम्पादकको निर्णय|प्रमाण र संस्करण',[18,9,24,68,32,36,32,26,24,24,24,55,42,50,50],([r['ID'],int(r['Page']),r['Review'],r['ExtractedText'],r['Context'],r['Chapter'],r['Section'],r['Source'],r['LocalBadge'],r['Question'],r['NewExerciseIDs'],r['Extra'],r['Issue'],'',''] for r in data))
sheet('सन्दर्भ','सङ्केत|पृष्ठ|प्रकार|सन्दर्भमा पढ्ने अंश|स्तम्भ|खण्ड|अभ्यास बाँकी|अभ्यास सङ्केत',[22,9,23,82,46,45,32,48],([k,u['page'],u['kind'],' · '.join(u['content']),' · '.join(u.get('head',[])),' '.join(u['ids']),' '.join(u.get('pending',[])),' '.join(u.get('extra',[]))] for k,u in units.items()))
sheet('प्रश्न','प्रश्न|चिना|विषय|तह|अभ्यास|उत्तर|मूल खण्ड|स्थिति|फाइल',[20,11,24,9,54,76,44,38,16],questions.values())
sheet('जाँच बाँकी','खण्ड|पृष्ठ|प्रकार|सन्दर्भ|मूल अंश|के जाँच्ने|निष्कर्ष|प्रश्न सङ्केत',[18,9,24,26,68,55,50,22],([r['ID'],int(r['Page']),' · '.join(dict.fromkeys(units[k]['kind'] for k in r['Context'].split())),r['Context'],r['ExtractedText'],'मूल चित्रमा स्थान र सङ्केत मिलाउने' if any('चित्र' in units[k]['kind'] for k in r['Context'].split()) else 'मूल पृष्ठमा पङ्क्ति, स्तम्भ र एकाइ जाँच्ने' if any(units[k]['kind'] in ('तालिका','स्तम्भ') for k in r['Context'].split()) else 'सन्दर्भसँग पढेर नियम, अपवाद वा शीर्षक छुट्याउने। स्रोत र प्रयोग जाँच्ने।','',''] for r in data if pending(r)))
w.close()
print(len(data),'blocks',len(units),'contexts',len(questions),'reader questions',sum(map(pending,data)),'queued')
