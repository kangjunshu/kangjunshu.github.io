// Shared by the home shelf, selected works and studio. No page-wide dialog styles.
(() => {
 const root=document.querySelector('yuye-editions')
 if(!root)return
 const cdn=new URL('folio/',document.currentScript.dataset.origin||document.currentScript.src)
 const art=id=>new URL(id+'.webp',cdn).href
 const books={
  '短片':[["在场", "短片", "../media/film-01", "https://www.douyin.com/video/7704967754818647801"],["循光", "短片", "../media/film-02", "https://www.douyin.com/video/7643778874521931043"],["求索", "短片", "../media/film-03", "https://www.douyin.com/video/7507226054604360995"],["循光而来，如约相见", "短片", "../media/film-04", "https://www.douyin.com/video/7666091699336236338"],["循光而来，如约相见", "短片", "../media/film-05", "https://www.douyin.com/video/7677157239023891131"],["循光而来，如约相见", "短片", "../media/film-06", "https://www.douyin.com/video/7681310667651898033"]],
  '海报':[
    ['秋分','北艺 · 节气',1456],['海上生明月','北艺 · 中秋',1380,1381,1288,1399],['小雪','八桂教育 × 北艺',3324]],
  '版式':[
    ['以梦为马','元旦文艺汇演 · 2026','new5','new1','new2','new3','new4','new6'],
    ['春潮报','校园报刊','press1','press11','press12','press16','may8','may3','may1','oct16','oct15','oct12','oct3'],
    ['招生宣传片','剧本节选 · 2026','film10','film12','film2','film6']],
  '标识':[['春潮报','报头','mark'],['十中校园墙','社群头像','wall'],['BY PRESS','记者团培训手册','pressmark']],
  '网页':[['裕野','个人主页','home','/#portfolio'],['博客','随笔与手记','blog','/blog/'],['校园群矩阵','校园社群运营','campus','/campus.html']]
 }
 const compact=root.hasAttribute('compact')
 // Future recruitment decks belong under 版式, after local-font PDF export.
 if(compact)books['短片'].forEach((item,i)=>{if(i>=3)item[0]+=' · '+['Ⅰ','Ⅱ','Ⅲ'][i-3]})
 if(!compact)delete books['短片']
 const el=root.attachShadow({mode:'open'})
 el.innerHTML=`<style>
 :host{display:block;--line2:color-mix(in srgb,var(--ink) 9%,transparent);color:var(--ink);font:400 15px/1.5 PuHui,system-ui,sans-serif}
 *{box-sizing:border-box}button,a,summary{color:inherit;font:inherit;cursor:pointer;text-decoration:none;touch-action:manipulation}
 button{padding:0;background:none;border:none}
 details{background:color-mix(in srgb,var(--paper) 55%,var(--soft));border:1px solid var(--line2);border-radius:18px;padding:0 23px}
 summary{list-style:none;display:flex;align-items:center;justify-content:space-between;min-height:68px;font-weight:500;font-size:17px}
 summary::-webkit-details-marker{display:none}
 summary:after{content:"";width:7px;height:7px;transform:rotate(45deg);border:solid var(--muted);border-width:0 1.4px 1.4px 0;margin-right:5px;transition:transform .3s}
 details[open] summary:after{transform:rotate(225deg)}
 .tabs{display:flex;gap:3px;flex-wrap:wrap;margin:0 0 18px}
 .tabs button{font-size:13px;padding:5px 13px;border-radius:18px;color:var(--muted)}
 .tabs button[aria-pressed=true]{color:var(--ink);background:var(--paper);box-shadow:0 1px 5px #0000000e,inset 0 0 0 1px var(--line2)}
 .row{display:grid;gap:14px;grid-template-columns:repeat(3,1fr);padding:0 0 22px;scroll-snap-type:x mandatory}
 .row.films{overflow:auto;scrollbar-width:thin;scrollbar-color:var(--line2) transparent;grid-template-columns:repeat(6,32%)!important}
 .item{text-align:left;min-width:0;scroll-snap-align:start;display:block}
 figure{position:relative;display:grid;place-items:center;margin:0;background:var(--paper);border:1px solid var(--line2);border-radius:12px;height:clamp(150px,18vw,225px);overflow:hidden}
 figure img{width:86%;height:81%;object-fit:contain;position:absolute;filter:drop-shadow(0 5px 5px #101e3017);transition:transform .4s}
 .video img{width:100%;height:100%;object-fit:cover}
 .video figure{aspect-ratio:16/9;height:auto!important}
 .play{position:absolute;display:grid;place-items:center;width:38px;height:38px;background:#fff3;backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);border:1px solid #ffffff85;border-radius:50%;box-shadow:inset 0 1px 4px #fff5}
 .play:before{content:'';background:white;width:12px;height:14px;clip-path:polygon(12% 0,100% 50%,12% 100%)}
 .item:hover img{transform:scale(1.03)}
 b,small{display:block;font-weight:400}b{margin:12px 2px 4px;font-size:15px}small{color:var(--muted);font-size:12px;margin:0 2px}
 .more{display:block;text-align:right;margin:-5px 0 17px;font-size:13px;color:var(--muted)}
 :host([compact]) figure{height:clamp(125px,15vw,180px)}
 dialog{padding:0;position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;border:none;background:#0e1016f7;color:white}
 dialog[open]{overscroll-behavior:contain;display:flex;flex-direction:column}
 .viewer{display:flex;overflow:auto;scroll-snap-type:x mandatory;flex:1;scrollbar-width:none}
 .page{min-height:0;height:100%;flex:none;width:100%;display:grid;place-items:center;overflow:auto;scroll-snap-align:center}
 .page img{display:block;max-width:96%;max-height:100%;object-fit:contain;cursor:zoom-in}
 .page.zoom{display:block}.page.zoom img{max-height:none;max-width:none;width:max(160%,1000px);cursor:zoom-out}
 .bar{display:flex;align-items:center;justify-content:center;gap:12px;padding:12px 6px max(12px,env(safe-area-inset-bottom));font-size:14px}
 dialog button{width:44px;height:44px;border-radius:50%;background:#ffffff12;display:grid;place-items:center}dialog button:disabled{opacity:.28}
 .close{align-self:flex-end;margin:max(10px,env(safe-area-inset-top)) 14px 6px;flex:none}
 @media(max-width:700px){.row.films{grid-template-columns:repeat(6,70%)!important;scrollbar-width:none}.tabs{gap:0}.tabs button{padding-inline:7px!important}details{padding:0 15px}summary{min-height:58px;font-size:15.5px}.tabs button{padding:5px 10px}.row{grid-template-columns:repeat(3,44%);overflow-x:auto;scrollbar-width:none;gap:10px}figure,:host([compact]) figure{height:145px}b{font-size:14px}small{font-size:11px}}
 @media(prefers-reduced-motion:reduce){*{transition:none!important}}
 </style>
 <details open><summary>${compact?'作品':'设计作品'}</summary><div class="tabs">${Object.keys(books).map(s=>'<button>'+s+'</button>').join('')}</div><div class="row"></div>${compact?'<a class="more" href="/selected.html#editions">全部作品</a>':''}</details>
 <dialog aria-label="作品大图"><button class="close" aria-label="关闭"></button><div class="viewer"></div><div class="bar"><button aria-label="上一页"></button><span aria-live="polite"></span><button aria-label="下一页"></button></div></dialog>`
 const $=s=>el.querySelector(s),tabs=[...el.querySelectorAll('.tabs button')],row=$('.row'),dlg=$('dialog'),viewer=$('.viewer')
 const [close,prev,next]=el.querySelectorAll('dialog button')
 ;['M6 6l12 12M6 18L18 6','M15 5l-7 7 7 7','M9 5l7 7-7 7'].forEach((d,i)=>[close,prev,next][i].innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="'+d+'"/></svg>')
 let page=0,title,overflow
 function update(){
  page=Math.round(viewer.scrollLeft/viewer.clientWidth)||0
  prev.disabled=page===0;next.disabled=page===viewer.children.length-1
  $('.bar span').textContent=title+(viewer.children.length>1?'　'+(page+1)+' / '+viewer.children.length:'')
 }
 function turn(d){viewer.scrollTo({left:(page+d)*viewer.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
 viewer.onscroll=update
 prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);close.onclick=()=>dlg.close()
 dlg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}}
 dlg.onclose=()=>{document.documentElement.style.overflow=overflow;viewer.replaceChildren()}
 function show(name,images){
  title=name
  viewer.innerHTML=images.map((id,i)=>'<div class="page"><img loading="lazy" src="'+art(id)+'" alt="'+name+' · '+(i+1)+'"></div>').join('')
  overflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden'
  dlg.showModal();viewer.scrollLeft=0;update()
 }
 viewer.onclick=e=>{if(e.target.tagName==='IMG')e.target.parentElement.classList.toggle('zoom')}
 function select(tab){
  tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab));row.replaceChildren()
  for(const [name,sub,...ids] of books[tab.textContent]){
   const video=tab.textContent==='短片',link=video||tab.textContent==='网页',item=document.createElement(link?'a':'button')
   if(link){item.href=new URL(ids[1],cdn).href;if(video){item.target='_blank';item.rel='noopener';item.classList.add('video')}}
   else item.onclick=()=>show(name,ids)
   item.className='item'
   item.innerHTML='<figure><img loading="lazy" src="'+art(ids[0])+'" alt=""></figure><b>'+name+'</b><small>'+sub+'</small>'
   if(video)item.querySelector('figure').insertAdjacentHTML('beforeend','<i class="play"></i>')
   row.append(item)
  }

  row.classList.toggle('films',tab.textContent==='短片')
  row.scrollLeft=0
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)row.animate([{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240})
 }
 tabs.forEach(t=>t.onclick=()=>select(t));select(tabs[compact?1:0])
 const refresh=()=>window.ScrollTrigger?.refresh()
 $('details').addEventListener('toggle',refresh)
 if(location.hash==='#editions')requestAnimationFrame(()=>root.scrollIntoView({block:'center',behavior:'instant'}))
})()
