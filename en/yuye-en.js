(()=>{
'use strict'
const $=(q,r=document)=>r.querySelector(q),all=(q,r=document)=>[...r.querySelectorAll(q)]
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)'),system=matchMedia('(prefers-color-scheme:dark)')
const dark=()=>root.dataset.mode==='dark'
let override=false
try{override=!!localStorage.yuyeMode}catch{}
function mode(v){root.dataset.mode=v?'dark':'light';$('#mode').setAttribute('aria-label',v?'Switch to light mode':'Switch to dark mode')}
if(!override)mode(system.matches);else mode(dark())
system.onchange=()=>{if(!override)mode(system.matches)}
$('#mode').onclick=()=>{override=true;mode(!dark());try{localStorage.yuyeMode=root.dataset.mode}catch{}}
const dlg=$('dialog'),input=$('input'),results=$('#results'),entries=JSON.parse($('#data').textContent)
all('#links a').forEach((a,i)=>a.style.setProperty('--i',i))
function search(){
 const term=input.value.trim().toLowerCase()
 results.replaceChildren()
 for(let [name,path,cat] of entries){
  if(!(name+cat).toLowerCase().includes(term))continue
  const a=document.createElement('a'),s=document.createElement('small')
  a.style.setProperty('--i',Math.min(5,results.children.length+1));a.href=path;a.textContent=name;s.textContent=cat;a.append(s);results.append(a)
 }
 if(!results.children.length)results.textContent='No matching entries'
}
function openMenu(find){
 if(dlg.open)return
 $('#links').hidden=find;$('#search').hidden=!find
 dlg.showModal();dlg.scrollTop=0
 if(find){input.value='';search();input.focus({preventScroll:true})}
}
function closeMenu(now=false){
 if(!dlg.open||(!now&&dlg.classList.contains('closing')))return
 const done=()=>{dlg.close();dlg.classList.remove('closing')}
 if(now||reduce.matches)return done()
 dlg.classList.add('closing');setTimeout(done,340)
}
$('#menu').onclick=()=>openMenu(false)
$('#find').onclick=()=>openMenu(true)
$('#close').onclick=()=>closeMenu()
dlg.oncancel=e=>{e.preventDefault();closeMenu()}
dlg.onclick=e=>{
 const a=e.target.closest('a')
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(dlg.classList.contains('closing'))return
 closeMenu()
 setTimeout(()=>location.assign(a.href),reduce.matches?0:350)
}
input.oninput=search
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)results.querySelector('a')?.click()}
addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dlg.open)closeMenu(true);openMenu(true)}
})
addEventListener('pagehide',()=>closeMenu(true))
{
 const veil=$('#studio-veil'),studioLinks=all('[data-studio-link]')
 function resetVeil(){
  root.classList.remove('from-studio')
  veil?.classList.remove('is-active','incoming','outgoing')
  $('#portfolio')?.classList.remove('is-veil-out')
 }
 function glide(out,url){
  if(!veil||reduce.matches||!veil.getAnimations){
   resetVeil()
   if(out)location.assign(url)
   return
  }
  veil.classList.remove('incoming','outgoing')
  veil.classList.add('is-active',out?'outgoing':'incoming')
  if(out)$('#portfolio')?.classList.add('is-veil-out')
  const animation=veil.getAnimations().find(a=>a.animationName===(out?'veil-cover':'veil-reveal'))
  const done=()=>{
   if(out)location.assign(url)
   else if(!veil.classList.contains('outgoing'))resetVeil()
  }
  if(animation)animation.finished.then(done,()=>{if(out)done()})
  else done()
 }

 studioLinks.forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(veil?.classList.contains('outgoing'))return
  const dest=new URL(a.href)
  dest.searchParams.set('homeMode',dark()?'dark':'light')
  glide(true,dest.href)
 }))
 if(root.classList.contains('from-studio')){
  history.replaceState(null,'',location.pathname+'#portfolio')
  root.classList.add('free')
  requestAnimationFrame(()=>{
   scrollTo({top:$('#portfolio').offsetTop,behavior:'instant'})
   sync()
   glide(false)
  })
 }
 addEventListener('pageshow',e=>{if(e.persisted)resetVeil()})
}
if($('#list')){
 const tabs=all('[data-filter]')
 function choose(){
  let tab=tabs.find(b=>encodeURIComponent(b.dataset.filter)===location.hash.slice(1))||tabs[0]
  tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab))
  all('[data-cat]').forEach(a=>a.hidden=tab!==tabs[0]&&tab.dataset.filter!==a.dataset.cat)
 }
 tabs.forEach(b=>b.onclick=()=>{location.hash=b.dataset.filter;choose()})
 addEventListener('hashchange',choose);choose();return
}
const narrow=matchMedia('(max-width:700px)')
for(const panel of all('.files')){
 const pairs=[...panel.querySelectorAll('details')]
 let busy=false
 async function expand(d,open){
  if(busy)return
  busy=true
  const wide=!narrow.matches
  const cell=[...panel.children].find(a=>a===d||a.contains(d))
  const other=[...panel.children].find(a=>a!==cell)
  const start=d.getBoundingClientRect(),right=cell!==panel.firstElementChild
  const body=[...d.children].slice(1)
  const options={duration:reduce.matches?0:open?510:410,easing:'cubic-bezier(.22,.72,.22,1)',fill:'both'}
  const childAnims=[]
  const half=(panel.getBoundingClientRect().width-parseFloat(getComputedStyle(panel).columnGap))/2
  const closed=open?start.height:d.querySelector('summary').getBoundingClientRect().height+2
  if(wide&&other){
   if(open){panel.classList.add('expanded');cell.classList.add('chosen');other.inert=true}
   childAnims.push(other.animate([{opacity:open?1:0},{opacity:open?0:1}],{duration:reduce.matches?0:190,delay:open||reduce.matches?0:200,fill:'both'}))
   if(right)d.style.marginLeft='auto'
  }
  d.classList.add('moving')
  d.open=true
  const full=d.getBoundingClientRect()
  const a={height:closed+'px',width:(wide&&other?half:start.width)+'px'}
  const b={height:full.height+'px',width:full.width+'px'}
  for(const el of body){
   el.style.width=el.getBoundingClientRect().width+'px'
   if(!reduce.matches){
    childAnims.push(el.animate([{opacity:open?0:1},{opacity:open?1:0}],{
     duration:open?240:190,
     delay:open?125:0,
     easing:open?'ease':'ease-out',
     fill:open?'backwards':'forwards'
    }))
   }
  }
  const motion=d.animate(open?[a,b]:[b,a],options)
  await motion.finished.catch(()=>{})
  motion.cancel()
  d.open=open
  d.classList.remove('moving')
  d.style.marginLeft=''
  body.forEach(el=>{el.style.width='';el.style.top=''})
  if(!open||narrow.matches){
   panel.classList.remove('expanded')
   cell.classList.remove('chosen')
   if(other)other.inert=false
  }
  childAnims.forEach(an=>an.cancel())
  busy=false
 }
 for(const d of pairs)d.querySelector('summary').onclick=e=>{e.preventDefault();expand(d,!d.open)}
 function align(){
  if(busy)return
  panel.classList.remove('expanded')
  for(const el of panel.children){el.inert=false;el.classList.remove('chosen')}
  if(panel.classList.contains('single-file'))return
  const active=pairs.find(d=>d.open)
  if(active&&!narrow.matches){
   panel.classList.add('expanded')
   for(const el of panel.children){
    const on=el===active||el.contains(active)
    el.classList.toggle('chosen',on);el.inert=!on
    if(!on)el.querySelectorAll('details').forEach(d=>d.open=false)
    if(!on&&el.matches('details'))el.open=false
   }
  }
 }
 narrow.addEventListener('change',align)
 addEventListener('hashchange',()=>requestAnimationFrame(align))
 requestAnimationFrame(align)
}

