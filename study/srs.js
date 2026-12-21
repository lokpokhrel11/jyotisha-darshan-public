// Stability in days, timestamps in milliseconds. A small FSRS-style model,
// not the fitted FSRS algorithm. Only a genuine gap counts as delayed recall.
window.JD = (() => {
  const day = 86400000, cards = new Map(), data = {};
  const S = 'jd-srs-v1', M = 'jd-mistakes-v1', N = 'jd-notes-v1';
  const ne = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
  function read(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      if (v && typeof v === 'object' && !Array.isArray(v)) return v;
    } catch {}
    return {};
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { alert('प्रगति सुरक्षित भएन। उपकरणमा खाली ठाउँ जाँच्नुहोस्।'); }
  }
  function schedule(old, grade, now = Date.now()) {
    const gap = old ? Math.max(0,(now-old.last)/day) : 0;
    const difficulty = Math.min(10,Math.max(1,(old?.difficulty ?? 5)+[0,2,1,0,-1][grade]));
    const recall = old ? (1+gap/(9*old.stability))**-1 : 1;
    const growth = (11-difficulty)*(1-recall)*[0,0,.5,2,4][grade];
    const stability = grade===1 ? 1/144 : old ?
      Math.min(3650,Math.max(1,old.stability*(1+growth))) : [0,0,1,3,7][grade];
    return {due:now+Math.round(stability*day), stability, difficulty,
      reps:(old?.reps||0)+1, lapses:(old?.lapses||0)+Number(grade===1), last:now,
      retained:grade!==1 && (gap>=7 || !!old?.retained), known:grade!==1};
  }
  function result(id, ok, title, origin) {
    const book=read(M);
    if (!ok) book[id]={title, streak:0, origin};
    else if (!book[id]) return;
    else if (++book[id].streak>=2) delete book[id];
    save(M,book);
  }
  function rate(id, grade) {
    const states=read(S);
    states[id]=schedule(states[id],grade);
    save(S,states);
    result(id,grade!==1,cards.get(id).pair[0]);
  }
  function element(parent,tag,text,click) {
    const node=document.createElement(tag);
    node.textContent=text;
    if(click) { node.type='button'; node.onclick=click; }
    parent.append(node);
    return node;
  }
  function notes(parent,id) {
    const value=read(N)[id]||{};
    const box=element(parent,'details','');
    const summary=element(box,'summary','');
    const area=element(box,'textarea','');
    area.setAttribute('aria-label','मेरो टिपोट');
    area.value=value.text||'';
    function update() {
      summary.textContent=(value.star?'★':'☆')+' चिनो र टिपोट'+(value.text?' •':'');
      star.textContent=value.star?'चिनो हटाउनुहोस्':'चिनो राख्नुहोस्';
      star.setAttribute('aria-pressed',!!value.star);
    }
    function store() {
      value.text=area.value;
      save(N,{...read(N),[id]:value});
      update();
    }
    const star=element(box,'button','',()=>{value.star=!value.star;area.dispatchEvent(new Event('input',{bubbles:true}))});
    area.oninput=store;
    update();
  }
  // Deck registration is synchronous. Parse the potentially large backup once.
  let migration={states:read(S),book:read(M)};
  document.addEventListener('DOMContentLoaded',()=>{migration=null},{once:true});
  function mount(root,key,pairs,current,shown,prefix,jump,visual) {
    const deck=key.slice(3,-3), id=k=>deck+':'+k;
    if(visual) data[deck]=visual;
    const states=migration?.states??read(S), legacy=read(key), book=migration?.book??read(M);
    let changed=false;
    const source=root.closest('[id^="bhava-study-"]')||root;
    for(const [k,pair] of Object.entries(pairs)) {
      cards.set(id(k),{pair,source:source.id,open:()=>jump(Array.isArray(pairs)?Number(k):k)});
      if(!states[id(k)] && typeof legacy[k]==='boolean') {
        const ok=legacy[k];
        const state=schedule(null,ok?3:1);
        if(!ok) {
          state.due=state.last;
          book[id(k)]??={title:pair[0],streak:0};
        }
        states[id(k)]=state;
        changed=true;
      }
    }
    if(changed) {save(S,states);save(M,book)}
    const action=a=>root.querySelector('[data-'+prefix+'action="'+a+'"]');
    const known=action('known'), missed=action('missed');
    let grade=3;
    const extra=document.createElement('span');
    missed.after(extra);
    for(const [g,label] of [[2,'गाह्रो'],[4,'सजिलो']]) {
      element(extra,'button',label,()=>{grade=g;known.click();grade=3});
    }
    const holder=document.createElement('div');
    const next=action('next');
    (next.closest('p')||next).after(holder);
    let previous;
    function refresh(force=false) {
      extra.hidden=!shown();
      if(force!==true && previous===id(current())) return;
      previous=id(current());
      holder.replaceChildren();
      notes(holder,previous);
    }
    root.addEventListener('click',e=>{
      if(shown() && (known.contains(e.target)||missed.contains(e.target)))
        rate(id(current()),known.contains(e.target)?grade:1);
    },true);
    // Register after the deck's own bubble handlers have advanced the index.
    queueMicrotask(()=>{
      root.addEventListener('click',refresh);
      root.addEventListener('change',refresh);
    });
    refresh();
    for(const k of Object.keys(pairs)) {
      const card=cards.get(id(k)),open=card.open;
      card.open=()=>{open();refresh(true);return action('next')};
      // Use the original deck actions so revision and deck counters stay in sync.
      card.review=g=>{
        open();
        action('reveal').click();
        grade=g;
        (g===1?missed:known).click();
        grade=3;
      };
    }
  }
  function sourceLink(parent,id,label,origin) {
    const step=/^course:(\d+):(\d+)$/.exec(id);
    if(step){
      const week=document.getElementById('week-'+step[1]);
      if(!week?.activate)return;
      const a=element(parent,'a',label);
      a.href='#'+week.id;
      a.onclick=e=>{
        e.preventDefault();
        window.JDStudyShow(week.id);
        week.activate(2);
        const row=week.querySelectorAll('.step-input')[Number(step[2])];
        const target=row?.hidden?[...week.querySelectorAll('.step-input:not([hidden])')].at(-1):row;
        if(target===row) row?.retry?.();
        target?.querySelector('input')?.focus();
      };
      return;
    }
    if(/^problem-[a-z]+:[01]$/.test(id)) {
      const a=element(parent,'a',label);
      a.href='#'+id.split(':')[0];
      return;
    }
    const card=cards.get(id);
    const calc=/^calc:[abc][1-5]$/.test(id);
    if(!card&&!calc&&!id.startsWith('exam:')) return;
    const a=element(parent,'a',label);
    a.href='#'+(card?.source||(calc?'ganana-study':'bhava-exam'));
    a.onclick=e=>{
      e.preventDefault();
      window.JDStudyShow(a.hash.slice(1));
      let target;
      if(card) target=card.open();
      else if(calc) {
        document.querySelector('[data-tab="'+id[5].toUpperCase()+'"]').click();
        JD.retryCalc(origin);
        target=document.querySelector('[data-step="'+id.slice(5)+'"]');
      } else {
        JD.retryExam(id.slice(5));
        target=document.querySelector('#bhava-exam [data-status]');
      }
      requestAnimationFrame(()=>{
        for(let n=target;n;n=n.parentElement) if(n.tagName==='DETAILS') n.open=true;
        (target?.hidden||target?.closest('[hidden]')?target.parentElement.parentElement:target)?.scrollIntoView({block:'center'});
      });
    };
  }
  function mastery(box) {
    const states=read(S), all=[...cards.keys()].map(id=>states[id]).filter(Boolean);
    const topics=[];
    let checked=0,total=0;
    for(const [k,v] of Object.entries(read('jd-checked-v1'))) {
      checked+=v?.correct|0;total+=v?.total|0;
      if(v?.total>=5) topics.push([k,v.correct/v.total,'bhava-exam']);
    }
    for(const [k,v] of Object.entries(read('jd-ganana-v1'))) {
      checked+=v?.c|0;total+=v?.t|0;
      if(v?.t>=5) topics.push([{A:'घण्टा ↔ घडी',B:'इष्टकाल',C:'भयात, भभोग, चरण'}[k],(v.c||0)/v.t,'ganana-study',k]);
    }
    const panel=element(box,'section','');
    panel.className='jd-panel';
    element(panel,'h3','स्मरण र जाँच');
    const count=key=>ne(all.filter(s=>s[key]).length);
    element(panel,'p','स्वमूल्याङ्कन · सम्झिएका '+count('known')+' कार्ड । ७ दिन वा बढीको अन्तरपछि सम्झिएका '+count('retained')+' कार्ड।');
    element(panel,'p','स्वचालित जाँच · परीक्षा र हिसाबका सही उत्तर '+ne(checked)+' / '+ne(total));
    if(topics.length) element(panel,'strong','थप अभ्यास चाहिने विषय · कम्तीमा ५ प्रयास');
    if(!topics.length) element(panel,'p','परीक्षा वा हस्त-गणना गरेपछि यहाँ नतिजा देखिन्छ।');
    for(const [name,ratio,route,k] of topics.sort((a,b)=>a[1]-b[1]).slice(0,3)) {
      const a=element(element(panel,'div',''),'a',name+' · '+ne(Math.round(100*ratio))+'% →');
      a.href='#'+route;
      a.onclick=()=>{
        if(k) document.querySelector('[data-tab="'+k+'"]')?.click();
        else {
          const select=document.querySelector('#bhava-exam [data-mode]');
          if([...select.options].some(o=>o.value===name)) select.value=name;
        }
      };
    }
  }
  function plan(home) {
    const states=read(S);
    const due=[...cards.keys()].filter(id=>states[id]?.due<=Date.now());
    const groups=new Map();
    for(const id of due.sort((a,b)=>states[a].due-states[b].due)) {
      const deck=id.split(':')[0];
      if(!groups.has(deck)) groups.set(deck,[]);
      groups.get(deck).push(id);
    }
    const queue=[];
    while(queue.length<due.length) for(const group of groups.values()) if(group.length) queue.push(group.shift());
    const panel=document.createElement('section');
    panel.className='jd-panel';
    home.querySelector('.home-hero').after(panel);
    element(panel,'h2','आजको अभ्यास');
    if(!Object.keys(states).length && !Object.keys(read(M)).length && !Object.keys(read(N)).length){
      element(panel,'p','पाठ हेरेपछि उत्तर छोपेर सम्झनुहोस्। त्यसपछि आफैँ हिसाब वा चिना जाँच्नुहोस्।');
    }
    const session=element(panel,'div','');
    session.tabIndex=-1;
    session.setAttribute('aria-live','polite');
    function draw(reverse=false) {
      session.replaceChildren();
      const id=queue[0];
      if(!id) {element(session,'p','आजको पुनरावृत्ति पूरा भयो।');return}
      const [q,a]=cards.get(id).pair;
      element(session,'small','बाँकी '+ne(queue.length));
      element(session,'h3',reverse?a:q);
      if(/^[\p{L}\p{M}]+$/u.test(a))
        element(session,'button',reverse?'सीधा अभ्यास':'उल्टो अभ्यास',()=>draw(!reverse));
      const reveal=element(session,'button','उत्तर हेर्नुहोस्',()=>{
        reveal.remove();
        element(session,'p',reverse?q:a);
        ['फेरि पढ्छु','गाह्रो','सम्झिएँ','सजिलो'].forEach((label,i)=>{
          element(session,'button',label,()=>{
            cards.get(id).review(i+1);
            queue.shift();
            draw();
            session.focus();
            lists();
            panel.querySelector('.jd-panel').remove();
            mastery(panel);
          });
        });
      });
      notes(session,id);
      session.oninput=lists;
      sourceLink(session,id,'मूल पाठ →');
    }
    const title='आज दोहोर्‍याउनुपर्ने '+ne(queue.length)+' कार्ड';
    if(queue.length) element(session,'button',title+' →',()=>{draw();session.focus()});
    else if(Object.keys(states).length) element(session,'p','अहिलेलाई कार्डको पुनरावृत्ति सकियो।');
    const weekly=read('jd-course-v1');
    window.coursePath.forEach((l,i)=>{
      const id='week-'+(i+1);
      if(weekly[id+':recall']!==0 && !(weekly[id+':schedule']?.due<=Date.now()))return;
      const a=element(element(panel,'div',''),'a','फेरि सम्झौँ · '+l.recall[0]);
      a.href='#'+id;
      a.onclick=()=>document.getElementById(id).activate(1);
    });
    const library=element(panel,'div','');
    function lists() {
      library.replaceChildren();
      for(const [title,items] of [['गल्ती पुस्तिका',read(M)],['चिनो र टिपोट',read(N)]]) {
        const entries=Object.entries(items).filter(([,v])=>v&&(v.title||v.star||v.text));
        const list=element(library,'details','');
        element(list,'summary',title+' · '+ne(entries.length));
        if(title==='गल्ती पुस्तिका') element(list,'small','लगातार दुई पटक सही भएपछि सूचीबाट हट्छ।');
        for(const [id,v] of entries) {
          const p=element(list,'p','');
          sourceLink(p,id,v.title||cards.get(id)?.pair[0],v.origin);
          if(v.text) element(p,'small',v.text);
          if(v.title) element(p,'small',' · '+ne(v.streak)+'/२');
        }
      }
    }
    lists();
    if(Object.keys(states).length || Object.keys(read('jd-checked-v1')).length || Object.keys(read('jd-ganana-v1')).length) mastery(panel);
  }
  function exam(x,ok) {
    result('exam:'+x.id,ok,x.q);
    if(x.type==='recall') return;
    const stats=read('jd-checked-v1');
    const row=stats[x.cat]??={correct:0,total:0};
    row.total++;
    if(ok) row.correct++;
    save('jd-checked-v1',stats);
  }
  return {mount,exam,result,schedule,plan,mastery,data};
})();
