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
 const compact=root.hasAttribute('compact'),stage=root.hasAttribute('stage')
 // Future recruitment decks belong under 版式, after local-font PDF export.
 if(compact)books['短片'].forEach((item,i)=>{if(i>=3)item[0]+=' · '+['Ⅰ','Ⅱ','Ⅲ'][i-3]})
 if(stage)books['海报'].unshift(books['海报'].splice(1,1)[0])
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
 dialog{padding:0;position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;border:none;background:transparent;color:var(--ink)}
 dialog[open]{overscroll-behavior:contain;display:flex;flex-direction:column}
 .viewer{display:flex;overflow:auto;scroll-snap-type:x mandatory;flex:1;scrollbar-width:none}
 .page{grid-template:100% / 100%;min-height:0;height:100%;flex:none;width:100%;display:grid;place-items:center;overflow:auto;scroll-snap-align:center}
 .page img{display:block;max-width:96%;max-height:100%;object-fit:contain;cursor:zoom-in}
 .page.zoom{display:block}.page.zoom img{max-height:none;max-width:none;width:max(160%,1000px);cursor:zoom-out}
 .bar{display:flex;align-items:center;justify-content:center;gap:12px;padding:12px 6px max(12px,env(safe-area-inset-bottom));font-size:14px}
 dialog button{width:44px;height:44px;border-radius:50%;background:#ffffff12;display:grid;place-items:center}dialog button:disabled{opacity:.28}
 .close{align-self:flex-end;margin:max(10px,env(safe-area-inset-top)) 14px 6px;flex:none}
 @media(max-width:700px){.row.films{grid-template-columns:repeat(6,70%)!important;scrollbar-width:none}.tabs{gap:0}.tabs button{padding-inline:7px!important}details{padding:0 15px}summary{min-height:58px;font-size:15.5px}.tabs button{padding:5px 10px}.row{grid-template-columns:repeat(3,44%);overflow-x:auto;scrollbar-width:none;gap:10px}figure,:host([compact]) figure{height:145px}b{font-size:14px}small{font-size:11px}}
 @media(prefers-reduced-motion:reduce){*{transition:none!important}}
 :host([compact]) .tabs{margin-bottom:21px}
 :host([compact]) b{margin-top:14px}
 :host([stage]) .tabs{width:var(--col);margin:-62px auto 24px;height:38px;justify-content:flex-end;align-items:center;position:relative;z-index:4}
 :host([stage]) .tabs button{padding:6px 10px;box-shadow:none;background:transparent;transition:color .25s}
 :host([stage]) .tabs button[aria-pressed=true]{color:var(--ink);text-decoration:underline;text-underline-offset:7px;text-decoration-color:var(--blue)}
 .show{position:relative;isolation:isolate}
 .wash{position:absolute;inset:-10% 0;z-index:-1;overflow:hidden;mask-image:radial-gradient(ellipse,#000,transparent 71%);pointer-events:none}
 .wash img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(64px) saturate(1.3);opacity:0;transition:opacity .65s}
 .wash img.active{opacity:.22}
 .show .row{--slide:clamp(320px,50vw,700px);display:flex;align-items:center;height:clamp(300px,48svh,500px);overflow-x:auto;scrollbar-width:none;overscroll-behavior-x:contain;padding:0 max(0px,calc((100% - var(--slide))/2));gap:2vw}
 .show .row::-webkit-scrollbar{display:none}
 .show .item{display:grid;grid-template:100% / 100%;min-height:0;place-items:center;flex:0 0 var(--slide);height:100%;scroll-snap-align:center;scroll-snap-stop:always;opacity:.35;transform:scale(.78);transition:opacity .45s,transform .55s cubic-bezier(.22,.65,.32,1)}
 .show .item:not(.active) figure{translate:calc(var(--inward) * 5vw) 0}
 .show figure{transition:translate .55s ease}
 .show .item.active{transform:none;opacity:1}
 .show figure{display:grid;background:transparent;border:0;overflow:visible;width:100%;height:100%;border-radius:0}
 .show figure img{position:static;max-height:100%;max-width:100%;height:auto;width:auto;min-width:0;min-height:0;border-radius:12px;filter:drop-shadow(0 18px 22px #0002);object-fit:contain}
 .show figure{grid-template:100% / 100%}
 .show .item:not(.active) img{transform:none}
 .show .item:focus-visible{outline:1px solid var(--blue);outline-offset:-2px}
 .show .item b,.show .item small{display:none}
 .show .item:not(.active){cursor:pointer}
 .show .row[data-kind="标识"] img{max-height:59%;max-width:75%}
 .caption{display:grid;grid-template-columns:42px minmax(0,1fr) 42px;align-items:center;width:min(89%,480px);margin:18px auto 0;text-align:center}
 .caption b{margin:0;font-size:20px;letter-spacing:.01em}.caption small{margin-top:4px;font-size:13.5px}
 .caption button{color:var(--muted);height:42px;display:grid;place-items:center}
 .caption button:hover{color:var(--ink)}
 @media(max-width:700px){
  :host([compact]) .tabs{margin-bottom:19px}
  .show .row{--slide:76vw;height:clamp(230px,43svh,390px);gap:4vw}
  :host([stage]) .tabs{margin-top:-60px}
  .show figure img{border-radius:9px}
  .show .item:not(.active) figure{translate:calc(var(--inward) * 8vw) 0}
 }
 @media(max-height:540px){
  :host([stage]) .tabs{margin:-41px auto 10px;height:31px}
  .show .row{height:max(108px,calc(100svh - 186px))}
  .caption{margin-top:8px}.caption b{font-size:16px}.caption small{margin:0;font-size:12px}
 }
 dialog::backdrop{background:color-mix(in srgb,var(--paper) 88%,transparent);backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px)}
 dialog button{background:var(--line2)}
 dialog,button,a,summary{-webkit-tap-highlight-color:transparent;outline:none}
 :is(button,a,summary):focus-visible{outline:2px solid var(--blue,#3099ed);outline-offset:-2px}
 .tabs button:active,summary:active{opacity:.72}
 .page img{border-radius:6px;box-shadow:0 10px 42px #0002}
 [hidden]{display:none!important}
 @media(prefers-reduced-motion:no-preference){
 dialog[open]::backdrop{animation:veil .27s both}
 dialog[open] .viewer{animation:enlarge .36s cubic-bezier(.2,.7,.2,1) both}
 @keyframes veil{from{opacity:0}}
 @keyframes enlarge{from{opacity:0;transform:scale(.94)}}
 }
 </style>
 <details open><summary>${compact?'作品':'设计作品'}</summary><div class="tabs">${Object.keys(books).map(s=>'<button>'+s+'</button>').join('')}</div><div class="row"></div><slot hidden></slot>${compact?'<a class="more" href="/selected.html#editions">全部作品</a>':''}</details>
 <dialog aria-label="作品大图"><button class="close" aria-label="关闭"></button><div class="viewer"></div><div class="bar"><button aria-label="上一页"></button><span aria-live="polite"></span><button aria-label="下一页"></button></div></dialog>`
 if(stage){
  const shell=el.querySelector('details'),tabs=shell.querySelector('.tabs'),row=shell.querySelector('.row')
  const show=document.createElement('div')
  show.className='show'
  show.innerHTML='<div class="wash" aria-hidden="true"></div><div class="caption"><button aria-label="上一件"></button><div aria-live="polite"><b></b><small></small></div><button aria-label="下一件"></button></div>'
  show.insertBefore(row,show.lastChild)
  shell.replaceWith(tabs,show)
 }
 const $=s=>el.querySelector(s),tabs=[...el.querySelectorAll('.tabs button')],row=$('.row'),dlg=$('dialog'),viewer=$('.viewer')
 const [close,prev,next]=el.querySelectorAll('dialog button')
 ;['M6 6l12 12M6 18L18 6','M15 5l-7 7 7 7','M9 5l7 7-7 7'].forEach((d,i)=>[close,prev,next][i].innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="'+d+'"/></svg>')
 let current=0
 function focusPiece(i){
  current=i
  const card=row.children[i]
  for(const [index,item] of [...row.children].entries()){
   item.classList.toggle('active',item===card)
   item.style.setProperty('--inward',index<i?'1':'-1')
  }
  for(const img of $('.wash').children)img.classList.toggle('active',img===$('.wash').children[i])
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('.caption div').animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:300})
  $('.caption b').textContent=card.querySelector('b').textContent
  $('.caption small').textContent=card.querySelector('small').textContent
 }
 function slide(i){
  const item=row.children[(i+row.children.length)%row.children.length]
  row.scrollTo({left:item.offsetLeft+(item.offsetWidth-row.clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
 if(stage){
  const arrows=el.querySelectorAll('.caption button')
  arrows[0].innerHTML=prev.innerHTML;arrows[1].innerHTML=next.innerHTML
  arrows[0].onclick=()=>slide(current-1);arrows[1].onclick=()=>slide(current+1)
  row.addEventListener('scroll',()=>{
   const step=row.children[1].offsetLeft-row.firstChild.offsetLeft
   const i=Math.max(0,Math.min(row.children.length-1,Math.round(row.scrollLeft/step)))
   if(i!==current)focusPiece(i)
  },{passive:true})
  el.addEventListener('keydown',e=>{
   if(dlg.open||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();slide(current+(e.key==='ArrowRight'?1:-1))
  })
 }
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
 const slot=$('slot')
 function select(tab){
  if(tab.getAttribute('aria-pressed')==='true')return
  const reel=compact&&root.querySelector('.reel-stage')&&tab.textContent==='短片'
  if(slot)slot.hidden=!reel
  row.hidden=!!reel
  tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab));row.replaceChildren()
  if(reel){
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)root.firstElementChild.animate([{opacity:.3},{opacity:1}],{duration:260})
   return
  }
  if(stage){$('.wash').replaceChildren();row.dataset.kind=tab.textContent}
  for(const [name,sub,...ids] of books[tab.textContent]){
   const video=tab.textContent==='短片',link=video||tab.textContent==='网页',item=document.createElement(link?'a':'button')
   if(link){item.href=new URL(ids[1],cdn).href;if(video){item.target='_blank';item.rel='noopener';item.classList.add('video')}}
   else item.onclick=()=>show(name,ids)
   item.className='item'
   item.innerHTML='<figure><img loading="lazy" src="'+art(ids[0])+'" alt=""></figure><b>'+name+'</b><small>'+sub+'</small>'
   if(video)item.querySelector('figure').insertAdjacentHTML('beforeend','<i class="play"></i>')
   if(stage){
    const index=row.children.length
    item.setAttribute('aria-label',name+' · '+sub)
    item.querySelector('img').draggable=false
    item.addEventListener('click',e=>{
     if(current!==index){e.preventDefault();e.stopImmediatePropagation();slide(index)}
    },true)
    const tint=new Image()
    tint.loading='lazy';tint.alt='';tint.src=art(ids[0]);$('.wash').append(tint)
   }
   row.append(item)
  }

  row.classList.toggle('films',tab.textContent==='短片')
  const start=stage&&tab.textContent==='海报'?1:0
  row.scrollLeft=start?row.children[1].offsetLeft-row.children[0].offsetLeft:0
  if(stage)focusPiece(start)
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)row.animate([{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240})
 }
 tabs.forEach(t=>t.onclick=()=>select(t));select(tabs[0])
 const refresh=()=>window.ScrollTrigger?.refresh()
 const drawer=$('details')
 if(drawer){
  drawer.open=true
  drawer.addEventListener('toggle',refresh)
  let motion
  $('summary').onclick=e=>{
   if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
   e.preventDefault()
   if(motion){motion.reverse();return}
   const closing=drawer.open,start=drawer.getBoundingClientRect().height
   drawer.open=true
   const end=closing?$('summary').offsetHeight+2:drawer.getBoundingClientRect().height
   drawer.style.overflow='hidden'
   motion=drawer.animate({height:[start+'px',end+'px']},{duration:330,easing:'cubic-bezier(.22,.65,.32,1)'})
   motion.onfinish=()=>{
    drawer.open=motion.playbackRate<0?closing:!closing
    drawer.style.overflow=''
    motion=null
    refresh()
   }
  }
 }
 if(location.hash==='#editions')requestAnimationFrame(()=>(stage?root.parentElement:root).scrollIntoView({block:stage?'start':'center',behavior:'instant'}))
})()
