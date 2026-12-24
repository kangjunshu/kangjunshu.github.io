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
 f.write_text(s.replace('/extras.css"', '/extras.css?v=24i"'))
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
home=(root/'index.html').read_text()
brand=re.search(r'<header class="brand-header brand-header--compact[^>]+>.*?</header>',home,re.S)[0]
listing=re.search(r'<div class="listing-nav">.*?</nav></div></div></div>',home,re.S)[0]
for f in root.rglob('*.html'):
 s=f.read_text()
 picks=f==root/'wiki/index.html'
 if picks:
  s=s.replace('<div class="article-banner-wrap',brand+listing.replace('class="active"','')+'<div class="article-banner-wrap',1)
 if 'class="listing-nav"' in s:
  def five(m):
   links=re.findall(r'<a .*?</a>',m[0])
   links.insert(3,'<a '+('class="active" ' if picks else '')+'href="/wiki/">拾句</a>')
   i=next(j for j,l in enumerate(links) if 'class="active"' in l)
   links[i]=links[i].replace('<a ','<a aria-current="page" ')
   return '<nav class="post" aria-label="文章导航">'+''.join(links)+f'<span class="tab-marker" aria-hidden="true" style="transform:translateX({100*i}%)"></span></nav>'
  s=re.sub(r'(?<=listing-nav__viewport">)<nav class="post">.*?</nav>',five,s)
  s=s.replace('src="/dial.js"','src="/dial.js?v=5"')
 f.write_text(s)
subtitle='《念白》《失频》《青春荏苒》试玩手记'
post=root/'galgame.html'
body=post.read_text()
stamp=re.search(r'class="text created">.*?<time datetime="([^"]+)">([^<]+)</time>',body)
date=f'<time class="cover-date" datetime="{stamp[1]}">发布于 {stamp[2]}</time>'
body=re.sub(r'(</h1>)(\s*</div>)',r'\1<div class="text subtitle">'+subtitle+r'</div>',body,count=1)
post.write_text(body.replace('class="bottom only-title"','class="bottom"',1))
for f in root.rglob('*.html'):
 s=f.read_text()
 s=re.sub(r'(<a class="post-card [^>]*href="/galgame.html">\s*<div class="cover"[^>]*><img [^>]*>)(<div class="cover-info"[^>]*><div class="text headline">[^<]*</div><div class="text caption">)[^<]*',lambda m:m[1]+date+m[2]+subtitle,s)
 f.write_text(s)

# Build with NOEL=0 to omit the seasonal homepage strip.
import os
win=Path('winter')
if os.environ.get('NOEL','1')=='1':
 page=root/'index.html'
 page.write_text(page.read_text().replace('class="site-main" id="main">','class="site-main" id="main">'+(win/'christmas.html').read_text(),1))
page=root/'fuyou/index.html'
html=page.read_text()
scene=(win/'night.html').read_text()
start=scene.index('<div class="playrow">')
end=scene.index('<div class="readline">')
player='<div id="songplay">'+scene[start:end]+'</div>'
html=html.replace('<p>TIDEPLAYER</p>',player).replace('<p>TIDESCENE</p>',scene[:start]+scene[end:])
html=html.replace('</head>','<link rel="stylesheet" href="/fuyou/tide.css?v=2"><script defer src="/fuyou/tide.js?v=2"></script></head>',1)
page.write_text(html)
for asset in ['tide.js','tide.css']:shutil.copyfile(win/asset,page.parent/asset)
sibe=root/'sibe/index.html'
sibe.write_text(sibe.read_text().replace('<p>SIBEDEMO</p>',(win/'sibe.html').read_text()))
for asset in ['screen.py','papers.csv']:shutil.copyfile(win/asset,sibe.parent/asset)
homefile=root/'index.html'
homefile.write_text(homefile.read_text().replace('</head>', '''<style>
@media(max-width:768px){
 .site-main>.brand-header.mobile-only{margin-top:calc(2rem + 10px);margin-bottom:1.65rem}
 .site-main>.brand-header .brand-wrap .brand-image--avatar{width:56px;height:56px}
 .site-main>.brand-header .brand-tagline{margin-top:8px}
}
</style></head>''',1))
song=root/'fuyou/index.html'
m=re.search(r'class="text created">.*?<time datetime="([^"]+)">([^<]+)</time>',song.read_text())
songdate=f'<time class="cover-date" datetime="{m[1]}">发布于 {m[2]}</time>'
for f in root.rglob('*.html'):
 s=f.read_text()
 if 'earphones.webp' not in s:continue
 s=re.sub(r'(<a class="post-card [^>]*href="/fuyou/">\s*<div class="cover"[^>]*><img [^>]*>)',lambda t:t[1]+songdate,s)
 if f==song:
  s=s.replace('class="bottom only-title"','class="bottom"',1).replace('</h1>','</h1><div class="text subtitle">听周深的《浮游》，写给耳机那头的朋友。</div>',1)
 f.write_text(s)
for page in root.rglob('*.html'):
 markup=page.read_text()
 if 'class="listing-nav"' in markup:
  page.write_text(markup.replace('/extras.css?v=24i','/extras.css?v=24k'))
