# SPDX-License-Identifier: AGPL-3.0-or-later
import random, json
random.seed(108)
places=[('Kathmandu',27.7172,85.324,'Asia/Kathmandu'),('Pokhara',28.2096,83.9856,'Asia/Kathmandu'),('Biratnagar',26.4525,87.2718,'Asia/Kathmandu'),('Nepalgunj',28.05,81.6167,'Asia/Kathmandu'),('Ghodagaun',28.35,82.67,'Asia/Kathmandu'),
('Delhi',28.6139,77.209,'Asia/Kolkata'),('Varanasi',25.3176,82.9739,'Asia/Kolkata'),('Vancouver',49.2827,-123.1207,'America/Vancouver'),('New York',40.7128,-74.006,'America/New_York'),('London',51.5074,-0.1278,'Europe/London'),
('Sydney',-33.8688,151.2093,'Australia/Sydney'),('Doha',25.2854,51.531,'Asia/Qatar'),('Tokyo',35.6762,139.6503,'Asia/Tokyo'),('Reykjavik',64.1466,-21.9426,'Atlantic/Reykjavik'),('Tromso',69.6492,18.9553,'Europe/Oslo'),('Sao Paulo',-23.5505,-46.6333,'America/Sao_Paulo'),('Cape Town',-33.9249,18.4241,'Africa/Johannesburg')]
cases=[]
for i in range(240):
    pl=random.choice(places)
    y=random.randint(1900,2080); m=random.randint(1,12); d=random.randint(1,28)
    hh=random.randint(0,23); mm=random.randint(0,59); ss=random.randint(0,59)
    cases.append(dict(id=i,place=pl[0],lat=pl[1],lon=pl[2],zone=pl[3],date=f'{y:04d}-{m:02d}-{d:02d}',time=f'{hh:02d}:{mm:02d}:{ss:02d}',ayan=random.choice(['lahiri']*4+['raman','krishnamurti']),node=random.choice(['mean','mean','true'])))
json.dump(cases,open('cases.json','w'),indent=0)
print(len(cases))
