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
for f in root.rglob('*.html'):
 s=f.read_text()
 card='<a class="mobile-signature" href="/about/"><img src="/yuye.jpeg" alt=""><span><strong>YUYE裕野</strong><small>传奇太遥远，良夜已来临。</small></span></a>'
 for marker in ['<nav class="reading-links">']:
  s=s.replace(marker,card+marker,1)
 f.write_text(s.replace('/extras.css"', '/extras.css?v=24c"'))
for f in root.rglob('*.html'):
 s=f.read_text()
 if 'class="listing-nav"' not in s:continue
 names={'近期发布':'近作','分类':'分卷','标签':'题签','归档':'年表'}
 def tabs(m):
  def rename(t):
   title=t[2]
   return t[1]+' title="'+title+'" aria-label="'+title+'">'+names[title.split('：')[0]]+'</a>'
  return re.sub(r'(<a [^>]+)>(近期发布|分类[^<]*|标签[^<]*|归档)</a>',rename,m[0])
 s=re.sub(r'<div class="listing-nav">.*?</nav>',tabs,s,flags=re.S)
 f.write_text(s)
