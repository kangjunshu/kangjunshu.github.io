(()=>{
const box=document.querySelector('#comments'),list=box.querySelector('section'),more=box.querySelector('button')
let page=1
async function read(){
 more.disabled=true
 try{
 const r=await fetch('https://api.github.com/repos/kangjunshu/kangjunshu.github.io/issues/'+box.dataset.issue+'/comments?per_page=20&sort=created&direction=desc&page='+page,{signal:AbortSignal.timeout(9000),credentials:'omit'})
 if(!r.ok)throw Error()
 const data=await r.json()
 if(page===1)list.replaceChildren()
 if(!data.length&&page===1)list.textContent='还没有留言，来写第一条吧。'
 for(const c of data){
 const msg=document.createElement('div'),author=document.createElement('b'),body=document.createElement('p')
 author.textContent='@'+(c.user?.login||'访客')+'　'+c.created_at.slice(0,10)
 body.textContent=c.body
 msg.append(author,body);list.append(msg)
 }
 page++
 more.hidden=data.length<20
 more.textContent='查看更多'
 }catch{
 if(page===1)list.textContent='暂时无法加载留言，可以直接去 GitHub 查看和回复。'
 more.hidden=false;more.textContent='重试'
 }finally{more.disabled=false}
}
more.onclick=read;read()
})()
