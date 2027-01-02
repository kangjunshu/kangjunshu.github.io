// Shared by the home shelf, selected works and studio. No page-wide dialog styles.
(() => {
 const root=document.querySelector('yuye-editions')
 if(!root)return
 const cdn=new URL('/folio/',location.origin)
 const art=id=>new URL(id+'.webp',cdn).href
 const knownAR={
  1456:1.78,1380:0.46,3324:0.46,
  new5:1.46,may8:0.707,autumn2:0.707,press1:0.707,film10:0.71,
  mark:4.62,wall:1.0,pressmark:1.0,
  home:1.78,blog:1.78,campus:1.78,press:1.78
 }
 const books={
  'Films':[
   ['On Scene',"Beihai Art · Journalists' Day",'../media/film-01','https://www.douyin.com/video/7704967754818647801'],
   ['Chasing Light','Zhumadian No. 3 · 2026','../media/film-02','https://www.douyin.com/video/7643778874521931043'],
   ['Seeking','Zhumadian No. 3 · 2025','../media/film-03','https://www.douyin.com/video/7507226054604360995'],
   ['Toward the Light','Check-in Day','../media/film-04','https://www.douyin.com/video/7666091699336236338'],
   ['Toward the Light','First Homeroom','../media/film-05','https://www.douyin.com/video/7677157239023891131'],
   ['Toward the Light','Aerial Film','../media/film-06','https://www.douyin.com/video/7681310667651898033']
  ],
  'Posters':[
   ['Autumn Equinox','Beihai Art · Solar Term',1456],
   ['Moonrise Over the Sea','Beihai Art · Mid-Autumn',1380,1381,1288,1399],
   ['Light Snow','Bagui Education × Beihai Art',3324]
  ],
  'Editorial':[
   // Use printed folio numbers, not the asset suffixes. May lacks pp. 8–9.
   ['Chunchao Press · No. 332','May 2024 · 10 Pages',...[8,7,9,4,6,2,1,3,10,5].map(n=>'may'+n)],
   ['Chunchao Press · No. 331','Mar 2024 · 16 Pages',...[1,2,3,4,5,6,7,8,9,10,11,12,16,15,13,14].map(n=>'press'+n)],
   ['Chunchao Press · Oct 2023','Campus Paper · 16 Pages',...[2,3,6,7,8,5,4,1,10,11,14,15,16,13,12,9].map(n=>'autumn'+n)],
   ['Dreams as Steeds','New Year Gala · 2026','new5','new1','new2','new3','new4','new6'],
   ['Admissions Film','Script Excerpt · 2026','film10','film12','film2','film6']
  ],
  'Identity':[
   ['Chunchao Press','Masthead','mark'],
   ['No. 10 Campus Wall','Avatar Mark','wall'],
   ['BY PRESS','Press Corps Handbook','pressmark']
  ],
  'Web':[
   ['YUYE','Personal Homepage','home','/en/#portfolio'],
   ['Blog','Essays & Notes','blog','/blog/'],
   ['Campus Network','Community Ops','campus','/campus.html'],
   ['Press Corps Handbook','Filming & Editing Guide','press','https://kangjunshu.github.io/by-press-handbook/']
  ]
 }
 const compact=root.hasAttribute('compact'),stage=root.hasAttribute('stage')
 const homeShelf=compact&&document.documentElement.classList.contains('home')
 if(homeShelf)root.setAttribute('data-home','')
 if(compact)books['Films'].forEach((item,i)=>{if(i>=3)item[0]+=' · '+['Ⅰ','Ⅱ','Ⅲ'][i-3]})
 if(stage)books['Posters'].unshift(books['Posters'].splice(1,1)[0])
 if(!compact)delete books['Films']

 const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
 const syncHostMode=()=>{root.dataset.mode=document.documentElement.dataset.mode==='dark'?'dark':'light'}
 syncHostMode()
 new MutationObserver(syncHostMode).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']})
 const el=root.attachShadow({mode:'open'})
 el.innerHTML=`<style>
 :host{
  display:block;
  --line2:color-mix(in srgb,var(--ink) 9%,transparent);
  --mat:color-mix(in srgb,var(--ink) 3.4%,transparent);
  --mat-hover:color-mix(in srgb,var(--ink) 5%,transparent);
  --blue:hsl(207 90% 54%);
  --aqua:hsl(192 98% 55%);
  color:var(--ink);
  font:370 14.5px/1.48 "Mona Sans","Geist",-apple-system,BlinkMacSystemFont,sans-serif;
 }
 *{box-sizing:border-box}
 button,a,summary{color:inherit;font:inherit;cursor:pointer;text-decoration:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
 button{padding:0;background:none;border:none}
 :is(button,a,summary):focus-visible{outline:2px solid var(--blue);outline-offset:2px}
 [hidden]{display:none!important}

 /* === Static Always-Open Shelf (compact homepage) & Collapsible Drawer (selected.html) === */
 details,.shelf{
  background:var(--surface,color-mix(in srgb,var(--paper) 62%,var(--soft)));
  border:1px solid var(--line2);
  border-radius:16px;
  padding:0 22px;
 }
 .shelf{padding:24px 22px 24px}
 .shelf .row{padding-bottom:0}
 .shelf-head{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  margin:0 0 14px;
 }
 .shelf-title{
  display:inline-flex;align-items:center;gap:9px;
  font-weight:400;font-size:16.5px;line-height:1.4;color:var(--ink);
  text-shadow:var(--label-ink,none);
 }
 .shelf-title svg{width:18px;height:18px;color:var(--muted);flex:none}
 summary{
  list-style:none;display:flex;align-items:center;justify-content:space-between;
  min-height:66px;font-weight:400;font-size:17px;
  text-shadow:var(--label-ink,none);
 }
 summary::-webkit-details-marker{display:none}
 summary::after{
  content:"";width:7px;height:7px;transform:rotate(45deg);
  border:solid var(--muted);border-width:0 1.4px 1.4px 0;
  margin-right:5px;transition:transform .3s cubic-bezier(.22,1,.36,1);
 }
 details[open] summary::after{transform:rotate(225deg)}

 .toolbar{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  margin:0 0 16px;
 }
 .tabs{
  position:relative;display:inline-flex;align-items:center;gap:2px;
  padding:3px;border-radius:999px;margin-left:-3px;
  background:color-mix(in srgb,var(--ink) 4.2%,transparent);
 }
 .tab-pill{
  position:absolute;top:3px;left:0;height:calc(100% - 6px);width:0;
  border-radius:999px;pointer-events:none;z-index:0;
  background:var(--paper);
  box-shadow:0 1px 4px rgba(15,28,46,.08),0 0 0 .5px color-mix(in srgb,var(--ink) 7%,transparent);
  transition:transform .34s cubic-bezier(.22,1,.36,1),width .34s cubic-bezier(.22,1,.36,1);
 }
 :host([data-mode="dark"]) .tabs{background:rgba(255,255,255,.065)}
 :host([data-mode="dark"]) .tab-pill{
  background:rgba(255,255,255,.14);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 2px 10px rgba(0,0,0,.3);
 }
 .tabs button{
  position:relative;z-index:1;
  font-size:13px;line-height:1;padding:7px 13px;border-radius:999px;
  color:var(--muted);white-space:nowrap;transition:color .24s ease;
 }
 .tabs button:hover{color:var(--ink)}
 .tabs button[aria-pressed=true]{color:var(--ink)}
 .more{
  display:inline-flex;align-items:center;gap:4px;
  font-size:13px;color:var(--muted);white-space:nowrap;
  padding:6px 4px;transition:color .22s ease;
 }
 .more:hover{color:var(--ink)}
 .more svg{width:13px;height:13px;opacity:.75;transition:transform .25s ease}
 .more:hover svg{transform:translate(1px,-1px);opacity:1}

 .row{
  display:grid;gap:14px;grid-template-columns:repeat(3,minmax(0,1fr));
  padding:0 0 24px;
 }
 .row[data-kind="Posters"]{grid-template-columns:1.48fr 1fr 1fr}
 .row[data-kind="Editorial"]{grid-template-columns:1fr 1.32fr 1fr}
 .row[data-kind="Identity"]{grid-template-columns:1.38fr 1fr 1fr}
 .row[data-kind="Web"]{grid-template-columns:repeat(4,minmax(0,1fr))}
 .item{text-align:left;min-width:0;display:block}
 figure{
  position:relative;display:grid;place-items:center;margin:0;
  background:var(--mat);border:0;border-radius:14px;
  height:clamp(190px,21vw,248px);
  overflow:hidden;isolation:isolate;
  transition:background .35s ease;
 }
 :host([compact]) figure{height:clamp(168px,18.5vw,214px)}
 figure::before{
  content:"";position:absolute;inset:-24%;z-index:0;pointer-events:none;
  background-image:var(--art);background-position:center;background-size:cover;
  filter:blur(30px) saturate(1.25);opacity:.11;
  -webkit-mask-image:radial-gradient(closest-side circle,#000 0%,transparent 100%);
  mask-image:radial-gradient(closest-side circle,#000 0%,transparent 100%);
  transition:opacity .45s ease;
 }
 :host([data-mode="dark"]) figure{background:rgba(255,255,255,.045)}
 :host([data-mode="dark"]) figure::before{opacity:.19}
 .item:hover figure{background:var(--mat-hover)}
 .item:hover figure::before{opacity:.18}
 :host([data-mode="dark"]) .item:hover figure{background:rgba(255,255,255,.065)}
 :host([data-mode="dark"]) .item:hover figure::before{opacity:.26}

 :host([data-home]:not([data-mode="dark"])) figure::before{
  opacity:.26;filter:blur(30px) saturate(1.4);
  -webkit-mask-image:radial-gradient(closest-side,#000 8%,transparent 95%);
  mask-image:radial-gradient(closest-side,#000 8%,transparent 95%);
 }
 :host([data-home]:not([data-mode="dark"])) .item:is(:hover,:focus-visible) figure::before{opacity:.34}
 :host([data-home]) .shelf-title{font-weight:var(--shelf-label,400)}
 :host([data-home]) .item b{font-weight:var(--work-title,400)}
 :host([data-home]) figure img.leaf{
  z-index:0;max-height:78%;max-width:79%;transform:translateX(8%) rotate(5deg);opacity:.76
 }
 @media(hover:hover) and (prefers-reduced-motion:no-preference){
  :host([data-home]) .item:hover figure img.leaf{transform:translateX(15%) rotate(9deg)}
 }
 figure img{
  position:absolute;inset:0;margin:auto;z-index:1;
  max-width:84%;max-height:82%;width:auto;height:auto;
  object-fit:contain;border-radius:6px;
  box-shadow:0 10px 24px -8px rgba(15,28,46,.18),0 2px 6px rgba(15,28,46,.07);
  transition:transform .48s cubic-bezier(.22,1,.36,1),box-shadow .4s ease;
 }
 :host([data-home]) .moon-stack img{max-width:61%;max-height:76%;border-radius:3px;transform:rotate(-2deg);z-index:4}
 :host([data-home]) .moon-stack .layer-0{z-index:3;transform:translate(18%,2%) rotate(8deg)}
 :host([data-home]) .moon-stack .layer-1{z-index:2;transform:translate(-19%,1%) rotate(-10deg)}
 :host([data-home]) .moon-stack .layer-2{z-index:1;transform:translate(30%,3%) rotate(14deg)}
 @media(hover:hover) and (prefers-reduced-motion:no-preference){
  :host([data-home]) .item:hover .moon-stack img:not(.sheet){transform:translateY(-4px)}
  :host([data-home]) .item:hover .moon-stack .layer-1{transform:translate(-27%,1%) rotate(-14deg)}
  :host([data-home]) .item:hover .moon-stack .layer-2{transform:translate(37%,3%) rotate(17deg)}
 }
 .row[data-kind="Identity"] figure img{
  max-width:78%;max-height:58%;border-radius:8px;
  box-shadow:none;filter:drop-shadow(0 6px 14px rgba(15,28,46,.12));
 }
 :host([data-mode="dark"]) .row[data-kind="Identity"] figure img{
  filter:drop-shadow(0 8px 18px rgba(0,0,0,.45));
 }
 .row[data-kind="Web"] figure img{max-width:88%;max-height:82%;border-radius:8px}
 .item:hover figure img{
  transform:translateY(-4px) scale(1.02);
  box-shadow:0 16px 32px -10px rgba(15,28,46,.24),0 4px 10px rgba(15,28,46,.09);
 }
 .row[data-kind="Identity"] .item:hover figure img{box-shadow:none}
 .play-badge{
  position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);
  z-index:2;pointer-events:none;width:34px;height:34px;border-radius:50%;
  display:grid;place-items:center;
  border:1px solid rgba(255,255,255,.58);
  background:linear-gradient(140deg,rgba(255,255,255,.38),rgba(255,255,255,.14));
  box-shadow:inset 0 1px 3px rgba(255,255,255,.45),0 4px 12px rgba(0,0,0,.16);
  backdrop-filter:blur(8px) saturate(130%);-webkit-backdrop-filter:blur(8px) saturate(130%);
  opacity:.9;transition:transform .32s cubic-bezier(.22,1,.36,1),opacity .25s ease;
 }
 .play-badge::after{
  content:"";width:32%;height:36%;margin-left:2px;background:#fff;
  clip-path:polygon(12% 0,100% 50%,12% 100%);
 }
 .item.video:hover .play-badge{
  transform:translate(-50%,calc(-50% - 4px)) scale(1.06);opacity:1;
 }
 @media(min-width:701px){
  .row[data-kind="Films"]{
   display:flex;overflow-x:auto;gap:14px;scrollbar-width:none;
   scroll-snap-type:x proximity;cursor:grab;
  }
  .row[data-kind="Films"].is-dragging{
   cursor:grabbing;user-select:none;scroll-snap-type:none;
  }
  .row[data-kind="Films"]::-webkit-scrollbar{display:none}
  .row[data-kind="Films"] .item{flex:0 0 calc((100% - 28px)/3.16);scroll-snap-align:start}
  .row[data-kind="Films"] figure img{max-width:86%;max-height:82%;border-radius:7px}
  .row[data-kind="Films"] :is(b,small){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .row[data-kind="Films"].at-start:not(.at-end){
   -webkit-mask-image:linear-gradient(90deg,#000 0%,#000 92%,transparent 100%);
   mask-image:linear-gradient(90deg,#000 0%,#000 92%,transparent 100%);
  }
  .row[data-kind="Films"]:not(.at-start):not(.at-end){
   -webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 4%,#000 94%,transparent 100%);
   mask-image:linear-gradient(90deg,transparent 0%,#000 4%,#000 94%,transparent 100%);
  }
  .row[data-kind="Films"]:not(.at-start).at-end{
   -webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 6%,#000 100%);
   mask-image:linear-gradient(90deg,transparent 0%,#000 6%,#000 100%);
  }
 }
 @media(min-width:1600px){
  .row[data-kind="Films"] .item{flex:0 0 calc((100% - 42px)/4.18)}
 }
 b,small{display:block;font-weight:400}
 b{margin:11px 2px 2px;font-size:14.5px;color:var(--ink)}
 small{color:var(--muted);font-size:12px;margin:0 2px}

 @media(max-width:700px){
  details{padding:0 15px}
  .shelf{padding:20px 17px 20px;border-radius:14px}
  .shelf .row,.shelf .row[data-kind]{padding-bottom:0}
  .shelf-head{margin-bottom:12px}
  .shelf-title{font-size:15.5px}
  summary{min-height:58px;font-size:15.5px}
  .toolbar{gap:8px;margin-bottom:14px}
  .tabs{max-width:100%;overflow-x:auto;scrollbar-width:none;margin-left:-3px}
  .tabs::-webkit-scrollbar{display:none}
  .tabs button{font-size:12.5px;padding:6px 10px}
  .more{font-size:12px}
  .more span{display:none}
  .row,.row[data-kind]{
   display:flex;overflow-x:auto;gap:12px;
   margin:0 -17px;padding:0 17px 18px;
   scroll-padding-inline:17px;scroll-snap-type:x mandatory;
   scrollbar-width:none;
   -webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 5%,#000 95%,transparent 100%);
   mask-image:linear-gradient(90deg,transparent 0%,#000 5%,#000 95%,transparent 100%);
  }
  .row::-webkit-scrollbar{display:none}
  .item{flex:0 0 66%;scroll-snap-align:start}
  figure,:host([compact]) figure{height:168px}
  b{font-size:14px;margin-top:9px}
  small{font-size:11.5px}
 }

 /* === Studio Full-Height Stage Mode === */
 :host([stage]) .tabs-wrap{
  width:var(--col);margin:-72px auto 26px;height:40px;
  display:flex;justify-content:flex-end;align-items:center;
  position:relative;z-index:8;
 }
 :host([stage]) .tabs{
  padding:4px;border-radius:999px;gap:2px;
  backdrop-filter:blur(18px) saturate(1.45);
  -webkit-backdrop-filter:blur(18px) saturate(1.45);
  background:color-mix(in srgb,var(--surface,#131720) 62%,transparent);
  box-shadow:
   inset 0 0 0 .75px rgba(255,255,255,.18),
   inset 1.5px 1.5px 1px -1px rgba(255,255,255,.42),
   inset -1.5px -1.5px 1px -1px rgba(56,152,255,.26),
   0 8px 24px rgba(0,0,0,.22);
 }
 :host([stage][data-mode="light"]) .tabs{
  background:rgba(246,247,249,.88);
  box-shadow:inset 0 0 0 1px rgba(17,22,29,.07),0 2px 10px -4px rgba(15,28,46,.07);
 }
 :host([stage]) .tab-pill{
  top:4px;height:calc(100% - 8px);
  background:color-mix(in srgb,var(--ink) 12%,transparent);
  box-shadow:
   inset 0 0 0 .75px color-mix(in srgb,var(--ink) 16%,transparent),
   inset 0 1px 0 rgba(255,255,255,.32),
   0 0 12px color-mix(in srgb,var(--blue) 18%,transparent);
 }
 :host([stage][data-mode="light"]) .tab-pill{
  background:#fff;
  box-shadow:0 1px 4px rgba(15,28,46,.09),0 0 0 .5px rgba(17,22,29,.06);
 }
 :host([stage]) .tabs button{padding:7px 14px;font-size:13.5px}

 .show{position:relative;isolation:isolate;width:100%}
 .wash{
  position:absolute;inset:-14% 0;z-index:-1;overflow:hidden;pointer-events:none;
  -webkit-mask-image:radial-gradient(ellipse 68% 62% at 50% 50%,#000 0%,transparent 76%);
  mask-image:radial-gradient(ellipse 68% 62% at 50% 50%,#000 0%,transparent 76%);
 }
 .wash img{
  position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  filter:blur(76px) saturate(1.45);opacity:0;
  transition:opacity .72s cubic-bezier(.22,1,.36,1);
 }
 .wash img.active{opacity:.34}
 :host([data-mode="light"]) .wash img.active{opacity:.12}
 .stage-floor{
  position:absolute;left:50%;bottom:88px;width:min(620px,78vw);height:110px;
  transform:translateX(-50%);z-index:-1;pointer-events:none;
  background:radial-gradient(ellipse 50% 50% at 50% 50%,color-mix(in srgb,var(--ink) 8%,transparent),color-mix(in srgb,var(--blue) 6%,transparent) 45%,transparent 74%);
 }
 :host([data-mode="light"]) .stage-floor{opacity:.42}

 .stage-viewport{
  position:relative;width:100%;height:clamp(340px,52svh,510px);
  overflow-x:clip;overflow-y:visible;perspective:1400px;perspective-origin:50% 50%;
  cursor:grab;user-select:none;-webkit-user-select:none;touch-action:pan-y;
 }
 .stage-viewport.is-dragging{cursor:grabbing}
 .stage-track{position:relative;width:100%;height:100%;transform-style:preserve-3d}
 .stage-item{
  position:absolute;top:50%;left:50%;
  display:grid;place-items:center;padding:0;margin:0;
  transform-origin:center center;will-change:transform,opacity,filter;
  border:0;background:none;border-radius:14px;
  transition:filter .32s ease;
 }
 .stage-item:not(.active){cursor:pointer}
 .stage-item:not(.active):hover{filter:brightness(.94) blur(.2px)!important}
 .stage-item .frame{
  position:relative;width:100%;height:100%;border-radius:14px;overflow:hidden;
  display:grid;place-items:center;
  box-shadow:0 0 0 1px rgba(255,255,255,.1),0 20px 44px -18px rgba(0,0,0,.62);
  transition:box-shadow .38s ease;
 }
 :host([data-mode="light"]) .stage-item .frame{
  box-shadow:0 0 0 1px rgba(17,22,29,.06),0 10px 26px -14px rgba(15,28,46,.14);
 }
 .stage-item.active .frame{
  box-shadow:
   0 0 0 1px rgba(255,255,255,.14),
   0 24px 52px -18px rgba(0,0,0,.68),
   0 8px 20px -10px rgba(0,0,0,.38);
 }
 :host([data-mode="light"]) .stage-item.active .frame{
  box-shadow:
   0 0 0 1px rgba(17,22,29,.07),
   0 16px 36px -16px rgba(15,28,46,.15),
   0 3px 10px -3px rgba(15,28,46,.06);
 }
 .stage-item img{
  display:block;width:100%;height:100%;object-fit:cover;
  pointer-events:none;-webkit-user-drag:none;
 }
 /* Sculptural frosted museum plinth for logos/marks */
 .stage-item[data-kind="Identity"] .frame{
  display:flex;align-items:center;justify-content:center;
  border-radius:20px;padding:clamp(26px,3.6vw,44px);
  background:
   radial-gradient(120% 90% at 30% 18%,rgba(255,255,255,.14),rgba(255,255,255,.04) 55%,rgba(14,18,26,.78) 100%);
  backdrop-filter:blur(22px) saturate(1.25);
  -webkit-backdrop-filter:blur(22px) saturate(1.25);
 }
 :host([data-mode="light"]) .stage-item[data-kind="Identity"] .frame{
  background:
   radial-gradient(120% 90% at 30% 18%,rgba(255,255,255,.94),rgba(241,244,249,.86) 65%,rgba(232,237,245,.9) 100%);
 }
 .stage-item[data-kind="Identity"] img{
  width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;
  border-radius:8px;filter:drop-shadow(0 8px 20px rgba(0,0,0,.22));
 }
 :host([data-mode="light"]) .stage-item[data-kind="Identity"] img{
  filter:drop-shadow(0 6px 14px rgba(15,35,66,.1));
 }

 .caption-wrap{
  display:grid;justify-items:center;gap:14px;margin:20px auto 0;
  width:min(92%,520px);position:relative;z-index:5;
 }
 .caption{
  display:grid;grid-template-columns:38px minmax(0,1fr) 38px;
  align-items:center;gap:14px;width:100%;text-align:center;
 }
 .caption-text{min-width:0}
 .caption b{margin:0;font-size:19px;font-weight:400;letter-spacing:.01em;color:var(--ink)}
 .caption small{margin:3px 0 0;font-size:13px;color:var(--muted)}
 .stage-arrow{
  width:38px;height:38px;border-radius:50%;display:grid;place-items:center;
  color:var(--muted);
  backdrop-filter:blur(16px) saturate(1.4);
  -webkit-backdrop-filter:blur(16px) saturate(1.4);
  background:color-mix(in srgb,var(--surface,#131720) 58%,transparent);
  box-shadow:
   inset 0 0 0 .75px rgba(255,255,255,.16),
   inset 1px 1px 1px -1px rgba(255,255,255,.38),
   0 6px 16px rgba(0,0,0,.2);
  transition:color .22s ease,transform .22s ease,background .22s ease;
 }
 .stage-arrow:hover{color:var(--ink);transform:scale(1.05)}
 .stage-arrow:active{transform:scale(.96)}
 :host([data-mode="light"]) .stage-arrow{
  background:rgba(255,255,255,.88);
  box-shadow:inset 0 0 0 1px rgba(17,22,29,.08),0 2px 10px -3px rgba(15,28,46,.08);
 }
 .stage-dots{display:flex;align-items:center;justify-content:center;gap:7px}
 .stage-dots button{
  height:30px;padding:8px 2px;display:grid;place-items:center;cursor:pointer;
 }
 .stage-dots i{
  display:block;width:18px;height:2px;border-radius:2px;
  background:color-mix(in srgb,var(--ink) 22%,transparent);
  transition:width .32s cubic-bezier(.22,1,.36,1),background .28s ease,box-shadow .28s ease;
 }
 .stage-dots button[aria-current="true"] i{
  width:28px;background:var(--blue);
  box-shadow:0 0 8px color-mix(in srgb,var(--blue) 55%,transparent);
 }
 .stage-dots button:hover i{background:color-mix(in srgb,var(--ink) 50%,transparent)}
 .stage-dots button[aria-current="true"]:hover i{background:var(--blue)}

 @media(max-width:700px){
  :host([stage]) .tabs-wrap{
   justify-content:center;margin:0 auto 16px;height:38px;
  }
  :host([stage]) .tabs button{padding:6px 12px;font-size:13px}
  .stage-viewport{height:clamp(280px,46svh,410px)}
  .stage-item .frame{border-radius:11px}
  .caption-wrap{margin-top:16px;gap:12px}
  .caption b{font-size:17px}
  .caption small{font-size:12.5px}
 }
 @media(max-height:540px){
  :host([stage]) .tabs-wrap{margin:-44px auto 10px;height:32px}
  .stage-viewport{height:max(140px,calc(100svh - 196px))}
  .caption-wrap{margin-top:10px;gap:8px}
  .caption b{font-size:16px}
  .caption small{margin:0;font-size:12px}
 }

 /* === Fullscreen Lightbox === */
 dialog{
  padding:0;position:fixed;inset:0;margin:0;width:100%;height:100%;
  max-width:none;max-height:none;border:none;background:transparent;color:var(--ink);
 }
 dialog::backdrop{
  background:color-mix(in srgb,var(--paper) 88%,transparent);
  backdrop-filter:blur(18px) saturate(1.2);
  -webkit-backdrop-filter:blur(18px) saturate(1.2);
 }
 dialog[open]{overscroll-behavior:contain;display:flex;flex-direction:column}
 .viewer{display:flex;overflow:auto;scroll-snap-type:x mandatory;flex:1;scrollbar-width:none}
 .viewer::-webkit-scrollbar{display:none}
 .page{
  grid-template:100% / 100%;min-height:0;height:100%;flex:none;width:100%;
  display:grid;place-items:center;overflow:auto;scroll-snap-align:center;
  padding:40px 28px 64px;
 }
 .page img{
  display:block;max-width:96%;max-height:100%;object-fit:contain;
  border-radius:8px;
  box-shadow:0 10px 24px -6px rgba(15,28,46,.16),0 2px 6px rgba(15,28,46,.07);
  cursor:zoom-in;
 }
 :host([data-mode="dark"]) .page img{
  box-shadow:0 12px 28px -6px rgba(0,0,0,.46),0 2px 8px rgba(0,0,0,.26);
 }
 @media(max-width:700px){
  .page{padding:32px 20px 58px}
 }
 .page.zoom{display:block;padding:20px}
 .page.zoom img{max-height:none;max-width:none;width:max(160%,1000px);cursor:zoom-out;margin:0 auto}
 .bar{
  display:flex;align-items:center;justify-content:center;gap:14px;
  padding:2px 10px max(14px,env(safe-area-inset-bottom));font-size:14px;
 }
 .bar span{min-width:0;line-height:1.4;overflow-wrap:anywhere;text-align:center;font-variant-numeric:tabular-nums}
 dialog button{
  flex-shrink:0;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;
  background:color-mix(in srgb,var(--paper) 64%,transparent);
  box-shadow:inset 0 0 0 .75px var(--line2),0 4px 16px rgba(0,0,0,.1);
  backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  transition:transform .2s ease,opacity .2s ease,background .2s ease;
 }
 dialog button:hover:not(:disabled){transform:scale(1.05)}
 dialog button:disabled{opacity:.28;cursor:default}
 .close{align-self:flex-end;margin:max(12px,env(safe-area-inset-top)) 16px 2px;flex:none}
 @media(prefers-reduced-motion:no-preference){
  dialog[open]::backdrop{animation:veil .27s both}
  dialog[open] .viewer{animation:enlarge .36s cubic-bezier(.2,.7,.2,1) both}
  @keyframes veil{from{opacity:0}}
  @keyframes enlarge{from{opacity:0;transform:scale(.95)}}
 }
 @media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
 :host([compact]) .shelf-title{font-weight:490;font-stretch:112%;letter-spacing:-.008em;font-size:var(--drawer-head,17px);line-height:1.52}
 :host([compact]) .shelf-title svg{width:var(--drawer-icon,19px);height:var(--drawer-icon,19px)}
 :host([compact]) .shelf-head{margin-bottom:18px}
 :host([compact]) .toolbar{margin-bottom:19px}
 :host([compact]) .tabs button{font-weight:460;font-stretch:112%;letter-spacing:-.002em;font-size:13.5px;padding:8px 14px}
 :host([compact]) .row{gap:16px}
 :host([compact]) figure{height:clamp(174px,19.2vw,222px)}
 :host([compact]) .item b{font-weight:480;font-stretch:108%;letter-spacing:-.008em;font-size:15px;margin-top:13px;line-height:1.55}
 :host([compact]) .item small{font-weight:370;letter-spacing:-.003em;font-size:12.5px}
 @media(max-width:700px){
  :host([compact]) .tabs button{font-weight:500;letter-spacing:-.006em;font-size:13px;padding:7px 10px}
  :host([compact]) .row{gap:14px}
  :host([compact]) .item{flex-basis:68%}
  :host([compact]) figure{height:174px}
  :host([compact]) .item b{font-weight:530;letter-spacing:-.014em;font-size:14.5px;margin-top:11px}
 }
 </style>
 ${compact
  ? `<div class="shelf"><div class="shelf-head"><span class="shelf-title"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M8 9h8M8 13h5"/></svg>Works</span></div><div class="toolbar"><div class="tabs"><span class="tab-pill" aria-hidden="true"></span>${Object.keys(books).map(s=>'<button>'+s+'</button>').join('')}</div></div><div class="row"></div><slot hidden></slot></div>`
  : `<details open><summary>Design Archive</summary><div class="toolbar"><div class="tabs"><span class="tab-pill" aria-hidden="true"></span>${Object.keys(books).map(s=>'<button>'+s+'</button>').join('')}</div></div><div class="row"></div><slot hidden></slot></details>`}
 <dialog aria-label="Artwork preview"><button class="close" aria-label="Close"></button><div class="viewer"></div><div class="bar"><button aria-label="Previous"></button><span aria-live="polite"></span><button aria-label="Next"></button></div></dialog>`

 const $=s=>el.querySelector(s)
 const tabsWrap=el.querySelector('.tabs')
 const tabPill=el.querySelector('.tab-pill')
 const tabs=[...el.querySelectorAll('.tabs button')]
 const dlg=$('dialog'),viewer=$('.viewer')
 const [close,prev,next]=el.querySelectorAll('dialog button')
 ;['M6 6l12 12M6 18L18 6','M15 5l-7 7 7 7','M9 5l7 7-7 7'].forEach((d,i)=>[close,prev,next][i].innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>')

 function moveTabPill(tab,instant){
  if(!tab||!tabPill)return
  if(instant||reduced())tabPill.style.transition='none'
  tabPill.style.width=tab.offsetWidth+'px'
  tabPill.style.transform=`translateX(${tab.offsetLeft}px)`
  if(instant||reduced()){tabPill.offsetWidth;tabPill.style.transition=''}
 }

 // Lightbox logic
 let page=0,title='',overflow=''
 function update(){
  if(!dlg.open||!viewer.clientWidth)return
  page=Math.max(0,Math.min(viewer.children.length-1,Math.round(viewer.scrollLeft/viewer.clientWidth)))
  prev.disabled=page===0;next.disabled=page>=viewer.children.length-1
  const printed=title==='Chunchao Press · No. 332'?[1,2,3,4,5,6,7,10,11,12][page]:null
  const label=printed ? title+' — p. '+printed : title+(viewer.children.length>1?'　'+(page+1)+' / '+viewer.children.length:'')
  const status=$('.bar span')
  if(status.textContent!==label)status.textContent=label
 }
 function turn(d){viewer.scrollTo({left:(page+d)*viewer.clientWidth,behavior:reduced()?'instant':'smooth'});update()}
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

 if(stage){
  const shell=el.querySelector('details,.shelf')
  const wrap=document.createElement('div')
  wrap.className='tabs-wrap'
  wrap.append(tabsWrap)
  const showEl=document.createElement('div')
  showEl.className='show'
  showEl.innerHTML='<div class="wash" aria-hidden="true"></div><div class="stage-floor" aria-hidden="true"></div><div class="stage-viewport"><div class="stage-track"></div></div><div class="caption-wrap"><div class="caption"><button class="stage-arrow" aria-label="Previous work"></button><div class="caption-text" aria-live="polite"><b></b><small></small></div><button class="stage-arrow" aria-label="Next work"></button></div><div class="stage-dots" role="tablist" aria-label="Artwork index"></div></div>'
  shell.replaceWith(wrap,showEl)

  const wash=showEl.querySelector('.wash')
  const viewport=showEl.querySelector('.stage-viewport')
  showEl.querySelector('.caption-text').setAttribute('aria-live','polite')
  const track=showEl.querySelector('.stage-track')
  const capText=showEl.querySelector('.caption-text')
  const capB=capText.querySelector('b')
  const capSmall=capText.querySelector('small')
  const dotsWrap=showEl.querySelector('.stage-dots')
  const [btnPrev,btnNext]=showEl.querySelectorAll('.stage-arrow')
  btnPrev.innerHTML=prev.innerHTML;btnNext.innerHTML=next.innerHTML

  let current=0,pos=0,targetPos=0,raf=0,activeKind='Posters',items=[],widths=[]
  let dragging=false,dragMoved=false,startX=0,startY=0,startPos=0,lockedAxis=null

  function itemSize(kind,id,vw,vh){
   const isMob=vw<=700
   const maxW=isMob?vw*0.76:Math.min(vw*0.62,680)
   const maxH=Math.max(150,vh*0.80)
   if(kind==='Identity'){
    const h=Math.min(maxH*0.78,isMob?200:290)
    const w=Math.min(maxW,h*1.62)
    return {w:Math.round(w),h:Math.round(w/1.62)}
   }
   const ar=knownAR[id]||1.33
   let h=maxH,w=h*ar
   if(w>maxW){w=maxW;h=w/ar}
   return {w:Math.round(w),h:Math.round(h)}
  }

  function layoutMetrics(){
   const vw=viewport.clientWidth||window.innerWidth
   const vh=viewport.clientHeight||400
   widths=items.map(it=>{
    const {w,h}=itemSize(activeKind,it.dataset.artId,vw,vh)
    it.style.width=w+'px'
    it.style.height=h+'px'
    it.style.marginLeft=(-w/2)+'px'
    it.style.marginTop=(-h/2)+'px'
    return w
   })
  }

  function renderStage(p){
   if(!items.length)return
   const vw=viewport.clientWidth||window.innerWidth
   const isMob=vw<=700
   const gap=isMob?18:Math.max(24,Math.min(46,vw*0.03))
   const n=items.length
   items.forEach((it,i)=>{
    const d=i-p
    const absD=Math.abs(d)
    // Cumulative intrinsic-width spacing so tall & wide pieces hug harmoniously
    let tx=0
    if(absD>0.001){
     const sign=d<0?-1:1
     const lo=Math.min(i,Math.floor(p)),hi=Math.max(i,Math.ceil(p))
     // Smoothly interpolate distance using actual neighboring card widths
     const aIdx=Math.max(0,Math.min(n-1,Math.floor(p)))
     const bIdx=Math.max(0,Math.min(n-1,Math.ceil(p)))
     const f=p-aIdx
     const centerAt=idx=>{
      if(i===idx)return 0
      const dir=i>idx?1:-1
      let acc=0
      for(let k=idx;k!==i;k+=dir){
       const nextK=k+dir
       const sK=k===idx?1:0.80
       const sN=nextK===idx?1:0.80
       acc+=dir*((widths[k]*sK)/2+(widths[nextK]*sN)/2+gap)
      }
      return acc
     }
     tx=centerAt(aIdx)*(1-f)+centerAt(bIdx)*f
     if(!isFinite(tx))tx=sign*absD*280
    }
    const clamped=Math.max(-2.2,Math.min(2.2,d))
    const scale=1-Math.min(absD,1.8)*0.20
    const tz=-Math.min(absD,2)*86
    const rotY=Math.max(-22,Math.min(22,-clamped*15))
    const op=absD<0.05?1:Math.max(0.18,1-Math.min(absD,1.5)*0.50)
    const br=1-Math.min(absD,1.5)*0.26
    const bl=Math.min(absD*1.15,2.4)
    it.style.transform=`translate3d(${tx.toFixed(1)}px,0,${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`
    it.style.opacity=op.toFixed(3)
    it.style.filter=absD<0.06?'none':`brightness(${br.toFixed(2)}) blur(${bl.toFixed(2)}px)`
    it.style.zIndex=String(Math.round(20-absD*5))
   })
  }

  function tick(){
   raf=0
   const diff=targetPos-pos
   if(Math.abs(diff)<0.002||reduced()){
    pos=targetPos
    renderStage(pos)
    return
   }
   pos+=diff*0.16
   renderStage(pos)
   raf=requestAnimationFrame(tick)
  }

  function setCaption(i,animate){
   const card=items[i]
   if(!card)return
   items.forEach((it,idx)=>it.classList.toggle('active',idx===i))
   ;[...wash.children].forEach((img,idx)=>img.classList.toggle('active',idx===i))
   ;[...dotsWrap.children].forEach((b,idx)=>b.setAttribute('aria-current',idx===i?'true':'false'))
   capB.textContent=card.dataset.name
   capSmall.textContent=card.dataset.sub
   if(animate&&!reduced()){
    capText.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'})
   }
  }

  function goTo(i,instant){
   if(!items.length)return
   const n=items.length
   current=((i%n)+n)%n
   targetPos=current
   setCaption(current,!instant)
   if(instant||reduced()){pos=targetPos;renderStage(pos)}
   else if(!raf)raf=requestAnimationFrame(tick)
  }

  btnPrev.onclick=()=>goTo(current-1)
  btnNext.onclick=()=>goTo(current+1)

  viewport.addEventListener('pointerdown',e=>{
   if(e.button!==0&&e.pointerType==='mouse')return
   dragging=true;dragMoved=false;lockedAxis=null
   startX=e.clientX;startY=e.clientY;startPos=pos
   viewport.classList.add('is-dragging')
  })
  window.addEventListener('pointermove',e=>{
   if(!dragging)return
   const dx=e.clientX-startX,dy=e.clientY-startY
   if(!lockedAxis&&(Math.abs(dx)>6||Math.abs(dy)>6)){
    lockedAxis=Math.abs(dx)>Math.abs(dy)?'x':'y'
   }
   if(lockedAxis!=='x')return
   if(Math.abs(dx)>8)dragMoved=true
   const step=Math.max(180,(widths[current]||300)*0.68)
   pos=Math.max(-0.35,Math.min(items.length-0.65,startPos-dx/step))
   targetPos=pos
   renderStage(pos)
  },{passive:true})
  const endDrag=()=>{
   if(!dragging)return
   dragging=false
   viewport.classList.remove('is-dragging')
   if(lockedAxis==='x'&&dragMoved){
    const snapped=Math.max(0,Math.min(items.length-1,Math.round(pos)))
    goTo(snapped)
   }
   lockedAxis=null
  }
  window.addEventListener('pointerup',endDrag)
  window.addEventListener('pointercancel',endDrag)

  el.addEventListener('keydown',e=>{
   if(dlg.open||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();goTo(current+(e.key==='ArrowRight'?1:-1))
  })

  if(typeof ResizeObserver==='function'){
   new ResizeObserver(()=>{
    layoutMetrics()
    renderStage(pos)
    moveTabPill(tabs.find(t=>t.getAttribute('aria-pressed')==='true'),true)
   }).observe(viewport)
  }

  function selectStage(tab){
   if(tab.getAttribute('aria-pressed')==='true')return
   dragMoved=false
   activeKind=tab.textContent
   tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab?'true':'false'))
   moveTabPill(tab)
   track.replaceChildren();wash.replaceChildren();dotsWrap.replaceChildren()
   items=[]
   const list=books[activeKind]
   list.forEach(([name,sub,...ids],idx)=>{
    const isLink=activeKind==='Web'
    const item=document.createElement(isLink?'a':'button')
    item.className='stage-item'
    item.dataset.kind=activeKind
    item.dataset.artId=String(ids[0])
    item.dataset.name=name
    item.dataset.sub=sub
    item.setAttribute('aria-label',name+' · '+sub)
    if(isLink)item.href=new URL(ids[1],cdn).href
    const frame=document.createElement('span')
    frame.className='frame'
    const img=document.createElement('img')
    img.src=art(ids[0]);img.alt=name;img.draggable=false
    img.addEventListener('load',()=>{
     if(img.naturalWidth&&img.naturalHeight){
      knownAR[String(ids[0])]=img.naturalWidth/img.naturalHeight
      layoutMetrics();renderStage(pos)
     }
    })
    frame.append(img);item.append(frame)
    item.addEventListener('click',e=>{
     if(dragMoved&&e.detail){e.preventDefault();return}
     if(current!==idx){e.preventDefault();goTo(idx);return}
     if(!isLink)show(name,ids)
    })
    track.append(item);items.push(item)

    const tint=new Image()
    tint.alt='';tint.src=art(ids[0])
    wash.append(tint)

    const dot=document.createElement('button')
    dot.setAttribute('aria-label',name+' · '+sub)
    dot.innerHTML='<i aria-hidden="true"></i>'
    dot.onclick=()=>goTo(idx)
    dotsWrap.append(dot)
   })
   const startIdx=activeKind==='Posters'?1:0
   layoutMetrics()
   goTo(startIdx,true)
   if(!reduced())track.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'})
  }

  tabs.forEach(t=>t.onclick=()=>selectStage(t))
  selectStage(tabs[0])
  requestAnimationFrame(()=>moveTabPill(tabs[0],true))
 } else {
  const row=$('.row'),slot=$('slot')
  let dragMoved=false,dragging=false,startX=0,startScroll=0
  function syncRowEdge(){
   const max=Math.max(0,row.scrollWidth-row.clientWidth)
   row.classList.toggle('at-start',row.scrollLeft<=2)
   row.classList.toggle('at-end',max<=2||row.scrollLeft>=max-2)
  }
  row.addEventListener('scroll',syncRowEdge,{passive:true})
  row.addEventListener('dragstart',e=>e.preventDefault())
  row.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='mouse'||e.button!==0||row.dataset.kind!=='Films')return
   if(window.innerWidth<=700)return
   dragging=true;dragMoved=false;startX=e.clientX;startScroll=row.scrollLeft
  })
  window.addEventListener('pointermove',e=>{
   if(!dragging)return
   const dx=e.clientX-startX
   if(Math.abs(dx)>6){dragMoved=true;row.classList.add('is-dragging')}
   if(dragMoved)row.scrollLeft=startScroll-dx
  },{passive:true})
  const stopRowDrag=()=>{
   if(!dragging)return
   dragging=false;row.classList.remove('is-dragging')
   if(dragMoved)requestAnimationFrame(()=>{dragMoved=false})
  }
  window.addEventListener('pointerup',stopRowDrag)
  window.addEventListener('pointercancel',stopRowDrag)
  row.addEventListener('click',e=>{
   if(dragMoved){e.preventDefault();e.stopPropagation()}
  },true)
  function selectShelf(tab){
   if(tab.getAttribute('aria-pressed')==='true')return
   const kind=tab.textContent
   const reel=compact&&root.querySelector('.reel-stage')&&kind==='Films'
   if(slot)slot.hidden=!reel
   row.hidden=!!reel
   tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab?'true':'false'))
   moveTabPill(tab)
   row.replaceChildren()
   if(reel){
    if(!reduced())root.firstElementChild.animate([{opacity:.35},{opacity:1}],{duration:260})
    return
   }
   row.dataset.kind=kind
   for(const [name,sub,...ids] of books[kind]){
    const video=kind==='Films',link=video||kind==='Web'
    const item=document.createElement(link?'a':'button')
    if(link){
     item.href=new URL(ids[1],cdn).href
     if(video){item.target='_blank';item.rel='noopener'}
    } else item.onclick=()=>show(name,ids)
    item.className=video?'item video':'item'
    const src=art(ids[0])
    item.innerHTML=`<figure style="--art:url('${src}')"><img loading="lazy" src="${src}" alt=""${video?' draggable="false"':''}>${video?'<i class="play-badge" aria-hidden="true"></i>':''}</figure><b>${name}</b><small>${sub}</small>`
    if(homeShelf&&kind==='Posters'&&ids.length>1){
     const frame=item.querySelector('figure')
     frame.classList.add('moon-stack')
     ids.slice(1,4).forEach((id,k)=>{
      const page=new Image()
      page.alt='';page.loading='eager';page.className='sheet layer-'+k;page.src=art(id)
      frame.prepend(page)
     })
    }else if(homeShelf&&kind==='Editorial'&&ids.length>2){
     const leaf=new Image()
     leaf.alt='';leaf.loading='lazy';leaf.className='leaf';leaf.src=art(ids[1])
     item.querySelector('figure').prepend(leaf)
    }
    row.append(item)
   }
   row.scrollLeft=0
   syncRowEdge()
   requestAnimationFrame(syncRowEdge)
   if(!reduced())row.animate([{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'})
  }
  tabs.forEach(t=>t.onclick=()=>selectShelf(t))
  selectShelf(tabs[0])
  requestAnimationFrame(()=>moveTabPill(tabs[0],true))
  if(typeof ResizeObserver==='function'){
   new ResizeObserver(()=>moveTabPill(tabs.find(t=>t.getAttribute('aria-pressed')==='true'),true)).observe(tabsWrap)
   new ResizeObserver(syncRowEdge).observe(row)
  }

  const refresh=()=>window.ScrollTrigger?.refresh()
  const drawer=$('details')
  if(drawer){
   drawer.open=true
   drawer.addEventListener('toggle',refresh)
   let motion
   $('summary').onclick=e=>{
    if(reduced())return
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
 }

 if(location.hash==='#editions')requestAnimationFrame(()=>(stage?root.parentElement:root).scrollIntoView({block:stage?'start':'center',behavior:'instant'}))
})()
