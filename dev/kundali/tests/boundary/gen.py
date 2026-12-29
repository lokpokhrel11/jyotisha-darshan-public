#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Births placed a few seconds either side of a change: lagna sign, navamsa lagna, Moon sign, nakshatra, pada, tithi,
sunrise and local midnight, plus lunar-year cases. The moments are found with pyswisseph and the JPL-based files, not
with the app. Random samples almost never land this close to a boundary. Usage: gen.py <ephe dir> > cases.json"""
import sys, json, random, datetime as dt
from zoneinfo import ZoneInfo
import swisseph as swe
swe.set_ephe_path(sys.argv[1]); random.seed(20261228)
SID={'lahiri':swe.SIDM_LAHIRI,'raman':swe.SIDM_RAMAN,'krishnamurti':swe.SIDM_KRISHNAMURTI}
PLACES=[('Kathmandu',27.7172,85.324,'Asia/Kathmandu'),('Dang',28.05,82.3,'Asia/Kathmandu'),('Varanasi',25.3176,82.9739,'Asia/Kolkata'),('Chennai',13.0827,80.2707,'Asia/Kolkata'),
 ('Vancouver',49.2827,-123.1207,'America/Vancouver'),('New York',40.7128,-74.006,'America/New_York'),('London',51.5074,-0.1278,'Europe/London'),('Sydney',-33.8688,151.2093,'Australia/Sydney'),('Doha',25.2854,51.531,'Asia/Qatar')]
F=swe.FLG_SWIEPH|swe.FLG_SIDEREAL
def lon(jd,b): return swe.calc_ut(jd,b,F)[0][0]
def asc(jd,la,lo): return swe.houses_ex(jd,la,lo,b'W',swe.FLG_SIDEREAL)[1][0]
VAL={'lagna':(lambda j,p:asc(j,p[1],p[2]),30),'d9lagna':(lambda j,p:asc(j,p[1],p[2]),10/3),'moonsign':(lambda j,p:lon(j,1),30),'nakshatra':(lambda j,p:lon(j,1),40/3),'pada':(lambda j,p:lon(j,1),10/3),
 'tithi':(lambda j,p:(lon(j,1)-lon(j,0))%360,12)}
STEP={'lagna':.02,'d9lagna':.004,'moonsign':.2,'nakshatra':.1,'pada':.04,'tithi':.1}
SIDE={'lagna':2,'d9lagna':2,'moonsign':12,'nakshatra':12,'pada':12,'tithi':12,'sunrise':3,'midnight':1}
def nxt(kind,jd,p):
    f,w=VAL[kind]; k=lambda j:int(f(j,p)//w)
    a=jd; k0=k(a)
    while k(a+STEP[kind])==k0: a+=STEP[kind]
    b=a+STEP[kind]
    for _ in range(40):
        m=(a+b)/2
        if k(m)==k0: a=m
        else: b=m
    return b
def utc(jd): return dt.datetime(2000,1,1,12,tzinfo=dt.timezone.utc)+dt.timedelta(days=jd-2451545.0)
out=[]
def add(kind,side,u,p,ay,node):
    l=u.astimezone(ZoneInfo(p[3])).replace(microsecond=0)
    n=l.replace(tzinfo=None)
    if n.replace(tzinfo=ZoneInfo(p[3]),fold=0).utcoffset()!=n.replace(tzinfo=ZoneInfo(p[3]),fold=1).utcoffset(): return
    out.append(dict(id=f'{kind}-{len(out):03d}-{side}',kind=kind,side=side,date=n.strftime('%Y-%m-%d'),time=n.strftime('%H:%M:%S'),place=p[0],lat=p[1],lon=p[2],zone=p[3],ayan=ay,node=node))
for i in range(22):
    for kind in ['lagna','d9lagna','moonsign','nakshatra','pada','tithi','sunrise','midnight']:
        p=random.choice(PLACES); ay=random.choice(['lahiri','lahiri','raman','krishnamurti']); node=random.choice(['mean','true'])
        d=dt.datetime(random.randint(1944,2050),random.randint(1,12),random.randint(1,28),random.randint(0,23),tzinfo=dt.timezone.utc)
        jd=swe.julday(d.year,d.month,d.day,d.hour); swe.set_sid_mode(SID[ay],0,0)
        if kind=='sunrise':
            r=swe.rise_trans(jd,swe.SUN,swe.CALC_RISE|swe.BIT_HINDU_RISING,(p[2],p[1],0),0,15,swe.FLG_SWIEPH); u=utc(r[1][0])
        elif kind=='midnight':
            l=d.astimezone(ZoneInfo(p[3])); u=l.replace(hour=0,minute=0,second=0,microsecond=0).astimezone(dt.timezone.utc)
        else: u=utc(nxt(kind,jd,p))
        for side in ('before','after'): add(kind,side,u+dt.timedelta(seconds=SIDE[kind]*(1 if side=='after' else -1)),p,ay,node)
# lunar month and year around the turn of the civil year and the lunar year
for y in range(1950,2050,4):
    for m,d in ((1,3),(1,12),(3,15),(3,25),(4,5),(4,18),(12,28)):
        out.append(dict(id=f'lunaryear-{len(out):03d}',kind='lunaryear',side='',date=f'{y}-{m:02d}-{d:02d}',time='12:00:00',place='Kathmandu',lat=27.7172,lon=85.324,zone='Asia/Kathmandu',ayan='lahiri',node='mean'))
json.dump(out,open(1,'w'))