const main=$('main'),opening=$('#opening'),advance=$('#advance'),gate=$('#gate'),dest=new URL(gate?.dataset.src||'/blog/',location.href).href
// The opening owns a virtual timeline, never two real viewports of history.
let scene=root.classList.contains('intro-running')?0:2
main.inert=scene<2
function finishIntro(){
 if(arrivalStart===null)releaseIntro()
 ringFrame=washLayer=null
 scene=2
 root.classList.add('free')
 root.classList.remove('intro-running')
 main.inert=false
 opening.inert=true
 history.scrollRestoration='auto'
 pending=true
}
const navGlass=$('.nav-blur')
const planes=all('.plane'),titles=planes.map(e=>e.querySelector('h1'))
titles.forEach(h=>{const str=h.textContent;h.setAttribute('aria-label',str);const nodes=[];str.split(/(\s+)/).forEach(part=>{if(!part)return;if(/^\s+$/.test(part)){const sp=document.createElement('span');sp.className='sp';sp.textContent=' ';nodes.push(sp);return}const w=document.createElement('span');w.className='word';for(const c of part){const s=document.createElement('span');s.textContent=c;w.append(s)}nodes.push(w)});h.replaceChildren(...nodes)})
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
function updateTime(){const t=$('time');t.innerHTML='<span class="city">Beihai</span><span class="sep" aria-hidden="true">·</span><span class="clock">'+clock.format(new Date())+'</span>'}
const toolsList=$('.about-card .tools')
if(toolsList){
 const toolsWrap=toolsList.closest('.tools-wrap')
 const edge=()=>{
  const atEnd=toolsList.scrollTop+toolsList.clientHeight>=toolsList.scrollHeight-2
  toolsList.classList.toggle('end',atEnd)
  toolsWrap?.classList.toggle('end',atEnd)
 }
 toolsList.addEventListener('scroll',edge,{passive:true})
 new ResizeObserver(edge).observe(toolsList)
 requestAnimationFrame(edge)
}
const playStrips=$('.play-strips')
if(playStrips){
 const playWrap=playStrips.closest('.play-strips-wrap')
 const edge=()=>{
  const atEnd=playStrips.scrollTop+playStrips.clientHeight>=playStrips.scrollHeight-2
  playStrips.classList.toggle('end',atEnd)
  playWrap?.classList.toggle('end',atEnd)
 }
 playStrips.addEventListener('scroll',edge,{passive:true})
 // Keep a short glimpse of the third game even when descriptions wrap.
 const fitGames=new ResizeObserver(()=>{
  const [one,two]=playStrips.children
  if(!two)return
  const gap=parseFloat(getComputedStyle(playStrips).rowGap)
  playStrips.style.setProperty('--play-window',(one.offsetHeight+two.offsetHeight+gap*2+19)+'px')
  edge()
 })
 for(const game of playStrips.children)fitGames.observe(game)
 new ResizeObserver(edge).observe(playStrips)
 requestAnimationFrame(edge)
}
updateTime();setInterval(updateTime,1000)
const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),pi=Math.PI
// Use one SDR surface for both opening scenes. Only the page crossfades.
const webkitIntro=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Android/.test(navigator.userAgent)
// Keep one rendering pipeline from the intro to the portfolio on accelerated devices.
const useIntroGL=typeof WebGL2RenderingContext!=='undefined'
const openingContext={alpha:false,colorSpace:'srgb',colorType:'unorm8',willReadFrequently:webkitIntro}
let washLayer
const zones=['#breeze','#silk','#spectrum'].map(s=>$(s)).map((el,i)=>({el,ctx:el.getContext('2d',i<2?openingContext:undefined)}))
let paper,paintMode
let x=.6,y=.4,tx=x,ty=y,vx=0,vy=0,impulse=0,p=0,end=0,phase=0,restoring=false,prepared=false,navTimer,leaving=false,dirty=true
const frame=$('#next'),homeTitle=document.title,same=new URL(dest).origin===location.origin
const parked=()=>root.classList.contains('parked')
function park(value){root.classList.toggle('parked',value)}
park(location.hash!=='#blog')
let waiting=false,inside=false,backing=false
function prepare(){
 if(prepared)return
 prepared=true
 const reveal=()=>{
  if(frame.classList.contains('ready'))return
  if(same&&!frame.contentDocument?.querySelector('.post-list'))return
  frame.classList.add('ready')
  if(same){
   const doc=frame.contentDocument
   const remember=()=>history.replaceState({...history.state,readingY:frame.contentWindow.scrollY},'',location.href)
   doc.addEventListener('click',e=>{
     const a=e.target.closest('a[href]')
     if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||a.target||a.hasAttribute('download'))return
     const link=new URL(a.href)
     if(!/^https?:$/.test(link.protocol)||link.pathname==='/blog/'&&link.hash)return
     e.preventDefault();remember();location.assign(link.href)
   })
   doc.querySelector('.lucky-page')?.addEventListener('click',e=>{
    remember();e.stopImmediatePropagation()
    const links=[...doc.querySelectorAll('a.post-card,.post-card a[href]')]
    if(links.length)location.assign(links[Math.floor(Math.random()*links.length)].href)
   },true)
  }
  sync()
 }
 frame.onload=reveal
 if(same){
  const inspect=()=>{
    if(frame.classList.contains('ready')||leaving)return
    const doc=frame.contentDocument
    if(doc?.readyState!=='loading'&&doc?.querySelector('.post-list'))reveal()
    else if(!inside&&performance.now()-start<10000)setTimeout(inspect,80)
  }
  const start=performance.now()
  setTimeout(inspect,80)
 }
 const parent=frame.parentNode
 frame.remove();frame.src=dest;parent.append(frame)
}
function handover(){
 if(inside||backing||dlg.open||end<.997||restoring||leaving)return
 if(!same||!frame.classList.contains('ready')){location.assign(dest);return}
 inside=true
 if(location.hash==='#blog'&&!history.state?.yuyeBlog)history.replaceState({yuyeBlog:true,direct:true},'',location.href)
 if(location.hash!=='#blog'){
   history.replaceState({...history.state,returnY:runway()},'',location.href)
 }
 if(location.hash!=='#blog')history.pushState({yuyeBlog:true},'','#blog')
 document.title=frame.contentDocument.title
 frame.inert=false;frame.tabIndex=0;frame.classList.add('live')
 main.inert=true;opening.inert=true
 frame.focus({preventScroll:true})
 if(history.state?.readingY)frame.contentWindow.scrollTo(0,history.state.readingY)
}
function undo(){
 inside=false;park(true);main.inert=false;opening.inert=true
 frame.inert=true;frame.tabIndex=-1;frame.classList.remove('live')
 document.title=homeTitle
}
addEventListener('popstate',()=>{
 if(location.hash==='#blog'){park(false);restoring=false;scrollTo(0,gate.offsetTop);sync();return}
 if(!inside&&!backing&&end<.98)return
 restoring=true;undo()
 if(!backing)requestAnimationFrame(()=>{
  const to=document.getElementById(location.hash.slice(1))
  scrollTo(0,history.state?.returnY??(to?to.offsetTop:gate.offsetTop-innerHeight))
 })
 backing=false
 requestAnimationFrame(()=>requestAnimationFrame(()=>{restoring=false;sync()}))
})

