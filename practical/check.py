import json,datetime as dt,swisseph as swe,nepali_datetime as bs
swe.set_sid_mode(swe.SIDM_LAHIRI)
flags=swe.FLG_SIDEREAL|swe.FLG_MOSEPH|swe.FLG_SPEED
data=json.load(open('practical/cases.json'))
rows=data['cases']
assert len(set(x['date'] for x in rows))==120
assert len(set(q['id'] for x in rows for q in x['questions']))==600
assert all(sum(x['h']==i for x in rows)==10 for i in range(1,13))
def moon(t):return swe.calc_ut(t,1,flags)[0][0]
def boundary(t,angle):
 for _ in range(8):t-=((moon(t)-angle+180)%360-180)/13.2
 return t
order='केतु शुक्र सूर्य चन्द्र मङ्गल राहु बृहस्पति शनि बुध'.split()
years=[7,20,6,10,7,18,16,19,17]
errors=[]
for x in rows:
 d=dt.datetime.fromisoformat(x['date']+'T'+x['time'])
 assert str(bs.date.from_datetime_date(d.date()))==x['bs'],x['id']
 assert 'सोमबार मङ्गलबार बुधबार बिहीबार शुक्रबार शनिबार आइतबार'.split()[d.weekday()]==x['weekday'],x['weekday']
 start=swe.julday(d.year,d.month,d.day,-5.75)
 jd=start+(d.hour*3600+d.minute*60+d.second)/86400
 rise=swe.rise_trans(start,0,swe.CALC_RISE|swe.BIT_HINDU_RISING,(85.324,27.7172,0),0,15,swe.FLG_MOSEPH)[1][0]
 assert abs((rise-start)*86400-sum(int(n)*v for n,v in zip(x['sunrise'].split(':'),[3600,60,1])))<1.1
 assert abs(sum(float(n)*u for n,u in zip(x['ishta'].split()[::2],[1440,24,.4]))-(jd-rise)*86400)<1.1
 a=[swe.houses_ex(jd,27.7172,85.324,b'W',swe.FLG_SIDEREAL)[1][0]]
 a.extend(swe.calc_ut(jd,n,flags)[0][0] for n in [0,1,4,2,5,3,6,10])
 a.append((a[-1]+180)%360)
 for i,v in enumerate(a):
  errors.append(abs(v-x['a'][i]/3600000))
  assert int(v/30)==x['sign'][i] and int(v*3/10)%12==x['nav'][i]
  assert (int(v/30)-int(a[0]/30))%12+1==x['house'][i]
 n=int(a[2]*3/40)
 assert x["nak"]=="अश्विनी भरणी कृत्तिका रोहिणी मृगशिरा आर्द्रा पुनर्वसु पुष्य आश्लेषा मघा पूर्वाफाल्गुनी उत्तराफाल्गुनी हस्त चित्रा स्वाती विशाखा अनुराधा ज्येष्ठा मूल पूर्वाषाढा उत्तराषाढा श्रवण धनिष्ठा शतभिषा पूर्वाभाद्रपदा उत्तराभाद्रपदा रेवती".split()[n]
 assert int(a[2]*.3)%4+1==x['pada']
 entry=boundary(jd,n*40/3)
 exit_time=boundary(jd,(n+1)*40/3)
 frac=(jd-entry)/(exit_time-entry)
 assert abs(years[n%9]*(1-frac)-float(x['balance']))<.00051
 rem=frac*120
 for j in range(n,n+9):
  rem-=years[j%9]
  if rem<=0:break
 assert x['dasha']==order[n%9]+' / '+order[j%9]
 review=swe.julday(2026,4,14,6.25)
 for idx,planet in [(5,5),(7,6)]:
  assert abs(swe.calc_ut(review,planet,flags)[0][0]-x['transit'][idx]/3600000)<.0001
 cursor=jd-frac*years[n%9]*365.25
 for major in range(n,n+9):
  for minor in range(major,major+9):
   cursor+=years[major%9]*years[minor%9]/120*365.25
   if cursor>review:break
  if cursor>review:break
 assert x['reviewPair']==order[major%9]+' / '+order[minor%9]
 assert data['P'][[3,6,4,2,1,4,6,3,5,7,7,5][(x['sign'][0]+x['h']-1)%12]]==x['questions'][0]['key']
assert max(errors)<.0001
print('120 dates, weekdays, sunrise, D1/D9, pada, Vimshottari lord, balance and antar, house keys passed. Max angular difference in degrees',max(errors))
single_count=yoga_count=0
for x in rows:
 q=x['questions']
 assert [r['level'] for r in q]==[1,2,3,2,3]
 assert all(r['refs'] and len(r['hints'])==2 and r['answer'] for r in q)
 vacant=min(set(range(1,13))-set(x['house'][1:]),key=lambda h:(h-x['h'])%12)
 assert f'खाली भाव {vacant} हो' in q[3]['answer'][0]
 single=(x['sign'][0]+vacant-1)%12 in (3,4)
 assert single==('अर्को राशि छैन' in q[3]['answer'][1])
 single_count+=single
 for i,(name,signs) in enumerate(zip(['रुचक','भद्र','हंस','मालव्य','शश'],[{0,7,9},{2,5},{8,11,3},{1,6,11},{9,10,6}]),3):
  expected=x['house'][i]%3==1 and x['sign'][i] in signs
  assert expected==any(a.startswith(name+'को') for a in q[4]['answer'])
  yoga_count+=expected
print('120 empty-house choices,',single_count,'single-ruler exceptions, 600 yoga eligibility checks,',yoga_count,'preliminary candidates')

# Claude continuation: every exercise has a mistake, an alternative reading and an
# explicit uncertainty; the chart-derived parts agree with the stored chart.
import json as _json
_d=_json.load(open('practical/cases.json')); _P,_S=_d['P'],_d['S']
_lord=[3,6,4,2,1,4,6,3,5,7,7,5]; _ex=[0,0,0,9,5,3,11,6]; _yoga=['','','','रुचक','भद्र','हंस','मालव्य','शश']
_ne=lambda s:''.join('०१२३४५६७८९'[int(c)] if c.isdigit() else c for c in s)
for _c in _d['cases']:
    _s=_c['sign']; _h=_c['h']-1
    for _q in _c['questions']: assert _q.get('mistake') and _q.get('alt') and _q.get('uncertain'),_q['id']
    _deg=(_c['a'][0]/3600000)%30
    assert _ne(f'{_deg:.1f}') in _c['questions'][0]['uncertain'],_c['id']
    _ms=(_s[2]+_h)%12
    assert f"{_S[_ms]} राशि र स्वामी {_P[_lord[_ms]]}" in _c['questions'][0]['alt'],_c['id']
    _cand=[n for n in [3,4,5,6,7] if (_s[n]-_s[2])%12 in (0,3,6,9) and (_lord[_s[n]]==n or _s[n]==_ex[n])]
    assert [n for n in [3,4,5,6,7] if f"{_yoga[n]} ({_P[n]})" in _c['questions'][4]['alt']]==_cand,_c['id']
print('600 mistakes, alternative readings and uncertainties; lagna degree, Moon-chart house and Moon-kendra candidates agree with stored charts')
