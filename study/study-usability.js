(()=>{'use strict';const panels=[...document.querySelectorAll('details.study-panel[id]')];const jump=document.getElementById('study-jump');for(const t of document.querySelectorAll('.study-panel table')){if(t.closest('.study-table-scroll'))continue;const w=document.createElement('div');w.className='study-table-scroll';w.tabIndex=0;w.setAttribute('role','region');w.setAttribute('aria-label','अध्ययन तालिका');t.before(w);w.append(t);}if(!jump)return;const select=jump.querySelector('select');for(const p of panels){const o=document.createElement('option');o.value=p.id;o.textContent=p.querySelector('summary').textContent;select.append(o);const a=document.createElement('a');a.href='#study-jump';a.className='study-return';a.textContent='↑ अध्ययन सूचीमा फर्कनुहोस्';p.append(a);}function open(id){const p=document.getElementById(id);if(!p)return;for(let x=p;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;p.scrollIntoView({block:'start'});const summary=p.querySelector('summary');if(summary)summary.focus({preventScroll:true});}jump.querySelector('[data-go]').addEventListener('click',()=>{if(select.value){history.replaceState(null,'','#'+select.value);open(select.value);}});jump.querySelector('[data-close]').addEventListener('click',()=>{panels.forEach(p=>p.open=false);});if(panels.some(p=>'#'+p.id===location.hash))open(location.hash.slice(1));})();
window.addEventListener('hashchange',()=>{
 const panel=document.getElementById(location.hash.slice(1))
 if(panel?.matches('details.study-panel')){
  panel.open=true
  panel.querySelector('summary').focus({preventScroll:true})
  panel.scrollIntoView()
 }
})
