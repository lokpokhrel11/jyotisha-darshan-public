"""Independent DE421 check for the current Kathmandu sample.
Uses the definitions and tolerances in dev/kundali/tests/independent/validate.py.
No Swiss Ephemeris or browser code is loaded. Run from checkout root.
"""
import datetime as dt
import json,math,hashlib
from pathlib import Path
from zoneinfo import ZoneInfo
import skyfield_data
from skyfield.api import load,wgs84
from skyfield import almanac
from skyfield.framelib import ecliptic_frame
from skyfield.nutationlib import iau2000a_radians,mean_obliquity

file=Path(skyfield_data.__file__).parent/'data/de421.bsp'
eph=load(str(file))
ts=load.timescale(builtin=True)
zone=ZoneInfo('Asia/Kathmandu')
lat,lon=27.7172,85.3240
earth=eph['earth']
observer=earth+wgs84.latlon(lat,lon)
def time(d):
    u=d.astimezone(dt.timezone.utc)
    return ts.ut1(u.year,u.month,u.day,u.hour,u.minute,u.second)
def precession(t):
    a=(t.tt-2451545)/36525
    return (5028.796195*a+1.1054348*a**2+0.00007964*a**3-0.000023857*a**4-0.0000000383*a**5)/3600
epoch=ts.tt(1956,3,21)
base=23+15/60+0.658/3600-math.degrees(iau2000a_radians(epoch)[0])-precession(epoch)
def positions(t):
    psi,deps=iau2000a_radians(t)
    eps=math.radians(mean_obliquity(t.tdb)/3600)+deps
    theta=math.radians(15*t.gast+lon)
    asc=math.degrees(math.atan2(math.cos(theta),-math.sin(theta)*math.cos(eps)-math.tan(math.radians(lat))*math.sin(eps)))
    center=earth.at(t)
    values=[asc]
    for body in ['sun','moon','mars barycenter','mercury barycenter','jupiter barycenter','venus barycenter','saturn barycenter']:
        values.append(center.observe(eph[body]).apparent().frame_latlon(ecliptic_frame)[1].degrees)
    ayan=precession(t)+base
    T=(t.tt-2451545)/36525
    node=125.0445479-1934.1362891*T+0.0020754*T**2+T**3/467441-T**4/60616000
    return [(v-ayan-math.degrees(psi))%360 for v in values]+[(node-ayan)%360,(node+180-ayan)%360]
def moon(t):
    angle=earth.at(t).observe(eph['moon']).apparent().frame_latlon(ecliptic_frame)[1].degrees
    return (angle-base-precession(t)-math.degrees(iau2000a_radians(t)[0]))%360
def boundary(t,angle):
    jd=t.tt
    for _ in range(10):
        jd-=((moon(ts.tt_jd(jd))-angle+180)%360-180)/13.2
    return jd
rows=json.loads(Path('practical/cases.json').read_text())['cases']
errors=[]
maxima={}
def compare(key,err,tol):
    maxima[key]=max(maxima.get(key,0),abs(err))
    if abs(err)>tol:errors.append((x['id'],key,float(err),tol))
for x in rows:
    local=dt.datetime.fromisoformat(x['date']+'T'+x['time']).replace(tzinfo=zone)
    t=time(local)
    values=positions(t)
    for n,v in enumerate(values):
        key='asc' if n==0 else 'moon' if n==2 else 'node' if n>=8 else 'planet'
        compare(key+'_arcsec',3600*((v-x['a'][n]/3600000+180)%360-180),5 if key in ('asc','moon') else 3)
        compare('D1_sign',int(v/30)-x['sign'][n],0)
        compare('D9_sign',int(v*0.3)%12-x['nav'][n],0)
    midnight=local.replace(hour=0,minute=0,second=0)
    start=time(midnight)
    rise,ok=almanac.find_risings(observer,eph['sun'],start,time(midnight+dt.timedelta(days=1)),horizon_degrees=-8.794/3600)
    assert ok[0]
    seconds=sum(int(d)*k for d,k in zip(x['sunrise'].split(':'),[3600,60,1]))
    compare('sunrise_seconds',(rise[0].ut1-start.ut1)*86400-seconds,3)
    nak=int(values[2]*3/40)
    compare('nakshatra',nak-x['a'][2]//48000000,0)
    compare('pada',int(values[2]*.3)%4+1-x['pada'],0)
    a,b=[boundary(t,i*40/3) for i in (nak,nak+1)]
    compare('elapsed_seconds',(t.tt-a)*86400-x['elapsed'],10)
    years=[7,20,6,10,7,18,16,19,17][nak%9]
    compare('balance_days',((b-t.tt)/(b-a)*years-float(x['balance']))*365.25,1.5)
print('DE421',hashlib.sha256(file.read_bytes()).hexdigest(),len(rows),'records')
print('Maximum absolute differences',json.dumps(maxima,default=float))
print('Beyond tolerance',len(errors),errors[:10])
assert not errors
