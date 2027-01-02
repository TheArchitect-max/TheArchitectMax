"""Publication regression: real Chromium with desktop/mobile viewport emulation.
Does not execute research software or claim physical-device validation.
"""
import asyncio,json,time,argparse,base64,gzip,re,html
from pathlib import Path
from playwright.async_api import async_playwright
from sampler_isolation import check_sampler
from narration import check_narration
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'publication-checks'
OUT.mkdir(exist_ok=True)
WORKS=json.loads((ROOT/'assets/editions/en.json').read_text())['works']
LABELS={'tab':['Results','Resultaten','Ergebnisse','Résultats','Resultados','Risultati'], 'title':['Results and evidence','Resultaten en bewijs','Ergebnisse und Nachweise','Résultats et preuves','Resultados y pruebas','Risultati e prove']}
LANGS=['en','nl','de','fr','es','it']
TRANSLATIONS={lang:dict(json.loads((ROOT/f'assets/languages/{lang}-results.json').read_text())) for lang in LANGS[2:]}
def check_project_sequence():
    """Follow the directory order once, including the wrap in both directions."""
    for root in ('en', 'nl'):
        directory = (ROOT / root / 'project-index/index.html').read_text()
        order = re.findall(r'href="[.][.]/collection/([^/]+)/index.html" class="leaf"', directory)
        assert len(order) == len(WORKS) and set(order) == set(WORKS), root
        for i, slug in enumerate(order):
            expected = [order[i - 1], order[(i + 1) % len(order)]]
            for template in ('collection/{}', 'collection/{}/display', 'collection/{}/factsheet', 'interviews/{}'):
                page = ROOT / root / template.format(slug) / 'index.html'
                nav = page.read_text().split('class="browse-next">', 1)[1].split('</nav>', 1)[0]
                assert re.findall('collection/([^/]+)/index.html', nav) == expected, page

check_project_sequence()
EXPECTED_SUMMARIES={}
for slug in WORKS:
    for lang in LANGS:
        root='nl' if lang=='nl' else 'en'
        source=(ROOT/f'{root}/collection/{slug}/index.html').read_text()
        section=re.search(r'<section class="project-results"[^>]*>.*?</section>',source,re.S).group(0)
        groups=re.findall(r'<div><h3>.*?</h3>(.*?)</div>',section,re.S)
        sentences=[html.unescape(s) for group in groups for s in re.findall(r'<p>(.*?)</p>',group,re.S)]
        if lang not in ['en','nl']:
            assert all(s in TRANSLATIONS[lang] for s in sentences),('missing approved translation',slug,lang)
            sentences=[TRANSLATIONS[lang][s] for s in sentences]
        EXPECTED_SUMMARIES[(slug,lang)]=sentences
PUBLISHED_COUNT=sum(bool(EXPECTED_SUMMARIES[(slug,'en')]) for slug in WORKS)
EXPECTED_GAP_COPY={}
EXPECTED_GAP_ROWS={}
for lang in LANGS:
    root='nl' if lang=='nl' else 'en'
    source=(ROOT/f'{root}/collection/iona/index.html').read_text()
    section=re.search(r'<section class="project-results gap-pilot"[^>]*>.*?</section>',source,re.S).group(0)
    copy=[html.unescape(s) for s in re.findall(r'<(?:h2|p|th)\b[^>]*\bdata-gap-copy[^>]*>(.*?)</(?:h2|p|th)>',section,re.S)]
    if lang not in ['en','nl']:
        assert all(s in TRANSLATIONS[lang] for s in copy),('missing gap translation',lang)
        copy=[TRANSLATIONS[lang][s] for s in copy]
    EXPECTED_GAP_COPY[lang]=copy
    body=re.search(r'<tbody>(.*?)</tbody>',section,re.S).group(1)
    EXPECTED_GAP_ROWS[lang]=[re.findall(r'<td[^>]*>(.*?)</td>',row) for row in re.findall(r'<tr>(.*?)</tr>',body,re.S)]
    assert len(EXPECTED_GAP_ROWS[lang])==14
