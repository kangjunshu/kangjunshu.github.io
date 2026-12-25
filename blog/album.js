(()=>{
 const box=document.querySelector('#coast-album')
 if(!box)return
 const main=box.parentElement,nav=main.querySelector('.listing-nav'),list=main.querySelector('.post-list')
 const photo=box.querySelector('.scene-photo'),slides=[...photo.querySelectorAll('img')]
 const caption=photo.querySelector('span'),play=box.querySelector('.playback')
 const view=document.querySelector('#coast-view'),large=view.querySelector('img')
 const small=matchMedia('(max-width:768px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let index=0,running=!reduce.matches,visible=false,timer
 function place(){
  main.insertBefore(box,small.matches?list:nav)
  const card=list.querySelector('.post-card')
  if(card)box.style.setProperty('--album-radius',getComputedStyle(card).borderRadius)
 }
 place()
 small.addEventListener('change',place)
 function clock(){
  clearTimeout(timer)
  play.setAttribute('aria-label',running?'暂停轮播':'继续轮播')
  play.querySelector('path').setAttribute('d',running?'M9 6v12M15 6v12':'M8 5l11 7-11 7Z')
  if(running&&visible&&!document.hidden&&!view.open)timer=setTimeout(()=>step(1),6800)
 }
 function step(by){
  const old=slides[index]
  do {
   index=(index+by+slides.length)%slides.length
  } while(by && index!==slides.indexOf(old) && slides[index].complete && !slides[index].naturalWidth)
  const img=slides[index]
  if(img!==old){
   slides.forEach(x=>{
    x.getAnimations().forEach(a=>a.cancel())
    x.classList.toggle('previous',x===old)
    x.classList.toggle('current',x===img)
   })
   if(!reduce.matches && !view.open){
    img.animate([{opacity:0,transform:'scale(1.035)'},{opacity:1,offset:.68},{opacity:1,transform:'scale(1)'}],{duration:1120,easing:'cubic-bezier(.25,.55,.25,1)'})
    caption.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{delay:240,duration:440,fill:'backwards'})
   }
  }
  caption.textContent=img.dataset.line
  photo.setAttribute('aria-label','放大图片，'+img.alt)
  if(view.open){
   large.src=img.src;large.alt=img.alt
   view.querySelector('span').textContent=caption.textContent
  }
  clock()
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;clock()}).observe(box)
 document.addEventListener('visibilitychange',clock)
 reduce.addEventListener('change',()=>{running=!reduce.matches;clock()})
 play.onclick=()=>{running=!running;clock()}
 photo.onclick=()=>{view.showModal();step(0)}
 view.querySelector('.leave').onclick=()=>view.close()
 view.onclick=e=>{if(e.target===view)view.close()}
 view.onclose=clock
 view.querySelector('.prev').onclick=()=>step(-1)
 view.querySelector('.next').onclick=()=>step(1)
 for(const target of [box,view]){
  target.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  }
  let start
  target.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  target.addEventListener('touchend',e=>{
   if(!start)return
   const dx=start.clientX-e.changedTouches[0].clientX,dy=start.clientY-e.changedTouches[0].clientY
   start=null
   if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)*1.4){
    if(e.cancelable)e.preventDefault()
    step(dx>0?1:-1)
   }
  },{passive:false})
 }
 step(0)
})()
