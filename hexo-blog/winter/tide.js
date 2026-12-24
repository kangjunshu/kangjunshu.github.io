(()=>{
const root=document.getElementById('tide'),q=s=>root.querySelector(s)||document.getElementById('songplay').querySelector(s)
const play=q('#listen'),box=q('#screen'),film=q('#movie'),change=q('#switchfilm')
let source=0
function show(){
 const links=[['https://player.bilibili.com/player.html?bvid=BV1Km4y1h7pX&page=1&autoplay=0','https://www.bilibili.com/video/BV1Km4y1h7pX/'],['https://www.youtube-nocookie.com/embed/Sr32tfyAXrU','https://www.youtube.com/watch?v=Sr32tfyAXrU']]
 const frame=document.createElement('iframe')
 frame.title='周深 · 浮游 MV';frame.allowFullscreen=true;frame.allow='encrypted-media; picture-in-picture';frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.src=links[source][0];film.replaceChildren(frame);q('#openfilm').href=links[source][1]
 change.textContent=source?'切换至哔哩哔哩':'切换至优酷官方频道'
}
change.onclick=()=>{source=1-source;show()}
play.onclick=()=>{
 box.hidden=!box.hidden;play.setAttribute('aria-expanded',String(!box.hidden))
 play.textContent=box.hidden?'▶　播放《浮游》':'收起并停止播放'
 if(box.hidden)film.replaceChildren();else show()
}
const c=q('canvas'),g=c.getContext('2d'),dial=q('input'),stop=q('.still')
let W,H,t=0,last=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,visible=true,frame=0,x=.73,y=.34,rings=[]
const dots=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28])
const mix=(a,b,f)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')+')'
function glow(px,py,r,color){
 let h=g.createRadialGradient(px,py,0,px,py,r)
 h.addColorStop(0,color);h.addColorStop(1,'transparent');g.fillStyle=h;g.fillRect(px-r,py-r,2*r,2*r)
}
function draw(){
 const p=dial.value/100,k=Math.abs(p*2-1),eve=p<.5,water=.586*H,mx=W*(.74+.09*(p-.5)),my=water-H*(.075+.28*Math.sin(p*Math.PI))
 const grad=g.createLinearGradient(0,0,0,H)
 grad.addColorStop(0,mix([4,13,39],eve?[52,45,94]:[32,81,136],k))
 grad.addColorStop(.4,mix([17,55,100],eve?[166,87,112]:[91,156,191],k))
 grad.addColorStop(.585,mix([62,143,170],eve?[255,167,105]:[255,212,161],k))
 grad.addColorStop(.59,'#1c536e');grad.addColorStop(1,'#03132c')
 g.fillStyle=grad;g.fillRect(0,0,W,H)
 glow(W*x,H*y,125,'rgba(61,202,241,.18)')
 for(const [a,b,d,z] of dots){
  const px=a*W+8*Math.sin(t*.24+z),py=(b*H-t*(1+4*d)%H+H)%H
  g.globalAlpha=(.5+.45*Math.cos(t*1.5+z))*(1-k*.68)
  g.fillStyle=d>.8?'#ffeead':'#ddffff';g.beginPath();g.arc(px,py,.35+d*d*1.3,0,7);g.fill()
  if(d>.86)glow(px,py,7,'#b2f8ff8a')
 }
 g.globalAlpha=1
 glow(mx,my,112,'#9fe9ff99');glow(mx,my,54,'#fff6c888')
 g.fillStyle='#fff6d9';g.beginPath();g.arc(mx,my,Math.min(W*.065,30),0,7);g.fill()
 for(let j=0;j<3;j++){
  g.beginPath();g.moveTo(0,water)
  for(let u=0;u<=W+3;u+=3){
   const a=u/W,h=(.2+Math.abs(a-.73))*(24-6*j)*(1.4+Math.sin(a*12+j*3)+.33*Math.cos(a*42+j)+.13*Math.sin(a*117))
   g.lineTo(u,water-h)
  }
  g.lineTo(W,water);g.fillStyle=['#25466e88','#173756ae','#0c2e49'][j];g.fill()
 }
 for(let j=0;j<95;j++){
  const v=j/94,py=water+v*v*(H-water)
  const cx=mx+Math.sin(j*63+t*1.3)*(3+v*19)
  g.fillStyle='rgba(205,244,255,'+(.08+.4*(1-v)*(.5+.5*Math.sin(j*76+t*2)))+')'
  const r=(4+v*50)*(.65+.4*Math.cos(j*11+t))
  g.fillRect(cx-r,py,r*2,.6+v*1.5)
  g.fillStyle='#bbeeff20'
  for(let m=1;m<=5;m++)g.fillRect(((j*173+m*91+Math.sin(j+t)*6)%W),py,6+v*29,.8)
 }
 for(const [a,b,born] of rings){
  const age=t-born
  if(age>=2)continue
  g.strokeStyle='rgba(206,245,255,'+(.68-age*.34)+')'
  g.beginPath();g.ellipse(a*W,b*H,3+age*61,1+age*16,0,0,7);g.stroke()
 }
}
function loop(now){
 frame=0
 if(!visible||paused||document.hidden)return
 if(now-last>32){t+=Math.min(.06,(now-last)/1000);last=now;draw()}
 frame=requestAnimationFrame(loop)
}
function refresh(){draw();if(!frame&&!paused&&visible)frame=requestAnimationFrame(loop)}
new ResizeObserver(()=>{const d=Math.min(devicePixelRatio,2);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);refresh()}).observe(c)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&W)refresh()}).observe(c)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&W)refresh()})
function state(){stop.textContent=paused?'▷':'Ⅱ';stop.setAttribute('aria-label',paused?'继续画面':'暂停画面')}
state();stop.onclick=()=>{paused=!paused;state();refresh()}
q('.sky').onpointermove=e=>{const b=c.getBoundingClientRect();x=(e.clientX-b.left)/W;y=(e.clientY-b.top)/H;if(paused)draw()}
q('.sky').onclick=e=>{if(e.target.closest('button,input,label'))return;const b=c.getBoundingClientRect();rings.push([(e.clientX-b.left)/W,Math.max(.62,(e.clientY-b.top)/H),t]);rings=rings.slice(-6);refresh()}
dial.oninput=()=>{dial.setAttribute('aria-valuetext',dial.value<30?'暮色':dial.value>70?'天明':'良夜');refresh()}
const choices=root.querySelectorAll('.readline button')
choices.forEach((btn,i)=>btn.onclick=()=>{
 choices.forEach((a,j)=>{a.setAttribute('aria-pressed',String(i===j));root.querySelectorAll('em')[j].classList.toggle('lit',i===j)})
 q('#echo').textContent=i?'把「已」念清楚一点。原来，等的那个晚上就是今晚。':'把「远」慢慢送出去。停一拍，等海面静下来。'
 dial.value=i?53:12;dial.oninput()
})
})()
