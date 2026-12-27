"""Read-only structural check of the deployed site. Python 3.9+, no dependencies."""
from argparse import ArgumentParser
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import sys

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.article = self.discuss = False
        self.ids, self.scripts, self.styles = [], [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = set((a.get("class") or "").split())
        if tag == "article" and {"md-text", "content"} <= classes:
            self.article = True
        if tag == "a" and a.get("href") == "#comments":
            self.discuss = True
        if "id" in a:
            self.ids.append(a["id"])
        if tag == "script" and a.get("src"):
            self.scripts.append(urlsplit(a["src"]).path)
        if tag == "link" and "stylesheet" in (a.get("rel") or "").split():
            self.styles.append(urlsplit(a.get("href") or "").path)

def inspect(path):
    page = Page()
    page.feed(path.read_text(encoding="utf-8"))
    page.close()
    if not (page.article or page.discuss or "waline_container" in page.ids):
        return None
    issues = []
    for refs, name in [(page.ids, "comments"), (page.ids, "waline_container"),
                       (page.styles, "/waline.css"), (page.scripts, "/waline.js"),
                       (page.scripts, "/guestbook.js")]:
        if refs.count(name) != 1:
            issues.append(f"{name} 出现 {refs.count(name)} 次，应为 1 次")
    if not issues and page.scripts.index("/waline.js") > page.scripts.index("/guestbook.js"):
        issues.append("waline.js 必须先于 guestbook.js")
    return issues

def main():
    parser = ArgumentParser(description="检查发布目录中的文章评论挂载点和资源")
    parser.add_argument("root", nargs="?", type=Path, default=Path.cwd())
    args = parser.parse_args()
    root = args.root.resolve()
    errors, checked = [], 0
    if (root/'writing.html').exists() and (root/'blog/index.html').exists():
        from sync_writing import sync
        try:
            if sync(root, check=True):
                errors.append("近作未同步，请在 main 运行 python3 tools/sync_writing.py")
        except (OSError, ValueError, IndexError, StopIteration) as exc:
            errors.append(f"近作检查失败 {exc}")
    for name in ["waline.js", "waline.css", "guestbook.js"]:
        if not (root/name).is_file() or not (root/name).stat().st_size:
            errors.append(f"缺少或为空 {name}")
    for path in root.rglob("*.html"):
        rel = path.relative_to(root)
        if any(p.startswith(".") or p in ("node_modules", "hexo-blog") for p in rel.parts):
            continue
        problems = inspect(path)
        if problems is not None:
            checked += 1
            errors.extend(f"{rel} — {error}" for error in problems)
    if not checked:
        errors.append("未找到正文，请确认传入 main 根目录或生成后的 dist")
    print(f"检查 {checked} 页，发现 {len(errors)} 个问题")
    for problem in errors:
        print(problem, file=sys.stderr)
    return int(bool(errors))

if __name__ == "__main__":
    sys.exit(main())
