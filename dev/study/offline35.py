"""Bundle the personal source reader outside the site, without remote requests."""
from pathlib import Path
import json,re,sys
root=Path(sys.argv[1]).resolve()
assert not root.is_relative_to(Path.cwd())
src=Path('study/notes')
html=(src/'library.html').read_text()
css=Path('practical/study.css').read_text()
html=re.sub('<link rel="stylesheet".*',lambda m:'<style>'+css+'</style>',html)
html=re.sub('<header>.*</header>','',html)
html=html.replace('<details id="load">','<details id="load" hidden>')
def embed(key,text):
    return '<script type="application/json" id="'+key+'">'+text.replace('<',r'\u003c')+'</script>'
db=json.loads(Path('practical/cases.json').read_text())
bank={key:json.loads((src/(key+'.json')).read_text()) for key in ('catalog','pages','extra','conditions')}
bank['charts']={c['id']:' · '.join(f"{p} {db['S'][s]} ({h})" for p,s,h in zip(db['P'],c['sign'],c['house'])) for c in db['cases']}
scripts=embed('book',(root/'source35.json').read_text())+embed('bank',json.dumps(bank,ensure_ascii=False))
js=(src/'library.js').read_text()
js=re.sub('const file=.*',"const bank=JSON.parse(el('bank').textContent)\nconst file=async name=>bank[name]",js)
js=js[:js.index(" link('पृष्ठको अभ्यास'")]+"""
 if(current.case)node('p','ग्रह · राशि (भाव) — '+bank.charts[current.case],lesson)
 const refs=new Set(current.extra||[])
 const related=publicItems.filter(x=>refs.has(x.key)||x.key==='N'+page)
 for(const x of related){
  if(x===current)continue
  const btn=node('button',x.key,el('jump'))
  btn.onclick=()=>{
   el('query').value=x.key
   el('page').value=el('kind').value=''
   el('marked').checked=el('pending').checked=false
   filter()
   show(results.indexOf(x))
  }
 }
"""+js[js.index(" el('original').hidden"):]
js=js.replace('start(publicItems)',"loadSource(JSON.parse(el('book').textContent))")
assert '</script' not in js
html=html.replace('<script type="module" src="library.js"></script>',scripts+'<script type="module">'+js+'</script>')
(root/'Study-35.html').write_text(html)
