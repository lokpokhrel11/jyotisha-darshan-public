#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Compares the app's answers beside a boundary (run.cjs) with pyswisseph + JPL-based files and Python zoneinfo.
Every category must match on both sides of the change. Usage: validate.py <ephe dir> <app output.json> [report.json]"""
import sys, json, datetime as dt, collections
from zoneinfo import ZoneInfo
import swisseph as swe
swe.set_ephe_path(sys.argv[1]); D=json.load(open(sys.argv[2]))
SID={'lahiri':swe.SIDM_LAHIRI,'raman':swe.SIDM_RAMAN,'krishnamurti':swe.SIDM_KRISHNAMURTI}
S='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split()
WD='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split()
MONTHS=['Caitra','Vaiśākha','Jyeṣṭha','Āṣāḍha','Śrāvaṇa','Bhādrapada','Āśvina','Kārttika','Mārgaśīrṣa','Pauṣa','Māgha','Phālguna']
YEARS=[7,20,6,10,7,18,16,19,17]; LORD=['Ketu','Venus','Sun','Moon','Mars','Rāhu','Jupiter','Saturn','Mercury']
F=swe.FLG_SWIEPH|swe.FLG_SIDEREAL|swe.FLG_SPEED
def jd_of(u): return swe.julday(u.year,u.month,u.day,u.hour+u.minute/60+u.second/3600)
def utc(jd): return dt.datetime(2000,1,1,12,tzinfo=dt.timezone.utc)+dt.timedelta(days=jd-2451545.0)
def L(j,b): return swe.calc_ut(j,b,F)[0][0]
def newmoon(j,back):   # nearest new moon at or before (back) / after j, by stepping and bisection
    f=lambda t:(L(t,1)-L(t,0)+180)%360-180
    step=-.5 if back else .5; a=j
    while True:
        b=a+step; x,y=f(a),f(b); lo,hi=(b,a) if back else (a,b)
        if f(lo)<=0<f(hi) and f(hi)-f(lo)<20: break
        a=b
    for _ in range(45):
        m=(lo+hi)/2
        if f(m)<=0: lo=m
        else: hi=m
    return hi
def lunar(j):
    a=newmoon(j,True); b=newmoon(j+1e-6,False); sa,sb=int(L(a,0)//30),int(L(b,0)//30)
    m=(sa+1)%12; adh=sa==sb
    t=a; mm=m                                    # walk back to the new moon that opened this lunar year (Caitra)
    while mm!=0: t=newmoon(t-1,True); mm=(int(L(t,0)//30)+1)%12
    prev=newmoon(t-1,True)
    if (int(L(prev,0)//30)+1)%12==0: t=prev      # an adhika Caitra opens the year here
    return m,adh,utc(t).year-78
bad=collections.defaultdict(list); n=collections.Counter(); near=[]
for cid,r in D.items():
    c=r['case']; k=c['kind']
    if r['error']: bad['error'].append((cid,r['error'])); continue
    swe.set_sid_mode(SID[c['ayan']],0,0); z=ZoneInfo(c['zone'])
    loc=dt.datetime.fromisoformat(c['date']+'T'+c['time']).replace(tzinfo=z); u=loc.astimezone(dt.timezone.utc); j=jd_of(u)
    A=swe.houses_ex(j,c['lat'],c['lon'],b'W',swe.FLG_SIDEREAL)[1][0]; M=L(j,1); Su=L(j,0); m=r['metrics']
    def eq(name,got,want):
        n[name]+=1
        if got!=want: bad[name].append((cid,got,want))
    eq('lagna sign',m['Lagna'].split()[0],S[int(A//30)]); eq('navamsa lagna',m['Navāṃśa lagna'],S[int(A/(10/3))%12])
    eq('Moon sign',m['Moon sign'],S[int(M//30)]); step=int(M/(10/3)); eq('pada',int(m['Nakṣatra and pāda'].split(' · ')[1]),step%4+1)
    pos=[x/3600000 for x in r['positions']]
    eq('nakshatra',int(pos[2]/(40/3)),step//4); eq('dasha lord',r['dasha0'][0].split(' · ')[0],LORD[(step//4)%9]); eq('D9 Moon',r['planets'][1][4],S[step%12])
    T=int(((M-Su)%360)//12); eq('tithi paksha',m['Tithi at birth'].startswith('Śukla') or 'Pūrṇimā' in m['Tithi at birth'],T<15); app_t=int(((pos[2]-pos[1])%360)//12); eq('tithi',app_t,T)
    eq('Moon house',int(r['planets'][1][3]),(int(M//30)-int(A//30))%12+1)
    eq('UTC offset',r['astronomy']['offset'].replace('−','-'),(lambda s:('-' if s<0 else '+')+'%02d:%02d'%(abs(s)//3600,abs(s)//60%60)+(':%02d'%(abs(s)%60) if abs(s)%60 else ''))(int(loc.utcoffset().total_seconds())))
    # sunrise, weekday from sunrise and ishtakala
    mid=loc.replace(hour=0,minute=0,second=0)
    def rise(day): return utc(swe.rise_trans(jd_of(day.astimezone(dt.timezone.utc)),swe.SUN,swe.CALC_RISE|swe.BIT_HINDU_RISING,(c['lon'],c['lat'],0),0,15,swe.FLG_SWIEPH)[1][0])
    ri=rise(mid); before=u<ri; base=rise((loc.replace(tzinfo=None)-dt.timedelta(days=1)).replace(hour=0,minute=0,second=0,tzinfo=z)) if before else ri
    wd=[v for q,v in m.items() if q.startswith('Weekday')][0]; eq('weekday from sunrise',wd,WD[(loc-dt.timedelta(days=1 if before else 0)).weekday()])
    n['ishtakala']+=1
    if abs(r['sunrise']['elapsed']-(u-base).total_seconds())>2: bad['ishtakala'].append((cid,r['sunrise']['elapsed'],(u-base).total_seconds()))
    lu=r['astronomy']['lunar']; mo,ad,sk=lunar(j); eq('lunar month',(lu['month'],lu['adhika']),(mo,ad))
    txt=m['Lunar month · amānta']; eq('Śaka and Vikram year',(txt.split('Śaka ')[1]),f'{sk} · VS {sk+135}')
    if mo==0 and ad: near.append(cid)
print('charts',len(D)); 
for k in n: print(f"  {k:24s} {n[k]-len(bad[k])} of {n[k]} agree")
for k,v in bad.items():
    if v: print('DIFF',k,len(v)); [print('   ',x,D[x[0]]['case']['date'],D[x[0]]['case']['time'],D[x[0]]['case']['place']) for x in v[:12]]
print('births in an adhika Caitra (year convention needs a practitioner):',near)
if len(sys.argv)>3: json.dump({'checked':n,'different':bad},open(sys.argv[3],'w'),ensure_ascii=False,indent=1)
t=sum(map(len,bad.values())); print('FAIL' if t else 'PASS',t,'differences'); sys.exit(1 if t else 0)
