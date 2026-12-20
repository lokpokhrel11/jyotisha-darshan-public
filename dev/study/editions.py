"""Compare diagnostic words in two dated academic e-texts. No full texts shipped."""
import re,hashlib,sys
from pathlib import Path
root=Path(sys.argv[1])
def read(name,digest):
    content=(root/name).read_bytes()
    assert hashlib.sha256(content).hexdigest()==digest
    return content.decode()
j=read('jataka.htm','679cf0009b78a71f40138282ae4dd999ed8e971bb71fe71344b0ae4af76837a0')
s=read('samhita.htm','0f0bd366f1e5318942a42c716da97cd403ab2f47c28ddb3e4ad76cf1b3caae84')
for i,line in enumerate(Path('dev/study/verses.tsv').read_text().splitlines(),1):
    ref,n,v,jword,sword,comment=line.split('\t')
    assert i==int(n)
    bj=re.search(r'<p id="BJ_16\.'+v[:2]+'">(.*?)<span',j,re.S)[1]
    bs=re.findall('<p>100[.]'+v[:2]+r'(ab|cd)/ (.*?)</p>',s)
    assert len(bs)==2
    if v[2:]:bj=bj.split('<br />')[int(v.endswith('cd'))]
    assert jword in bj and sword in ' '.join(t for h,t in bs if not v[2:] or v[2:]==h),ref
    print(ref,'BJ 16.'+v,'BS 100.'+v,jword,sword)
assert i==27
for expr in ('97 nakṣatrakarmaguṇādhyāyaḥ','98 tithikarmaguṇādhyāyaḥ','97.05ab/ śakro nirṛtis','98.02cd/ nandā bhadrā vijayā','99.02ab/ kṛṣṇa^caturdaśyardhād'):
    assert expr in s
for v,word in [('06','budha.sūrya.sutau'),('13','tri.daśa.tri.koṇa'),('14','kaṭuka.lavaṇa.tikta')]:
    assert word in re.search('<p id="BJ_02[.]'+v+'">(.*?)<span',j,re.S)[1]
print('27 paired passage markers plus chapter names, deity, tithi, karana, planetary categories, aspects and taste markers passed')