def url_for(base,slug,view,lang):
    root='nl' if lang=='nl' else 'en'
    path=f'{root}/interviews/{slug}/index.html' if view=='interview' else f'{root}/collection/{slug}/'+('' if view=='profile' else view+'/')+'index.html'
    return base+'/'+path+('' if lang in ['en','nl'] else '?lang='+lang)

async def check_page(page,base,slug,view,lang,width):
    started=time.monotonic();errors=[]
    def pageerror(e):errors.append(str(e))
    page.on('pageerror',pageerror)
    await page.set_viewport_size({'width':width,'height':900 if width>600 else 844})
    resp=await page.goto(url_for(base,slug,view,lang),wait_until='domcontentloaded',timeout=30000)
    assert resp.status==200,('http',resp.status)
    await page.evaluate('async()=>{await window.readingReady;await document.fonts.ready;await Promise.all([...document.querySelectorAll(".intro img, header .brand img")].map(i=>i.decode().catch(()=>{})))}')
    await page.wait_for_function("document.querySelector('main')?.dataset.exhibit",timeout=10000)
    state=await page.evaluate('''() => ({lang:document.documentElement.lang.slice(0,2), fallback:!!document.querySelector('.edition-message[role=status]'),
      overflow:document.documentElement.scrollWidth>innerWidth+2,
      tabs:[...document.querySelectorAll('.project-tabs a')].map(a=>({text:a.textContent.trim(),href:a.href})),
      result:document.querySelector('#recorded-results')?.textContent,
      summaries:[...document.querySelectorAll('.project-results .result-details > div > p')].map(n=>n.textContent.trim()),
      gapCopy:[...document.querySelectorAll('#gap-pilot [data-gap-copy]')].map(n=>n.textContent.trim()),
      gapRows:[...document.querySelectorAll('#gap-pilot tbody tr')].map(n=>[...n.querySelectorAll('td')].map(c=>c.textContent.trim())),
      gapLinks:[...document.querySelectorAll('a[href*="#gap-pilot"]')].map(a=>a.href),
      gapClipped:(()=>{const e=document.querySelector('#gap-pilot');return e?[...e.querySelectorAll('th,td')].some(c=>c.getBoundingClientRect().right>e.getBoundingClientRect().right+1):false})(),
      resultClipped:(()=>{const e=document.querySelector('#recorded-results');return e?[...e.children].some(c=>c.getBoundingClientRect().bottom>e.getBoundingClientRect().bottom+1||c.getBoundingClientRect().right>e.getBoundingClientRect().right+1):false})(),
      heading:document.querySelector('#result-heading')?.textContent,
      imgs:[...document.querySelectorAll('.intro img, header .brand img')].map(i=>({src:i.getAttribute('src'),ok:i.complete&&i.naturalWidth>0})),
      facts:[...document.querySelectorAll('dl.facts dd')].map(n=>n.textContent.trim()),
      questions:[...document.querySelectorAll('.turn')].map(n=>({q:n.querySelector('.question')?.textContent.trim(),a:[...n.children].filter(x=>!x.classList.contains('question')).map(x=>x.textContent.trim()).join(' ')}))
    })''')
    assert state['lang']==lang,('language',state['lang'])
    assert not state['fallback'],'translation fallback'
    assert not state['overflow'],'horizontal document overflow'
    assert len(state['tabs'])>=5,('tabs',len(state['tabs']))
    assert state['tabs'][-1]['text']==LABELS['tab'][LANGS.index(lang)],('result tab translation',state['tabs'][-1]['text'])
    assert '#recorded-results' in state['tabs'][-1]['href'],'result route'
    if lang not in ['en','nl']: assert 'lang='+lang in state['tabs'][-1]['href'],'language persistence'
    if lang not in ('en', 'nl') and view in ('profile', 'interview'):
        labels = await page.locator('main .result-date, main .intro .note').all_text_contents()
        assert all('Publication review' not in s and 'An editorial Q&A developed with AI assistance' not in s for s in labels), ('untranslated review label', slug, lang)
    for img in state['imgs']:assert img['ok'],('image',img['src'])
    if slug=='iona':
        assert state['gapLinks'],'missing bounded-pilot entry'
        if lang not in ['en','nl']: assert all('lang='+lang in link for link in state['gapLinks']),'gap link language persistence'
        if view=='profile':
            assert state['gapCopy']==EXPECTED_GAP_COPY[lang],('gap text/translation differs',lang)
            assert state['gapRows']==EXPECTED_GAP_ROWS[lang],('gap table differs',lang)
            assert not state['gapClipped'],'gap table clipping'
    if view=='profile':
        assert state['heading']==LABELS['title'][LANGS.index(lang)],('result heading',state['heading'])
        assert len(state['result'])>100,'empty record'
        assert state['summaries']==EXPECTED_SUMMARIES[(slug,lang)],('result text/translation differs from approved source',slug,lang)
        assert not state['resultClipped'],'result content exceeds its card'
        if slug=='phoebe':
            target=page.locator('#recorded-results a[hreflang]')
            assert await target.get_attribute('hreflang')==lang,('Observatory language',lang)
            assert await target.get_attribute('href')==f'https://thearchitectmax-observatory.vicodinzanax.chatgpt.site/{lang}/#verify',('Observatory route',lang)
            assert all(value in state['result'] for value in ('R64','756','R65','795','R66','808','R67','819','R68','842','R69','866','R70','903')),('release history',lang)
    elif view=='display':
        choices=page.locator('.ex-control');assert await choices.count()==2,'scene choices'
        for i in [0,1]:
            await choices.nth(i).click(timeout=5000)
            assert await choices.nth(i).get_attribute('aria-expanded')=='true','choice did not open'
        await page.locator('.ex-reset').click(timeout=5000)
        assert await page.locator('.ex-outcome:visible').count()==0,'reset did not close outcomes'
        assert await page.locator('.ex-reset').is_hidden(),'reset did not hide'
    elif view=='factsheet':
        assert len(state['facts'])>=3 and all(state['facts']),'incomplete factsheet'
    else:
        assert len(state['questions'])>=5 and all(q['q'] and q['a'] for q in state['questions']),'unanswered interview question'
    assert not errors,('javascript',errors)
    page.remove_listener('pageerror',pageerror)
    return {'slug':slug,'view':view,'lang':lang,'width':width,'status':'PASS','seconds':round(time.monotonic()-started,3),**({'gap_pilot':'PASS'} if slug=='iona' else {})}

