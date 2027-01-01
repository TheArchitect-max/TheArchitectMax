"""Exercise the published reader without device voices, using only site assets."""
import asyncio
import base64
import hashlib
import gzip
import json
from pathlib import Path
from urllib.parse import urlsplit

from portal import check_portal
from wheel_navigation import check_wheel
from zoom import WATCH, measure, report_zoom

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'assets' / 'neural'
LOCALES = dict(en='en-GB', nl='nl-NL', de='de-DE', fr='fr-FR', es='es-ES', it='it-IT')


# Listen to these short titles again before accepting new pronunciation data.
# The signatures prevent accidental reversions. They do not measure intelligibility.
TITLES = ('Iona.', 'Billie.', 'Psyche.', 'Mnemosyne.', 'Athena.', 'Phoebe.')
TITLE_SIGNATURES = {
    'en': '691ab257a48bd7fe',
    'nl': '1d4bfd41726e6ee0',
    'de': 'b843dc484893fa7b',
    'fr': 'bf1303fbc72600f2',
    'es': '219b3e20b0c72241',
    'it': '61e90f6fe0ad3ee5',
}

PORTFOLIO_TITLES = ('Tessa.', 'Imogen.', 'Linnea.', 'Chiara.', 'Edith.')
PORTFOLIO_SIGNATURES = {
    'en': 'b0254476ff601491',
    'nl': '1100ab6046e44a24',
    'de': 'b655097ea37b8212',
    'fr': '2e2f501f821016c0',
    'es': 'bc48cf2a7d24bc08',
    'it': '4a4783c9cd2cd876',
}

STUDY_TITLES = ('Elsie.', 'Margaret.', 'Ruth.', 'Nell.', 'Esther.', 'Camille.', 'Jasmine.', 'Frances.', 'Olga.', 'Naomi.', 'Judith.', 'Willa.', 'Bianca.', 'Renata.')
STUDY_SIGNATURES = {
    "en": "4ebcacab8bc31e3b",
    "nl": "65752d53e184227e",
    "de": "ff1e46dee5c7d25a",
    "fr": "164ab27f0ff46ec1",
    "es": "326e3ae99fce1152",
    "it": "2e61a6edc3b10c1a"
}

# Use the production sentence boundaries. Preserve the browser's real layout,
# translation, audio context, WebAssembly engine, worker and audio playback.
SOURCE = (ROOT / 'assets/listen.js').read_text(encoding='utf-8')
CHUNK = SOURCE[SOURCE.index('  function chunks(text)'):SOURCE.index('  // The model, engine')]
READ = """async () => {
    await window.readingReady;
    const art = [...document.querySelectorAll('main .section-art img')];
    await Promise.all(art.map(img=>img.decode()));
    """ + CHUNK + """
    return {
        illustrated: art.length,
        lang: document.documentElement.lang.slice(0, 2),
        fallback: !!document.querySelector('.edition-message[role=status]'),
        voice: document.querySelector('.lp-a')?.value,
        parts: [...document.querySelectorAll('.lp-words')].flatMap(el => chunks(el.textContent))
    };
}"""
PROBE = """() => {
    Object.defineProperty(window, 'speechSynthesis', {value: undefined});
    window.testBuffers = [];
    const playMedia = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function(...args) {
        window.testClip = this;
        return playMedia.apply(this, args);
    };
    const play = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function(...args) {
        const result = play.apply(this, args);
        const pcm = this.buffer?.getChannelData(0);
        if (pcm && this.context.state === 'running' && pcm.some(v => Math.abs(v) > 0.001)) {
            window.testBuffers.push(pcm.length);
        }
        return result;
    };
}"""


def pronunciations(lang):
    with gzip.open(AUDIO / (lang + '.bin'), 'rt', encoding='utf-8') as stream:
        entries = json.load(stream)
    extra = AUDIO / (lang + '-extra.json')
    if extra.exists():
        entries.update(json.loads(extra.read_text(encoding='utf-8')))
    for sequences in entries.values():
        assert sequences and all(len(base64.b64decode(s, validate=True)) >= 3 for s in sequences)
    # Cover every project even if the corresponding index sector is collapsed.
    edition = ROOT / 'assets' / 'editions' / (lang + '.json')
    profiles = json.loads(edition.read_text(encoding='utf-8'))['works']
    for profile in profiles.values():
        assert profile['name'] + '.' in entries, (lang, profile['name'])
    sample = b''.join(base64.b64decode(v) for title in TITLES for v in entries[title])
    assert hashlib.sha256(sample).hexdigest()[:16] == TITLE_SIGNATURES[lang], lang
    portfolio = b''.join(base64.b64decode(v) for title in PORTFOLIO_TITLES for v in entries[title])
    assert hashlib.sha256(portfolio).hexdigest()[:16] == PORTFOLIO_SIGNATURES[lang], lang
    studies = b''.join(base64.b64decode(v) for title in STUDY_TITLES for v in entries[title])
    assert hashlib.sha256(studies).hexdigest()[:16] == STUDY_SIGNATURES[lang], lang
    return entries.keys()


