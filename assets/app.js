/* Internal navigation is enhanced only after the visitor starts music.
   Each destination remains an ordinary standalone HTML document. */
;(() => {
 'use strict';
 const appURL = document.currentScript?.src;
 const root = appURL && new URL('../',appURL);
 const site = window.tamPages = {};
 let lifetime, pending, mounted, ready = Promise.resolve();
 // Accept the compact spelling and typographic dashes without changing the displayed query.
 const projectQuery = value => value.replace(/\bbind[\s\p{Pd}_]*ai\b/giu,'BIND-AI');
 // A full name search should not match parts of other words such as “professional”.
 const hasTerm = (label,word) => word==='iona' ? /\biona\b/u.test(label) : label.includes(word);
 function mountPage(){
   lifetime = new AbortController();
   site.signal = lifetime.signal;
   site.on = (target,name,handler,capture=false) =>
     target.addEventListener(name,handler,{capture,signal:site.signal});
   const on = site.on;
   window.readingReady = window.readWord = window.readingCode = undefined;
   mounted = location.pathname+location.search;
   const updateURL = (state,title,url) => {
     history.replaceState(state,title,url);
     mounted = location.pathname+location.search;
   };
/* Preserve saved comparisons and project pairs while keeping the entrance an index. */
(() => {
 const home = document.querySelector('header .brand')?.href;
 if (!home) return;
 const directory = new URL(home);
 function comparison(src) {
   const url = new URL('compare/index.html',directory);
   url.search = src.search;
   return url;
 }
 for (const link of document.querySelectorAll('a[href$="#compare"]')) {
   const src = new URL(link.href);
   if (src.origin===directory.origin && src.pathname===directory.pathname) link.href=comparison(src).href;
 }
})();

/* Paloma is a standalone public tool. Keep its catalogue off other pages. */
(() => {
 const home=document.querySelector('header .brand')?.href;
 if(!home)return;
 const lang=new URLSearchParams(location.search).get('lang');
 const strings={"en":{"title":"Symbol library","nav":"Symbols","tag":"Find a symbol and copy it in one click.","open":"Open symbol library","info":"Select a symbol to copy it. Open its code for details and favourites.","invitation":"Try the free library. Find a symbol, inspect a line of text or make a decorative divider."},"nl":{"title":"Symboolbibliotheek","nav":"Symbolen","tag":"Vind een teken en kopieer het met één klik.","open":"Open symboolbibliotheek","info":"Kies een teken om te kopiëren. Open de code voor details en favorieten.","invitation":"Probeer de gratis bibliotheek. Zoek een symbool, bekijk de tekens in een zin of maak een sierlijn."},"de":{"title":"Symbolbibliothek","nav":"Symbole","tag":"Ein Symbol finden und mit einem Klick kopieren.","open":"Symbolbibliothek öffnen","info":"Symbol zum Kopieren wählen. Der Code zeigt Details und Favoriten.","invitation":"In der kostenlosen Bibliothek kannst du Symbole suchen, Text untersuchen oder eine Zierlinie gestalten."},"fr":{"title":"Bibliothèque de symboles","nav":"Symboles","tag":"Trouvez un symbole et copiez-le en un clic.","open":"Ouvrir la bibliothèque","info":"Touchez le symbole pour le copier ou le code pour les détails et favoris.","invitation":"La bibliothèque est gratuite. Cherchez un symbole, examinez les caractères d’une phrase ou créez un filet décoratif."},"es":{"title":"Biblioteca de símbolos","nav":"Símbolos","tag":"Busca un símbolo y cópialo con un clic.","open":"Abrir la biblioteca","info":"Elige un símbolo para copiarlo. Abre el código para ver detalles y favoritos.","invitation":"La biblioteca es gratuita. Busca un símbolo, examina los caracteres de una frase o crea un separador decorativo."},"it":{"title":"Biblioteca di simboli","nav":"Simboli","tag":"Trova un simbolo e copialo con un clic.","open":"Apri la biblioteca","info":"Scegli un simbolo per copiarlo. Apri il codice per i dettagli e i preferiti.","invitation":"La biblioteca è gratuita. Cerca un simbolo, esamina i caratteri di una frase o crea un separatore decorativo."}};
 const current=Object.hasOwn(strings,lang)?lang:document.documentElement.lang.slice(0,2);
 const words=strings[current]||strings.en;
 const target=new URL('symbols/index.html',home);
 if(['fr','es','de','it'].includes(current))target.searchParams.set('lang',current);
 for(const x of document.querySelectorAll('[data-paloma-label]'))x.textContent=words[x.dataset.palomaLabel];
 const original=document.querySelector('.browse a[data-entry][href*="collection/paloma/index.html"]');
 if(original&&!document.querySelector('.browse a[href*="symbols/index.html"]')){
  const extra=original.cloneNode(true);
  extra.href=target.href;
  extra.querySelector('strong').firstChild.data='Paloma · '+words.title+' ';
  const desc=extra.querySelector('small');
  desc.textContent=words.tag+' · Unicode';desc.translate=false;
  original.before(extra)
 }
})();


/* Observatory is a separate site. Set native links on every mount, before dictionaries load. */
(() => {
 const home = document.querySelector('header .brand')?.href;
 if (!home) return;
 const legacy = new URL('observatory/index.html',home);
 const requested = new URLSearchParams(location.search).get('lang');
 const language = ['en','nl','de','fr','es','it'].includes(requested)
   ? requested : document.documentElement.lang.slice(0,2);
 const entrance = 'https://thearchitectmax-observatory.vicodinzanax.chatgpt.site/' + language + '/';
 for (const link of document.querySelectorAll('header a[href*="observatory/index.html"], a[data-observatory]')) {
   const url = new URL(link.href);
   if (!link.hasAttribute('data-observatory') &&
       (url.origin !== legacy.origin || url.pathname !== legacy.pathname)) continue;
   link.href = entrance + (url.hash === '#research-heading' || url.hash === '#guide' ? '#guide' : '');
   link.hreflang = language;
   link.relList.add('external','noreferrer');
 }
})();

/* Each illustration is decorative. Use the same public artwork as the linked
   projects. Resolve from the script so navigation works under any base path. */
function projectArt(id){
 const frame=document.createElement('figure'), image=new Image();
 frame.className='section-art';frame.setAttribute('aria-hidden','true');
 image.alt='';image.decoding='async';
 image.src=new URL('../media/projects/'+id+'.webp',appURL).href;
 frame.append(image);
 return frame;
}
(()=>{
 const covers={
   'applications':'ursula','applications/strategic-fit':'mnemosyne','applications/elon-musk':'astrid',
   'applications/connections':'ariadne','applications/commercialisation':'lavinia',
   'applications/opportunity':'chryseis','applications/buyers':'portia',
   'about/independent-development':'vesta','about/portfolio-thesis':'athena',
   'about/professional-profile':'odette','about/strategy':'caissa',
   'agi/research':'ada','agi/studies':'matilda',
   'assurance/source-review':'helena','assurance/results':'clio','assurance/proof':'galatea',
   'assurance/evidence':'minerva','assurance/portfolio-evaluation':'themis','assurance/assurance':'diana',
   'collection':'nova','collection/displays':'asteria','collection/disciplines':'atlasia',
   'collection/identities':'flora','collection/updates':'noelle',
   'contact':'paige','contact/acquisition':'cassandra','contact/dossier':'verena','contact/transaction':'portia',
   'services/professional-services':'eudora','services/governance':'regula',
   'rights/transfer':'fides','rights/brand-independence':'vesta',
   'privacy':'vera','copyright':'julia','sources':'verity','search':'nora'
 };
 const path=location.pathname.split(/\/(?:en|nl)\//).pop().replace(/\/(index\.html)?$/,'');
 const main=document.querySelector('main');
 if(!main||main.querySelector('img'))return;
 const bucket=main.querySelector('.bucket'),intro=main.querySelector('.intro');
 const linked=(bucket||intro?.classList.contains('textonly')) &&
   main.querySelector('a[href*="/collection/"]')?.pathname.match(/\/collection\/([a-z0-9-]+)\/index\.html$/)?.[1];
 const id=Object.hasOwn(covers,path)?covers[path]:linked;
 if(!id)return;
 if(intro){
   intro.classList.add('illustrated');intro.append(projectArt(id));
   return;
 }
 const heading=bucket||main.querySelector('.result-intro');
 if(!heading)return;
 const first=heading.querySelector('.kicker'),last=heading.querySelector('.lead');
 if(!first||!last||last.parentNode!==heading||first.parentNode!==heading)return;
 const row=document.createElement('div'),copy=document.createElement('div');
 row.className='section-heading';first.before(row);row.append(copy,projectArt(id));
 const stop=last.nextSibling;
 while(row.nextSibling&&row.nextSibling!==stop)copy.append(row.nextSibling);
})();

/* One section directory, shared by ordinary page loads and music-preserving visits.
   Reuse the published links, translations and anchors in the static navigation. */
(() => {
 const home=document.querySelector('header .brand')?.href;
 const menu=document.querySelector('header .allmenu'), directory=menu?.querySelector('.directory');
 if(!home||!directory)return;
 const lang=new URLSearchParams(location.search).get('lang');
 const language=['de','fr','it','es'].includes(lang)?lang:document.documentElement.lang.slice(0,2);
 const labels={
  en:['Portfolio','Research & ideas','Publications','Information','Project index','Miniatures','Name wheel','Symbols','Public sampler','Site information','Menu','I’m TheArchitectMax.'],
  nl:['Portfolio','Onderzoek & ideeën','Publicaties','Informatie','Projectindex','Miniaturen','Namenwiel','Symbolen','Openbare sampler','Site-informatie','Menu','Ik ben TheArchitectMax.'],
  de:['Portfolio','Forschung & Ideen','Publikationen','Informationen','Projektverzeichnis','Miniaturen','Namensrad','Symbole','Öffentlicher Sampler','Website-Informationen','Menü','Ich bin TheArchitectMax.'],
  fr:['Portfolio','Recherche et idées','Publications','Informations','Index des projets','Miniatures','Roue des noms','Symboles','Sampler public','À propos du site','Menu','Je suis TheArchitectMax.'],
  es:['Portafolio','Investigación e ideas','Publicaciones','Información','Índice de proyectos','Miniaturas','Rueda de nombres','Símbolos','Sampler público','Información del sitio','Menú','Soy TheArchitectMax.'],
  it:['Portfolio','Ricerca e idee','Pubblicazioni','Informazioni','Indice dei progetti','Miniature','Ruota dei nomi','Simboli','Campionatore pubblico','Informazioni sul sito','Menu','Sono TheArchitectMax.']
 }[language];
 const [, , , ,index,miniatures,wheel,symbols,sampler,info,buttonName,spoken]=labels;
 const portal=document.querySelector('.portal-button');
 const urlFor=path=>{
   const url=new URL(path+'index.html',home);
   if(['de','fr','es','it'].includes(language))url.searchParams.set('lang',language);
   return url;
 };
 const base=new URL(home);
 // A return is a link to the directory, even with browser storage disabled.
 for(const brand of document.querySelectorAll('a.brand'))brand.hash='menu';
 // The two independently hosted publications also link to the bare home URL.
 // Remember only whether this tab has entered, never its route or identity.
 const enteredKey='TheArchitectMax:entered';
 const remember=()=>{try{sessionStorage.setItem(enteredKey,'1')}catch{}};
 const returning=()=>{try{return sessionStorage.getItem(enteredKey)==='1'}catch{return false}};
 if(!portal)remember();
 const isProject=hash=>/^#(?:projects$|tree-query$|field-|group-)/.test(hash);
 for(const a of document.querySelectorAll('a[href$="index.html"],a[href*="#field-"],a[href*="#group-"],a[href$="#projects"]')){
   if(a.matches('.brand,[hreflang]') || a.closest('.lang,.map-short,.directory'))continue;
   const dest=new URL(a.href);
   if(dest.origin!==base.origin||dest.pathname!==base.pathname)continue;
   if(isProject(dest.hash)||/^(Projects|Projecten|Project index|Projectindex)$/i.test(a.textContent.trim())){
     const url=urlFor('project-index/');url.hash=dest.hash;a.href=url.href;
   }
 }
 if(portal||document.querySelector('main.atrium')){
   function forward(){
     const hash=location.hash;
     const legacy={'#kiddie-corner':'miniatures/','#billie-sampler':'miniatures/','#marginalia':'marginalia/',
       '#observatory':'observatory/','#compare':'compare/','#results':'assurance/results/'};
     const path=portal&&isProject(hash)?'project-index/':legacy[hash];
     if(!path)return false;
     if(hash==='#observatory'){
       location.replace('https://thearchitectmax-observatory.vicodinzanax.chatgpt.site/'+language+'/');
       return true;
     }
     const dest=urlFor(path);
     dest.search=location.search;
     if(isProject(hash))dest.hash=hash;
     if(hash==='#billie-sampler')dest.hash='billie';
     location.replace(dest.href);
     return true;
   }
   if(forward())return;
   on(window,'hashchange',forward);
 }
 if(portal){
   const descriptions={de:'Projekte, Forschung und Publikationen von TheArchitectMax.',fr:'Projets, recherches et publications de TheArchitectMax.',es:'Proyectos, investigaciones y publicaciones de TheArchitectMax.',it:'Progetti, ricerche e pubblicazioni di TheArchitectMax.'};
   if(descriptions[language])document.querySelector('meta[name=description]').content=descriptions[language];
 }
 const title=node=>{node.translate=false;node.textContent=miniatures;};
 document.querySelectorAll('[data-miniature]').forEach(title);
 if(document.querySelector('main.kc-page'))document.title=miniatures+' · TheArchitectMax';
 if(!document.querySelector('[data-site-menu]')){
   const css=document.createElement('link');
   css.rel='stylesheet';css.dataset.siteMenu='';css.href=new URL('site-menu.css?v=7bb0fbe19c',appURL).href;
   document.head.append(css);
 }
 const groups=new Map();
 for(const group of directory.querySelectorAll('.route-group')){
   const anchor=group.querySelector('.route-top a');
   groups.set(Number(anchor.id.slice(8)),[anchor,Array.from(group.querySelectorAll('.route-list a'))]);
 }
 if(groups.size!==12)return;
 const link=(path,text,external=false)=>{
   const a=document.createElement('a');a.href=urlFor(path).href;a.translate=false;a.textContent=text;
   if(external)a.rel='external';
   return a;
 };
 const study=link('tabulae/','TABULAE');
 if(study.pathname===location.pathname)study.setAttribute('aria-current','page');
 groups.get(4)[1].splice(1,0,study);
 const mainIndex=groups.get(1);
 mainIndex[0]=link('project-index/',index);
 groups.set(17,[link('collection/wheel/',wheel,true),[]]);
 const journal=groups.get(7)[1];
 const music=journal.find(a=>a.href.includes('/music/'));
 if(music){journal.splice(journal.indexOf(music),1);groups.set(15,[music,[]]);}
 groups.set(13,[link('miniatures/',miniatures),[link('symbols/','Paloma · '+symbols),link('sampler/','Billie · '+sampler,true)]]);
 groups.set(14,[link('marginalia/','Marginalia'),[]]);
 const more=Array.from(directory.querySelectorAll('.map-end a'));
 const rights=Array.from(document.querySelectorAll('.footline nav a')).filter(a=>/\/(privacy|copyright)\/index.html/.test(a.pathname));
 if(more.length)groups.set(16,[more[0].cloneNode(false),[more[0],...rights,...more.slice(1)]]);
 const grid=document.createElement('div');grid.className='wrap section-grid';
 const collapse=()=>{
   for(const toggle of grid.querySelectorAll('button[aria-expanded=true]')){
     toggle.setAttribute('aria-expanded','false');
     toggle.parentElement.nextElementSibling.hidden=true;
   }
 };
 const order=[[1,17,2,3,13],[4,5,6,9],[7,14,8,15],[10,11,12,16]];
 order.forEach((ids,column)=>{
   const block=document.createElement('section'), heading=document.createElement('h2');
   heading.translate=false;heading.textContent=labels[column];block.append(heading);
   for(const id of ids){
     if(!groups.has(id))continue;
     const [a,children]=groups.get(id);
     const row=document.createElement('div');row.className='section-row';
     a.id='section-'+id;
     if(id===16){a.textContent=info;a.translate=false;}
     if(a.pathname===location.pathname&&a.origin===location.origin)a.setAttribute('aria-current','page');
     else a.removeAttribute('aria-current');
     row.append(a);block.append(row);
     if(!children.length)continue;
     const toggle=document.createElement('button'),list=document.createElement('div');
     list.id='routes-'+id;list.hidden=true;list.className='section-links';
     list.append(...children);block.append(list);
     toggle.type='button';toggle.setAttribute('aria-controls',list.id);
     toggle.setAttribute('aria-labelledby',a.id);toggle.setAttribute('aria-expanded','false');
     toggle.addEventListener('click',()=>{
       const show=list.hidden;
       collapse();list.hidden=!show;toggle.setAttribute('aria-expanded',String(show));
       if(show)list.scrollIntoView({block:'nearest'});
     });
     row.append(toggle);
   }
   grid.append(block);
 });
 directory.className='directory section-map';directory.id='sections';
 directory.replaceChildren(grid);
 const shortcuts=document.querySelector('header .map-short');
 if(!portal){
   if(shortcuts){
     // Clone the first route of each column, without duplicating fragment IDs.
     const links=order.map(([id])=>{
       const a=groups.get(id)[0].cloneNode(true);
       a.removeAttribute('id');
       return a;
     });
     shortcuts.replaceChildren(...links);
     shortcuts.className='section-shortcuts';
     document.querySelector('header#top').after(shortcuts);
   }
   menu.addEventListener('toggle',()=>{
     if(!menu.open){collapse();directory.scrollTop=0;}
   });
   return;
 }
 shortcuts?.remove();
 // Once entered, the directory IS this page. Escape may collapse a group,
 // but it must never strand a visitor behind the welcome emblem.
 menu.classList.add('directory-home');
 portal.setAttribute('aria-label',buttonName);
 document.querySelector('.portal-spoken').textContent=spoken;
 function enter(focus){
   remember();
   portal.hidden=true;
   menu.open=true;
   if(!location.hash){
     try{updateURL(history.state,'',location.pathname+location.search+'#menu');}catch{}
   }
   if(focus)grid.querySelector('a').focus({preventScroll:true});
 }
 portal.addEventListener('click',()=>enter(true));
 on(window,'hashchange',()=>{if(location.hash==='#menu')enter(true);});
 on(window,'pageshow',e=>{if(e.persisted&&!menu.open&&returning())enter(false);});
 on(document,'keydown',e=>{
   if(e.key!=='Escape'||document.querySelector('.media-popup:not([hidden])'))return;
   const expanded=grid.querySelector('button[aria-expanded=true]');
   if(expanded){collapse();expanded.focus();}
 });
 if(location.hash||returning())enter(false);
 else portal.hidden=false;
})();

/* Four pretranslated, same-origin reading editions. The two HTML originals remain usable without scripting. */
(() => {
 'use strict';
 const script=appURL;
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
 const former=url.pathname.match(/^(.*\/(nl|en)\/)(?:(?:collection\/)?frameworks|about\/development)\/(?:index[.]html)?$/);
 if(former){location.replace(former[1]+'about/philosophy/index.html'+(extra?'?lang='+opt:''));return}
 if(extra&&original!=='en'){location.replace(to(opt));return}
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
      if(node.parentElement.closest('.map-short,.section-shortcuts,.map31,.section-map,.footline nav,.folio31 .kicker,.folio31 a') && table.has('nav/'+clean(node.data))){
        node.data=table.get('nav/'+clean(node.data));
      }else if(node.parentElement.classList.contains('issue') && /^Journal [0-9]{1,3}$/.test(node.data)){
        node.data=get('Journal')+node.data.slice(7);
      }else node.data=get(node.data);
   }
   for(const attr of ['alt','aria-label','placeholder','title','data-one','data-unit','data-heading']){
      for(const node of document.querySelectorAll('['+attr+']')){
        if(node===nav||!node.closest('.lang,[translate=no]'))node.setAttribute(attr,get(node.getAttribute(attr)));
      }
   }
   document.title=get(document.title);
   const desc=document.querySelector('meta[name=description]');
   if(desc)desc.content=get(desc.content);
   const own=document.querySelector('link[rel=canonical]');
   if(own){const loc=new URL(own.href);loc.searchParams.set('lang',opt);own.href=loc.href;}
   document.documentElement.lang=opt;
   document.documentElement.dataset.reading=opt;
   window.readingCode=opt;
   for(const link of document.querySelectorAll('.mg-page a[hreflang]')){
     const dest=new URL(link.href);
     if(dest.origin!=='https://marginalia.vicodinzanax.chatgpt.site')continue;
     dest.searchParams.set('lang',opt);
     link.href=dest.href;
     link.hreflang=opt;
   }
   for (const link of document.querySelectorAll('.observatory-intro a[hreflang], .research-pair a[hreflang]')) {
     const dest=new URL(link.href);
     if(dest.origin!=='https://thearchitectmax-observatory.vicodinzanax.chatgpt.site')continue;
     dest.pathname='/'+opt+'/';
     link.href=dest.href;
     link.hreflang=opt;
   }
   const message=document.createElement('div'), back=document.createElement('a');
   message.className='edition-message wrap';
   const [label,link]=notices[opt];message.textContent=label;
   back.href=to('');back.textContent=link;back.dataset.original='';message.appendChild(back);
   document.querySelector('footer .end').before(message);
   nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
 };
 function picker(){
   const current=window.readingCode||original;
   const label=document.createElement('label');
   label.className='langpick';
   const prompt=({en:'Language',nl:'Taal',de:'Sprache',fr:'Langue',es:'Idioma',it:'Lingua'})[current];
   const short=document.createElement('b'),sel=document.createElement('select');
   short.setAttribute('aria-hidden','true');
   short.textContent=current.toUpperCase();
   label.title=prompt;
   label.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-6 5-6 14 0 19 6-5 6-14 0-19Z"/></svg>';
   sel.setAttribute('aria-label',prompt);
   for(const [code,value] of Object.entries({nl:'Nederlands',en:'English',...choices})){
     const option=new Option(value,code);option.lang=code;sel.add(option);
   }
   sel.value=current;
   sel.addEventListener('change',()=>{
     const dest=to(Object.hasOwn(choices,sel.value)?sel.value:'');
     if(document.querySelector('.portal-home .allmenu[open]'))dest.hash='menu';
     if(sel.value==='nl')dest.pathname=new URL(nav.querySelector('[hreflang="nl"]').href).pathname;
     if(!follow(dest))location.assign(dest);
   });
   label.append(short,sel);nav.append(label);
   nav.classList.add('ready');
   on(window,'pageshow',()=>{sel.value=current});
 }
 if(!extra){picker();return}
 const base=new URL('./languages/',script);
 if(base.origin!==location.origin||!/^https?:/.test(base.protocol)){picker();return}
 const path=canon.pathname.split('/en/').pop().split('/');
 let bundle=document.querySelector('main.folio31')?'paths':'more';
 if(path[0]==='journal'&&path.length>2)bundle='essay'+path[1][0];
 else if(path[0]==='interviews'&&path.length>2)bundle='talk'+(1+[...'ceims'].filter(x=>path[1][0]>=x).length);
 else if(path[0]==='collection'&&path.length>=3)bundle='work';
 else if(['journal','search','interviews','collection'].includes(path[0]))bundle='browse';
 const read=file=>fetch(new URL(opt+'-'+file+'.json?edition='+(file==='tabulae'?'20270101tb2':file==='results'?'palomadividers':file==='marginalia'?'2812mg1':file==='portfolio'?(document.querySelector('[data-machine-name]')?'eleni01':'entrance1'):file==='common'||file==='paths'?'2712r31':file==='more'?'2712r30':'2612r21'),base),{mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',cache:'default'}).then(r=>{if(!r.ok)throw Error('Missing reading edition');return r.json()});
 const dictionaries=bundle==='paths'?[read('common'),read('update'),read(bundle)]:[read('common'),read(bundle),read('update')];
 if(['observatory','contribution','search'].includes(path[0]))dictionaries.push(read('research'));
 if(['compare','contribution','interviews','journal','index.html','project-index','search'].includes(path[0]) && path.length<=2)dictionaries.push(read('editorial'));
 if(document.querySelector('main .project-stage') || ['index.html','project-index','collection','portfolio','interviews','assurance','search','applications','about','miniatures'].includes(path[0]))dictionaries.push(read('portfolio'));
 if(document.querySelector('main [data-tabulae]'))dictionaries.push(read('tabulae'));
 if(document.querySelector('main [data-mg-copy]'))dictionaries.push(read('marginalia'));
 if(document.querySelector('[data-results-copy]'))dictionaries.push(read('results'));
 window.readingReady=Promise.all(dictionaries).then(data=>start(data.flat())).catch(()=>{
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

/* Local editorial supplements. No project code or live research service runs in these scenes. */
(()=>{
 const entry=appURL, home=document.querySelector('header .brand')?.href;
 if(!entry||!home)return;
 const path=location.pathname.replace(/index[.]html$/,'').split(/\/(?:nl|en)\//).pop();
 const target=path.match(/^(collection|interviews)\/([a-z0-9-]+)\/(?:(display|factsheet)\/)?$/);
 if(!(target&&document.querySelector('.project-tabs'))&&!['about/philosophy/','compare/','collection/','contact/'].includes(path))return;
 const query=new URLSearchParams(location.search);
 const lang=query.get('lang'), code=['de','fr','it','es'].includes(lang)?lang:document.documentElement.lang.slice(0,2);
 if(!['nl','en','de','fr','es','it'].includes(code))return;
 const load=fetch(new URL('editions/'+code+'.json?v=2712r32',entry),{credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer'}).then(r=>{if(!r.ok)throw Error('edition');return r.json()}).catch(()=>null);
 window.readingReady=Promise.all([window.readingReady,load]).then(([,data])=>{
  if(!data||document.documentElement.lang.slice(0,2)!==code||data.lang!==code)return;
  const {ui:t,works}=data;
  const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s));
  function el(tag,css,txt){
    const x=document.createElement(tag);if(css)x.className=css;if(txt)x.textContent=txt;return x;
  }
  function say(p){p.dataset.say='';return p}
  function link(route,label,cls='ex-link'){
    const a=el('a',cls,label),u=new URL(route,home);
    if(window.readingCode)u.searchParams.set('lang',code);
    a.href=u.href;return a;
  }
  function route(id,view){return 'collection/'+id+'/'+(view?view+'/':'')+'index.html'}
  function button(label,css){
    const b=el('button',css,label);b.type='button';return b;
  }
  function note(id,record){
    const n=el('section','ex-note');n.id='evidence';
    const left=el('div','ex-basis'),links=el('div','ex-links');
    links.append(link('assurance/portfolio-evaluation/index.html?q='+id+'#records',t.record),link('assurance/source-review/index.html?q='+id+'#records',t.source),link('assurance/evidence/index.html',t.explain));
    left.append(el('h2','ex-title',t.scope),say(el('p','ex-observation',record.limit)),links);
    const question=el('div','ex-question');
    question.append(el('h3','ex-title',t.brief_pilot),say(el('p','ex-observation',record.scene[6])),el('p','ex-meta',t.brief_metric+' · '+record.metric));
    n.append(left,question);
    return n;
  }
  function audio(board){
    const graph=el('div','ex-score');
    graph.setAttribute('role','img');graph.setAttribute('aria-label',t.beat);
    for(let i=0;i<5;i++){
      const mark=el('span','ex-tick',String(i===4?1:i+1));mark.style.left=(5+18*i)+'%';graph.append(mark)
    }
    const bar=el('i','ex-playhead');bar.hidden=true;
    graph.append(el('b','ex-delay'),bar);
    const stop=button(t.stop,'ex-stop'),msg=el('span','ex-meta');msg.setAttribute('role','status');
    stop.hidden=true;board.append(graph,stop,msg);
    let ctx=null,runId=0,nodes=[],frame=0;
    function end(){
      runId++;cancelAnimationFrame(frame);
      nodes.forEach(o=>{try{o.stop()}catch{}});nodes=[];stop.hidden=true;bar.hidden=true;
    }
    stop.onclick=end;
    on(document,'visibilitychange',()=>{if(document.hidden)end()});on(window,'pagehide',end);
    site.signal.addEventListener('abort',()=>{end();ctx?.close().catch(()=>{})});
    on(document,'click',ev=>{if(!board.contains(ev.target))end()},true);
    function tone(f,start,d,v){
      for(const [partial,gain,decay] of [[1,1,1],[2,.29,.45],[3,.11,.34],[4,.042,.3],[5,.025,.21]]){
        const osc=ctx.createOscillator(),amp=ctx.createGain();
        osc.frequency.value=f*partial;osc.connect(amp);amp.connect(ctx.destination);
        amp.gain.setValueAtTime(.00001,start);amp.gain.exponentialRampToValueAtTime(v*gain,start+.009);
        amp.gain.exponentialRampToValueAtTime(.00001,start+d*decay);osc.start(start);osc.stop(start+d*decay+.02);nodes.push(osc);
      }
    }
    async function play(long){
      end();const key=runId;
      document.dispatchEvent(new Event('scene-audio'));
      try{
        ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();
        if(key!==runId)return;
        const begin=ctx.currentTime+.06,unit=.54,late=long?4.58*unit:0;
        if(long)[220,329.6276,391.9954,293.665].forEach((v,i)=>tone(v,begin+i*unit,1.9,.129));
        [130.8128,195.9977,329.6276,391.9954].forEach((v,i)=>tone(v,begin+late,3.8,[.081,.068,.071,.056][i]));
        stop.hidden=false;msg.textContent='';bar.hidden=false;
        function paint(){
          if(key!==runId)return;
          const time=ctx.currentTime-begin;if(time>late+2.55){end();return}
          bar.style.left=(long?Math.min(87.44,5+Math.max(0,time)*18/unit):87.44)+'%';frame=requestAnimationFrame(paint)
        }paint()
      }catch{end();msg.textContent=t.soundError}
    }
    return {play,end};
  }
  function scene(record,id){
    const [kind,prompt,a,x,b,y]=record.scene;
    const board=el('section','ex-scene ex-'+kind);board.id='scene';board.setAttribute('aria-labelledby','scene-title');
    const heading=el('h2','ex-title',t[kind]);heading.id='scene-title';
    board.append(el('p','ex-sub',t.fiction),heading,say(el('p','ex-prompt',prompt)));
    const musician=kind==='listen'?audio(board):null;
    const cards=el('div','ex-cards');
    const tip=el('p','ex-meta',musician?t.ear:kind==='choice'?t.decide:t.hint);
    const final=el('p','ex-last',id==='ada'||id==='elara'?t[id]:'');
    const reset=button(t.both,'ex-reset');reset.hidden=true;final.hidden=true;
    const actions=el('div','ex-links');
    const panels=[];
    [a,b].forEach((label,i)=>{
      const part=el('div','ex-leaf');
      const ctrl=button(label,'ex-control');
      ctrl.dataset.step=String(i);ctrl.setAttribute('aria-expanded','false');
      const result=el('div','ex-outcome');result.id='view-'+(i+1);
      result.setAttribute('aria-live','polite');result.hidden=true;ctrl.setAttribute('aria-controls',result.id);
      if(kind==='post'){
        const paper=el('div','ex-envelope');
        paper.append(el('small','',t.paper),el('strong','',i?'71':'17'));result.append(paper);
        const row=el('div','ex-numbers');
        row.append(el('span','',t.old+' '+(i?'71':'?')),el('span','',t.new+' 17'));result.append(row);
      }
      result.append(el('p','',i?y:x));part.append(ctrl,result);cards.append(part);
      panels.push({ctrl,result});
      ctrl.onclick=()=>{
        if(musician)musician.play(i===1);
        result.hidden=musician?false:!result.hidden;
        ctrl.setAttribute('aria-expanded',String(!result.hidden));
        reset.hidden=panels.every(o=>o.result.hidden);
        tip.hidden=!musician&&panels.every(o=>!o.result.hidden);
        final.hidden=!final.textContent||panels.some(o=>o.result.hidden);
      }
    });
    reset.onclick=()=>{tip.hidden=false;musician?.end();panels.forEach(({result,ctrl})=>{result.hidden=true;ctrl.setAttribute('aria-expanded','false')});reset.hidden=final.hidden=true;panels[0].ctrl.focus()};
    actions.append(link(route(id,'factsheet')+'#evidence',t.result),reset);
    board.append(cards,tip,final,actions);return board;
  }
  const main=q('main'),foot=q('footer .end span:nth-child(2)');
  if (path === 'about/philosophy/') {
    const host=q('#project-aims');
    if (!host || !t.aim) return;
    const available=Object.keys(works).filter(id=>works[id].aim)
      .sort((a,b)=>works[a].name.localeCompare(works[b].name,code));
    if (!available.length) return;
    const chooser=el('div','aim-chooser'), heading=el('h2','ex-title',t.chooser);
    const select=el('select','aim-select'), label=el('label','eyebrow',t.pick);
    label.htmlFor=select.id='aim-project';
    for (const id of available) select.add(new Option(works[id].name,id));
    const requested=query.get('project');
    select.value=available.includes(requested)?requested:'chryseis';
    const result=el('div','aim-preview'), focus=el('div','aim-focus');
    const title=el('h3','aim-name'), detail=say(el('p','aim-text'));
    const next=link(route(select.value,''),t.open,'ex-link');
    focus.setAttribute('aria-live','polite');focus.setAttribute('aria-atomic','true');
    focus.append(title,detail);
    result.append(el('div','eyebrow',t.aim),focus,next);
    chooser.append(heading,label,select);
    const draw=()=>{
      const id=select.value, r=works[id];
      title.textContent=r.name+' · '+r.title;
      detail.textContent=r.aim;
      next.href=link(route(id,''),'').href;
      next.textContent=t.open+' · '+r.name+' →';
    };
    select.addEventListener('change',()=>{
      document.dispatchEvent(new Event('listen:stop'));
      draw();
      document.dispatchEvent(new Event('feature:change'));
      const here=new URL(location.href);
      here.searchParams.set('project',select.value);
      here.hash='project-aims';
      try {updateURL(history.state,'',here)} catch {}
    });
    draw();
    host.replaceChildren(chooser,result);
    if (location.hash==='#project-aims') requestAnimationFrame(()=>host.scrollIntoView());
    return;
  }
  if(foot && path!=='compare/')foot.textContent=(target&&works[target[2]]?.date)||t.today;
  if(path==='compare/'){
    const section=el('section','duet');section.id='compare';
    const grid=el('div','duet-grid'), sels=[], cards=[];
    const sorted=Object.keys(works).sort((a,b)=>works[a].name.localeCompare(works[b].name,code));
    function draw(i){
      const id=sels[i].value, v=works[id], box=cards[i];
      const links=el('div','ex-links');
      links.append(link(route(id,''),t.brief_go),link(route(id,'factsheet')+'#evidence',t.brief_evidence));
      box.replaceChildren(projectArt(id),el('h3','',v.title));
      for(const [k,value] of [['target',v.audience],['basis',v.limit],['pilot',v.scene[6]],['metric',v.metric]]){
        box.append(el('h4','eyebrow',t['brief_'+k]),say(el('p','',value)));
      }
      box.append(links);
      for(const o of sels[1-i].options)o.disabled=o.value===id;
    }
    const first=query.get('left'), second=query.get('right');
    const chosen=first!==second&&Object.hasOwn(works,first)&&Object.hasOwn(works,second)?[first,second]:['billie','luz'];
    for(const [i,id] of chosen.entries()){
      const wrap=el('div','duet-col'), lab=el('label','eyebrow',i?t.brief_sideB:t.brief_sideA);
      const sel=el('select'), card=el('div','brief-card');
      sel.id='pick-'+i;lab.htmlFor=sel.id;card.setAttribute('aria-live','polite');
      for(const s of sorted)sel.add(new Option(works[s].name+' — '+works[s].title,s,false,s===id));
      sel.addEventListener('change',()=>{
        draw(i);
        document.dispatchEvent(new Event('listen:stop'));
        document.dispatchEvent(new Event('feature:change'));
        const here=new URL(location.href);
        here.searchParams.set('left',sels[0].value);
        here.searchParams.set('right',sels[1].value);
        here.hash='';
        if(here.protocol==='https:'||here.protocol==='http:'){
          try{updateURL(history.state,'',here)}catch{}
        }
      });
      sels.push(sel);cards.push(card);wrap.append(lab,sel,card);grid.append(wrap);
    }
    section.append(el('h1','',t.brief_compare),say(el('p','',t.brief_compare_intro)),grid);
    const stage=q('#compare .project-stage');
    if(stage)section.querySelector('h1').after(stage);
    q('#compare').replaceWith(section);draw(0);draw(1);
    if(location.hash==='#compare')requestAnimationFrame(()=>section.scrollIntoView());
    return;
  }
  if(path==='contact/'){
    const id=query.get('project'),subject=q('#enquiry input'),message=q('#enquiry textarea');
    if(subject&&message&&Object.hasOwn(works,id)&&!subject.value&&!message.value){
      subject.value=works[id].name+' · '+t.test;message.value=works[id].scene[6]+'\n\n'+t.draft+'\n';
      subject.closest('.compose')?.prepend(el('p','ex-meta',t.local));
    }
  }else if(path==='collection/'){
    const box=q('.browse'),bar=q('.finder',box);
    const filter=el('select','ex-filter');filter.setAttribute('aria-label',t.browse);filter.name='view';
    for(const key of ['browse','tests','listen','post','choice','time','compare'])filter.add(new Option(t[key],key==='browse'?'':key));
    q('.clear',bar).before(filter);
    all('a.projectrow',box).forEach(item=>{
      const id=new URL(item.href).pathname.split('/collection/')[1]?.split('/')[0];
      if(!Object.hasOwn(works,id))return;
      const rec=works[id],kind=rec.scene[0];item.dataset.exKind=kind;item.dataset.exTest=String(['elise','elara','ivy','sasha','amara','chryseis','aria','fides','billie','luz','paloma'].includes(id));
      q('.qtext',item)?.append(el('small','ex-row',t[kind]));
    });
  }else if(target&&Object.hasOwn(works,target[2])){
    const id=target[2],record=works[id],type=target[1]==='interviews'?'talk':(target[3]||'profile');
    const intro=q('.intro',main),tabs=q('.project-tabs'),txt=q('.introtext',intro);
    intro.classList.add('ex-'+type);main.dataset.exhibit=id;main.dataset.surface=type;
    const tags=el('div','ex-links');
    const show=link(route(id,'display')+'#scene',t.show);
    const proof=link(route(id,'factsheet')+'#evidence',t.result);
    if(type==='profile'){
      
      if (record.aim && t.aim) {
        const aim=el('section','project-aim');
        aim.id='long-term-goal';
        aim.append(el('h2','eyebrow',t.aim),say(el('p','aim-text',record.aim)));
        txt.append(aim);
      }
      tags.append(show,proof);txt.append(tags);
    }else{
      const cover=q('figure.painting',intro);
      if(cover)cover.remove();
      if(type==='display'){
        intro.append(scene(record,id));
      }else if(type==='factsheet'){
        intro.classList.add('illustrated');intro.append(projectArt(id));
        q('.kicker',intro).textContent=q('[aria-current]',tabs).textContent.trim()+' · '+ (record.date||t.today);
        const dl=q('dl.facts'),lead=q('.lead',txt),goal=q('dd[data-say]',dl);
        if(lead&&goal&&goal.previousElementSibling?.localName==='dt'){
          lead.textContent=goal.textContent;
          goal.previousElementSibling.remove();goal.remove();
        }
        tabs.after(note(id,record));tags.append(show);txt.append(tags);
        all('nav.continuity-context a',main).filter(a=>a.href.includes('/assurance/')).forEach(a=>a.remove());
      }else{
        const first=q('.turn .question',main);
        if(first){
          const qlink=el('a','ex-quote');qlink.href='#'+first.closest('.turn').id;
          qlink.append(projectArt(id),el('span','ex-sub',record.name),el('span','ex-pull',first.textContent));
          intro.append(qlink);
        }
        const tail=el('div','ex-links ex-talk-links');tail.append(show,proof);q('article.dialogue')?.after(tail);
      }
    }
    all('a[href*="/assurance/evidence/"],a[href*="assurance/evidence/"]',main).forEach(a=>{
      if(a.closest('.ex-note'))return;
      if(type==='factsheet'){a.remove();return}
      a.href=proof.href;a.textContent=t.result;
    });
    const contact=el('div','ex-contact');
    const profile=el('a','x-profile ex-link','X · @TheArchitectMax');
    profile.href='https://x.com/TheArchitectMax';
    profile.target='_blank';profile.rel='noopener noreferrer';profile.referrerPolicy='no-referrer';
    const arrow=el('span','','↗');arrow.setAttribute('aria-hidden','true');profile.append(arrow);
    contact.append(link('contact/index.html?project='+id+'#enquiry',t.ask+' '+record.name),el('span','ex-meta',t.local),profile);
    const ref=q('.reviewline',main);if(ref)ref.before(contact);else q('.sheet',main)?.append(contact);
  }
  if(['#evidence','#scene','#enquiry','#recorded-results'].includes(location.hash))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'}));
 });
})();

;(()=>{const run=()=>{
/* This site is static. No accounts, tracking, cookies, requests or external services. */
(() => {
 'use strict';
 document.documentElement.classList.remove('nojs');
 const $=(s,node=document)=>node.querySelector(s), $$=(s,node=document)=>Array.from(node.querySelectorAll(s));
 const nl=document.documentElement.lang==='nl', t=(a,b)=>nl?b:(window.readWord?window.readWord(a):a);
 const drops=$$('header details:not(.directory-home)');
 const switches=$$('.switches button');
 for (const btn of switches)btn.addEventListener('click',()=>{
   for (const s of switches){
     s.setAttribute('aria-pressed',String(s===btn));
     document.getElementById(s.getAttribute('aria-controls')).hidden=s!==btn;
   }
   document.dispatchEvent(new Event('listen:stop'));
   document.dispatchEvent(new Event('feature:change'));
 });
 const lookup=$('.projectsearch');
 if(lookup&&window.readingCode){
   const code=document.createElement('input');code.type='hidden';code.name='lang';code.value=window.readingCode;lookup.append(code);
 }
 const close=(exception)=>drops.forEach(d=>{if(d!==exception)d.open=false;});
 drops.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)close(d);}));
 on(document,'click',e=>{if(!e.target.closest('header details,.portal-home header,.portal-button'))close();});
 on(document,'focusin',e=>{if(!e.target.closest('header details,.portal-home header,.portal-button'))close();});
 on(document,'keydown',e=>{
   if(e.key==='Escape'){
     const d=drops.find(d=>d.open);
     if(d&&!document.querySelector('.media-popup:not([hidden])')){close();$('summary',d).focus();}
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
    const all=$$('[data-entry]',box).map(node=>({node,label:norm(Array.from(node.childNodes,child=>child.textContent).join(' '))}));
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
    const exhibit=$('select.ex-filter',box);
    if(exhibit&&Array.from(exhibit.options).some(o=>o.value===initial.get('view')))exhibit.value=initial.get('view');
    const max=Number(box.dataset.limit);
    let num=Number.parseInt(initial.get('page'),10)||1;
    if(field)field.value=(initial.get('q')||'').slice(0,160);
    if(menu && initial.has('group')) {
      const group=initial.get('group');
      const selected=Array.from(menu.options).find(o=>o.value===group||o.text===group);
      if(selected)menu.value=selected.value;
    }
    const library=box.classList.contains('library');
    const bookAnchor=()=>library && /^#book-\d{3}$/.test(location.hash);
    function show(move=false,followBook=false){
      const terms=norm(projectQuery(field?.value||'')).split(/\s+/), group=menu?.value;
      const issueQuery=box.querySelector('.essays') && /^(?:(?:journal|diario)\s+)?[0-9]{1,3}$/.test(terms.join(' '));
      const exact=terms.length===1 && ((reviews&&location.hash==='#records')||(studies&&location.hash==='#study-links')) && byProject.get(terms[0]);
      const view=exhibit?.value;
      const matches=all.filter(x=>(!view||(view==='tests'?x.node.dataset.exTest==='true':x.node.dataset.exKind===view))&&(!group||(x.node.dataset.fields ? x.node.dataset.fields.split(" ").includes(group) : x.node.dataset.group===group))&&(exact?exact.has(x):issueQuery?Number(x.node.dataset.number)===Number(terms.at(-1)):terms.every(w=>hasTerm(x.label,w))));
      const n=matches.length,total=Math.ceil(n/max);
      if(followBook && bookAnchor()){
        const index=matches.findIndex(x=>x.node.id===location.hash.slice(1));
        if(index>=0)num=Math.floor(index/max)+1;
      }
      // A filter or page chosen by the visitor supersedes a previously followed book link.
      if(!followBook&&bookAnchor()&&location.protocol!=='file:'){
        try{updateURL(history.state,'',location.pathname+location.search+'#library');}catch{}
      }
      num=Math.min(Math.max(1,total),Math.max(1,num));
      const first=(num-1)*max;
      const shown=new Set(matches.slice(first,first+max));
      all.forEach(x=>{const hide=!shown.has(x);if(x.node.hidden!==hide)x.node.hidden=hide;});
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
      if(view)params.set('view',view);
      if(num>1)params.set('page',num);
      const query=params.size?'?'+params:'';
      for(const [a,base] of links)a.setAttribute('href',base+query+location.hash);
      if(window.editionState)window.editionState(query);
      else if(location.protocol!=='file:'){
        try{updateURL(history.state,'',location.pathname+query+(window.readingCode?(query?'&':'?')+'lang='+window.readingCode:'')+location.hash);}catch{}
      }
      if(move){
        const focus=$('.results',box);focus.tabIndex=-1;focus.focus({preventScroll:true});
        bar.scrollIntoView({block:'start'});
      }
    }
    const change=()=>{num=1; show();};
    if(field)field.addEventListener('input',change);
    if(menu)menu.addEventListener('change',change);
    if(exhibit)exhibit.addEventListener('change',change);
    $('.clear',box).addEventListener('click',()=>{
      if(field)field.value='';
      if(menu)menu.value='';if(exhibit)exhibit.value='';
      change();(field||menu)?.focus();
    });
    bar.hidden=false;show(false,true);
    if(library)on(window,'hashchange',()=>{
      if(!bookAnchor())return;
      const book=document.getElementById(location.hash.slice(1));
      if(!book||!box.contains(book))return;
      show(false,true);
      if(!book.hidden)requestAnimationFrame(()=>book.scrollIntoView({block:'start'}));
    });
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
     if(found && day.value===found.dataset.day && !follow(found.href))location.assign(found.href);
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
    if(!one('.ex-note'))make('assurance/portfolio-evaluation',t('Project benefits','Projectvoordelen'),'records');
    if(!one('.ex-note'))make('assurance/source-review',t('Use cases','Toepassingen'),'records');
    const compared='ada agnes aletheia alice alina allegra althea amara amelia ananke anthea aria ariadna ariadne artemis asteria astraea astrid athena atlasia aurelia aurora ava aveline beatrice bellona billie bridget cadence caissa calista calliope caroline cassandra cassia cecilia cecily celeste celine chryseis clara clio clotho cora cordelia cressida dahlia daphne diana diotima dorothy echo elara eleanor elena eleni elise elysia emilie emmy eos erato estelle eudora eulalia eunomia euterpe eva eve fauna fides flora florence freya gaia galatea grace harmonia helena heloise hestia honoria hypatia ines ingrid iona irene iris isadora isolde ivy jocelyn julia justine keira kira lavinia lena leonora lise livia lotte lucia lucinda luna luz lydia mara margot marina maryam matilda maya melisande melody mercia metis mia mila minerva mira mnemosyne nadia noa noelle nora nova nyx octavia odette ophelia paige pallas paloma penelope petra petronella phoebe portia psyche regula rhea rosalind sabina sasha scheherazade selene seraphina serena shannon sibyl simone skye sophia sophie stella talia terra thalia thea themis urania ursula valentina valeria vera verena verity vespera vesta victoria viola violet vivian vivienne'.split(' ');
    if(compared.includes(name))make('applications/connections',t('Search related combinations','Zoek verwante combinaties'),'study-links');
    make('contact/dossier',t('Review material','Stukken ter beoordeling'),'');
  }
  const query = new URLSearchParams(location.search);
  const subject = one('#enquiry input'), message = one('#enquiry textarea');
  if (subject && message && !subject.value && !message.value) {
    const project = query.get('project');
    const names = 'ada agnes aletheia alice alina allegra althea amara amelia ananke anthea aria ariadna ariadne artemis asteria astraea astrid athena atlasia aurelia aurora ava aveline beatrice bellona billie bridget cadence caissa calista calliope caroline cassandra cassia cecilia cecily celeste celine chryseis clara clio clotho cora cordelia cressida dahlia daphne diana diotima dorothy echo elara eleanor elena eleni elise elysia emilie emmy eos erato estelle eudora eulalia eunomia euterpe eva eve fauna fides flora florence freya gaia galatea grace harmonia helena heloise hestia honoria hypatia ines ingrid iona irene iris isadora isolde ivy jocelyn julia justine keira kira lavinia lena leonora lise livia lotte lucia lucinda luna luz lydia mara margot marina maryam matilda maya melisande melody mercia metis mia mila minerva mira mnemosyne nadia noa noelle nora nova nyx octavia odette ophelia paige pallas paloma penelope petra petronella phoebe portia psyche regula rhea rosalind sabina sasha scheherazade selene seraphina serena shannon sibyl simone skye sophia sophie stella talia terra thalia thea themis urania ursula valentina valeria vera verena verity vespera vesta victoria viola violet vivian vivienne'.split(' ');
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
  on(window,'hashchange',keep);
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

/* Directory controls keep native links and disclosure elements available without scripting. */
(() => {
 const menu=document.querySelector('header .allmenu');
 menu?.addEventListener('click',ev=>{
   if(ev.target.closest('a')){menu.open=false;}
 });
 function setup(){
   const input=document.querySelector('#tree-query');if(!input)return;
   const clear=document.querySelector('#tree-clear'),summary=document.querySelector('.tree-count');
   const norm=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[-–'’_]/gu,' ').trim();
   const select=(e,sel)=>Array.from(e.querySelectorAll(sel));
   function entry(node,parent=''){
     const key=parent+' '+norm(node.querySelector(':scope>summary span').textContent);
     const items=node.classList.contains('sector')?select(node,'.subfield').map(n=>entry(n,key)):select(node,'.leaf').map(a=>({node:a,key:key+' '+norm(a.firstElementChild.textContent+' '+a.lastElementChild.textContent+' '+(/\/collection\/(paloma|billie)\//.test(a.pathname)?'Kiddie Corner':'')+(a.pathname.includes('/collection/paloma/')?' Unicode symbols symbolen symbool symboles Symbole símbolos simboli':''))}));
     return {node,items,b:node.querySelector(':scope>summary b')};
   }
   const tree=select(document,'.sector').map(n=>entry(n));
   function visit(branch,words){
     const n=branch.node;
     const count=branch.items?branch.items.reduce((c,sub)=>c+visit(sub,words),0):Number(words.every(w=>hasTerm(branch.key,w)));
     n.hidden=!count;
     if(branch.items){
       if(n.open!==Boolean(words.length&&count))n.open=Boolean(words.length&&count);
       if(branch.b.textContent!==String(count))branch.b.textContent=count;
     }
     return count;
   }
   function search(){
     const words=norm(projectQuery(input.value)).split(/\s+/).filter(Boolean);
     const count=tree.reduce((n,branch)=>n+visit(branch,words),0);
     const study=document.querySelector('main a.tb-entry');
     if(study){
       const key=norm(study.textContent+' John Dee Edward Kelley 1583');
       study.hidden=!words.every(w=>hasTerm(key,w));
     }
     summary.hidden=!words.length||(!count&&study&&!study.hidden);summary.querySelector('b').textContent=count;
     summary.lastElementChild.hidden=count>0;
     clear.disabled=!input.value;
   }
   input.addEventListener('input',search);
   clear.addEventListener('click',()=>{input.value='';search();input.focus()});
   input.addEventListener('keydown',e=>{if(e.key==='Escape'){clear.click();e.preventDefault()}});
   function reveal(){
     const target=document.getElementById(location.hash.slice(1));
     if(!target||!target.matches('.sector,.subfield'))return;
     target.closest('.sector').open=true;target.open=true;
     requestAnimationFrame(()=>target.scrollIntoView());
   }
   search();reveal();on(window,'hashchange',reveal);
 }
 if(window.readingReady)window.readingReady.then(setup);else setup();
})();
/* A fragment targeting a sticky header otherwise remains at the current offset. */
document.querySelectorAll('a[href="#top"]').forEach(link=>{
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
    event.preventDefault();
    if(location.hash&&/^https?:$/.test(location.protocol)){
      try{updateURL(history.state,'',location.pathname+location.search)}catch{}
    }
    window.scrollTo({top:0,left:0,behavior:'instant'});
    document.querySelector('header .brand')?.focus({preventScroll:true});
  });
});

(() => {
 const localize = () => {
  const exportLink=document.querySelector('[data-case-export]');
  const lang=document.documentElement.lang.slice(0,2);
  if(exportLink&&['en','nl','de','fr','it','es'].includes(lang)){
    exportLink.href=new URL('elon-musk-'+lang+'.json',exportLink.href).href;
  }
 };
 if(window.readingReady)window.readingReady.then(localize);else localize();
})();

/* Copy only the public address printed on this page. */
(() => {
 const field = document.getElementById('bitcoin-address');
 const copy = document.querySelector('[data-copy-btc]');
 const status = document.querySelector('[data-btc-status]');
 if (!field || !copy || !status) return;
 copy.hidden = false;
 copy.addEventListener('click', async () => {
   status.textContent = '';
   try {
     await navigator.clipboard.writeText(field.value);
     status.textContent = document.getElementById('btc-done').textContent;
   } catch {
     field.focus({preventScroll:true});
     field.select();
     field.setSelectionRange(0,field.value.length);
     status.textContent = document.getElementById('btc-manual').textContent;
   }
 });
})();

/* Public result directory: local filtering only; no private data or remote feed. */
(() => {
 const area=document.querySelector('[data-result-directory]');
 if(!area)return;
 window.readingReady=Promise.resolve(window.readingReady).then(()=>{
  if(site.signal.aborted)return;
  const rows=[...area.querySelectorAll('[data-result-row]')];
  const form=area.querySelector('form'),search=form.querySelector('input'),filter=form.querySelector('select');
  const status=area.querySelector('[data-result-count]'),empty=area.querySelector('[data-result-empty]');
  const pager=area.querySelector('[data-result-pager]'),prev=pager.querySelector('[data-prev]'),next=pager.querySelector('[data-next]');
  const template=area.querySelector('[data-range-template]').textContent;
  let page=1;const size=12;
  const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/\bbind[\s\p{Pd}_]*ai\b/gu,'bind-ai').trim();
  const args=new URLSearchParams(location.search);
  search.value=args.get('q')||'';
  if(['published','unpublished'].includes(args.get('status')))filter.value=args.get('status');
  function draw(save=true){
   const terms=normalize(search.value).split(/\s+/).filter(Boolean);
   const matches=rows.filter(row=>terms.every(t=>normalize(row.dataset.search).includes(t)) &&
    (!filter.value || (filter.value==='published'?row.dataset.status!=='unpublished':row.dataset.status==='unpublished')));
   const pages=Math.max(1,Math.ceil(matches.length/size));page=Math.max(1,Math.min(page,pages));
   rows.forEach(row=>row.hidden=true);
   matches.slice((page-1)*size,page*size).forEach(row=>row.hidden=false);
   empty.hidden=matches.length!==0;
   status.textContent=template.replace('{start}',matches.length?(page-1)*size+1:0).replace('{end}',Math.min(page*size,matches.length)).replace('{total}',matches.length);
   prev.disabled=page<=1;next.disabled=page>=pages;
   if(save){const u=new URL(location.href);u.searchParams.delete('q');u.searchParams.delete('status');u.searchParams.delete('page');
    if(search.value.trim())u.searchParams.set('q',search.value.trim());if(filter.value)u.searchParams.set('status',filter.value);if(page>1)u.searchParams.set('page',page);
    updateURL(history.state,'',u);
   }
  }
  function revealHash(){
   if(!location.hash.startsWith('#result-'))return;
   const slug=location.hash.slice('#result-'.length);
   const row=rows.find(x=>x.dataset.resultRow===slug);
   if(!row)return;
   search.value=row.dataset.resultRow;filter.value='';page=1;draw(false);
   requestAnimationFrame(()=>row.scrollIntoView({block:'center'}));
  }
  form.hidden=false;pager.hidden=false;status.hidden=false;
  page=Number.parseInt(args.get('page'),10)||1;
  on(form,'submit',e=>{e.preventDefault();page=1;draw()});
  on(search,'input',()=>{page=1;draw()});on(filter,'change',()=>{page=1;draw()});
  const pageTop=()=>{status.focus({preventScroll:true});status.scrollIntoView({block:'start',behavior:'instant'})};
  on(prev,'click',()=>{page--;draw();pageTop()});
  on(next,'click',()=>{page++;draw();pageTop()});
  on(window,'hashchange',revealHash);
  draw(false);revealHash();
 });
})();

   ready = Promise.resolve(window.readingReady);
 }
 // Only replace the contents of the website's own published HTML routes.
 function internal(url){
   return root && /^https?:$/.test(location.protocol) && url.origin===location.origin &&
     url.pathname.startsWith(root.pathname) &&
     /^(en|nl)\/(?:[a-zA-Z0-9_-]+\/)*(?:index\.html)?$/.test(url.pathname.slice(root.pathname.length));
 }
 function follow(value){
   const url = new URL(value,location.href);
   if (!site.music?.running() || !internal(url) || !site.reader) return false;
   visit(url,false);
   return true;
 }
 function snapshot(){
   const tree = document.querySelector('.project-tree');
   const state = {scroll:scrollY};
   if (tree) {
     state.query = document.getElementById('tree-query')?.value;
     state.open = [...tree.querySelectorAll('details[open][id]')].map(n=>n.id);
   }
   history.replaceState({...history.state,tamView:state},'',location.href);
 }
 function position(view){
   const tree = document.querySelector('.project-tree');
   if (view && tree && view.open) {
     const field = document.getElementById('tree-query');
     if (field && view.query) {
       field.value=view.query;
       field.dispatchEvent(new Event('input',{bubbles:true}));
     }
     tree.querySelectorAll('details[id]').forEach(n=>{n.open=view.open.includes(n.id)});
   }
   const main = document.querySelector('main');
   const anchor = document.getElementById(location.hash.slice(1));
   const target = document.querySelector('.directory-home[open] .section-row a') || anchor || main;
   if (!target.hasAttribute('tabindex') && target.tabIndex<0) target.tabIndex=-1;
   target.focus({preventScroll:true});
   if (view) window.scrollTo({top:view.scroll,left:0,behavior:'instant'});
   else if (anchor && anchor.id!=='top') anchor.scrollIntoView({block:'start',behavior:'instant'});
   else window.scrollTo({top:0,left:0,behavior:'instant'});
 }
 function updateHead(next,url){
   // Shared styles and icons stay loaded. Pin them before the page depth changes.
   for(const node of document.head.querySelectorAll('link[href]')){
     if (node.rel==='canonical'||node.rel==='alternate'||node.hasAttribute('data-page-css')||
         /\/(?:catalogue|research|marginalia|results|symbols)\.css(?:\?|$)/.test(node.href)) node.remove();
     else if (!node.getAttribute('href').startsWith('http')) node.href=node.href;
   }
   document.head.querySelectorAll('meta[name=description],style,script[data-page-script]').forEach(n=>n.remove());
   document.title = next.title;
   for (const n of next.head.querySelectorAll('link[rel=canonical],link[rel=alternate],meta[name=description],style,link[rel=stylesheet]')){
     if(n.rel==='stylesheet'){
       const href=new URL(n.getAttribute('href'),url);
       if(!['research.css','catalogue.css','marginalia.css','results.css','symbols.css'].some(file=>href.pathname===new URL(file,appURL).pathname) ||
          href.origin!==location.origin)continue;
       n.href=href.href;n.dataset.pageCss='';
     } else if(n.hasAttribute('href')) n.href=new URL(n.getAttribute('href'),url).href;
     document.head.append(n);
   }
 }
 // The two page-specific scripts are loaded only where used, from fixed local paths.
 function supplement(name){
   return new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     script.dataset.pageScript='';
     script.onload=resolve;script.onerror=reject;
     script.src=new URL(name,appURL).href;
     document.head.append(script);
   });
 }
 function renderPage(next,url,back){
   const view = back ? history.state?.tamView : null;
   const extras = [...next.scripts].map(n=>n.getAttribute('src')||'');
   next.querySelectorAll('script').forEach(n=>n.remove());
   if (!back) snapshot();
   lifetime.abort();
   updateHead(next,url);
   if (!back) history.pushState({tamView:null},'',url);
   document.documentElement.lang=next.documentElement.lang;
   delete document.documentElement.dataset.reading;
   document.body.className=next.body.className;
   // Removing the audio node even momentarily causes some browsers to pause it.
   const audio = site.music.element();
   for (const node of [...document.body.childNodes]) if(node!==audio) node.remove();
   const content=document.createDocumentFragment();
   content.append(...next.body.childNodes);
   document.body.prepend(content);
   mountPage();
   const signal=site.signal;
   site.reader();
   const tasks=[ready];
   if (extras.some(src=>src.includes('/assets/catalogue.js'))) tasks.push(supplement('catalogue.js?v=b9e2cde760'));
   if (extras.some(src=>src.includes('/assets/observatory.js'))) tasks.push(supplement('observatory.js?v=d3c1bb9d5d'));
   if(document.querySelector('[data-palette]'))tasks.push(supplement('symbols.js?v=527cbf8c5f'));
   ready=Promise.all(tasks).then(()=>{
     if(signal.aborted)return;
     // This initializer normally runs on DOMContentLoaded in the contact page.
     contactCopy();
     position(view);
   });
   return ready;
 }
 async function visit(url,back){
   pending?.abort();
   const current = pending = new AbortController();
   const timeout=setTimeout(()=>current.abort('timeout'),20000);
   try {
     const response=await fetch(url,{mode:'same-origin',credentials:'omit',redirect:'error',
       signal:current.signal,referrerPolicy:'no-referrer'});
     if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('Route unavailable');
     const markup=await response.text();
     const next=new DOMParser().parseFromString(markup,'text/html');
     if (!next.querySelector('header#top .bar') || !next.querySelector('main') ||
         !next.querySelector('[data-player]') || next.querySelector('base')) throw Error('Unknown template');
     await ready;
     if(current!==pending)return;
     clearTimeout(timeout);
     await renderPage(next,url,back);
   }catch{
     if (pending!==current) return;
     // Leave unsupported responses, network errors and ordinary reloads to the browser.
     site.music?.handoff(url);
     if (back || location.href===url.href) location.reload();
     else location.assign(url.href);
   }finally{
     clearTimeout(timeout);
     if(pending===current)pending=null;
   }
 }
 function contactCopy(){
   const area=document.querySelector('.x-find');
   if(!area)return;
  const user=area.querySelector('[data-handle]');
  const button=area.querySelector('button');
  const status=area.querySelector('.x-feedback');
  button.hidden=false;
  button.addEventListener('click',async()=>{
    status.textContent='';
    try{
      await navigator.clipboard.writeText(user.textContent);
      status.textContent=area.querySelector('[data-success]').textContent;
    } catch {
      const selection=getSelection();
      selection.selectAllChildren(user);
      status.textContent=area.querySelector('[data-manual]').textContent;
    }
  });
 }
 mountPage();
 document.addEventListener('click',event=>{
   if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.altKey || !site.music?.running())return;
   const a=event.target.closest('a[href]');
   if (!a || a.hasAttribute('download') || (a.target && a.target!=='_self') ||
       a.relList.contains('external'))return;
   const url=new URL(a.href);
   if(url.pathname+url.search===mounted && url.origin===location.origin){
     // Fragment links retain native disclosure, scrolling and history behavior.
     pending?.abort();pending=null;
     if(!url.hash){
       event.preventDefault();
       if (location.hash) {
         const oldURL=location.href;
         history.pushState(null,'',url);
         window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL:url.href}));
       }
       window.scrollTo({top:0,left:0,behavior:'instant'});
     }
     return;
   }
   if(follow(url)) event.preventDefault();
 });
 window.addEventListener('popstate',()=>{
   pending?.abort();pending=null;
   if(location.pathname+location.search!==mounted && site.music && internal(location)) {
     visit(new URL(location.href),true);
   }
 });
 window.addEventListener('pagehide',()=>{pending?.abort();pending=null});
})();
