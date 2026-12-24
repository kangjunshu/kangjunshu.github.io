import re,json,shutil
from pathlib import Path
root=Path('dist');shutil.copytree('public',root,dirs_exist_ok=True)
for f in root.rglob('*.html'):
 s=f.read_text()
 for slug in ['galgame','rail','sea','eaves']:
  s=re.sub(r'/'+slug+r'/?(?=["#?])','/'+slug+'.html',s)
  s=s.replace('&#x2F;'+slug+'&#x2F;','/'+slug+'.html').replace('&#x2F;'+slug+'"','/'+slug+'.html"')
 if '</article>' in s and ('md-text content' in s):
  s=s.replace('</article>','''</article><div id="comments" class="related-wrap"><h3>快来参与讨论吧</h3><div class="cmt-body waline"><div id="waline_container"></div></div></div>
<link rel="stylesheet" href="/waline.css"><script defer src="/waline.js"></script><script defer src="/guestbook.js"></script>''',1)
 f.write_text(s)
shutil.copyfile(root/'wiki/ywzw/guang/index.html',root/'wiki/ywzw/guang.html')
p=root/'search.json';s=p.read_text().replace('"path":"//','"path":"/')
for slug in ['galgame','sea','eaves','rail']:s=s.replace('/'+slug+'/','/'+slug+'.html')
p.write_text(s)
