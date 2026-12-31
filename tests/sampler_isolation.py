"""Website-only release checks. No external products, profiles or recordings."""
import hashlib
import io
import json
import re
import tempfile
import wave
from pathlib import Path
from urllib.parse import urljoin

from playwright.async_api import expect

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets/sampler'
DOWNLOAD = 'Billie_Public_Sampler.html'


def require(ok, message):
    if not ok:
        raise AssertionError(message)


def distribution(folder=ASSETS):
    names = {'instrument.css', 'instrument.js', 'Billie.html'}
    require(not folder.is_symlink() and {f.name for f in folder.iterdir()} == names,
            'Review any change to the sampler distribution')
    for name in names:
        path = folder / name
        require(path.is_file() and not path.is_symlink(), 'Only ordinary public files are allowed')
    js = (folder / 'instrument.js').read_text(encoding='utf-8')
    html = (folder / 'Billie.html').read_text(encoding='utf-8')
    scripts = re.findall(r'<script\b[^>]*>(.*?)</script>', html, re.I | re.S)
    require(len(scripts) == 1 and scripts[0].strip() == js.strip(), 'Offline script drift')
    # The sampler uses explicit file imports and downloads. It needs no shared storage.
    forbidden = r'\b(localStorage|sessionStorage|indexedDB|BroadcastChannel|SharedWorker|serviceWorker|caches|postMessage|showSaveFilePicker|showOpenFilePicker|createWritable)\b|\bdocument\s*\.\s*cookie\b|\bnavigator\s*\.\s*storage\b'
    require(not re.search(forbidden, js), 'Unexpected storage or communication API')
    return js, html


def silence():
    payload = io.BytesIO()
    with wave.open(payload, 'wb') as out:
        out.setparams((1, 2, 44100, 0, 'NONE', 'not compressed'))
        out.writeframes(bytes(22050))
    return payload.getvalue()


async def save(page):
    async with page.expect_download() as waiting:
        await page.locator('#save').click()
    item = await waiting.value
    require(item.suggested_filename == 'Billie.billie', 'Public project filename')
    project = (await item.path()).read_bytes()
    await item.delete()
    return project


async def exercise(page, lang, labels):
    await expect(page.locator('#lang')).to_have_value(lang)
    await expect(page.locator('[data-billie-scope]')).to_be_visible()
    await expect(page.locator('[data-billie-scope]')).to_have_text(labels['scope'])
    await expect(page.locator('#session')).to_have_attribute('accept', '.billie')
    await expect(page.locator('#pads .pad')).to_have_count(8)
    await expect(page.locator('#steps .step')).to_have_count(16)
    csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').get_attribute('content')
    directives = {part.strip() for part in csp.split(';')}
    require({"default-src 'none'", "connect-src 'none'", "form-action 'none'", "base-uri 'none'"} <= directives,
            'Unexpected content security policy')
    audio = silence()
    await page.locator('#files').set_input_files(dict(name='silence.wav', mimeType='audio/wav', buffer=audio))
    await page.locator('#steps .step').first.click()
    saved = await save(page)
    end = 8 + int.from_bytes(saved[4:8], 'big')
    require(saved[:4] == b'BILL' and saved[end:] == audio, 'Unexpected project payload')
    fields = json.loads(saved[8:end])
    require(set(fields) == {'tempo', 'swing', 'selected', 'files', 'pads'}, 'Project field boundary')
    require(set(fields['pads'][0]) == {'source','lo','hi','start','end','reverse','gain','mask'},
            'Pad field boundary')
    require(fields['pads'][0]['mask'] == 1, 'Expected one active step')
    # A renamed unrelated file must not replace the current work.
    picker = page.locator('#session')
    for name, data in [('other.data', b'unrelated file'), ('renamed.billie', b'unrelated file'),
                       ('incomplete.billie', saved[:-1])]:
        await picker.set_input_files(dict(name=name, mimeType='application/octet-stream', buffer=data))
        await expect(page.locator('#status')).to_have_text(labels['corrupt'])
        require(await save(page) == saved, 'Failed import altered the project')
    await page.locator('#clear').click()
    await picker.set_input_files(dict(name='own.billie', mimeType='application/octet-stream', buffer=saved))
    await expect(page.locator('#status')).to_have_text(labels['restored'])
    require(await save(page) == saved, 'Project changed on save after reopening')
    return saved


async def check_sampler(browser, base, lang):
    js, html = distribution()
    labels = json.loads(re.search(r'const locales = (.*?\n});', js, re.S)[1])[lang]
    language = 'nl' if lang == 'nl' else 'en'
    path = f'{language}/sampler/index.html' + ('' if lang == language else '?lang=' + lang)
    root = base.rstrip('/') + '/'
    files = [path, 'assets/sampler-reader.js', 'assets/sampler/instrument.js', 'assets/sampler/instrument.css',
             'media/projects/billie.webp', 'media/brand/logo.png', 'media/brand/touch.png']
    permitted = {urljoin(root, f).split('?')[0] for f in files}
    caught, projects = [], []

    async def restrict(route):
        url = route.request.url.split('?')[0]
        if url in allowed and route.request.method == 'GET':
            await route.continue_()
        else:
            caught.append('unexpected request')
            await route.abort()

    with tempfile.TemporaryDirectory() as tmp:
        # The offline copy must work in an otherwise empty directory.
        offline = Path(tmp) / DOWNLOAD
        offline.write_text(html, encoding='utf-8')
        for standalone in (False, True):
            target = offline.as_uri() if standalone else urljoin(root, path)
            allowed = {target} if standalone else permitted
            ctx = await browser.new_context(offline=standalone, service_workers='block',
                                            locale='en-US', accept_downloads=True)
            try:
                await ctx.route('**/*', restrict)
                page = await ctx.new_page()
                page.set_default_timeout(12000)
                page.on('pageerror', lambda e: caught.append('page error'))
                page.on('dialog', lambda d: d.accept())
                await page.goto(target)
                if standalone:
                    await page.locator('#lang').select_option(lang)
                    await expect(page.locator('a[href],script[src],link[rel=stylesheet]')).to_have_count(0)
                else:
                    await expect(page.locator('#download')).to_have_attribute('download', DOWNLOAD)
                    href = await page.locator('#download').get_attribute('href')
                    require(urljoin(target, href) == urljoin(root, 'assets/sampler/Billie.html'), 'Download path')
                projects.append(await exercise(page, lang, labels))
                require(not await ctx.cookies(), 'Unexpected cookie')
                require(await page.evaluate("""async () =>
                    !localStorage.length && !sessionStorage.length &&
                    !(await indexedDB.databases()).length && !(await caches.keys()).length"""),
                    'Persistence outside the downloaded project')
            finally:
                await ctx.close()
    require(not caught and projects[0] == projects[1], 'Unexpected request, error or offline project drift')
    return dict(lang=lang, status='PASS', project_sha256=hashlib.sha256(projects[0]).hexdigest())
