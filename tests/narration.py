"""Exercise the published reader without device voices, using only site assets."""
import asyncio
import base64
import gzip
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / 'assets' / 'neural'
LOCALES = dict(en='en-GB', nl='nl-NL', de='de-DE', fr='fr-FR', es='es-ES', it='it-IT')

# Use the production sentence boundaries. Preserve the browser's real layout,
# translation, audio context, WebAssembly engine, worker and audio playback.
SOURCE = (ROOT / 'assets/listen.js').read_text(encoding='utf-8')
CHUNK = SOURCE[SOURCE.index('  function chunks(text)'):SOURCE.index('  // The model, engine')]
READ = """async () => {
    await window.readingReady;
    """ + CHUNK + """
    return {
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
    return entries.keys()


async def check_narration(browser, base, lang, smoke=False):
    root = 'nl' if lang == 'nl' else 'en'
    suffix = '' if lang in ('en', 'nl') else '?lang=' + lang
    prefix = base.rstrip('/') + '/' + root + '/'
    voice = 'builtin:' + LOCALES[lang]
    entries = pronunciations(lang)
    routes = ['index.html', 'collection/wheel/index.html', 'agi/index.html',
              'assurance/results/index.html', 'interviews/iona/index.html']
    if not smoke:
        routes = sorted(p.relative_to(ROOT / root).as_posix()
                        for p in (ROOT / root).rglob('*.html')
                        if p.relative_to(ROOT / root).as_posix() not in
                        ('observatory/index.html', 'sampler/index.html'))
    ctx = await browser.new_context(service_workers='block')
    await ctx.add_init_script('(' + PROBE + ')()')
    count = 0

    async def verify(part):
        nonlocal count
        page = await ctx.new_page()
        try:
            for path in part:
                result = await page.goto(prefix + path + suffix, wait_until='domcontentloaded')
                assert result and result.ok, path
                data = await page.evaluate(READ)
                assert data['lang'] == lang and not data['fallback'], ('translation', path)
                assert data.get('voice') == voice, ('built-in voice', path)
                assert data['parts'] and all(s in entries for s in data['parts']), ('pronunciation', path)
                count += len(data['parts'])
        finally:
            await page.close()

    try:
        # Exercise the actual transport, not just the presence of a menu item.
        page = await ctx.new_page()
        await page.goto(prefix + 'collection/wheel/index.html' + suffix)
        await page.locator('[data-inline-reader] .lp-toggle').click()
        for _ in range(600):
            frames = await page.evaluate('() => window.testBuffers[0]')
            if frames:
                break
            await page.wait_for_timeout(150)
        assert frames, ('no speech signal', lang)
        await page.close()
        page = await ctx.new_page()
        await page.goto(prefix + 'sampler/index.html' + suffix)
        await page.locator('#readIntro').click()
        for _ in range(150):
            clip = await page.evaluate('() => window.testClip?.currentTime > 0 && window.testClip.src')
            if clip:
                break
            await page.wait_for_timeout(100)
        assert clip and clip.endswith('/intro-' + lang + '.mp3'), ('sampler narration', lang)
        await page.close()
        workers = 1 if smoke else 3
        await asyncio.gather(*(verify(routes[i::workers]) for i in range(workers)))
        return dict(status='PASS', lang=lang, pages=len(routes) + 1,
                    fragments=count, wheel_frames=frames)
    finally:
        await ctx.close()