async def check_directory(browser,base,lang):
    context=await browser.new_context()
    page=await context.new_page()
    root='nl' if lang=='nl' else 'en'
    url=base+'/'+root+'/assurance/results/index.html'+('' if lang in ['en','nl'] else '?lang='+lang)
    for width in [390,1440]:
        await page.set_viewport_size({'width':width,'height':900})
        await page.goto(url,wait_until='domcontentloaded')
        await page.evaluate('async()=>{await window.readingReady;await document.fonts.ready}')
        assert await page.locator('[data-result-row]').count()==len(WORKS),'directory coverage'
        assert await page.locator('[data-result-row]:visible').count()==12,'initial pagination'
        assert not await page.evaluate('document.documentElement.scrollWidth>innerWidth+2'),'directory overflow'
        assert await page.locator('[data-prev]').is_disabled(),'first-page previous'
        await page.locator('[data-next]').click()
        assert 'page=2' in page.url,'page state'
        await page.locator('[data-prev]').click()
        await page.locator('.result-controls select').select_option('published')
        assert await page.locator('[data-result-row][data-status="recorded"], [data-result-row][data-status="historical"]').count()==PUBLISHED_COUNT,'published directory coverage'
        assert str(PUBLISHED_COUNT) in await page.locator('[data-result-count]').inner_text(),'published filter count'
        await page.locator('.result-controls select').select_option('')
        for query in ('Phoebe','Observatory','R68','R69','R70'):
            await page.locator('.result-controls input').fill(query)
            row=page.locator('[data-result-row="phoebe"]')
            assert await row.is_visible(),('Phoebe directory search',lang,width,query)
            assert 'Observatory R70' in await row.inner_text(),('Phoebe release',lang)
            assert await row.locator('time').inner_text()=='2027-01-02',('Phoebe date',lang)
        await page.locator('.result-controls input').fill('BIND AI')
        assert await page.locator('[data-result-row]:visible').count()==1,'alias search'
        assert await page.locator('[data-result-row="iona"]').is_visible(),'alias maps to Iona'
        await page.locator('.result-controls select').select_option('unpublished')
        assert await page.locator('[data-result-empty]').is_visible(),'combined filters'
        await page.locator('.result-controls input').fill('')
        assert await page.locator('[data-result-row]:visible').count()>0,'unpublished filter'
        await page.locator('.result-controls input').fill('No such project 98765')
        assert await page.locator('[data-result-empty]').is_visible(),'empty search'
        await page.locator('.result-controls input').fill('')
        await page.locator('.result-controls select').select_option('')
        await page.goto(url+'#result-iona')
        await page.evaluate('async()=>{await window.readingReady}')
        assert await page.locator('[data-result-row="iona"]').is_visible(),'direct paginated anchor'
        await page.locator('[data-result-row="iona"] .result-open').click()
        # A same-document visit fetches HTML before it swaps the translation
        # promise. Wait for the new route before awaiting that page's edition.
        await page.wait_for_url('**/collection/iona/index.html*#recorded-results',timeout=15000)
        await page.locator('#result-heading').wait_for(state='visible')
        await page.evaluate('async()=>{await window.readingReady}')
        assert '#recorded-results' in page.url,'result navigation'
        assert await page.locator('#result-heading').inner_text()==LABELS['title'][LANGS.index(lang)],('directory result title',lang,width)
        if lang not in ['en','nl']: assert 'lang='+lang in page.url,'directory language persistence'
        # A tall mobile card can exceed the viewport. Expand only capture height
        # so the browser paints the whole card; preserve the tested layout width.
        card=page.locator('#recorded-results')
        bounds=await card.bounding_box()
        await page.set_viewport_size({'width':width,'height':max(900,int(bounds['height'])+600)})
        await page.evaluate('''async()=>{
          const el=document.querySelector('#recorded-results');
          document.documentElement.style.scrollBehavior='auto';
          window.scrollTo({top:el.getBoundingClientRect().top+scrollY,behavior:'instant'});
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        }''')
        assert await card.evaluate('e=>[...e.children].every(c=>c.getBoundingClientRect().bottom<=e.getBoundingClientRect().bottom+1)'),'result card clipping'
        await page.locator('#recorded-results').screenshot(path=str(OUT/f'result-{lang}-{width}.png'))
        gap=page.locator('#gap-pilot')
        bounds=await gap.bounding_box()
        await page.set_viewport_size({'width':width,'height':max(900,int(bounds['height'])+600)})
        await page.evaluate('''async()=>{
          const el=document.querySelector('#gap-pilot');
          window.scrollTo({top:el.getBoundingClientRect().top+scrollY,behavior:'instant'});
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        }''')
        await gap.screenshot(path=str(OUT/f'gap-{lang}-{width}.png'))
        await page.set_viewport_size({'width':width,'height':900})
        await page.goto(url)
        await page.evaluate('async()=>{await window.readingReady}')
        await page.locator('.result-directory').screenshot(path=str(OUT/f'directory-{lang}-{width}.png'))
    await context.close()
    context=await browser.new_context(java_script_enabled=False)
    page=await context.new_page()
    await page.goto(base+'/'+root+'/assurance/results/index.html')
    assert await page.locator('[data-result-row]:visible').count()==len(WORKS),'no-script coverage'
    await context.close()
    return {'lang':lang,'directory':'PASS','layouts':[390,1440],'no_script':'PASS'}

