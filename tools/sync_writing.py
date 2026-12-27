"""Build the two static writing lists from Stellar's published feed (Python 3.9+)."""
import argparse
from datetime import datetime, timedelta, timezone
from html import escape, unescape
import json
from pathlib import Path
import re

# The blog's Notes category includes both essays and production notes.
SECTIONS = {
    '手记': {'/hexo-to-server/', '/safari-opening/', '/studio-notes/',
           '/homepage-update/', '/paper/', '/galgame.html'},
    '研究': {'/sibe/'},
}
ARROW = '<svg class="icon arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
OUT_ICON = '<svg class="icon out" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 18 18 6M6 6h12v12"/></svg>'
ZONE = timezone(timedelta(hours=8))


def feed(root):
    html = (root/'blog/index.html').read_text(encoding='utf8')
    posts = {}
    cards = re.findall(r'<a class="post-card post [^"]*"[^>]* href="([^"]+)">(.*?)</a>', html, re.S)
    if len(cards) != html.count('<a class="post-card '):
        raise ValueError('请检查博客卡片结构')
    for path, body in cards:
        path = unescape(path)
        if path in posts or path.startswith('/2022/'):
            continue
        target = root/path.lstrip('/')
        if path.endswith('/'):
            target /= 'index.html'
        if not path.startswith('/') or root not in target.resolve().parents or not target.is_file():
            raise ValueError(f'请检查文章路径 {path}')
        title = re.search(r'class="(?:post-title|text headline)">([^<]+)<', body)
        published = re.search(r'<time datetime="([^"]+)"', body)
        if not published:
            published = re.search(r'property="article:published_time" content="([^"]+)"',
                                  target.read_text(encoding='utf8'))
        if not title or not published:
            raise ValueError(f'请检查文章标题和日期 {path}')
        date = datetime.fromisoformat(published[1].replace('Z', '+00:00')).astimezone(ZONE)
        if date.year >= 2026:
            exc = (re.search(r'<div class="excerpt"><p>(.*?)</p></div>', body, re.S)
                   or re.search(r'class="text caption">(.*?)</div>', body, re.S))
            if exc:
                excerpt_raw = exc[1]
            else:
                meta = re.search(r'name="description" content="([^"]+)"',
                                 target.read_text(encoding='utf8'))
                excerpt_raw = meta[1] if meta else ''
            excerpt = ' '.join(unescape(re.sub(r'<[^>]+>', '', excerpt_raw)).split())
            cat = next((k for k, urls in SECTIONS.items() if path in urls), '随笔')
            posts[path] = (date, unescape(title[1]).strip(), cat, excerpt)
    if len(posts) < 4:
        raise ValueError('博客列表结构或日期范围有变化，请检查近作来源后再生成')
    return sorted(posts.items(), key=lambda entry: entry[1][0], reverse=True)


def replace_part(text, start, end, value):
    left = text.index(start) + len(start)
    right = text.index(end, left)
    return text[:left] + value + text[right:]


def sync(root, check=True):
    posts = feed(root)
    rows, cards = [], []
    counts = {'全部': len(posts), '手记': 0, '随笔': 0, '研究': 0}
    for url, (date, title, cat, excerpt) in posts:
        href, label = escape(url), escape(title)
        counts[cat] += 1
        rows.append(f'<a class="row" href="{href}"><span>{label}</span>{ARROW}</a>')
        cards.append(
            f'<a class="writing-card" data-cat="{cat}" href="{href}">\n'
            f'<div class="writing-card-top"><em>{cat}</em><time datetime="{date.date()}">{date:%Y.%m.%d}</time></div>\n'
            f'<h3><span>{label}</span>{OUT_ICON}</h3>\n'
            f'<p>{escape(excerpt)}</p>\n'
            f'</a>'
        )
    updates = {}
    for file in ('index.html', 'writing.html'):
        page = root/file
        old = page.read_text(encoding='utf8')
        if file == 'index.html':
            i = old.index('<section id="journal">')
            html = old[:i] + replace_part(old[i:], '<div class="pages">\n', '\n</div>', '\n'.join(rows[:4]))
        else:
            html = replace_part(old, '<div class="writing-grid">\n', '\n</div>\n<p class="catalog-note"', '\n'.join(cards))
            for cat, n in counts.items():
                html = replace_part(html, f'<button data-filter="{cat}">{cat}<sup>', '</sup>', str(n))
        marker = '<script type="application/json" id="data">'
        search = json.loads(html.split(marker)[1].split('</script>')[0])
        first = next(i for i, item in enumerate(search) if item[2] == '文章')
        urls = {url for url, _ in posts}
        search = [item for item in search if item[2] != '文章' or item[1] not in urls]
        search[first:first] = [[title, url, '文章'] for url, (_, title, _, _) in posts]
        result = json.dumps(search, ensure_ascii=False).replace('<', r'\u003c')
        html = replace_part(html, marker, '</script>', result)
        if html != old:
            updates[page] = html
    if not check:
        for page, html in updates.items():
            page.write_text(html, encoding='utf8')
    return [page.name for page in updates]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    paths = sync(Path(__file__).resolve().parents[1], args.check)
    if paths and args.check:
        raise SystemExit('近作未同步，请运行 python3 tools/sync_writing.py')
    print('已更新 ' + ', '.join(paths) if paths else '近作已同步')
