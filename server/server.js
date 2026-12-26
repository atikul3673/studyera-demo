/* Career BD private admin API — Node built-ins only, no PHP, no paid deps.
   Public: GET /api/health /api/notices /api/entries (published only)
   Private: POST/PUT/DELETE /api/admin/notices|entries  (Bearer ADMIN_TOKEN)
   Storage: Supabase REST table career_bd_content if SUPABASE_URL +
   SUPABASE_SERVICE_ROLE_KEY set (durable), else local data.json
   (Render free disk is ephemeral — use Supabase for permanence). */
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,TOKEN=process.env.ADMIN_TOKEN||'';
const SB=process.env.SUPABASE_URL||'',SRK=process.env.SUPABASE_SERVICE_ROLE_KEY||'';
const ORIGINS=['careerbd','scholarshipbd','jobbd','govtjobbd','unbd','remotejobbd'].map(x=>`https://${x}.onrender.com`);
const FILE=process.env.DATA_FILE||path.join(__dirname,'data.json');
let mem={notices:[],entries:[]};
try{mem=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch(e){}
const saveFile=()=>{try{fs.writeFileSync(FILE,JSON.stringify(mem,null,2))}catch(e){}};
async function sb(method,pathQ,body){const r=await fetch(`${SB}/rest/v1/career_bd_content${pathQ}`,{method,
 headers:{apikey:SRK,Authorization:`Bearer ${SRK}`,'Content-Type':'application/json',Prefer:'return=representation'},
 body:body?JSON.stringify(body):undefined});if(!r.ok)throw new Error('supabase '+r.status);return r.status===204?null:r.json()}
async function list(kind,all){if(SB&&SRK){const rows=await sb('GET',`?kind=eq.${kind}${all?'':'&published=eq.true'}&order=created_at.desc&select=id,data,published`);
 return rows.map(r=>({id:r.id,...r.data,published:r.published}))}return mem[kind].filter(x=>all||x.published!==false)}
async function upsert(kind,item){item.id=item.id||crypto.randomUUID();item.published=item.published!==false;
 if(SB&&SRK){const{published,...data}=item;await sb('POST','?on_conflict=id',{id:item.id,kind,data,published});return item}
 const i=mem[kind].findIndex(x=>x.id===item.id);if(i>=0)mem[kind][i]=item;else mem[kind].unshift(item);saveFile();return item}
async function remove(kind,id){if(SB&&SRK){await sb('DELETE',`?id=eq.${encodeURIComponent(id)}&kind=eq.${kind}`);return}
 mem[kind]=mem[kind].filter(x=>x.id!==id);saveFile()}
function authed(req){if(!TOKEN)return false;const h=req.headers.authorization||'';
 const a=Buffer.from(h),b=Buffer.from('Bearer '+TOKEN);return a.length===b.length&&crypto.timingSafeEqual(a,b)}
const server=http.createServer(async(req,res)=>{
 const origin=req.headers.origin;if(ORIGINS.includes(origin))res.setHeader('Access-Control-Allow-Origin',origin);
 res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type');
 res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS');
 if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
 const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
 const url=new URL(req.url,'http://x');
 try{
  if(url.pathname==='/api/health')return send(200,{ok:true,service:'careerbd-api',storage:(SB&&SRK)?'supabase':'file-ephemeral',adminConfigured:!!TOKEN});
  if(url.pathname==='/admin'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    return res.end(fs.readFileSync(path.join(__dirname,'admin.html'),'utf8'))}
  const pub=url.pathname.match(/^\/api\/(notices|entries)$/);
  if(pub&&req.method==='GET')return send(200,await list(pub[1],false));
  const adm=url.pathname.match(/^\/api\/admin\/(notices|entries)(?:\/(.+))?$/);
  if(adm){if(!TOKEN)return send(503,{error:'ADMIN_TOKEN not set on server'});
   if(!authed(req))return send(401,{error:'unauthorized'});
   if(req.method==='GET')return send(200,await list(adm[1],true));
   if(req.method==='DELETE'&&adm[2]){await remove(adm[1],decodeURIComponent(adm[2]));return send(200,{ok:true})}
   if(req.method==='POST'||req.method==='PUT'){let body='';for await(const c of req)body+=c;
     const item=JSON.parse(body||'{}');
     if(adm[1]==='entries'&&(!item.n||!/^https:\/\//.test(item.url||'')))return send(400,{error:'entry needs n and https official url'});
     if(adm[1]==='notices'&&!item.text)return send(400,{error:'notice needs text'});
     return send(200,await upsert(adm[1],item))}}
  return send(404,{error:'not found'});
 }catch(e){return send(500,{error:String(e.message||e)})}});
server.listen(PORT,()=>console.log('careerbd-api on',PORT));
