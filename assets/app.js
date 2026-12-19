/* This site is static. No accounts, tracking, cookies, requests or external services. */
(() => {
 'use strict';
 document.documentElement.classList.remove('nojs');
 const $=(s,node=document)=>node.querySelector(s), $$=(s,node=document)=>Array.from(node.querySelectorAll(s));
 const nl=document.documentElement.lang==='nl', t=(a,b)=>nl?b:a;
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
 const links=$$('.lang a').map(a=>[a,a.getAttribute('href')]);
 $$('.browse').forEach(box=>{
    const bar=$('.finder',box), field=$('input',bar), menu=$('select',bar), pages=$('.pager',box);
    const all=$$('[data-entry]',box).map(node=>({node,label:norm(node.textContent)}));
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
      const issueQuery=box.querySelector('.essays') && /^(?:journal\s+)?[0-9]{1,3}$/.test(terms.join(' '));
      const matches=all.filter(x=>(!group||x.node.dataset.group===group)&&(issueQuery?Number(x.node.dataset.number)===Number(terms.at(-1)):terms.every(w=>x.label.includes(w))));
      const n=matches.length,total=Math.ceil(n/max);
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
      for(const [a,base] of links)a.setAttribute('href',base+query);
      if(window.editionState)window.editionState(query);
      else if(location.protocol!=='file:'){
        try{history.replaceState(null,'',location.pathname+query+location.hash);}catch{}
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
