(()=>{
const channels=[
['88.2','有些日子没有名字。后来记住它们的，往往只是一阵风，一片偏蓝的天。','铁轨边','/rail.html'],
['93.4','有人出海，有人等候，有人归来。一天过去，又是一天。','向海而生','/sea.html'],
['98.6','别在心里念了。念出来，我听着。','念白','/galgame.html#nian'],
['102.1','所幸，同檐未必同路，咫尺亦可山海。','檐下有山海','/eaves.html'],
['106.7','以上，就是我们广播室关掉空调以后的声音。','青春荏苒','/galgame.html#qing']]
for(const panel of document.querySelectorAll('.dial')){
 const $=s=>panel.querySelector(s),slider=$('input')
 function tune(){
 const [f,line,name,url]=channels[slider.value]
 $('output').textContent=f
 slider.setAttribute('aria-valuetext',f+' '+name)
 $('q').textContent=line
 $('a').textContent='读《'+name+'》 ↗'
 $('a').href=url
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('q').animate?.([{opacity:.2,transform:'translateY(4px)'},{opacity:1,transform:'none'}],220)
 }
 slider.oninput=tune
 $('button').onclick=()=>{slider.value=(Number(slider.value)+1)%channels.length;tune()}
 tune()
}
})()
;(()=>{
 const nav=document.querySelector('.listing-nav nav.post')
 if(!nav)return
 const links=[...nav.querySelectorAll('a')],to=links.findIndex(a=>a.classList.contains('active'))
 const marker=nav.querySelector('.tab-marker')
 if(!marker||to<0||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const key='yuye:listing'
 try{
  const last=JSON.parse(sessionStorage.getItem(key)||'null')
  sessionStorage.removeItem(key)
  if(last&&last.path===location.pathname&&Date.now()-last.time<15000&&last.from!==to){
   const opts={duration:320,easing:'cubic-bezier(.22,.75,.22,1)'}
   marker.animate([{transform:'translateX('+last.from*100+'%)'},{transform:marker.style.transform}],opts)
   const list=document.querySelector('main > .post-list')
   list?.animate([{transform:'translateX('+Math.sign(to-last.from)*24+'px)',opacity:.65},{transform:'none',opacity:1}],opts)
  }
 }catch{}
 nav.addEventListener('click',event=>{
  const a=event.target.closest('a')
  if(!a||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return
  try{sessionStorage.setItem(key,JSON.stringify({from:to,path:a.pathname,time:Date.now()}))}catch{}
 })
})()

;(()=>{
 const harbour=document.querySelector('#rightbar-region .harbour')
 if(!harbour || harbour.closest('details'))return
 const links=[...harbour.querySelectorAll('a')]
 const heading=harbour.closest('.widget-wrapper')?.querySelector('.widget-header .name')
 if(heading)heading.textContent='索引'
 const labels=['作品','游叙','采写','研习','友邻','寄语']
 const hints=['项目总览','互动叙事','记者团手册','绣见北疆','友情链接','留下片语']
 const groups=[['创作',[0,1,2,3]],['往来',[4,5]]]
 const host=harbour.parentElement
 for(const [name,indices] of groups){
  const fold=document.createElement('details'), label=document.createElement('summary'),nav=harbour.cloneNode(false)
  fold.className='harbour-fold'
  nav.setAttribute('aria-label',name)
  label.textContent=name
  for(const i of indices){
   const link=links[i]
   if(!link)continue
   if(!i)link.href='/projects.html'
   const hint=document.createElement('span')
   hint.textContent=hints[i]
   link.replaceChildren(labels[i],hint)
   nav.append(link)
  }
  fold.append(label,nav)
  harbour.before(fold)
 }
 harbour.remove()
 const lucky=document.createElement('button')
 lucky.type='button'
 lucky.className='lucky-page'
 lucky.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" transform="rotate(-10)"><rect x="3" y="3" width="18" height="18" rx="5"/><path stroke-linecap="round" stroke-width="2.8" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/></svg>随阅'
 const pages=['/rail.html','/sea.html','/eaves.html','/galgame.html','/xian/','/sibe/','/fuyou/','/paper/','/wiki/ywzw/guang.html']
 lucky.onclick=()=>{
   let last
   try{last=sessionStorage.getItem('yuye.lastPage')}catch{}
   const pool=pages.filter(p=>p!==last&&p!==location.pathname)
   const page=pool[Math.floor(Math.random()*pool.length)]
   try{sessionStorage.setItem('yuye.lastPage',page)}catch{}
   location.assign(page)
 }
 host.append(lucky)
})()
;(()=>{
 const shell=document.querySelector('.site-shell')
 if(!shell)return
 function reset(){
   if(!shell.hasAttribute('data-drawer'))return
   if(typeof dismissDrawer==='function')dismissDrawer({restoreFocus:false})
   else shell.removeAttribute('data-drawer')
 }
 addEventListener('pageshow',reset)
 addEventListener('pagehide',reset)
 window.addEventListener('click',e=>{
   if(e.target.closest('a[href],button.lucky-page'))reset()
 },true)
})()
;(()=>{document.querySelectorAll('a.brand-image,a.brand-title').forEach(a=>a.setAttribute('href','/blog/'));document.querySelectorAll('a[href="/about/"],a[href="/about"]').forEach(a=>a.setAttribute('href','https://www.ggpqq.cn/about/'))})()
;(()=>{if(!/^\/blog\/?$/.test(location.pathname))return;const host=document.querySelector('.lucky-page')?.parentElement||[...document.querySelectorAll('button')].find(b=>b.textContent.includes('随阅'))?.parentElement;if(!host||document.querySelector('.back-home-btn'))return;const a=document.createElement('a');a.className='back-home-btn';a.href='https://kangjs.cc/#portfolio';a.textContent='返回主页';a.style.cssText='display:flex;align-items:center;justify-content:center;margin-top:.6rem;padding:.7rem;border-radius:12px;background:var(--card,#fff);color:inherit;text-decoration:none;font-size:.9rem';host.appendChild(a)})()
