"""Regression checks for the public name wheel and its local title catalogue."""
import json
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ('name', 'title')


async def check_wheel(page, prefix, suffix, lang):
    url = prefix + 'collection/wheel/index.html' + suffix
    assert page.url == url
    works = json.loads((ROOT / 'assets' / 'editions' / (lang + '.json')).read_text())['works']
    await page.wait_for_function("() => document.querySelectorAll('#nameList a span').length === "
                                 + str(len(works)), timeout=15000)
    query = page.locator('#search')
    choice = page.locator('#selectedName')
    # Both the translating wheel and the static link list must reach each profile directly.
    expected = {slug: {**{k: work[k] for k in FIELDS},
                       'href': urljoin(prefix, 'collection/' + slug + '/index.html' + suffix)}
                for slug, work in works.items()}
    failures = await page.evaluate("""works => {
        const input = document.getElementById('search');
        const nodes = [...document.querySelectorAll('.name-node')];
        const list = [...document.querySelectorAll('#nameList a')];
        const choice = document.getElementById('selectedName');
        const title = document.querySelector('.wheel-topic');
        const errors = [];
        for (const [slug, work] of Object.entries(works)) {
          const i = nodes.findIndex(n => n.dataset.name === work.name);
          if (i < 0 || nodes[i].getAttribute('href') !== work.href || list[i].href !== work.href ||
              list[i].querySelector('span').textContent !== work.title) {
            errors.push([slug, 'links']);
            continue;
          }
          for (const field of ['name', 'title']) {
            input.value = work[field];
            input.dispatchEvent(new Event('input',{bubbles:true}));
            if (choice.href !== work.href || title.textContent !== work.title || list[i].hidden ||
                nodes[i].getAttribute('tabindex') !== '0') errors.push([slug, field]);
          }
        }
        return errors;
    }""", expected)
    assert not failures, (lang, failures[:5])
    await query.fill('le')
    first = await choice.inner_text()
    await query.press('ArrowDown')
    assert first != await choice.inner_text()
    await query.press('ArrowUp')
    assert first == await choice.inner_text()
    await query.fill('heloise')
    assert await choice.inner_text() == 'Héloïse'
    await query.fill('zzz-no-such-name')
    assert await choice.get_attribute('href') is None
    assert await page.locator('#plus').is_disabled()
    await query.press('Escape')
    await choice.click()
    assert await page.locator('#allNames').evaluate('el => el.open')
    await page.locator('.back-search').click()
    assert await query.evaluate('el => el === document.activeElement')
    await query.fill('Nell')
    await page.locator('#plus').click()
    other = 'nl' if lang == 'en' else 'en'
    await page.locator(f'.wheel-language [data-lang="{other}"]').click()
    await page.wait_for_function("() => document.querySelector('.wheel-topic')?.textContent")
    assert await choice.inner_text() == 'Nell'
    assert await page.locator('#zoomLevel').inner_text() == '150%'
    assert await page.locator('#allNames').evaluate('el => el.open')
    assert await page.evaluate("document.documentElement.lang.slice(0,2)") == other
    return {'status': 'PASS', 'names': len(works), 'titles': len(works), 'language_switch': other}
