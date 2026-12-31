"""Static-site layout tests. Browser zoom is modeled with CSS viewport and DPR
together. Never apply CSS zoom, transform the page or suppress its scrollbars.
"""
import base64
import gzip
import json
from pathlib import Path

ZOOMS = (90, 100, 110)
# Content viewport at 100%, excluding browser chrome. Laptop display scaling
# reproduces the fractional scrollbar regression in the name wheel.
SCREENS = (('laptop', 1280, 720, 1.25), ('wide', 1912, 877, 1), ('small', 390, 844, 1))
MATRIX = tuple((name, z, round(w*100/z), round(h*100/z), round(dpr*z/100, 4))
               for name, w, h, dpr in SCREENS for z in ZOOMS)

WATCH = """() => {
  window.layoutLoops = 0;
  addEventListener('error', event => {
    if (/ResizeObserver loop/.test(event.message)) window.layoutLoops++;
  });
}"""

MEASURE = r"""async ([width,height,ratio]) => {
 const $=s=>document.querySelector(s), root=document.documentElement;
 const frame=()=>new Promise(requestAnimationFrame);
 const top=$('header#top'), main=$('main'), wheel=$('#wheel'), stage=$('#stage');
 const issues=[], add=(key,...args)=>{if(issues.length<8)issues.push([key,...args])};
 const tag=e=>e.id?'#'+e.id:e.tagName.toLowerCase()+[...e.classList].slice(0,2).map(c=>'.'+c).join('');
 const fp=()=>[root.clientWidth,root.scrollWidth,root.scrollHeight,top?.offsetHeight||0,
              main?.offsetWidth||0,main?.offsetHeight||0,stage?.clientWidth||0,stage?.clientHeight||0,
              wheel?.getScreenCTM?Math.round(wheel.getScreenCTM().a*200000)/100:0].join('/');
 await frame();
 let last=fp(), stable=0;
 for(let i=0;i<7&&stable<2;i++){
   await frame();
   const current=fp();
   stable=current===last?stable+1:0;last=current;
 }
 if(stable<2)add('unstable',last);
 if(window.layoutLoops)add('observer',window.layoutLoops);
 window.layoutLoops=0;
 const limit=root.clientWidth;
 if(innerWidth!==width||innerHeight!==height||Math.abs(devicePixelRatio-ratio)>.012)
   add('metrics',innerWidth,innerHeight,devicePixelRatio);
 if(!main||main.offsetWidth<1||main.offsetHeight<1)add('main');
 if(root.scrollWidth>limit+1)add('horizontal',root.scrollWidth-limit);
 if(stage&&wheel){
   if(stage.scrollWidth>stage.clientWidth||stage.scrollHeight>stage.clientHeight)add('wheel-scrollbar');
   if(!wheel.getScreenCTM()||!stage.clientHeight)add('wheel-size');
 }
 if($('.portal-button')&&root.scrollHeight>innerHeight+1)add('entrance-height',root.scrollHeight);
 const controls=[...document.querySelectorAll(
  'header#top .bar>.brand,header#top .tools>.lang,header#top .searchbtn,header#top .allmenu>summary,'+
  'header#top .media-key,header#top .media-more,header#top .media-level,.portal-button')];
 const boxes=[];
 for(const node of controls){
   const b=node.getBoundingClientRect();
   if(!b.width||!b.height)continue;
   if(b.left < -1 || b.right>limit+1||b.bottom>innerHeight+1)add('control',tag(node),Math.round(b.left),Math.round(b.right));
   for(const [prev,a] of boxes){
     if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2 &&
        Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)add('overlap',tag(prev),tag(node));
   }
   boxes.push([node,b]);
 }
 // Ignore deliberately scrollable regions (tables, carousels, zoom and code).
 // Check visible labels for unintended clipping even on pages that hide overflow.
 const nodes=document.querySelectorAll('main h1,main h2,main h3,main p,main button,main a,main summary,main label,main dt,main dd,main li,main th,main td,footer a,header#top .media-key');
 for(const n of nodes){
   if(!n.clientWidth||n.clientWidth<8||!n.clientHeight||n.closest('svg,[hidden],[aria-hidden=true],.lp-text,.media-popup'))continue;
   const over=n.scrollWidth-n.clientWidth;
   if(over<=2)continue;
   const style=getComputedStyle(n);
   if(/auto|scroll/.test(style.overflowX)||style.textOverflow==='ellipsis')continue;
   if(style.overflowX==='visible'){
     const b=n.getBoundingClientRect();
     if(b.left+n.scrollWidth<=limit+1||n.closest('table,pre'))continue;
     let parent=n.parentElement;
     while(parent&&parent!==document.body&&!/auto|scroll/.test(getComputedStyle(parent).overflowX))parent=parent.parentElement;
     if(parent&&parent!==document.body)continue;
   }
   add('clipped',tag(n),over,n.textContent.trim().slice(0,36));
   if(issues.length>=8)break;
 }
 return [limit,root.scrollHeight,top?.offsetHeight||0,issues];
}"""


async def set_scale(session, row):
    _, _, width, height, dpr = row
    await session.send('Emulation.setDeviceMetricsOverride', {
        'width': width, 'height': height, 'deviceScaleFactor': dpr, 'mobile': False,
    })


async def measure(page, session, rows=MATRIX):
    await page.evaluate('async()=>{await window.readingReady;await document.fonts.ready}')
    results = []
    for row in rows:
        await set_scale(session, row)
        results.append(await page.evaluate(MEASURE, row[2:]))
    return results


def report_zoom(records, lang, paths, output):
    assert set(records) == set(paths) and all(len(r) == len(MATRIX) for r in records.values())
    errors = [[path, i, issues] for path, group in sorted(records.items())
              for i, (_, _, _, issues) in enumerate(group) if issues]
    report = dict(language=lang, columns=['available_width', 'document_height', 'header_height', 'issues'],
                  combinations=MATRIX, results=records, findings=errors)
    raw = json.dumps(report, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()
    (Path(output) / ('zoom-' + lang + '.json')).write_bytes(raw)
    # Retain exact per-route observations with the website's existing test receipts.
    encoded = base64.b64encode(gzip.compress(raw, mtime=0)).decode()
    for part in range(0, len(encoded), 12000):
        print('ZOOM_MATRIX', part, encoded[part:part + 12000], flush=True)
    print('ZOOM_SUMMARY ' + json.dumps(dict(language=lang, routes=len(records), combinations=MATRIX,
          views=len(records)*len(MATRIX), failed_views=len(errors), issues=errors[:12]),ensure_ascii=False),flush=True)
    return dict(routes=len(records), views=len(records)*len(MATRIX), failures=len(errors))
