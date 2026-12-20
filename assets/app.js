/* Four pretranslated, same-origin reading editions. The two HTML originals remain usable without scripting. */
(() => {
 'use strict';
 const script=document.currentScript?.src;
 const url=new URL(location.href);
 const opt=url.searchParams.get('lang');
 const nav=document.querySelector('nav.lang');
 if(!nav||!script)return;
 const original=document.documentElement.lang.slice(0,2);
 const choices={de:'Deutsch',fr:'Français',es:'Español',it:'Italiano'};
 const notices={
 de:['Aus dem Englischen maschinell übersetzt und mit KI redigiert.','Englisches Original'],
 fr:['Traduction automatique de l’anglais, révisée avec l’aide de l’IA.','Original anglais'],
 es:['Traducción automática del inglés revisada con ayuda de IA.','Original en inglés'],
 it:['Traduzione automatica dall’inglese rivista con l’aiuto dell’IA.','Originale inglese']
 };
 const extra=Object.hasOwn(choices,opt);
 const canon=new URL(nav.querySelector('[hreflang="en-GB"]').href);
 function to(code){
   const dest=new URL(canon);
   dest.search=location.search;
   if(code)dest.searchParams.set('lang',code);else dest.searchParams.delete('lang');
   dest.hash=location.hash;
   return dest;
 }
 // Resolve former catalogue searches to their new shelf, preserving old bookmarks.
 const oldRef=(url.searchParams.get('q')||'').trim().toUpperCase();
 if(url.pathname.includes('/collection/frameworks/')&&/^FW-0[0-9]{2}$/.test(oldRef)){
   const id=Number(oldRef.slice(3));
   if(id>=1&&id<=37&&![4,8,11,12,18,20,22,24].includes(id)){
      const path=[10,13,15,28,29,30,31,32,33,34,35].includes(id)?'ebooks':'about/philosophy';
      const target=new URL(path+'/index.html',document.querySelector('header .brand').href);
      target.hash=[13,31,33].includes(id)?'writing':oldRef;if(extra)target.searchParams.set('lang',opt);
      location.replace(target);return;
   }
 }
 if(extra&&original!=='en'){location.replace(to(opt));return}
 // Update shared navigation without changing the archived publication dates of the essays.
 const homeLink=document.querySelector('header .brand');
 if(homeLink){
   const books=new URL('ebooks/index.html',homeLink.href);
   const music=new URL('music/index.html',homeLink.href);
   const here=url.pathname.replace(/\/$/,'/index.html')===music.pathname;
   for(const area of document.querySelectorAll('nav.major,.directory,.footline nav')){
     const links=Array.from(area.querySelectorAll('a[href]'));
     const ref=links.find(a=>a.href===books.href);
     if(!ref||links.some(a=>a.href===music.href))continue;
     const link=ref.cloneNode(true);
     link.href=music.href;
     link.firstChild.textContent=original==='nl'?'Muziek':'Music';
     if(here)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
     ref.after(link);
   }
   const edition=document.querySelector('footer .end span:nth-child(2)');
   if(edition&&edition.textContent.toLowerCase()==='19 december 2026'){
     edition.textContent=original==='nl'?'20 december 2026':'20 December 2026';
   }
 }
 const clean=s=>s.replace(/\s+/gu,' ').trim();
 const start=(pairs)=>{
   const table=new Map(pairs);
   const get=s=>typeof s==='string'&&table.has(clean(s))?s.replace(/^(\s*)[\s\S]*?(\s*)$/u,(_,a,b)=>a+table.get(clean(s))+b):s;
   window.readWord=get;
   const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
   const queue=[];
   for(let n=walker.nextNode();n;n=walker.nextNode()){
      if(!n.parentElement.closest('script,style,svg,.lang,[translate=no],code,pre,textarea,#bitcoin-address,figcaption cite,.sources a[rel],.volume h3')&&n.data.trim())queue.push(n);
   }
   for(const node of queue){
      if(node.parentElement.classList.contains('issue') && /^Journal [0-9]{1,3}$/.test(node.data)){
        node.data=get('Journal')+node.data.slice(7);
      }else node.data=get(node.data);
   }
   for(const attr of ['alt','aria-label','placeholder','title','data-one','data-unit','data-heading']){
      for(const node of document.querySelectorAll('['+attr+']')){
        if(node===nav||!node.closest('.lang,[translate=no]'))node.setAttribute(attr,get(node.getAttribute(attr)));
      }
   }
   document.title=get(document.title);
   document.documentElement.lang=opt;
   document.documentElement.dataset.reading=opt;
   window.readingCode=opt;
   const message=document.createElement('div'), back=document.createElement('a');
   message.className='edition-message wrap';
   const [label,link]=notices[opt];message.textContent=label;
   back.href=to('');back.textContent=link;back.dataset.original='';message.appendChild(back);
   document.querySelector('main').prepend(message);
   nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
 };
 function picker(){
   const current=window.readingCode;
   const label=document.createElement('label');
   label.className='langpick';
   const prompt=({en:'More languages',nl:'Meer talen',de:'Sprache',fr:'Langue',es:'Idioma',it:'Lingua'})[current||original];
   label.title=prompt;
   label.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-6 5-6 14 0 19 6-5 6-14 0-19Z"/></svg><b aria-hidden="true"></b>';
   label.lastChild.textContent=current?.toUpperCase()||'⌄';
   const sel=document.createElement('select');
   sel.setAttribute('aria-label',prompt);
   const ph=new Option(prompt,'');ph.disabled=true;sel.add(ph);
   for(const [code,value] of Object.entries(choices)){
     const option=new Option(value,code);option.lang=code;sel.add(option);
   }
   sel.value=current||'';
   sel.addEventListener('change',()=>{if(sel.value)location.assign(to(sel.value))});
   label.appendChild(sel);nav.appendChild(label);
   window.addEventListener('pageshow',()=>{sel.value=current||''});
 }
 if(!extra){picker();return}
 const base=new URL('./languages/',script);
 if(base.origin!==location.origin||!/^https?:/.test(base.protocol)){picker();return}
 const path=canon.pathname.split('/en/').pop().split('/');
 let bundle='more';
 if(path[0]==='journal'&&path.length>2)bundle='essay'+path[1][0];
 else if(path[0]==='interviews'&&path.length>2)bundle='talk'+(path[1][0]<'m'?'1':'2');
 else if(path[0]==='collection'&&path.length>=3)bundle='work';
 else if(['journal','search','interviews','collection'].includes(path[0]))bundle='browse';
 const read=file=>fetch(new URL(opt+'-'+file+'.json?edition=20261220-dialogues-r7',base),{mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',cache:'default'}).then(r=>{if(!r.ok)throw Error('Missing reading edition');return r.json()});
 window.readingReady=Promise.all([read('common'),read(bundle)]).then(data=>start(data.flat())).catch(()=>{
    const msg=document.createElement('div');msg.className='edition-message wrap';msg.lang=opt;msg.setAttribute('role','status');
    msg.textContent=({
      de:'Die Übersetzung ist nicht verfügbar. Sie sehen das englische Original.',
      fr:'La traduction est indisponible. L’original anglais est affiché.',
      es:'La traducción no está disponible. Se muestra el original en inglés.',
      it:'La traduzione non è disponibile. È visualizzato l’originale inglese.'
    })[opt];
    document.querySelector('main').prepend(msg);
 }).then(picker);
})();

;(()=>{const run=()=>{
/* This site is static. No accounts, tracking, cookies, requests or external services. */
(() => {
 'use strict';
 document.documentElement.classList.remove('nojs');
 const $=(s,node=document)=>node.querySelector(s), $$=(s,node=document)=>Array.from(node.querySelectorAll(s));
 const nl=document.documentElement.lang==='nl', t=(a,b)=>nl?b:(window.readWord?window.readWord(a):a);
 const drops=$$('header details');
 const close=(exception)=>drops.forEach(d=>{if(d!==exception)d.open=false;});
 drops.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)close(d);}));
 document.addEventListener('click',e=>{if(!e.target.closest('header details'))close();});
 document.addEventListener('focusin',e=>{if(!e.target.closest('header details'))close();});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'){
     const d=drops.find(d=>d.open);
     if(d){close();$('summary',d).focus();}
   }
 });
 const gallery=$('#gallery');
 if(gallery && gallery.showModal){
   $$('.zoom').forEach(button=>{
     button.hidden=false;
     button.addEventListener('click',()=>{
       const f=button.closest('figure');
       const img=$('img',f).cloneNode();
       img.loading='eager';
       $('figure',gallery).replaceChildren(img,$('figcaption',f).cloneNode(true));
       gallery.showModal();
     });
   });
   $('button',gallery).onclick=()=>gallery.close();
   gallery.onclick=e=>{if(e.target===gallery)gallery.close()};
   gallery.onclose=()=>$('figure',gallery).replaceChildren();
 }
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const initial=new URLSearchParams(window.editionQuery||location.search);
 if ($('.study-list') && !initial.has('group') && initial.has('workstream')) {
   initial.set('group', initial.get('workstream'));
 }
 const links=$$('.lang a').map(a=>[a,a.getAttribute('href')]);
 $$('.browse').forEach(box=>{
    const bar=$('.finder',box), field=$('input',bar), menu=$('select',bar), pages=$('.pager',box);
    const all=$$('[data-entry]',box).map(node=>({node,label:norm(node.textContent)}));
    // Project links identify exact records. Match case studies by their linked projects.
    const reviews=!!box.querySelector('.review-list'), studies=!!box.querySelector('.combo-list');
    const byProject=new Map();
    if(reviews||studies)for(const item of all){
      const ids=reviews?[item.node.id.replace(/^record-/,'')]:
        $$('a[href]',item.node).map(a=>new URL(a.href).pathname.match(/\/collection\/([a-z0-9-]+)\/index[.]html$/)?.[1]).filter(Boolean);
      for(const id of ids){
        if(!byProject.has(id))byProject.set(id,new Set());
        byProject.get(id).add(item);
      }
    }
    const max=Number(box.dataset.limit);
    let num=Number.parseInt(initial.get('page'),10)||1;
    if(field)field.value=(initial.get('q')||'').slice(0,160);
    if(menu && initial.has('group')) {
      const group=initial.get('group');
      const selected=Array.from(menu.options).find(o=>o.value===group||o.text===group);
      if(selected)menu.value=selected.value;
    }
    function show(move=false){
      const terms=norm(field?.value||'').split(/\s+/), group=menu?.value;
      const issueQuery=box.querySelector('.essays') && /^(?:(?:journal|diario)\s+)?[0-9]{1,3}$/.test(terms.join(' '));
      const exact=terms.length===1 && ((reviews&&location.hash==='#records')||(studies&&location.hash==='#study-links')) && byProject.get(terms[0]);
      const matches=all.filter(x=>(!group||x.node.dataset.group===group)&&(exact?exact.has(x):issueQuery?Number(x.node.dataset.number)===Number(terms.at(-1)):terms.every(w=>x.label.includes(w))));
      const n=matches.length,total=Math.ceil(n/max);
      if(!move && box.classList.contains('library') && /^#book-\d{3}$/.test(location.hash)){
        const index=matches.findIndex(x=>x.node.id===location.hash.slice(1));
        if(index>=0)num=Math.floor(index/max)+1;
      }
      if(move&&box.classList.contains('library')&&location.hash.startsWith('#book-'))history.replaceState(null,'',location.pathname+location.search+'#library');
      num=Math.min(Math.max(1,total),Math.max(1,num));
      const first=(num-1)*max;
      const shown=new Set(matches.slice(first,first+max));
      all.forEach(x=>x.node.hidden=!shown.has(x));
      $('.empty',box).hidden=n>0;
      $('.results',box).textContent=(n>max?(first+1)+'–'+Math.min(n,first+max)+t(' of ',' van '):'')+n+' '+(n===1?box.dataset.one:box.dataset.unit);
      pages.replaceChildren();
      pages.hidden=total<2;
      if(total>1){
        const button=(label,k,caption)=>{
          const a=document.createElement('button');
          a.type='button';a.textContent=label;a.setAttribute('aria-label',caption);
          if(k===num)a.setAttribute('aria-current','page');
          a.onclick=()=>{num=k;show(true);};
          pages.append(a);
        };
        if(num>1)button('←',num-1,t('Previous page','Vorige pagina'));
        let last=0;
        for(let i=1;i<=total;i++){
          if(i!==1&&i!==total&&Math.abs(i-num)>1)continue;
          if(last&&i-last>1)pages.append('…');
          button(i,i,t('Page ','Pagina ')+i);
          last=i;
        }
        if(num<total)button('→',num+1,t('Next page','Volgende pagina'));
      }
      const params=new URLSearchParams();
      if(field?.value)params.set('q',field.value);
      if(group)params.set('group',group);
      if(num>1)params.set('page',num);
      const query=params.size?'?'+params:'';
      for(const [a,base] of links)a.setAttribute('href',base+query+location.hash);
      if(window.editionState)window.editionState(query);
      else if(location.protocol!=='file:'){
        try{history.replaceState(null,'',location.pathname+query+(window.readingCode?(query?'&':'?')+'lang='+window.readingCode:'')+location.hash);}catch{}
      }
      if(move){
        const focus=$('.results',box);focus.tabIndex=-1;focus.focus({preventScroll:true});
        bar.scrollIntoView({block:'start'});
      }
    }
    const change=()=>{num=1; show();};
    if(field)field.addEventListener('input',change);
    if(menu)menu.addEventListener('change',change);
    $('.clear',box).addEventListener('click',()=>{
      if(field)field.value='';
      if(menu)menu.value='';
      change();(field||menu)?.focus();
    });
    bar.hidden=false;show();
 });
 const picker=$('#daypick');
 if(picker){
   const issue=$('#issue',picker), day=$('#read-date',picker);
   const entries=$$('.essays a[data-number]');
   const numbers=new Map(entries.map(a=>[Number(a.dataset.number),a]));
   const dates=new Map(entries.map(a=>[a.dataset.day,a]));
   issue.addEventListener('input',()=>{
     const found=numbers.get(issue.valueAsNumber);
     if(found)day.value=found.dataset.day;
   });
   day.addEventListener('input',()=>{
     const found=dates.get(day.value);
     if(found)issue.value=found.dataset.number;
   });
   picker.addEventListener('submit',e=>{
     e.preventDefault();
     const found=numbers.get(issue.valueAsNumber);
     if(found && day.value===found.dataset.day)found.click();
   });
 }
 const draft=$('.compose');
 if(draft){
   const subject=$('input',draft),body=$('textarea',draft),status=$('[role=status]',draft);
   const get=()=>{
     if(!body.value.trim()){status.textContent=t('Write your question first.','Schrijf eerst je vraag.');body.focus();return '';}
     return [subject.value.trim(),body.value.trim()].filter(Boolean).join('\n\n');
   };
   $('[data-copy]',draft).onclick=async()=>{
     const txt=get();if(!txt)return;
     let ok=false;
     try{await navigator.clipboard.writeText(txt);ok=true;}catch{
       const temp=document.createElement('textarea');temp.value=txt;draft.append(temp);temp.select();
       try{ok=document.execCommand('copy');}catch{}temp.remove();
     }
     status.textContent=ok?t('Copied to your clipboard.','Naar het klembord gekopieerd.'):t('Copy unavailable. Save as text instead.','Kopiëren lukt hier niet. Sla de tekst op.');
   };
   $('[data-save]',draft).onclick=()=>{
      const txt=get();if(!txt)return;
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));a.download='TheArchitectMax.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
   };
 }
 const print=$('[data-print]');
 if(print)print.onclick=()=>window.print();
})();

