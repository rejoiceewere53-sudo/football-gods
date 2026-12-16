import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { URL } from 'node:url';

const PORT=Number(process.env.PORT||3000);
const FOOTBALL_DATA_TOKEN=process.env.FOOTBALL_DATA_TOKEN||'';
const GOOGLE_CLIENT_ID=process.env.GOOGLE_CLIENT_ID||'';
const ADMIN_EMAIL=(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
const SESSION_SECRET=process.env.SESSION_SECRET||'';
const secure=process.env.NODE_ENV==='production';
const mime={'/':'text/html; charset=utf-8','/index.html':'text/html; charset=utf-8'};
function send(res,status,data,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data));}
function cookie(res,value,maxAge){res.setHeader('Set-Cookie',`fg_admin=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure?'; Secure':''}`)}
function sign(payload){const body=Buffer.from(JSON.stringify(payload)).toString('base64url');const sig=createHmac('sha256',SESSION_SECRET).update(body).digest('base64url');return `${body}.${sig}`}
function verify(token){try{const [body,sig]=token.split('.');const expected=createHmac('sha256',SESSION_SECRET).update(body).digest();const actual=Buffer.from(sig,'base64url');if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return null;const data=JSON.parse(Buffer.from(body,'base64url').toString());if(data.exp<Date.now()||data.email!==ADMIN_EMAIL)return null;return data}catch{return null}}
function session(req){const raw=req.headers.cookie||'';const part=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith('fg_admin='));return part?verify(decodeURIComponent(part.slice(9))):null}
async function bodyJson(req){let s='';for await(const c of req){s+=c;if(s.length>12000)throw new Error('Request too large')}return JSON.parse(s||'{}')}
async function football(path,res){if(!FOOTBALL_DATA_TOKEN)return send(res,503,{error:'Football data API token is not configured.'});try{const r=await fetch(`https://api.football-data.org/v4/${path}`,{headers:{'X-Auth-Token':FOOTBALL_DATA_TOKEN}});const data=await r.json();send(res,r.status,data)}catch{send(res,502,{error:'Could not reach the football data provider.'})}}
const server=http.createServer(async(req,res)=>{const url=new URL(req.url,`http://${req.headers.host||'localhost'}`);try{
  if(req.method==='GET'&&url.pathname==='/api/config')return send(res,200,{googleClientId:GOOGLE_CLIENT_ID});
  if(req.method==='POST'&&url.pathname==='/api/admin/login'){
    if(!GOOGLE_CLIENT_ID||!ADMIN_EMAIL||!SESSION_SECRET)return send(res,503,{error:'Administrator sign-in is not configured on the server.'});
    const {credential}=await bodyJson(req);if(typeof credential!=='string'||credential.length>10000)return send(res,400,{error:'Missing or invalid Google credential.'});
    const check=await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);if(!check.ok)return send(res,401,{error:'Google sign-in could not be verified.'});const info=await check.json();
    if(info.aud!==GOOGLE_CLIENT_ID||info.email_verified!=='true'||String(info.email||'').toLowerCase()!==ADMIN_EMAIL)return send(res,403,{error:'This Google account is not authorized as the administrator.'});
    const token=sign({email:ADMIN_EMAIL,exp:Date.now()+8*60*60*1000});cookie(res,encodeURIComponent(token),8*60*60);return send(res,200,{ok:true,email:ADMIN_EMAIL});
  }
  if(req.method==='GET'&&url.pathname==='/api/admin/me'){const s=session(req);return s?send(res,200,{email:s.email}):send(res,401,{error:'Not signed in.'})}
  if(req.method==='POST'&&url.pathname==='/api/admin/logout'){cookie(res,'',0);return send(res,200,{ok:true})}
  if(req.method==='GET'&&url.pathname==='/api/matches'){const c=url.searchParams.get('competition')||'PL';if(!/^[A-Z0-9]{2,5}$/.test(c))return send(res,400,{error:'Invalid competition.'});return football(`competitions/${c}/matches?status=SCHEDULED,LIVE,IN_PLAY,PAUSED,FINISHED`,res)}
  if(req.method==='GET'&&url.pathname==='/api/standings'){const c=url.searchParams.get('competition')||'PL';if(!/^[A-Z0-9]{2,5}$/.test(c))return send(res,400,{error:'Invalid competition.'});return football(`competitions/${c}/standings`,res)}
  if(req.method==='GET'&&(url.pathname==='/'||url.pathname==='/index.html')){res.writeHead(200,{'Content-Type':mime[url.pathname]||mime['/'],'Cache-Control':'no-cache'});return res.end(await readFile(new URL('./index.html',import.meta.url)))}
  send(res,404,{error:'Not found.'});
 }catch(e){send(res,400,{error:e.message||'Request failed.'})}});
server.listen(PORT,()=>console.log(`Football Gods running on http://localhost:${PORT}`));