function size(){
 for(const z of zones){
  let r=Math.min(devicePixelRatio,innerWidth<700?1.18:1.5)
  if(!webkitIntro&&z!==zones[2])r=Math.min(r,Math.sqrt(2100000/Math.max(1,innerWidth*innerHeight)))
  if(z.w===z.el.offsetWidth&&z.h===z.el.offsetHeight)continue;z.paintAt=0;z.w=z.el.offsetWidth;z.h=z.el.offsetHeight;z.el.width=z.w*r;z.el.height=z.h*r;z.ctx.setTransform(r,0,0,r,0,0)
  dirty=true
 }
 sync()
}
function sync(){
 const h=zones[0].h
 p=scene<2?scene:2+Math.max(0,scrollY)/h
 const inHandoff=scene>=1&&arrivalStart!==null&&scene<2
 const locked=parked(),r=inHandoff||(locked&&(scene<2||arrivalStart!==null))?null:gate.getBoundingClientRect()
 root.classList.toggle('free',scene===2)
 // Ramp the existing glass without switching header backgrounds.
 const glass=scene===2?ease((scrollY-16)/96):0
 navGlass.style.setProperty('--nav-glass',glass.toFixed(4))
 if(p<2.1||root.style.getPropertyValue('--arrival')!=='1'){
 const nextLink=p<.55?'#second':'#portfolio'
 if(advance.getAttribute('href')!==nextLink)advance.href=nextLink
 const arrival=ease((p-1.08)/.86)
 if(inHandoff){
  opening.style.setProperty('--arrival',arrival)
  if(!introGPU)zones[1].el.style.setProperty('--arrival',arrival)
  const label=$('#hero>div')
  label.style.setProperty('--arrival',arrival)
  label.style.setProperty('--caption',ease((p-1.59)/.35))
 }else{
  if(opening.style.getPropertyValue('--arrival')){
   opening.style.removeProperty('--arrival')
   zones[1].el.style.removeProperty('--arrival')
   const label=$('#hero>div')
   label.style.removeProperty('--arrival');label.style.removeProperty('--caption')
  }
  root.style.setProperty('--arrival',arrival)
  root.style.setProperty('--caption',ease((p-1.59)/.35))
 }
 root.style.setProperty('--offset','0px')
 opening.inert=p>=1.94
 main.style.pointerEvents=p<1.94?'none':''
 if(p<2.1){
  const t=ease((p-.12)/.78)
  planes[1].style.opacity=t*(1-ease((p-1.36)/.26))
  planes[0].style.opacity=1-ease((p-.63)/.36)
  titles.forEach((h,i)=>[...h.querySelectorAll('.word>span')].forEach((s,k)=>{
    const q=i?1-ease((p-.22-.028*k)/.41)+ease((p-1.03-.026*k)/.48):ease((p-.03-.026*k)/.48)
    const dy=i?28*(1-ease((p-.22-.028*k)/.41)-ease((p-1.03-.026*k)/.48)):-28*q
    s.style.opacity=1-q;s.style.transform='translateY('+(reduce.matches?0:dy)+'px)'
  }))
 }
 }
 if(inHandoff){
  $('header').style.opacity=ease((p-1.56)/.44)
  dirty=true
  return
 }
 end=locked?0:clamp((innerHeight-r.top)/r.height)

 if(r&&r.top<innerHeight*2.15)prepare()
 const edge=30*(1-ease((end-.66)/.34))
 frame.style.borderRadius=edge+'px '+edge+'px 0 0'
 $('header').style.opacity=ease((p-1.56)/.44)*(1-ease(end*3))
 $('header').inert=end>.3
 if(inside&&end<.985&&location.hash==="#blog"&&!backing){if(history.state?.direct){history.replaceState(null,'',location.pathname+'#portfolio');undo()}else{backing=true;history.back()}}
 if(end>.997&&!turning&&!inside&&!restoring&&!leaving&&!dlg.open){
   if(frame.classList.contains('ready')){clearTimeout(navTimer);handover()}
   else if(!waiting){waiting=true;navTimer=setTimeout(()=>{waiting=false;handover()},1800)}
 }else{clearTimeout(navTimer);waiting=false}
 dirty=true
}
let pending=false
addEventListener('scroll',()=>{if(scene<2&&scrollY)scrollTo({top:0,behavior:'instant'});pending=true},{passive:true})
let resizePending=false
addEventListener('resize',()=>{resizePending=true})
// Native scrolling may cancel pointermove. Track the finger independently
// from the spring that steers the light and desktop pointer.
let finger=null,touchActive=false
function trackFinger(e){
 finger=e.touches.length===1?e.touches[0]:null
 touchActive=!!finger
 if(finger&&p<3.2&&!reduce.matches){impulse=1;dirty=true}
}
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;finger=null;touchActive=false;tx=e.clientX/innerWidth;ty=e.clientY/innerHeight;impulse=Math.min(1,impulse+.13)},{passive:true})
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;finger=null;touchActive=false;tx=e.clientX/innerWidth;ty=e.clientY/innerHeight;impulse=1},{passive:true})
addEventListener('pagehide',()=>{clearTimeout(navTimer);leaving=true})
addEventListener('pageshow',e=>{
 if(e.persisted&&scene<2)finishIntro()
 if(scene<2&&scrollY)scrollTo({top:0,behavior:'instant'})
 sync()
 restoring=e.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward'
 leaving=false
 if(location.hash==='#blog'&&!inside){
  park(false);restoring=false;root.classList.add('free');prepare()
  requestAnimationFrame(()=>{scrollTo(0,gate.offsetTop);size()})
  return
 }
 requestAnimationFrame(()=>{restoring=false;size()})
})
// One vertical gesture commits a whole scene. Leave the long reading sections native.
let turning=null,contact=null,wheelTail=0,wheelSum=0,wheelAt=0,awayAt=-Infinity,resetTimer
let lastWheel=-Infinity,landingTail=false,landedAt=-Infinity,unlockTimer,strokePeak=0
function unlockLanding(){
 clearTimeout(unlockTimer)
 root.classList.remove('intro-settling')
 landingTail=false
}
function holdLanding(){
 // Keep native scrolling disabled until the compositor has drained the swipe.
 root.classList.add('intro-settling')
 clearTimeout(unlockTimer)
 unlockTimer=setTimeout(()=>root.classList.remove('intro-settling'),220)
}
addEventListener('pagehide',unlockLanding)
addEventListener('pointerdown',unlockLanding,{passive:true})
addEventListener('keydown',unlockLanding,{capture:true})
const entry=$('#enter')
function hint(n){
 clearTimeout(resetTimer)
 entry.style.setProperty('--pull',clamp(n))
 entry.style.setProperty('--hint',n>0?1:0)
 if(n)resetTimer=setTimeout(()=>hint(0),450)
}
const threshold=()=>Math.min(104,Math.max(64,innerHeight*.10))
const runway=()=>gate.offsetTop-innerHeight-(parked()?0:zones[2].h)
function beginTurn(target){
 if(turning||inside||dlg.open||leaving)return
 landingTail=false
 hint(0);wheelSum=0
 const blog=target===gate
 if(blog){park(false);prepare()}
 const from=blog?scrollY:scene
 const start=performance.now()
 const duration=reduce.matches?0:blog?1820:target===main?930:820
 const trip=turning={target}
 if(target===main&&scene===1&&!reduce.matches)arrivalStart=start

 function move(now){
  if(turning!==trip)return
  if(leaving||dlg.open){cancelTurn();return}
  const t=duration?clamp((now-start)/duration):1
  // Give the final narrowing and glints time to read.
  const at=blog?gate.offsetTop:target===main?2:target===opening?0:1
  if(blog)scrollTo(0,from+(at-from)*(ease(t)*.76+.24*t))
  else scene=from+(at-from)*ease(t)
  pending=true
  if(t===1){
   if(target===main){
    strokePeak=0
    landedAt=performance.now()
    landingTail=landedAt-lastWheel<1200
    if(landingTail)holdLanding()
    finishIntro()
   }
   cancelTurn()
  }
 }
 trip.move=move
}
function cancelTurn(){
 turning=null
}
addEventListener('pagehide',cancelTurn)
addEventListener('popstate',cancelTurn)
function destination(dir){
 if(scene<2)return dir>0?(scene<.5?$('#second'):main):opening
 if(dir>0&&scrollY>=runway()-3)return gate
}
function bypass(e){
 return inside||dlg.open||leaving||restoring||e.target.closest?.('dialog,input,textarea,select,yuye-editions,.tools,.play-strips,details[open],.reel-stage.dragging')
}
function take(e){
 if(e.cancelable)e.preventDefault()
}
addEventListener('wheel',e=>{
 if(e.ctrlKey||bypass(e)||!e.deltaY)return
 const now=performance.now()
 const pause=now-lastWheel
 lastWheel=now
 // The tail of the swipe that opened the portfolio must not scroll its text.
 if(landingTail){
  // Safari can deliver the final few pixels as a separate burst after a quiet frame.
  const age=now-landedAt
  const residual=e.deltaMode===0&&Math.abs(e.deltaY)<12
  const dy=Math.abs(e.deltaY)
  const accelerating=strokePeak>0&&dy>=12&&dy>=strokePeak*1.5
  const newStroke=accelerating||(!residual&&(pause>=200||dy>=32&&pause>=100))
  strokePeak=pause>=200?dy:Math.max(strokePeak,dy)
  if(age<900&&!newStroke){
   take(e);holdLanding();return
  }
  unlockLanding()
 }
 if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return
 // The opening and the portfolio both sit at scrollY=0. During the opening,
 // wait for a quiet gap between gestures, including the last momentum pixels.
 if(scene<2&&pause<200){take(e);return}
 // Once reading, let the next downward gesture scroll immediately.
 if(turning){take(e);wheelTail=now+145;return}
 if(now<wheelTail&&!(e.deltaY>0&&scrollY>=main.offsetTop-1&&scrollY<runway()-3)){take(e);return}
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 const target=destination(Math.sign(delta))
 if(target===gate){
  take(e)
  // Discard momentum left over from reading. Count only a new wheel burst.
  if(now-awayAt<160){awayAt=now;return}
  if(now-wheelAt>230)wheelSum=0
  wheelAt=now;wheelSum+=delta
  hint(wheelSum/128)
  if(wheelSum<128)return
 }else{awayAt=now;wheelSum=0}
 if(target){take(e);wheelTail=now+145;beginTurn(target)}
},{passive:false})
addEventListener('touchstart',e=>{
 trackFinger(e)
 contact=null;landingTail=false
 if(e.touches.length!==1||bypass(e))return
 const {clientX:x,clientY:y}=e.touches[0]
 contact={x,y,used:!!turning,atEnd:scrollY>=runway()-3}
},{passive:true})
addEventListener('touchmove',e=>{
 trackFinger(e)
 if(!contact||e.touches.length!==1)return
 if(contact.used||turning){take(e);return}
 const dx=contact.x-e.touches[0].clientX,dy=contact.y-e.touches[0].clientY
 if(!dy||Math.abs(dx)>Math.abs(dy))return
 const target=destination(Math.sign(dy))
 if(target===gate){
  if(!contact.atEnd)return
  take(e)
  hint(dy/threshold())
  if(dy<threshold())return
  contact.used=true;beginTurn(gate)
 }else if(target&&e.cancelable){take(e);contact.used=true;beginTurn(target)}
},{passive:false})
for(const type of ['touchend','touchcancel'])addEventListener(type,()=>{
 touchActive=false
 if(contact?.atEnd)hint(0)
 contact=null
},{passive:true})
addEventListener('keydown',e=>{
 if(bypass(e)||e.metaKey||e.ctrlKey||e.altKey||e.target.closest?.('button,a,summary'))return
 const dir=['PageDown','ArrowDown',' '].includes(e.key)?1:['PageUp','ArrowUp'].includes(e.key)?-1:0
 if(!dir)return
 const target=destination(e.shiftKey?-dir:dir)
 if(target||turning){take(e);if(!turning&&!e.repeat)beginTurn(target)}
})
for(let a of [$('.skip'),advance])a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 const target=$(a.hash)
 beginTurn(target)
}
function halo(c,cx,cy,rx,ry,color,tilt=0){
 c.save();c.translate(cx,cy);c.rotate(tilt);c.scale(rx,ry)
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
// Original four light stops, followed by their dark counterparts.
const silkTones = ['#96cfff','#438efe','#86baff','#80ebff','#265abc','#235deb','#3977ea','#29bce6'];
// Rasterize the five symbols once. Avoid per-frame glyph texture uploads
// while the ring is enlarged and composited into the dark canvas.
let alphabet
function glyphAtlas(mobile,night){
 if(alphabet && alphabet.mobile===mobile && alphabet.night===night)return alphabet
 const tile=document.createElement('canvas'),chars='01YUE'
 tile.width=32*chars.length;tile.height=32
 const ink=tile.getContext('2d',{willReadFrequently:true,alpha:true,colorSpace:'srgb'})
 ink.scale(2,2)
 ink.font=(mobile?'10':'12')+'px ui-monospace,Menlo,monospace'
 ink.textAlign='center';ink.textBaseline='middle'
 ink.fillStyle=night?'#b2e7ff':'#185aa9'
 for(let k=0;k<chars.length;k++)ink.fillText(chars[k],k*16+8,8)
 return alphabet={mobile,night,tile,chars}
}
// WebKit opening only. Submit the original light shapes and atlas glyphs
// together, avoiding per-character calls and repeated Canvas gradient strokes.
let introGPU, gpuUnavailable=false
function makeIntroGPU(){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 canvas.style.setProperty('dynamic-range-limit','standard')
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:!webkitIntro})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\n'+source);gl.compileShader(s)
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec2 position;
 layout(location=1) in vec2 uv;
 layout(location=2) in vec4 rgba;
 layout(location=3) in float kind;
 uniform vec2 size;
 out vec2 coord;
 out vec4 color;
 flat out float mode;
 void main(){
  gl_Position=vec4(position/size*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  coord=uv;color=rgba;mode=kind;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec2 coord;
 in vec4 color;
 flat in float mode;
 uniform sampler2D atlas;
 out vec4 frag;
 void main(){
  // Fixed screen-space dither prevents 8-bit fades from breaking into stripes.
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  float opacity=color.a;
  if(mode==0.) opacity*=max(0.,1.-length(coord));
  else if(mode==1.) opacity*=texture(atlas,coord).a;
  else if(mode==6.){
   float r=length(coord);
   opacity*=1.-.5*clamp((r-.23)/.33,0.,1.)-.5*clamp((r-.56)/.44,0.,1.);
  }
  else if(mode==7.){frag=vec4(texture(atlas,coord).rgb,opacity);return;}
  else if(mode==8.){
   float fade=color.a;
   if(fade>0. && fade<1.)fade=clamp(fade+grain/140.,0.,1.);
   frag=vec4(color.rgb,fade);return;
  }
  else {
   // One ribbon replaces overlapping strokes of the same color. Preserve
   // their individual widths and source-over transmittance.
   float d=abs(coord.y), edge=max(fwidth(coord.y),0.00001);
   float light=1.;
   if(mode<4.){
    float strength=opacity*max(0.,min(coord.x,1.));
    for(int i=1;i<=9;i++){
     if(mode==3.&&i%2==0)continue;
     float width=.0015+.008*float(i);
     light*=1.-strength*clamp(.5+(width-d)/edge,0.,1.);
    }
   }else{
    for(int i=1;i<=16;i++){
     if(mode==5.&&i%2==0)continue;
     float width=.001+.0008*float(i*i);
     light*=1.-opacity*(.024+.12/float(i))*clamp(.5+(width-d)/edge,0.,1.);
    }
   }
   opacity=1.-light;
  }
  if(mode!=1.&&opacity>0.)opacity=clamp(opacity+grain/215.,0.,1.);
  frag=vec4(color.rgb,opacity);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
  console.warn(gl.getProgramInfoLog(program));gl.deleteProgram(program);return null
 }
 gl.useProgram(program)
 const size=gl.getUniformLocation(program,'size'),buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 ;[2,2,4,1].forEach((n,i)=>{
  gl.enableVertexAttribArray(i)
  gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,[0,8,16,32][i])
 })
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 const glyphs=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,glyphs)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
 let data=new Float32Array(54*5000),used=0,lastTile,R,G,B,A,mode
 function ink(hex,a,m){
  if(m===1)inkStart=used/9
  R=parseInt(hex.slice(1,3),16)/255;G=parseInt(hex.slice(3,5),16)/255;B=parseInt(hex.slice(5,7),16)/255
  A=a*(hex.length===9?parseInt(hex.slice(7),16)/255:1);mode=m
 }
 function point(x,y,u,v){
  if(used+9>data.length){const next=new Float32Array(data.length*2);next.set(data);data=next}
  data[used++]=x;data[used++]=y;data[used++]=u;data[used++]=v
  data[used++]=R;data[used++]=G;data[used++]=B;data[used++]=A;data[used++]=mode
 }
 function quad(x,y,X,Y,S,T,l,r,v,b){
  point(x,y,l,v);point(x+X,y+Y,r,v);point(x+S,y+T,l,b)
  point(x+S,y+T,l,b);point(x+X,y+Y,r,v);point(x+X+S,y+Y+T,r,b)
 }
 function glow(x,y,w,h,a,col,angle=0,kind=0){
  ink(col,a,kind)
  const cos=Math.cos(angle),sin=Math.sin(angle),X=cos*w,Y=sin*w,S=-sin*h,T=cos*h
  quad(x-X-S,y-Y-T,2*X,2*Y,2*S,2*T,-1,1,-1,1)
 }
 // Signed distance across the normal of each segment.
 let left,top,right,bottom,prev
 function strip(first,x,y,nx,ny,t,span){
  if(!first){
   point(left,top,prev,-span);point(right,bottom,prev,span);point(x-nx,y-ny,t,-span)
   point(x-nx,y-ny,t,-span);point(right,bottom,prev,span);point(x+nx,y+ny,t,span)
  }
  left=x-nx;top=y-ny;right=x+nx;bottom=y+ny;prev=t
 }
 function ribbon(w,u,path,peak,hue,v,mobile){
  ink(hue,v*(mobile?.17:.10),mobile?3:2)
  const dx=w/60
  let y=path(-1),next=path(0),before=y
  for(let i=-1;i<=61;i++){
   const slope=(next-before)/(dx*(i===-1?1:2)),ny=.08*u/Math.sqrt(1+slope*slope)
   strip(i===-1,i*dx,y,-slope*ny,ny,Math.min(i/60/peak,(1-i/60)/(1-peak)),.08)
   before=y;y=next;next=path(i+2)
  }
 }
 function arc(cx,cy,rad,angle,hue,q,mobile){
  ink(hue,q,mobile?5:4)
  for(let i=0;i<=128;i++){
   const a=angle-1.12+2.24*i/128,x=rad*Math.cos(a),y=rad*Math.sin(a)
   strip(i===0,cx+x,cy+y,x*.22,y*.22,0,.22)
  }
 }
 // Rasterize the broad wash into a bounded SDR attachment. Upscale on
 // the GPU before adding the glyphs at the original backing resolution.
 const layer=gl.createFramebuffer(),paint=gl.createRenderbuffer()
 let W,H,inkStart,compact
 // Keep the outgoing image on the GPU. No canvas readback or CSS zoom.
 let ringGrid,ringWidth,ringHeight,ringNight,ringTarget,ringTexture,rw,rh,landing=false,renderRing=false
 function target(width,height){
  if(!ringTarget){
   ringTarget=gl.createFramebuffer()
   ringTexture=gl.createTexture()
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,ringTarget)
  if(rw===width&&rh===height)return
  rw=width;rh=height
  gl.bindTexture(gl.TEXTURE_2D,ringTexture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,rw,rh,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ringTexture,0)
  gl.bindTexture(gl.TEXTURE_2D,glyphs)
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Ring framebuffer')
 }
 function start(el,w,h,paper,atlas){
  if(canvas.width!==el.width||canvas.height!==el.height){
   canvas.width=el.width;canvas.height=el.height
  }
  const factor=Math.min(1,900/Math.max(w,h))
  const width=Math.max(1,Math.round(w*factor)),height=Math.max(1,Math.round(h*factor))
  compact=w<700
  gl.bindFramebuffer(gl.FRAMEBUFFER,compact?null:layer)
  if(!compact&&(width!==W||height!==H)){
   W=width;H=height
   gl.bindRenderbuffer(gl.RENDERBUFFER,paint)
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,W,H)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,paint)
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Opening framebuffer')
  }
  if(renderRing){
   target(width,height)
   gl.viewport(0,0,rw,rh)
  }else gl.viewport(0,0,compact?canvas.width:W,compact?canvas.height:H)
  gl.uniform2f(size,w,h)
  if(lastTile!==atlas.tile){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas.tile)
   lastTile=atlas.tile
  }
  used=0;ink(paper==='#fff'?'#ffffff':paper,1,0)
  gl.clearColor(R,G,B,1);gl.clear(gl.COLOR_BUFFER_BIT)
 }
 function glyph(index,x,y,a){
  A=a
  quad(x-8,y-8,16,0,0,16,index/5,(index+1)/5,0,1)
 }
 function flush(){
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW,0,used)
  if(renderRing){
   // Cache only light in the reduced texture. Keep the grid as vertices.
   gl.drawArrays(gl.TRIANGLES,0,inkStart)
   ringGrid=data.slice(inkStart*9,used)
   return
  }
  if(compact)gl.drawArrays(gl.TRIANGLES,0,used/9)
  else{
   gl.drawArrays(gl.TRIANGLES,0,inkStart)
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
   gl.blitFramebuffer(0,0,W,H,0,0,canvas.width,canvas.height,gl.COLOR_BUFFER_BIT,gl.LINEAR)
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.drawArrays(gl.TRIANGLES,inkStart,used/9-inkStart)
  }
  if(!canvas.isConnected&&!landing)zones[0].el.after(canvas)
 }
 function band(w,top,bottom,a,b){
  ink(paper==='#fff'?'#ffffff':paper,a,8)
  point(0,top,0,0);point(w,top,0,0);A=b;point(0,bottom,0,0)
  point(0,bottom,0,0);point(w,bottom,0,0);A=a;point(w,top,0,0)
 }
 function drawOverlay(){
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW,0,used)
  gl.drawArrays(gl.TRIANGLES,0,used/9);used=0
 }
 function sweep(w,h,k,night){
  if(k<.19||k>=1)return
  const t=ease((k-.19)/.81),lens=.38+1.35*t
  const opacity=ease((k-.19)/.26)*(1-ease((k-.48)/.52))
  const center=.89-(compact?.46:.53)*t,slope=compact?.24:.42
  const stops=[0,.27,.44,.5,.57,.72,1],weights=[0,101,223,255,180,34,0]
  for(let j=0;j<3;j++){
   const width=[.39,.22,.088][j]*lens
   ink(silkTones[(night?5:1)+j],1,8)
   let oldY,oldAlpha
   for(let i=0;i<=64;i++){
    const f=i/64,z=(f-center)/lens
    const bend=Math.sin(4*z+3.6*t+j*.48)+.31*Math.sin(8*z-3*t+j*.55)
    const y=.07+(night?.83:.74)*t+slope*(f-center)+.075*bend+.055*z*z-.018*j
    const alpha=opacity*[.34,.32,.55][j]*Math.exp(-z*z*1.75)/255
    if(i)for(let n=1;n<stops.length;n++){
     const top=width*(2*stops[n-1]-1),bottom=width*(2*stops[n]-1)
     const x0=w*(i-1)/64,x1=w*f
     A=oldAlpha*weights[n-1];point(x0,(oldY+top)*h,0,0)
     A=alpha*weights[n-1];point(x1,(y+top)*h,0,0)
     A=oldAlpha*weights[n];point(x0,(oldY+bottom)*h,0,0)
     point(x0,(oldY+bottom)*h,0,0)
     A=alpha*weights[n-1];point(x1,(y+top)*h,0,0)
     A=alpha*weights[n];point(x1,(y+bottom)*h,0,0)
    }
    oldY=y;oldAlpha=alpha
   }
  }
 }
 function arrive(ms){
  const zone=zones[1],{w,h}=zone
  const remaining=1-ease((p-1.08)/.86)
  landing=true
  if(remaining>0){
   // The outgoing frame is magnified for less than a second. Retain it
   // in texture memory rather than rasterizing two scenes on every tick.
   if(!ringTarget||ringWidth!==w||ringHeight!==h||ringNight!==dark()){
    ringWidth=w;ringHeight=h;ringNight=dark()
    renderRing=true
    current(zones[0],phase,false,introGPU,0)
    renderRing=false
   }
  }else if(ringTarget&&arrivalStart===null){
   gl.deleteFramebuffer(ringTarget);gl.deleteTexture(ringTexture)
   ringGrid=ringTarget=ringTexture=null;rw=rh=0
  }
  if(remaining===1){
   start(zone.el,w,h,paper,glyphAtlas(w<700,dark()))
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   gl.viewport(0,0,canvas.width,canvas.height)
  }else current(zone,phase,true,introGPU)
  used=0
  if(arrivalStart!==null)sweep(w,h,arrivalProgress(ms),dark())
  const fadeStart=h*(compact?.48:.54),end=h*(compact?.86:.96)
  const mix=remaining/(1+remaining)
  if(mix)band(w,0,fadeStart,mix,mix)
  band(w,fadeStart,end,mix,1);band(w,end,h,1,1)
  drawOverlay()
  if(remaining>0){
   const span=1/ringScale(ms),left=(1-span)*(compact?.67:.71),top=(1-span)*(compact?.285:.42)
   gl.bindTexture(gl.TEXTURE_2D,ringTexture)
   ink('#ffffff',remaining*remaining,7)
   quad(0,0,w,0,0,h,left,left+span,1-top,1-top-span)
   drawOverlay()
   gl.bindTexture(gl.TEXTURE_2D,glyphs)
   // Rasterize the atlas at display resolution after zoom, before touch.
   const zoom=1/span
   data.set(ringGrid)
   used=ringGrid.length
   for(let i=0;i<used;i+=9){
    data[i]=(data[i]-left*w)*zoom
    data[i+1]=(data[i+1]-top*h)*zoom
    // xy, uv, rgba, mode — alpha is the eighth float.
    data[i+7]*=remaining*remaining
   }
   drawOverlay()
   // Only the ring is magnified. Draw the live response in viewport space
   // as the underlying hero takes over, without rebuilding the ring.
   if(impulse>.01){
    current(zone,phase,true,introGPU,impulse,remaining)
    drawOverlay()
   }
  }
  if(canvas.parentNode!==zone.el.parentNode){
   canvas.style.height='100svh';canvas.style.zIndex='-1'
   zone.el.after(canvas)
   zone.el.style.visibility='hidden'
  }
  zone.paintAt=ms
 }
 canvas.addEventListener('webglcontextlost',()=>{if(canvas.isConnected){zones[1].el.style.visibility="";canvas.remove();gpuUnavailable=true;introGPU=null;dirty=true}})
 return {start,arrive,glow,ribbon,arc,ink,glyph,flush,dispose(){zones[1].el.style.visibility='';canvas.remove();gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}

function releaseIntro(){
 if(introGPU){introGPU.dispose();introGPU=null}
}
function current({ctx:output,w,h},t,hero=false,gpu=null,response=impulse,overlay=0){
 let c=output
 // Only the soft wash is sampled more sparsely. Keep type and interactive
 // glyphs on the original pixel grid, including during the handoff.
 if(!gpu&&!hero){
  const scale=Math.min(.62,680/Math.max(w,h))
  const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale))
  if(!washLayer)washLayer=document.createElement('canvas').getContext('2d',openingContext)
  c=washLayer
  if(c.canvas.width!==W||c.canvas.height!==H){c.canvas.width=W;c.canvas.height=H}
  c.setTransform(W/w,0,0,H/h,0,0)
  c.globalAlpha=1
 }
 const night=dark(),mobile=w<700,u=Math.min(w,h),q=ease(p),v=1-q
 let mx=w*x,my=h*y
 if(response&&finger){
  const rect=zones[hero?1:0].el.getBoundingClientRect()
  mx=finger.clientX-rect.left;my=finger.clientY-rect.top
  if(!hero&&arrivalStart!==null){
   const scale=ringScale(performance.now())
   mx=mx/scale+w*(mobile?.67:.71)*(1-1/scale)
   my=my/scale+h*(mobile?.285:.42)*(1-1/scale)
  }
 }
 const r=mobile?106:171,px=(x-.5)*u*.07,py=(y-.5)*u*.05
 const cx=w*(mobile?.67:.71)+px+Math.sin(t*.37)*u*.032
 const cy=h*(mobile?.285:.42)+py+Math.cos(t*.45)*u*.037
 const rad=u*((mobile?.32:.33)+.014*Math.sin(t*.95))
 if(paintMode!==night){
  paintMode=night;paper=getComputedStyle(root).getPropertyValue('--paper').trim()
 }
 const atlas=glyphAtlas(mobile,night)
 if(gpu){if(!overlay)gpu.start(output.canvas,w,h,paper,atlas)}
 else{
  c.save()
  c.resetTransform()
  c.fillStyle=paper
  c.fillRect(0,0,c.canvas.width,c.canvas.height)
  c.restore()
 }
 if(!gpu)c.globalCompositeOperation='source-over'
 const glow=gpu?gpu.glow:(X,Y,W,H,a,col,rot=0)=>{c.globalAlpha=a;halo(c,X,Y,W,H,col,rot)}
 const blue=night?'#226dfaab':'#639fffb0',cyan=night?'#29bce697':'#80ebffb0',iris=night?'#584de184':'#9597ff96'
 const crest=X=>h*(mobile?.32:.43)+u*(.12*Math.sin(t*.49+X/w*2.1)-.54*(X/w-.4))+py
 let ax,ay
 const skyPass=hero&&!overlay
 if(skyPass){
  const tone=night?4:0
  // A wide wash across the top, with the brightest part clear of the name.
  ay=h*(.155+.04*Math.cos(.7*t))+py
  ax=w*((mobile?.755:.77)+.1*Math.sin(.52*t))+px
  // Carry the mobile wash to the top left, tapering diagonally below the header.
  const sky=silkTones[tone]+(night?'99':'ab')
  if(mobile)glow(w*.29,ay*.40,w*1.22,u*.65,.60,sky,.46)
  else glow(w*.41,ay+u*.025,w*.88,u*.52,.455,sky,.05)
  glow(w*(.09+.025*Math.sin(.52*t)),ay*.41,w*.43,u*.33,mobile?.12:.29,silkTones[tone+1]+(night?'95':'88'),-.07)
  glow(ax,ay,w*(mobile?.86:.83),u*(mobile?.92:.59),.91,silkTones[tone+1]+(night?'ca':'d1'),-.08)
  glow(ax-u*.16,ay+u*.07,w*.72,u*.37,.58,silkTones[tone+2]+(night?'ad':'c8'),-.13)
  glow(w*(.51+.15*Math.sin(t*.48)),ay,w*.49,u*.27,.72,silkTones[tone+3]+(night?'97':'b0'),-.07)
  // Keep the name on paper as the light moves, without clipping the upper right.
  if(!night&&gpu)gpu.glow(w*(mobile?.32:.16),h*.56,w*(mobile?.83:.63),h*(mobile?.40:1.04),.5,'#ffffff',0,6)
  else if(!night){
   c.save()
   c.globalAlpha=.5
   c.translate(w*(mobile?.32:.16),h*.56)
   c.scale(w*(mobile?.83:.63),h*(mobile?.40:1.04))
   const quiet=c.createRadialGradient(0,0,0,0,0,1)
   quiet.addColorStop(0,paper)
   quiet.addColorStop(.23,paper)
   quiet.addColorStop(.56,'rgba(255,255,255,.50)')
   quiet.addColorStop(1,'rgba(255,255,255,0)')
   c.fillStyle=quiet
   c.fillRect(-1,-1,2,2)
   c.restore()
  }
 }else if(!hero){
  if(v>.001){
   glow(w*.64,crest(w*.64),w*.92,u*.57,v*.65,blue,-.3)
   glow(w*.38,crest(w*.38)+.02*u,w*.63,u*.31,v*.54,cyan,-.4)
   for(let k=0;k<7;k++){
    const b=k/6,dy=(b-.5)*u*.38
    const hue=[iris,blue,cyan,blue,iris,cyan,blue][k]
    const peak=.52+.25*Math.sin(t*.68+b*6)
    const path=i=>crest(w*i/60)+dy*(.68+.24*Math.cos(i/16+t*.51))+u*.036*Math.sin(i/17+t*.71+b*5)
    if(gpu){gpu.ribbon(w,u,path,peak,hue,v,mobile);continue}
    const g=c.createLinearGradient(0,0,w,0)
    g.addColorStop(0,hue.slice(0,7)+'00');g.addColorStop(peak,hue);g.addColorStop(1,hue.slice(0,7)+'00')
    c.strokeStyle=g
    c.beginPath()
    for(let i=-1;i<=61;i++){
     const X=w*i/60
     c.lineTo(X,path(i))
    }
    for(let j=1;j<=9;j+=mobile?2:1){
     c.globalAlpha=v*(mobile?.17:.10);c.lineWidth=u*(.003+.016*j)
     c.stroke()
    }
   }
  }
  if(q>.001){
   glow(cx,cy,rad*2.04,rad*1.97,q*.43,night?'#226cb966':'#77c5ff62')
   const ice=night?'#247ddd60':'#65bdff68'
   const a=t*.49+q*1.7
   glow(cx+rad*.19*Math.cos(a),cy+rad*.19*Math.sin(a),rad*.92,rad*.76,q*.21,night?"#927cdb99":"#ad95e9ab",a*.5)
   for(let k=0;k<3;k++){
    let ang=a+k*2.095
    glow(cx+Math.cos(ang)*rad,cy+Math.sin(ang)*rad,rad*.83,rad*.43,q*.92,[blue,cyan,ice][k],ang+pi/2)
    if(gpu){gpu.arc(cx,cy,rad,ang,[blue,cyan,ice][k],q,mobile);continue}
    c.strokeStyle=[blue,cyan,ice][k]
    c.beginPath();c.arc(cx,cy,rad,ang-1.12,ang+1.12)
    for(let j=1;j<=16;j+=mobile?2:1){
     c.lineWidth=rad*(.002+j*j*.0016);c.globalAlpha=q*(.024+.12/j)
     c.stroke()
    }
   }
  }
 }
 if(!gpu)c.globalCompositeOperation='source-over'
 if(c!==output){
  output.save();output.resetTransform()
  output.drawImage(c.canvas,0,0,output.canvas.width,output.canvas.height)
  output.restore()
  c=output
 }
 const step=mobile?13:15,row=mobile?16:18,letters='010110Y0U101E01',flow=t*(hero?10:18),whole=Math.floor(flow/step),drift=flow-whole*step
 if(gpu)gpu.ink(night?'#b2e7ff':'#185aa9',1,1)
 const first=overlay?Math.max(-1,Math.floor((mx-r)/step)-1):-1
 const limit=overlay?Math.min(w/step+1,(mx+r)/step+1):w/step+1
 for(let i=first;i<limit;i++){
  let X=i*step+drift,f=X/w,base=hero?0:crest(X)
  // Use the moving wash as the centre of the ambient glyph field.
  // Keep the touch response outside this fade so the quieter edge stays interactive.
  const hx=skyPass?((X-ax)/(w*(mobile?.51:.49)))**2:0
  const hy=skyPass?ay-u*.055*Math.sin(t*.56+f*3):0
  const side=skyPass?ease((f-(mobile?.015:.055))/.46):1
  let shift=hero?0:v*.15*(base-crest(0))+q*row*Math.sin(t*.5+f*3)
  // Cull only fully offscreen glyphs, allowing for pointer displacement.
  const pad=response>.01?36:9
  // Skip columns where even peak glyph opacity is below the cutoff.
  const leftMist=skyPass?.21*(1-ease(f/.41)):0
  const local=response>.01&&Math.abs(X-mx)<r
  if(skyPass&&!local&&(side*Math.exp(-hx)+leftMist)*.415<(leftMist?.016:.046))continue
  const from=Math.max(-Math.ceil(u*.16/row),Math.ceil((-pad-shift)/row))
  const to=Math.min(h/row+Math.ceil(u*.16/row),(h+pad-shift)/row)
  const startRow=overlay?Math.max(from,Math.floor((my-r)/row)):from
  const endRow=overlay?Math.min(to,(my+r)/row):skyPass?Math.min(to,Math.max(hy+u*.36,local?my+r:0)/row):to
  for(let j=startRow;j<endRow;j++){
   const Y=j*row+shift,dx=X-mx,dy=Y-my,dist=response>.01?Math.sqrt(dx*dx+dy*dy):r
   const near=response>.01?clamp(1-dist/r)**2*response:0
   let fade
   if(overlay)fade=0
   else if(hero){
    fade=side*ease((Y/u+.035)/.14)*Math.exp(-(hx+((Y-hy)/(u*.235))**2))
    if(leftMist&&(((i-whole)*17+j*23)%5+5)%5<3)fade+=leftMist*Math.exp(-(((Y/u-.11)/.155)**2))
   }
   else{
    const dx=X-cx,dy=Y-cy
    fade=(v?v*Math.exp(-(((Y-base)/(u*.18))**2)):0)+(q?q*Math.exp(-(((Math.sqrt(dx*dx+dy*dy)-rad)/(u*.11))**2)):0)
   }
   if(fade*.415+near*.93<(leftMist?.016:.046))continue
   const seed=(i-whole)*79+j*409
   const strength=(fade*(.32+.095*Math.sin(seed+t*1.5))+near*.93)*(1-.92*(1-ease((f-.2)/.44))*ease((Y/h-.36)/.11)*(1-ease((Y/h-.58)/.13)))
   if(strength<(leftMist?.016:.046))continue
   const push=near*27/(dist+1)
   const alpha=Math.min(.95,strength)*(overlay||1)*(leftMist?ease((strength-.016)/.042):1)
   const symbol=letters[Math.abs(seed+Math.floor(t*(near>.22?10:.42)+f*3))%letters.length]
   if(gpu){gpu.glyph(atlas.chars.indexOf(symbol),X+dx*push,Y+dy*push,alpha);continue}
   c.globalAlpha=alpha
   c.drawImage(atlas.tile,32*atlas.chars.indexOf(symbol),0,32,32,X+dx*push-8,Y+dy*push-8,16,16)
  }
 }
 if(overlay)return
 if(gpu)gpu.flush()
 else c.globalAlpha=1
}
function transition({ctx:c,w,h},q,t,top){
 c.clearRect(0,0,w,h)
 if(q<=0||q>=1)return
 const mobile=w<700,night=dark(),time=reduce.matches?0:t
 // Use the actual amount of blog now on screen. Keep the last filament
 // inside the remaining visible part of the canvas as the seam rises.
 const shown=clamp(1-top/innerHeight)
 const fold=ease((shown-.14)/.54),fade=1-ease((shown-.74)/.25)
 const sweep=q*4.6+time*.62
 const spread=(.16+.84*ease(q/.32))*(1-fold)
 const center=.49+fold*(.51-.5*Math.min(1,Math.max(0,top)/h))
 const hair=ease((shown-.54)/.14)
 const palette=['#475aff','#3986ff','#04c6fa','#36e7c0','#ffcd61','#ff8198','#ac6bff','#475aff']
 // The last stop repeats the first so the moving spectrum loops without a cut.
 const stops=c.createLinearGradient(0,0,w,0),offset=(.98-.043*time-.32*q+1000)%1*7
 for(let i=0;i<=48;i++){
  const n=(i/48*5.8+offset)%7,k=Math.floor(n),f=n-k
  const rgb=[1,3,5].map(j=>{const a=parseInt(palette[k].slice(j,j+2),16),b=parseInt(palette[k+1].slice(j,j+2),16);return Math.round(a+(b-a)*f)})
  stops.addColorStop(i/48,'rgb('+rgb+')')
 }
 const N=mobile?44:74,points=[]
 for(let j=-12;j<=N+12;j++){
  const u=j/N,v=u*5.4-sweep
  const y=center+(.108*Math.sin(v)+.042*Math.sin(v*1.5+time*.41))*(1-fold)+.14*fold*(1-fold)*Math.sin(u*pi)**4
  const span=.302*spread*Math.cos(3.65*u-sweep*.67+.32)
  points.push([u*w,y*h,span*h,.058*h*spread*Math.sin(v+time*.24)])
 }
 function line(a,width,color,alpha){
  c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha;c.beginPath()
  for(let i=0;i<points.length;i++){
   const [X,Y,S,B]=points[i]
   c.lineTo(X,Y+a*S+B*(1-a*a))
  }
  c.stroke()
 }
 c.save()
 if(hair<1){
 for(let j=10;j>=1;j--)line(0,h*j*.042*(1-.73*fold),stops,(night?.052:.035)*(1-j*.083)*(1-hair))
 const count=mobile?56:84
 for(let i=0;i<=count;i++){
  const a=i/count*2-1
  line(a,h*.86/count*spread+1,stops,(.12+.27*(1-a*a))*(1-.8*fold)*(1-hair))
 }
 for(let i=0;i<=count;i++){
  const a=i/count*2-1
  line(a,.8+i%5*.13,stops,(.36+.31*Math.cos(6*a-time*1.3))*(1-.56*fold)*(1-hair))
 }
 for(let j=0;j<5;j++){
  const a=.92*Math.sin(time*.74+j*1.23+q*2)
  line(a,1.25,'#fff',.55*(1-fold)*(1-hair))
 }
 }
 if(hair>0&&fade>0){
  // The two glints meet once, then the line quietly disappears.
  const k=ease((shown-.59)/.27),shine=c.createLinearGradient(0,0,w,0)
  for(let j=0;j<=80;j++){
   const r=Math.abs(j/80-.5)-.5*(1-k)
   shine.addColorStop(j/80,'rgba(255,255,255,'+(.88*Math.exp(-r*r*580))+')')
  }
  line(0,9,stops,.065*hair*fade)
  line(0,4,stops,.11*hair*fade)
  line(0,1.6,stops,hair*fade)
  line(0,1.6,shine,hair*fade*(1-ease((shown-.84)/.11)))
 }
 c.restore()
}
let last=0,rain=0
// Only the second -> portfolio gesture owns this transient light.
let arrivalStart=null,ringFrame=null
// Scale the finished ring inside a viewport-sized surface. A transformed
// full-screen canvas can otherwise exceed the compositor's tile budget.
function ringScale(ms){
 const k=arrivalStart===null?0:(ms-arrivalStart)/1340
 return 1+1.55*ease((k-.04)/.62)**2
}
function paintRing(ms,redraw){
 const zone=zones[0]
 // In dark mode keep a single visible opaque canvas, including the handoff.
 const night=dark()
 const {el,ctx}=night?zones[1]:zone
 if(!el.width||!el.height)return
 // The extra full-size surface is needed only for the zoom and dissolve.
 if(useIntroGL&&arrivalStart===null&&p<=1){
  if(!gpuUnavailable&&!reduce.matches){
   try{
    introGPU??=makeIntroGPU()
    if(introGPU){
     current({...zone,ctx},phase,false,introGPU)
     zone.paintAt=ms
     return
    }
   }catch(error){console.warn('Opening renderer',error);releaseIntro()}
   gpuUnavailable=true
  }
  releaseIntro()
  current({...zone,ctx},phase)
  zone.paintAt=ms
  return
 }
 releaseIntro()
 if(!ringFrame||ringFrame.width!==el.width||ringFrame.height!==el.height){
  ringFrame=document.createElement('canvas')
  ringFrame.width=el.width;ringFrame.height=el.height
  redraw=true
 }
 if(redraw){
  const buffer=ringFrame.getContext('2d',openingContext)
  buffer.setTransform(ctx.getTransform())
  current({...zone,ctx:buffer},phase)
  zone.paintAt=ms
 }
 const scale=ringScale(ms)
 const mobile=innerWidth<700
 const w=el.width/scale,h=el.height/scale
 ctx.save()
 ctx.resetTransform()
 if(night && p>1.08){
  // Match the old two-layer dissolve against paper, within one frame.
  const remaining=1-ease((p-1.08)/.86)
  ctx.globalAlpha=remaining/(1+remaining)
  ctx.fillStyle=paper
  ctx.fillRect(0,0,el.width,el.height)
  ctx.globalAlpha=remaining*remaining
 }
 ctx.drawImage(ringFrame,(el.width-w)*(mobile?.67:.71),(el.height-h)*(mobile?.285:.42),w,h,0,0,el.width,el.height)
 ctx.restore()
}
function arrivalProgress(ms){
 const elapsed=ms-arrivalStart
 // Both themes preserve the crest timing and fade gradually below it.
 return elapsed>643.2
  ? .48+.52*clamp((elapsed-643.2)/(dark()?1150:1020))
  : elapsed/1340
}
function arrivalLight(ms){
 if(arrivalStart===null)return
 const k=arrivalProgress(ms)
 if(k>=1||reduce.matches||leaving||(!turning&&scene<2)){
  if(scene===2)pending=true
  ringFrame=null;washLayer=null
  silkBase=null;veilBuffer=null;arrivalStart=null;dirty=true
  return
 }
 if(introGPU||k<.19)return
 if(!veilBuffer){
  veilBuffer=document.createElement('canvas')
  veilBuffer.width=256;veilBuffer.height=160
 }
 const c=veilBuffer.getContext('2d',{...openingContext,alpha:true}),night=dark()
 const t=ease((k-.19)/.81)
 const alpha=ease((k-.19)/.26)*(1-ease((k-.48)/.52))
 const lens=.38+1.35*t
 // Start at the crest of the hero wash and travel down and left as it opens.
 const mobile=innerWidth<700
 const sweep=.89-(mobile?.46:.53)*t
 const slope=mobile?.24:.42
 const palette=night?silkTones.slice(5,8):silkTones.slice(1,4)
 c.resetTransform();c.globalAlpha=1;c.clearRect(0,0,256,160)
 const colors=palette.map(hex=>{
  const g=c.createLinearGradient(0,-1,0,1)
  for(const [pos,a] of [[0,'00'],[.27,'65'],[.44,'df'],[.5,'ff'],[.57,'b4'],[.72,'22'],[1,'00']])g.addColorStop(pos,hex+a)
  return g
 })
 for(let j=0;j<3;j++){
  for(let i=0;i<256;i++){
   const f=i/256,z=(f-sweep)/lens
   const bend=Math.sin(4*z+3.6*t+j*.48)+.31*Math.sin(8*z-3*t+j*.55)
   const edge=.07+(night?.83:.74)*t+slope*(f-sweep)+.075*bend+.055*z*z-.018*j
   const width=[.39,.22,.088][j]*lens
   c.setTransform(1,0,0,160*width,i,160*edge)
   c.globalAlpha=alpha*[.34,.32,.55][j]*Math.exp(-z*z*1.75)
   c.fillStyle=colors[j];c.fillRect(0,-1,1,2)
  }
 }
 c.resetTransform()
}
// Keep the light on the same opaque surface. Adding a transparent layer
// mid-dissolve can expose bright tiles. Cache the base between redraws.
let silkBase=null,veilBuffer=null
// In dark mode flatten the bottom fade into the opaque SDR frame. This
// avoids compositing a second, masked surface during the crossfade.
function finishSilk({ctx,el,w}){
 if(!dark())return
 ctx.save()
 ctx.resetTransform()
 const start=w<700?.48:.54, end=w<700?.86:.96
 const fade=ctx.createLinearGradient(0,el.height*start,0,el.height*end)
 fade.addColorStop(0,paper+'00')
 fade.addColorStop(1,paper)
 ctx.fillStyle=fade
 ctx.fillRect(0,0,el.width,el.height)
 ctx.restore()
}
function paintSilk(ms,redraw){
 const zone=zones[1],{el,ctx}=zone
 if(!veilBuffer){
  if(redraw){current(zone,phase,true);finishSilk(zone);zone.paintAt=ms}
  return
 }
 if(!silkBase||silkBase.width!==el.width||silkBase.height!==el.height){
  silkBase=document.createElement('canvas')
  silkBase.width=el.width;silkBase.height=el.height
  redraw=true
 }
 if(redraw){
  const buffer=silkBase.getContext('2d',openingContext)
  buffer.setTransform(ctx.getTransform())
  current({...zone,ctx:buffer},phase,true);zone.paintAt=ms
 }
 ctx.save();ctx.resetTransform()
 ctx.drawImage(silkBase,0,0)
 ctx.drawImage(veilBuffer,0,0,el.width,el.height)
 ctx.restore()
 finishSilk(zone)
}