/* Add the supplementary entries to earlier pages without rewriting the archived articles. */
(() => {
  'use strict';
  const one = (selector,root=document) => root.querySelector(selector);
  const t = (en,nl) => document.documentElement.lang === 'nl' ? nl : (window.readWord?window.readWord(en):en);
  const home = one('header a.brand');
  if (!home) return;
  const directory = one('.directory'), foot = one('.footline nav');
  for (const [anchor,route,label] of [
    ['applications/strategic-fit','applications/elon-musk','Elon Musk'],
    ['services/professional-services','contribution',t('Voluntary Bitcoin contribution','Vrijwillige bitcoinbijdrage')],
    ['services/professional-services','services/enterprise-edition','The Architect Enterprise Edition'],
    ['assurance/assurance','assurance/portfolio-evaluation',t('Portfolio evaluation','Portfoliobeoordeling')],
    ['assurance/evidence','assurance/source-review',t('Project source review','Bronstatus per project')]
  ]) {
    const url = new URL(route+'/index.html',home.href);
    const links = node => Array.from(node.querySelectorAll('a[href]'));
    const exists = node => links(node).some(a => a.href === url.href);
    const original = new URL(anchor+'/index.html',home.href);
    const ref = directory && links(directory).find(a => a.href === original.href);
    if (ref && !exists(directory)) {
      const link = ref.cloneNode(true);
      link.removeAttribute('aria-current');
      link.href = url.href;
      link.firstChild.textContent = label;
      ref.after(link);
    }
    if (foot && !exists(foot)) {
      const link = document.createElement('a');
      link.href = url.href;
      link.textContent = label;
      foot.appendChild(link);
    }
  }
  const relative = location.pathname.slice(new URL(home.href).pathname.replace(/index[.]html$/,'').length);
  const match = relative.match(/^collection\/([a-z0-9-]+)\/(?:factsheet\/)?(?:index[.]html)?$/);
  let guide = one('aside.guide');
  const facts = one('main .sheet .after'), heading = one('main h1');
  if (match && !guide && facts && heading && one('.project-tabs')) {
    guide=document.createElement('nav');
    guide.className='case-links continuity-context';
    guide.setAttribute('aria-label',t('Project review','Projectbeoordeling'));
    facts.after(guide);
  }
  if (match && guide && heading && one('.project-tabs')) {
    const name=match[1];
    const make = (route,label,hash) => {
      const a=document.createElement('a');
      const u=new URL(route+'/index.html',home.href);
      if (hash) {u.searchParams.set('q',name);u.hash=hash;}
      a.href=u.href;
      a.className=guide.classList.contains('guide')?'panelink':'more';
      a.textContent=label;
      guide.appendChild(a);
    };
    make('assurance/portfolio-evaluation',t('Portfolio evaluation','Portfoliobeoordeling'),'records');
    make('assurance/source-review',t('Project source review','Bronstatus per project'),'records');
    const compared='ada alina allegra amelia aria ariadne artemis astrid ava beatrice cadence calliope celeste celine clara clio cora cressida diana dorothy elara eleanor elena elise emmy euterpe eva fauna freya grace harmonia helena hestia hypatia ingrid iona iris isadora jocelyn julia justine keira kira lena livia lucia luna melody mercia mia mila mira mnemosyne nadia noa noelle nora nova octavia ophelia pallas petra rhea sasha scheherazade shannon skye sophia sophie stella talia thalia thea ursula valeria verena verity vespera vesta victoria viola violet vivian vivienne'.split(' ');
    if(compared.includes(name))make('applications/connections',t('Search related combinations','Zoek verwante combinaties'),'study-links');
    make('contact/dossier',t('Review material','Stukken ter beoordeling'),'');
  }
  const query = new URLSearchParams(location.search);
  const subject = one('#enquiry input'), message = one('#enquiry textarea');
  if (subject && message && !subject.value && !message.value) {
    const project = query.get('project');
    const names = 'sophia freya mnemosyne eleanor mia victoria thalia shannon ariadne viola artemis rhea celeste stella amelia astrid hestia elara ingrid elena iona eve gaia talia diana vespera'.split(' ');
    if (names.includes(project)) {
      const name = project[0].toUpperCase()+project.slice(1);
      subject.value = name+t(' · Independent review',' · Onafhankelijke beoordeling');
      message.value = t('I would like to review the current edition of ','Ik wil de actuele versie van ')+name+
        t('. Which evidence is available for the proposed first test? My intended use is ', ' beoordelen. Welke onderbouwing is beschikbaar voor de voorgestelde eerste proef? Ik denk aan ');
    }
  }
  // All paired page anchors have identical IDs. Preserve the current fragment on language changes.
  const keep = () => {
    for(const a of document.querySelectorAll('.lang a')){
      a.hash=location.hash;
      if(subject&&query.has('project')) {
        const destination=new URL(a.href);
        destination.searchParams.set('project',query.get('project'));
        a.href=destination.href;
      }
    }
  };
  keep();
  window.addEventListener('hashchange',keep);
  const address = one('#bitcoin-address'), copy = one('#copy-address'), status = one('#copy-status');
  if (address && copy && status) {
    copy.addEventListener('click',async () => {
      try {
        await navigator.clipboard.writeText(address.defaultValue);
        status.textContent = t('Address copied. Check the entire address and network in your wallet.',
          'Adres gekopieerd. Controleer het volledige adres en netwerk in je wallet.');
      } catch {
        address.focus();
        address.select();
        address.setSelectionRange(0,address.value.length);
        status.textContent = t('Address selected. Use your device’s copy command, then verify the address in your wallet.',
          'Adres geselecteerd. Kopieer het met je apparaat en controleer het in je wallet.');
      }
    });
  }
})();

;(() => {
 const current=window.readingCode;
 if(current){
  for(const a of document.querySelectorAll('a[href]')){
    if(a.closest('.lang')||a.hasAttribute('data-original')||a.getAttribute('href').startsWith('#'))continue;
    const dest=new URL(a.href);
    if(dest.origin===location.origin && dest.pathname.includes('/en/')&&dest.pathname.endsWith('index.html')){
      dest.searchParams.set('lang',current);a.href=dest.href;
    }
  }
 }
 if(/^#book-\d{3}$/.test(location.hash)){
  const focus=()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'});
  requestAnimationFrame(focus);
 }
 if(current&&/^#[a-zA-Z0-9-]+$/.test(location.hash))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'}));
})();
};if(window.readingReady)window.readingReady.then(run);else run();})();
