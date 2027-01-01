"""Navigation checks shared by the six static publication editions."""

from urllib.parse import urljoin

TITLES = dict(en='Miniatures', nl='Miniaturen', de='Miniaturen',
              fr='Miniatures', es='Miniaturas', it='Miniature')


async def check_portal(page, prefix, suffix, lang, width):
    await page.set_viewport_size(dict(width=width, height=800))
    home = prefix + 'index.html' + suffix
    await page.goto(home)
    await page.evaluate('async () => {await window.readingReady}')
    button = page.locator('.portal-button')
    nav = page.locator('.section-map')
    assert await button.is_visible() and not await nav.is_visible()
    assert await button.locator('img').evaluate('async e=>{await e.decode();return e.naturalWidth===800 && e.naturalHeight===800}')
    assert await button.get_attribute('aria-label') == ('Menü' if lang == 'de' else 'Menú' if lang == 'es' else 'Menu')
    assert not (await button.inner_text()).strip()
    assert not await page.locator('header').is_visible()
    assert await page.locator('main button:visible,main a:visible').count() == 1
    assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    box = await button.bounding_box()
    assert abs(box['x'] + box['width']/2 - width/2) < 11, box
    await button.focus()
    await page.keyboard.press('Enter')
    await nav.wait_for(state='visible')
    assert page.url == home + '#menu' and not await button.is_visible()
    assert await page.locator('.media-speech .media-key').is_visible()
    assert await page.locator('.lp-a').evaluate("e=>e.value.startsWith('builtin:')")
    assert await nav.locator('.section-grid > section').count() == 4
    assert await nav.locator('.section-row').count() == 17
    assert await nav.locator('.section-links:visible').count() == 0
    assert await nav.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert await nav.locator('#section-13').text_content() == TITLES[lang]
    assert await nav.locator('a[href*="/symbols/index.html"]').count() == 1
    await nav.locator('button[aria-controls="routes-13"]').click()
    tools = await nav.locator('#routes-13 a:visible').evaluate_all('links=>links.map(a=>a.href)')
    assert tools == [urljoin(prefix, p + '/index.html' + suffix) for p in ('symbols', 'sampler')], tools
    await nav.locator('button[aria-controls="routes-1"]').click()
    assert not await nav.locator('#routes-13').is_visible()
    wheel = nav.locator('#section-17')
    assert await wheel.is_visible()
    assert await wheel.evaluate('a=>a.href') == urljoin(prefix, 'collection/wheel/index.html' + suffix)
    assert await nav.locator('a[href*="/collection/wheel/"]').count() == 1
    await page.keyboard.press('Escape')
    assert await nav.is_visible() and not await button.is_visible()
    assert not await nav.locator('#routes-1').is_visible()
    assert await nav.locator('button[aria-controls="routes-1"]').evaluate('e=>document.activeElement===e')
    await page.reload()
    await nav.wait_for(state='visible')
    await nav.locator('#section-1').click()
    await page.wait_for_url(prefix + 'project-index/index.html' + suffix)
    await page.evaluate('async () => {await window.readingReady}')
    assert await page.locator('.project-tree .leaf').count() == 194
    cover = page.locator('#projects .section-art img')
    await cover.evaluate('img=>img.decode()')
    assert await cover.is_visible()
    assert await page.locator('.names-wheel-entry a').evaluate('a=>a.href') == urljoin(
        prefix, 'collection/wheel/index.html' + suffix)
    for name in ('Iona', 'Chiara', 'Edith', 'Imogen', 'Linnea', 'Tessa', 'Bianca', 'Camille', 'Elsie', 'Esther', 'Frances', 'Jasmine', 'Judith', 'Margaret', 'Naomi', 'Nell', 'Olga', 'Renata', 'Ruth', 'Willa'):
        await page.locator('#tree-query').fill(name)
        leaf = page.locator('.project-tree .leaf:visible')
        assert await leaf.count() == 1, (name, lang, width)
        assert await leaf.evaluate('a=>a.href') == urljoin(
            prefix, 'collection/' + name.lower() + '/index.html' + suffix)
    await page.locator('#tree-clear').click()
    await page.locator('.allmenu summary').click()
    await page.locator('#section-13').click()
    await page.wait_for_url(prefix + 'miniatures/index.html' + suffix)
    await page.evaluate('async () => {await window.readingReady}')
    assert await page.locator('h1').inner_text() == TITLES[lang]
    assert await page.locator('#paloma a[href*="symbols/"]').count() == 1
    assert await page.locator('#billie [data-billie-scope]').is_visible()

    # The four shortcuts are direct, localised links. No intermediary home document.
    shortcuts = page.locator('.section-shortcuts a')
    expected = [prefix + path + '/index.html' + suffix for path in ('project-index','research','journal','about')]
    assert await shortcuts.evaluate_all('links=>links.map(a=>a.href)') == expected
    assert await shortcuts.evaluate_all('links=>links.every(a=>a.getBoundingClientRect().height>=44)')
    await shortcuts.nth(1).click()
    await page.wait_for_url(expected[1])
    await page.evaluate('async () => {await window.readingReady}')
    assert not await button.count()
    assert await page.locator('header a.brand').evaluate('e=>e.href') == home + '#menu'
    await page.locator('header a.brand').click()
    await page.wait_for_url(home + '#menu')
    await nav.wait_for(state='visible')
    await nav.locator('#section-1').click()
    await page.wait_for_url(expected[0])
    await page.go_back()
    await nav.wait_for(state='visible')
    await page.goto(home)
    await nav.wait_for(state='visible')
    assert not await button.is_visible()
