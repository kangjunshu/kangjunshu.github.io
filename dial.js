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