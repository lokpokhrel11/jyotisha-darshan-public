"""Numerical cross-check of the five Saturn boundary dates, using Nepal time."""
from datetime import date,timedelta
import swisseph as swe
swe.set_sid_mode(swe.SIDM_LAHIRI)
def pos(d):
    jd=swe.julday(d.year,d.month,d.day,0)-5.75/24
    def sign(t):
        x,_=swe.calc_ut(t,swe.SATURN,swe.FLG_MOSEPH|swe.FLG_SIDEREAL)
        return int(x[0]//30)+1
    lo=jd
    hi=jd+1
    prev=sign(lo)
    if prev==sign(hi):return
    for i in range(30):
        m=(lo+hi)*0.5
        if sign(m)==prev:lo=m
        else:hi=m
    print(d,'NPT %02d:%02d'%(int((hi-jd)*24),int((hi-jd)*1440)%60),prev,'to',sign(hi))
print('Lahiri, geocentric apparent, Swiss Ephemeris',swe.version,'Moshier, minute truncated')
d=date(2023,1,1)
while d<date(2028,12,31):
    pos(d)
    d+=timedelta(days=1)