async def check_narration(browser, base, lang, smoke=False):
    root = 'nl' if lang == 'nl' else 'en'
    suffix = '' if lang in ('en', 'nl') else '?lang=' + lang
    prefix = base.rstrip('/') + '/' + root + '/'
    voice = 'builtin:' + LOCALES[lang]
    entries = pronunciations(lang)
    routes = ['index.html', 'project-index/index.html', 'miniatures/index.html', 'kiddie-corner/index.html', 'collection/wheel/index.html', 'agi/index.html',
              'assurance/results/index.html', 'interviews/iona/index.html']
    if not smoke:
        routes = sorted(p.relative_to(ROOT / root).as_posix()
                        for p in (ROOT / root).rglob('*.html')
                        if p.relative_to(ROOT / root).as_posix() not in
                        ('observatory/index.html', 'sampler/index.html'))
    ctx = await browser.new_context(service_workers='block')
    await ctx.add_init_script('(' + PROBE + ')()')
    await ctx.add_init_script('(' + WATCH + ')()')
    count = art_pages = 0
    records = {}

    async def verify(part):
        nonlocal count, art_pages
        page = await ctx.new_page()
        session = await ctx.new_cdp_session(page)
        try:
            for path in part:
                result = await page.goto(prefix + path + suffix, wait_until='domcontentloaded')
                assert result and result.ok, path
                if path == 'kiddie-corner/index.html':
                    await page.wait_for_url(prefix + 'miniatures/index.html' + suffix)
                data = await page.evaluate(READ)
                if data['illustrated']:
                    art_pages += 1
                if path in ('project-index/index.html', 'applications/index.html', 'contact/index.html',
                            'about/independent-development/index.html', 'assurance/results/index.html') or (
                        path.startswith(('interviews/', 'portfolio/')) and path != 'interviews/index.html'
                        or path.endswith('/factsheet/index.html')):
                    assert data['illustrated'] == 1, ('missing or duplicate artwork', path)
                if path == 'compare/index.html':
                    assert data['illustrated'] == 2, ('comparison artwork', path)
                assert data['lang'] == lang and not data['fallback'], ('translation', path)
                assert data.get('voice') == voice, ('built-in voice', path)
                assert data['parts'] and all(s in entries for s in data['parts']), ('pronunciation', path)
                count += len(data['parts'])
                records[path] = await measure(page, session)
                if path in ('search/index.html', 'assurance/source-review/index.html'):
                    # Check the displayed set before pagination can hide a result.
                    field = page.locator('main input[type=search]').first
                    for title in STUDY_TITLES:
                        name = title[:-1]
                        await field.fill(name)
                        rows = page.locator('main [data-entry]:visible')
                        if path == 'search/index.html':
                            expected = {prefix + part + '/index.html' + suffix for part in (
                                'collection/' + name.lower(), 'interviews/' + name.lower(),
                                'collection/' + name.lower() + '/display', 'collection/' + name.lower() + '/factsheet')}
                            actual = await rows.evaluate_all('rows => rows.map(a => a.href)')
                            assert len(actual) == 4 and set(actual) == expected, (lang, path, name, actual)
                        else:
                            assert await rows.count() == 1, (lang, path, name)
                            assert await rows.first.get_attribute('id') == 'record-' + name.lower()
                    await field.fill('')
                if records[path] and any(entry[-1] for entry in records[path]):
                    print('ZOOM_CHECK', lang, path, next(r[-1][:2] for r in records[path] if r[-1]), flush=True)
        finally:
            await page.close()

    try:
        for width in (390, 1440):
            page = await ctx.new_page()
            await check_portal(page, prefix, suffix, lang, width)
            await page.close()
        # Exercise the actual transport, not just the presence of a menu item.
        page = await ctx.new_page()
        await page.goto(prefix + 'collection/wheel/index.html' + suffix)
        assert await page.locator('#homeLink').evaluate('a=>a.href') == prefix + 'project-index/index.html' + suffix
        await page.locator('[data-inline-reader] .lp-toggle').click()
        for _ in range(600):
            frames = await page.evaluate('() => window.testBuffers[0]')
            if frames:
                break
            await page.wait_for_timeout(150)
        assert frames, ('no speech signal', lang)
        wheel = await check_wheel(page, prefix, suffix, lang)
        await page.close()
        page = await ctx.new_page()
        await page.goto(prefix + 'sampler/index.html' + suffix)
        records['sampler/index.html'] = await measure(page, await ctx.new_cdp_session(page))
        await page.locator('#readIntro').click()
        for _ in range(150):
            clip = await page.evaluate('() => window.testClip?.currentTime > 0 && window.testClip.src')
            if clip:
                break
            await page.wait_for_timeout(100)
        assert clip and urlsplit(clip).path.endswith('/intro-' + lang + '.mp3'), ('sampler narration', lang)
        await page.close()
        workers = 1 if smoke else 3
        await asyncio.gather(*(verify(routes[i::workers]) for i in range(workers)))
        output = ROOT / 'publication-checks'
        output.mkdir(exist_ok=True)
        zoom = report_zoom(records, lang, routes + ['sampler/index.html'], output)
        return dict(status='FAIL' if zoom['failures'] else 'PASS', zoom=zoom, lang=lang, pages=len(routes) + 1,
                    fragments=count, wheel_frames=frames, wheel=wheel, illustrated_pages=art_pages)
    finally:
        await ctx.close()
