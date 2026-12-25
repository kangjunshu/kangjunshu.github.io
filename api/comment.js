const { Pool }=require('pg')
const {createHmac}=require('node:crypto')
const origins=['https://kangjs.cc','https://www.ggpqq.cn','https://ggpqq.cn','https://kangjunshu.github.io']
let db,init
const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
function show(r){
 return {objectId:String(r.id),nick:esc(r.nick),comment:'<p>'+esc(r.body).replaceAll('\n','<br>')+'</p>',createdAt:r.created,updatedAt:r.created,url:r.path,avatar:'https://www.ggpqq.cn/visitor.svg',children:[],like:0,...(r.root?{rid:String(r.root),pid:String(r.parent),at:esc(r.replyto)}:{})}
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const origin=req.headers.origin
 const fail=(code,msg)=>res.status(code).json({errno:code,errmsg:msg})
 if(origin&&!origins.includes(origin))return fail(403,'来源不受支持')
 if(origin)res.setHeader('Access-Control-Allow-Origin',origin)
 res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization')
 res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS')
 if(req.method==='OPTIONS')return res.status(204).end()
 if(!['GET','POST'].includes(req.method))return fail(405,'不支持此操作')
 const url=process.env.DATABASE_URL||process.env.POSTGRES_URL
 if(!url)return fail(503,'留言库尚未连接')
 try{
 db??=new Pool({connectionString:url,max:3,connectionTimeoutMillis:8000})
 init??=db.query('CREATE TABLE IF NOT EXISTS yuye_messages(id serial primary key,path text not null,nick text not null,body text not null,created timestamptz default now(),root int,parent int,replyto text,visitor text)').catch(e=>{init=null;throw e})
 await init
 const b=req.body||{},q=req.query
 const path=req.method==='POST'?b.url:q.path
 if(typeof path!=='string'||!path.startsWith('/')||path.length>240)return fail(400,'无效页面')
 if(req.method==='POST'){
 if(!origin||!req.headers['content-type']?.includes('application/json'))return fail(403,'请在博客内留言')
 const nick=String(b.nick||'访客').trim()||'访客',body=String(b.comment||'').trim()
 if(!body||nick.length>30||body.length>1000||/<|https?:|www\./i.test(body+nick))return fail(400,'请使用纯文字，昵称限30字，留言限1000字，暂不支持链接。')
 const visitor=createHmac('sha256',url).update((req.headers['x-real-ip']||req.socket.remoteAddress)+new Date().toISOString().slice(0,10)).digest('hex')
 const prev=await db.query("select id from yuye_messages where visitor=$1 and created>now()-interval '20 seconds' limit 1",[visitor])
 if(prev.rowCount)return fail(429,'请间隔20秒再留言')
 const p=b.pid?(await db.query('select * from yuye_messages where id=$1 and path=$2',[Number(b.pid),path])).rows[0]:null
 const result=await db.query('insert into yuye_messages(path,nick,body,root,parent,replyto,visitor) values($1,$2,$3,$4,$5,$6,$7) returning *',[path,nick,body,p?.root||p?.id,p?.id,p?.nick,visitor])
 return res.json({errno:0,data:show(result.rows[0])})
 }
 const size=5,page=Math.min(100000,Math.max(1,parseInt(q.page)||1))
 const order=q.sortBy==='insertedAt_asc'?'asc':'desc'
 const posts=await db.query('select * from yuye_messages where path=$1 and root is null order by id '+order+' limit 5 offset $2',[path,(page-1)*size])
 const cnt=(await db.query('select count(*)::int n,count(*) filter(where root is null)::int roots from yuye_messages where path=$1',[path])).rows[0]
 const data=posts.rows.map(show)
 if(data.length){
 const children=await db.query('select * from yuye_messages where root=any($1::int[]) order by id',[data.map(x=>x.objectId)])
 for(const c of children.rows)data.find(x=>x.objectId==c.root).children.push(show(c))
 }
 res.json({errno:0,count:cnt.n,totalPages:Math.ceil(cnt.roots/size),currentPage:page,pageSize:size,data})
 }catch(e){console.error('guestbook',e.code||'db');fail(503,'留言服务暂时不可用')}
}

