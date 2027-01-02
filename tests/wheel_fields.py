"""Rebuild the wheel's public classifications from the published profile breadcrumbs.

Run python tests/wheel_fields.py --write after changing a classification, then
update the wheel asset revision in both entry pages. With no arguments this
checks the published dictionary without changing any files.
"""
import json
import re
import sys
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'assets'
OUTPUT = ASSETS / 'wheel-fields.json'
LANGS = ('en', 'nl', 'de', 'fr', 'es', 'it')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def fields(lang, slug):
    page = (ROOT / lang / 'collection' / slug / 'index.html').read_text(encoding='utf-8')
    match = re.findall(r'<a class="" href="../../portfolio/[^"]+">([^<]+)</a>', page)[:2]
    if len(match) != 2 or '/media/projects/' + slug + '.webp' not in page:
        raise ValueError(f'Check artwork and breadcrumbs for {lang}/{slug}')
    return tuple(unescape(value).strip() for value in match)


def build():
    works = read(ASSETS / 'editions/en.json')['works']
    groups = {}
    for slug in sorted(works):
        if not re.fullmatch('[a-z0-9-]+', slug) or not (ROOT / 'media/projects' / (slug + '.webp')).is_file():
            raise ValueError('Missing public project image for ' + slug)
        key = fields('en', slug), fields('nl', slug)
        groups.setdefault(key, []).append(slug)
    result = {'projects': {}, 'labels': {}}
    for idx, names in enumerate(groups.values()):
        for slug in names:
            result['projects'][slug] = idx
    for lang in LANGS:
        if read(ASSETS / 'editions' / (lang + '.json'))['works'].keys() != works.keys():
            raise ValueError('Catalogue mismatch in ' + lang)
        translations = {}
        if lang not in ('en', 'nl'):
            needed = {value for pair, _ in groups for value in pair}
            for path in sorted((ASSETS / 'languages').glob(lang + '-*.json')):
                data = read(path)
                pairs = data.get('pairs', []) if isinstance(data, dict) else data
                for item in pairs:
                    if not isinstance(item, list) or len(item) != 2 or not isinstance(item[0], str):
                        continue
                    src, dst = item
                    if src in needed:
                        if not dst or translations.setdefault(src, dst) != dst:
                            raise ValueError(f'Check translation of {src!r} in {lang}')
        result['labels'][lang] = [
            list(nl) if lang == 'nl' else list(en) if lang == 'en' else
            [translations[item] for item in en] for en, nl in groups
        ]
    return result


if __name__ == '__main__':
    expected = build()
    if sys.argv[1:] == ['--write']:
        OUTPUT.write_text(json.dumps(expected, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    assert read(OUTPUT) == expected
    print(len(expected['projects']), 'projects in', len(LANGS), 'languages')