function tick(ms){
 requestAnimationFrame(tick)
 if(resizePending){resizePending=false;size()}
 if(paintMode!==dark()){
  ringFrame=silkBase=null
  zones[0].paintAt=zones[1].paintAt=0
  dirty=true
 }
 if(turning)turning.move(ms)
 if(arrivalStart!==null)arrivalLight(ms)
 if(pending){pending=false;sync()}
 // Scroll changes the text on every RAF; avoid running both sets of
 // translucent strokes at 60/120Hz during the first turn.
 if(!introGPU&&turning&&scene>0&&scene<1&&!reduce.matches&&ms-last<28&&zones[0].paintAt&&paintMode===dark())return
 if(p>1.08&&p<3.2&&!zones[1].paintAt)dirty=true
 const quiet=reduce.matches
 const interactive=scene===2&&p<3&&impulse>.01
 // Keep DOM motion on every refresh. Never resubmit the opening twice per 60Hz frame.
 if(!quiet&&turning&&scene<2&&ms-last<15&&zones[0].paintAt)return
 const interval=interactive||turning||arrivalStart!==null?15:30
 if(veilBuffer&&!dirty&&!quiet&&ms-last<interval&&scene===2&&!document.hidden&&!dlg.open)paintSilk(ms,false)
 if(document.hidden||dlg.open||(!dirty&&p>3.2&&!(rain>0&&rain<1))||(!dirty&&(quiet||(rain<=0||rain>=1)&&ms-last<interval)))return
 const dt=Math.min(.055,(ms-last)/1000);last=ms
 if(!quiet){
  vx+=(75*(tx-x)-15*vx)*dt;vy+=(75*(ty-y)-15*vy)*dt;x+=vx*dt;y+=vy*dt
  impulse=touchActive?1:impulse*Math.exp(-dt*3);phase+=dt
  if(impulse<.01)finger=null
 }
 // A return visit to the hero may start without an opening surface.
 if(useIntroGL&&scene===2&&p<3&&!quiet&&!introGPU&&!gpuUnavailable){
  try{introGPU=makeIntroGPU()}catch{gpuUnavailable=true}
  if(!introGPU)gpuUnavailable=true
 }
 // Carry the WebKit surface through the dissolve, sweep and hero.
 // Keep the context idle offscreen so scrolling back does not switch renderers.
 if(introGPU&&(arrivalStart!==null||scene===2)){
  if(p<3&&!quiet){
   try{
    introGPU.arrive(ms)
    opening.style.visibility=p<1.96?'visible':'hidden'
    dirty=false
    return
   }catch(error){console.warn('Arrival renderer',error);gpuUnavailable=true}
  }
  if(p>=3&&!quiet){
   // Pause offscreen. The spectrum at the foot still needs its own tick.
   if(parked()){dirty=false;rain=0;return}
  }else releaseIntro()
 }
 // During the dissolve, alternate the two live backgrounds. Keep
 // text, compositing and scroll position on the display clock.
 const overlap=p>1.08&&p<1.94
 const first=!overlap||!zones[0].paintAt||zones[0].paintAt<=zones[1].paintAt
 const night=dark()
 const showHero=p>1.08&&p<3.2&&!introGPU
 const redrawHero=!overlap||!first||quiet||!zones[1].paintAt
 if(night&&showHero)paintSilk(ms,redrawHero||!veilBuffer)
 if(p<1.96){
  if(!night||p<1.94)paintRing(ms,first||quiet)
  opening.style.visibility="visible"
 }else opening.style.visibility="hidden"
 if(!night&&showHero)paintSilk(ms,redrawHero)
 if(!parked()&&(dirty||rain>0&&rain<1)){
  const height=zones[2].h
  const top=gate.getBoundingClientRect().top
  const progress=clamp((innerHeight-top+height)/(innerHeight+height))
  rain=progress;transition(zones[2],rain,phase,top)
 }
 if(parked())rain=0
 dirty=false
}
// The tide has a small, independent surface. Stop it outside the viewport.
function installHorizon(){
 const box=$('#contact'),wave=$('#tide-light'),name=$('#dot-name')
 const c=wave.getContext('2d'),dots=name.getContext('2d')
 if(!c||!dots)return
 let visible=false,raf=0,last=0,phase=0,aim=.65,focus=aim
 // Mixed shapes follow a short-lived pointer trail. Build the type mask
 // only when the size or font changes, never on a pointer event.
 let cells=[],step=0,active=false,px=0,py=0,markDirty=false,hover=0,lift=0
 function wordmark(){
  const w=name.clientWidth,h=name.clientHeight
  if(!w||!h)return
  const dpi=Math.min(devicePixelRatio,2)
  name.width=Math.round(w*dpi);name.height=Math.round(h*dpi)
  dots.setTransform(dpi,0,0,dpi,0,0)
  step=w/Math.round(w/Math.max(2.35,w/161))
  const mask=document.createElement('canvas')
  mask.width=w;mask.height=h
  const ink=mask.getContext('2d',{willReadFrequently:true})
  ink.font='900 100px DM, sans-serif'
  const text='Kang Junshu',m=ink.measureText(text),cap=m.actualBoundingBoxAscent||73
  ink.scale(w*.974/m.width,h*1.05/cap)
  ink.lineWidth=4.2;ink.lineJoin='round'
  ink.fillText(text,m.width*.013,cap*1.22)
  ink.strokeText(text,m.width*.013,cap*1.22)
  const pixels=ink.getImageData(0,0,w,h).data
  cells=[]
  for(let y=step*.5;y<h;y+=step)for(let x=step*.5;x<w;x+=step){
   if(pixels[4*(Math.floor(y)*w+Math.floor(x))+3]>127)continue
   const band=x/w+.06*Math.sin(x*.025+y*.041)+.024*Math.cos(x*.047-y*.062)
   cells.push({x,y,shape:band<.33?0:band<.66?1:2,charge:0})
  }
  paintName()
 }
 function paintName(){
  const radius=Math.min(155,name.clientWidth*.24)
  const night=dark(),base=night?'#89b7f17a':'#639de682'
  dots.clearRect(0,0,name.clientWidth,name.clientHeight)
  markDirty=active
  for(const cell of cells){
   const {x,y}=cell,dx=x-px,dy=y-py
   const force=active?ease(1-Math.sqrt(dx*dx+dy*dy)/radius):0
   const a=cell.charge=Math.max(force,cell.charge*.89)
   if(a>.01)markDirty=true
   const shape=(cell.shape+Math.floor(a*2.99))%3
   const r=step*(.36+.105*a)
   dots.fillStyle=a>.57?(night?'#a7d4f4':'#659bd4'):a>.23?(night?'#8db8eec7':'#78abe4ca'):a>.07?'#8cb9eda8':base
   if(shape===2){dots.fillRect(x-r,y-r,2*r,2*r);continue}
   dots.beginPath()
   if(shape===0){dots.moveTo(x,y-r);dots.lineTo(x+r,y+r);dots.lineTo(x-r,y+r)}
   else dots.arc(x,y,r,0,pi*2)
   dots.fill()
  }
 }
 function touchName(e){
  if(reduce.matches)return
  const rect=name.getBoundingClientRect()
  px=e.clientX-rect.left;py=e.clientY-rect.top
  active=markDirty=true
 }
 name.addEventListener('pointermove',touchName)
 name.addEventListener('pointerdown',touchName)
 for(const type of ['pointerleave','pointercancel','pointerup']){
  name.addEventListener(type,()=>{active=false})
 }
 function draw(){
  const w=wave.width,h=wave.height,t=phase
  c.resetTransform();c.clearRect(0,0,w,h)
  const colors=dark()?['#265abc','#235deb','#29bce6']:['#86baff','#438efe','#80ebff']
  for(let j=0;j<3;j++){
   const g=c.createLinearGradient(0,-1,0,1),color=colors[j]
   for(const [k,a] of [[0,'00'],[.31,'14'],[.48,'77'],[.53,'a0'],[.72,'44'],[1,'00']])g.addColorStop(k,color+a)
   c.globalAlpha=dark()?.57:.46
   c.fillStyle=g
   for(let i=0;i<w;i++){
    const x=i/w,d=x-focus
    const follow=Math.exp(-d*d*17)
    const crest=Math.sin(x*6+t+j*.65)+.55*Math.cos(13*x-t*.88+j)
    const silk=Math.sin(x*19+crest*1.9+t*.5+j*.74)
    const y=.845+.083*crest+.058*j-.11*follow+.038*silk-lift*follow*.19
    const span=.44+.12*Math.cos(x*9+t*.67+j*.6)+.065*silk+.14*lift*follow
    c.setTransform(1,0,0,h*span,i,y*h)
    c.fillRect(0,-1,1,2)
   }
  }
 }
 function loop(ms){
  raf=0
  if(!visible||document.hidden||reduce.matches)return
  if(ms-last>=32){
   phase+=Math.min(60,ms-last)*.00081;last=ms
   focus+=(aim-focus)*.17;lift+=(hover-lift)*.13
   draw()
   if(markDirty)paintName()
  }
  raf=requestAnimationFrame(loop)
 }
 function refresh(){
  if(!visible)return
  wave.width=Math.min(720,wave.clientWidth);wave.height=180
  wordmark();draw()
  if(!raf&&!reduce.matches)raf=requestAnimationFrame(loop)
 }
 function steer(e){
  const rect=wave.getBoundingClientRect()
  aim=clamp((e.clientX-rect.left)/rect.width)
  hover=1.25-.75*clamp((e.clientY-rect.top)/rect.height)
 }
 const tide=wave.parentElement
 tide.addEventListener('pointermove',steer)
 tide.addEventListener('pointerdown',steer)
 for(const type of ['pointerleave','pointerup','pointercancel']){
  tide.addEventListener(type,()=>{hover=0;aim=.65})
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(box)
 new ResizeObserver(refresh).observe(box)
 new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-mode']})
 reduce.addEventListener('change',refresh)
 document.addEventListener('visibilitychange',refresh)
 document.fonts.ready.then(refresh)
}
installHorizon()
function issue(){if(location.hash==='#print')$('#print').open=true; if(location.hash==='#research')$('#research details').open=true; if(location.hash==='#play')$('#play details').open=true}
issue();addEventListener('hashchange',issue)
size();if(scene<2)paintRing(performance.now(),true);else paintSilk(performance.now(),true);requestAnimationFrame(tick)

// Horizontal camera-shutter aperture carousel with ambient color-bleed glow (pure JS + RAF)
const reelStage=$('.reel-stage')
if(reelStage){
 const track=$('.reel-track',reelStage)
 all('.reel-card',track).forEach(el=>{const cl=el.cloneNode(true);cl.setAttribute('aria-hidden','true');track.append(cl)})
 const cards=all('.reel-card',reelStage)
 const count=cards.length
 const capBox=$('.reel-caption',reelStage.parentElement)
 const ambA=$('#reel-amb-a'),ambB=$('#reel-amb-b')
 let ambToggle=false
 let followFocus=false
 const cardImgs=cards.map(el=>el.querySelector('img'))
 let pos=0,target=0,vel=0,skewSmooth=0,dragging=false,locked=false,startX=0,startY=0,lastX=0,lastT=0,hovering=false,focused=false
 let activeIdx=-1,moved=false,cardW=480,step=360,driftAt=performance.now()
 let tiltRX=0,tiltRY=0,tiltTX=0,tiltTY=0
 const mod=(n,m)=>((n%m)+m)%m
 function measureReel(){
  const w=cards[0]?.offsetWidth||440
  painted=NaN;cardW=w
  const mob=innerWidth<700
  const gap=mob?16:28
  const outerScale=reduce.matches?0.88:0.84
  step=w*outerScale+gap+60
 }
 function updateCaption(idx){
  if(idx===activeIdx)return
  const first=activeIdx===-1
  activeIdx=idx
  const c=cards[idx]
  capBox.textContent=c.dataset.title
  if(ambA&&ambB&&cardImgs[idx]){
   ambToggle=!ambToggle
   const next=ambToggle?ambA:ambB,prev=ambToggle?ambB:ambA
   next.src=cardImgs[idx].getAttribute('src')
   next.classList.add('is-on');prev.classList.remove('is-on')
  }
  if(followFocus&&reelStage.contains(document.activeElement))c.focus({preventScroll:true})
  followFocus=false
  if(!first&&capBox&&!reduce.matches){
   capBox.animate?.([{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(.16,1,.3,1)'})
  }
  cards.forEach((el,i)=>{
   el.classList.toggle('is-active',i===idx)
   el.tabIndex=i===idx?0:-1
   if(i===idx)el.setAttribute('aria-current','true')
   else el.removeAttribute('aria-current')
  })
 }
 function snapTo(i){target=Math.round(i);driftAt=performance.now()}
 let inView=false,frame=0,previous=0,painted=NaN
 const observer=new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting
  if(inView&&!frame){previous=0;driftAt=performance.now();frame=requestAnimationFrame(renderReel)}
 },{rootMargin:'90px 0px'})
 function renderReel(ms){
  frame=0
  if(!inView)return
  frame=requestAnimationFrame(renderReel)
  const dt=previous?Math.min(48,ms-previous):16.67
  previous=ms
  const prevPos=pos
  if(!dragging){
   if(!reduce.matches&&!hovering&&!focused&&ms-driftAt>4600){target+=1;driftAt=ms}
   pos+=(target-pos)*(reduce.matches?1:1-Math.pow(.87,dt/16.67))
   if(Math.abs(target-pos)<0.0008)pos=target
  }
  tiltRX+=(tiltTX-tiltRX)*0.12
  tiltRY+=(tiltTY-tiltRY)*0.12
  const tiltMoving=Math.abs(tiltTX-tiltRX)>0.01||Math.abs(tiltTY-tiltRY)>0.01
  const stepVel=(pos-prevPos)*(16.67/Math.max(8,dt))*16
  if(!reduce.matches){
   if(Math.abs(stepVel)>0.03)skewSmooth=Math.max(-5.5,Math.min(5.5,-stepVel*4.2))
   else skewSmooth=Math.abs(skewSmooth)>0.02?skewSmooth*.84:0
  }else skewSmooth=0
  const skew=skewSmooth
  if(painted===pos&&!tiltMoving&&Math.abs(skew)<0.02)return
  painted=pos
  const mob=innerWidth<700
  const gap=mob?16:28
  const outerScale=reduce.matches?0.88:0.84
  const firstFocus=Math.exp(-1.9)
  const firstScale=outerScale+(1-outerScale)*firstFocus
  const visFirstW=cardW*firstScale
  const visOuterW=cardW*outerScale
  const firstStep=cardW*0.5+gap+visFirstW*0.5
  const secondStep=visFirstW*0.5+gap+visOuterW*0.5
  const outerStep=visOuterW+gap
  const isNight=dark()
  const half=count/2
  const centerIdx=mod(Math.round(pos),count)
  for(let i=0;i<count;i++){
   const d=mod(i-pos+half,count)-half
   const absD=Math.abs(d)
   const el=cards[i]
   if(absD>3.5){el.style.visibility='hidden';continue}
   el.style.visibility='visible'
   const sgn=Math.sign(d)
   const tx=sgn*(absD<=1?absD*firstStep:absD<=2?firstStep+(absD-1)*secondStep:firstStep+secondStep+(absD-2)*outerStep)
   const focus=Math.exp(-(absD*absD)*1.9)
   const scale=outerScale+(1-outerScale)*focus
   const op=Math.max(0.42,0.42+0.58*focus)
   const isCenter=i===centerIdx&&absD<0.35
   const tilt=isCenter&&!reduce.matches&&!dragging&&(Math.abs(tiltRX)>0.02||Math.abs(tiltRY)>0.02)
    ?` perspective(1200px) rotateY(${tiltRY.toFixed(2)}deg) rotateX(${tiltRX.toFixed(2)}deg)`:''
   el.style.transform=`translate(-50%,-50%) translate3d(${tx.toFixed(1)}px,0,0)${tilt} skewX(${skew.toFixed(2)}deg) scale(${scale.toFixed(3)})`
   el.style.opacity=op.toFixed(3)
   el.style.zIndex=String(Math.round(focus*100))
   const im=cardImgs[i]
   if(im){
    if(!reduce.matches){
     const px=-Math.max(-1.5,Math.min(1.5,d))*Math.min(14,cardW*0.032)
     im.style.transform=`translate3d(${px.toFixed(1)}px,0,0) scale(1.07)`
    }
    im.style.filter=absD<0.08?'none':(isNight
     ?`saturate(${(.30+.70*focus).toFixed(2)}) brightness(${(.56+.44*focus).toFixed(2)})`
     :`saturate(${(.45+.55*focus).toFixed(2)}) brightness(${(.86+.14*focus).toFixed(2)})`)
   }
  }
  updateCaption(centerIdx)
 }
 reelStage.addEventListener('dragstart',e=>e.preventDefault())
 reelStage.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return
  dragging=true;locked=false;moved=false
  tiltTX=0;tiltTY=0
  startX=lastX=e.clientX;startY=e.clientY;lastT=performance.now();vel=0
  driftAt=performance.now()
 })
 addEventListener('pointermove',e=>{
  if(hovering&&!dragging&&!reduce.matches&&e.pointerType==='mouse'){
   const r=reelStage.getBoundingClientRect()
   tiltTY=((e.clientX-r.left)/r.width-0.5)*9
   tiltTX=-((e.clientY-r.top)/r.height-0.5)*7
  }
  if(!dragging)return
  const dx=e.clientX-startX,dy=e.clientY-startY
  if(!locked){
   if(Math.abs(dx)<6&&Math.abs(dy)<6)return
   if(Math.abs(dy)>Math.abs(dx)){dragging=false;return}
   locked=true;reelStage.classList.add('dragging')
  }
  moved=true
  const now=performance.now(),dt=Math.max(1,now-lastT)
  const stepX=e.clientX-lastX
  pos-=stepX/step
  target=pos
  vel=-(stepX/step)/dt*16
  lastX=e.clientX;lastT=now;driftAt=now
 },{passive:true})
 const endDrag=()=>{
  if(!dragging)return
  dragging=false
  if(locked){
   locked=false;reelStage.classList.remove('dragging')
   target=Math.round(pos+vel*6)
   driftAt=performance.now()
  }
 }
 addEventListener('pointerup',endDrag)
 addEventListener('pointercancel',endDrag)
 reelStage.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)||Math.abs(e.deltaX)<2)return
  e.preventDefault()
  pos+=e.deltaX/step*0.8
  target=Math.round(pos+Math.sign(e.deltaX)*0.22)
  driftAt=performance.now()
 },{passive:false})
 reelStage.addEventListener('pointerenter',()=>hovering=true)
 reelStage.addEventListener('pointerleave',()=>{hovering=false;tiltTX=0;tiltTY=0})
 reelStage.parentElement.addEventListener('focusin',()=>focused=true)
 reelStage.parentElement.addEventListener('focusout',()=>focused=false)
 cards.forEach((el,i)=>el.addEventListener('click',e=>{
  if(moved&&e.detail){e.preventDefault();return}
  const half=count/2
  const d=mod(i-pos+half,count)-half
  if(Math.abs(d)>0.35){e.preventDefault();target=pos+d;driftAt=performance.now()}
 }))
 reelStage.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return
  e.preventDefault()
  followFocus=true
  snapTo(Math.round(target)+(e.key==='ArrowRight'?1:-1))
 })
 addEventListener('resize',measureReel)
 measureReel();observer.observe(reelStage)
}
})()