async def main():
    ap=argparse.ArgumentParser();ap.add_argument('--base',default='http://127.0.0.1:8765');ap.add_argument('--smoke',action='store_true');ap.add_argument('--workers',type=int,default=10);ap.add_argument('--output',default='views.json');ap.add_argument('--lang',choices=LANGS);args=ap.parse_args()
    slugs=['iona','ada','margot','mnemosyne','violet'] if args.smoke else list(WORKS)
    tasks=[(s,v,l,w) for s in slugs for v in ['profile','display','factsheet','interview'] for l in ([args.lang] if args.lang else LANGS) for w in [390,1440]]
    queue=asyncio.Queue()
    for job in tasks:queue.put_nowait(job)
    results=[];directories=[];sampler=[];narration=[];start=time.monotonic()
    async with async_playwright() as pw:
        # Use actual space-consuming scrollbars. Chromium normally hides them in headless mode.
        browser=await pw.chromium.launch(headless=True,ignore_default_args=['--hide-scrollbars'],
            args=['--disable-overlay-scrollbar','--disable-features=OverlayScrollbar','--no-sandbox','--disable-dev-shm-usage','--mute-audio'])
        async def worker(i):
            context=await browser.new_context(ignore_https_errors=False)
            page=await context.new_page()
            while not queue.empty():
                try:job=queue.get_nowait()
                except asyncio.QueueEmpty:break
                try:r=await check_page(page,args.base,*job)
                except Exception as e:
                    r=dict(zip(['slug','view','lang','width'],job));r.update(status='FAIL',error=str(e)[:800])
                    await page.close();page=await context.new_page()
                results.append(r);queue.task_done()
                if len(results)%100==0:print(json.dumps({'done':len(results),'total':len(tasks),'failures':sum(x['status']=='FAIL' for x in results),'seconds':round(time.monotonic()-start)}),flush=True)
            await context.close()
        await asyncio.gather(*(worker(i) for i in range(args.workers)))
        for lang in ([args.lang] if args.lang else LANGS):
            try: narration.append(await check_narration(browser,args.base,lang,args.smoke))
            except Exception as e: narration.append({'lang':lang,'status':'FAIL','error':str(e)[:800]})
            try: sampler.append(await check_sampler(browser,args.base,lang))
            except Exception as e: sampler.append({'lang':lang,'status':'FAIL','error':str(e)[:800]})
            try: directories.append(await check_directory(browser,args.base,lang))
            except Exception as e: directories.append({'lang':lang,'directory':'FAIL','error':str(e)[:800]})
        await browser.close()
    report={'base':args.base,'test_kind':'Chromium desktop/mobile viewport emulation; research suites not rerun','published_project_records':PUBLISHED_COUNT,'views':len(results),'failures':sum(x['status']=='FAIL' for x in results)+sum(x['directory']=='FAIL' for x in directories)+sum(x['status']=='FAIL' for x in sampler+narration),'narration':narration,'sampler':sampler,'seconds':round(time.monotonic()-start,1),'directories':directories,'results':results}
    (OUT/args.output).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:v for k,v in report.items() if k!='results'}),flush=True)
    # These receipts contain only this public website and its presentation checks.
    # Keep a compact log copy as well as the expiring CI artifact.
    print('PUBLICATION_REPORT_GZIP_BASE64:'+base64.b64encode(gzip.compress(json.dumps(report).encode())).decode(),flush=True)
    for path in sorted(OUT.glob('result-*.png')):
        print('PUBLICATION_IMAGE_BASE64:'+json.dumps({'name':path.name,'data':base64.b64encode(path.read_bytes()).decode()}),flush=True)
    for r in results:
        if r['status']=='FAIL':print(json.dumps(r,ensure_ascii=False))
    if report['failures']:raise SystemExit(1)

if __name__=='__main__':asyncio.run(main())
