import {odemeApi, odemeSonuc} from './odeme.js';
// Eğitim Yardımcı senkron API: hesap (e-posta+şifre, PBKDF2), kullanıcı başına izole kayıtlar (son yazan kazanır), yıllık MEB verisi statik /data altında.
const APPS=['oy','myp'];
function prices(env){try{return JSON.parse(env.PRICES)}catch(e){return {planlar:{}}}}
async function ent(env,uid){const now=Date.now();const P=prices(env).planlar;const r=await env.DB.prepare('SELECT l.plan,MAX(l.expires) exp FROM licenses l WHERE l.expires>? AND (l.user_id=? OR l.school_id IN (SELECT school_id FROM school_members WHERE user_id=?)) GROUP BY l.plan').bind(now,uid,uid).all();const e={};for(const x of r.results){for(const a of ((P[x.plan]||{}).kapsam||[x.plan])){if(!e[a]||e[a].exp<x.exp)e[a]={plan:x.plan,exp:x.exp}}}return e;}
const code6=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const b=crypto.getRandomValues(new Uint8Array(8));return [...b].map(x=>A[x%A.length]).join('')};const H={'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','access-control-allow-headers':'content-type,authorization','access-control-allow-methods':'GET,POST,OPTIONS'};
const j=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:H});
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
async function pbkdf2(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(atob(salt),c=>c.charCodeAt(0)),iterations:100000},k,256));}
function eq(a,b){if(a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0;}
async function limited(env,key,max,win){const now=Date.now();await env.DB.prepare('DELETE FROM attempts WHERE ts<?').bind(now-86400000).run();const c=await env.DB.prepare('SELECT COUNT(*) n FROM attempts WHERE key=? AND ts>?').bind(key,now-win).first();if(c.n>=max)return true;await env.DB.prepare('INSERT INTO attempts VALUES(?,?)').bind(key,now).run();return false;}
async function session(env,uid){const tk=b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g,'');await env.DB.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(tk,uid,Date.now()+180*86400000).run();return tk;}
async function auth(req,env){const t=(req.headers.get('authorization')||'').replace(/^Bearer /,'');if(!t)return null;const s=await env.DB.prepare('SELECT user_id FROM sessions WHERE token=? AND exp>?').bind(t,Date.now()).first();return s?s.user_id:null;}
// Akbank Web_Form: kısa yollar aynı domaindeki sayfalara yönlenir (başka domaine yönlendirme yok).
const ALIAS={'/fiyatlandirma':'/fiyatlar/','/mesafeli-satis-sozlesmesi':'/yasal/mesafeli-satis-sozlesmesi','/on-bilgilendirme-formu':'/yasal/on-bilgilendirme-formu','/on-bilgilendirme':'/yasal/on-bilgilendirme-formu','/teslimat':'/fiyatlar/#teslimat','/sepet':'/odeme/','/gizlilik-politikasi':'/gizlilik-kvkk/','/iade':'/iade-iptal/'};
// Ürün yorumları (onaylı yorumlar yayımlanır; D1 tablosu yorumlar)
const URUN_OK={'evrak':1,'dys':1,'belgenet':1,'eokul':1,'not-girisi':1,'ogretmen-yardimcisi':1,'mudur-yardimcisi':1,'form-toplayici':1,'mudur-paketi':1,'rehberlik':1,'muhasebe':1,'veli':1};
async function ensureYorum(env){await env.DB.prepare('CREATE TABLE IF NOT EXISTS yorumlar(id INTEGER PRIMARY KEY AUTOINCREMENT,ad TEXT,unvan TEXT,urun TEXT NOT NULL,puan INTEGER NOT NULL,yorum TEXT NOT NULL,kvkk INTEGER NOT NULL,durum TEXT NOT NULL DEFAULT \'pending\',ip TEXT,created INTEGER NOT NULL,decided INTEGER)').run();await env.DB.prepare('CREATE INDEX IF NOT EXISTS yorum_durum ON yorumlar(durum, urun, created)').run();}
function kisa(v,n){v=String(v||'').replace(/\s+/g,' ').trim();return v.length>n?v.slice(0,n):v;}
const MEDIA=/\.(mp4|webm|m4v|mov|mp3|wav|ogg|m4a|aac)$/i;
function mediaType(path){const x=path.toLowerCase();if(x.endsWith('.mp4')||x.endsWith('.m4v'))return 'video/mp4';if(x.endsWith('.webm'))return 'video/webm';if(x.endsWith('.mov'))return 'video/quicktime';if(x.endsWith('.mp3'))return 'audio/mpeg';if(x.endsWith('.wav'))return 'audio/wav';if(x.endsWith('.ogg'))return 'audio/ogg';if(x.endsWith('.m4a')||x.endsWith('.aac'))return 'audio/mp4';return '';}
function parseRange(h,size){if(!h)return null;const m=/^\s*bytes=(\d*)-(\d*)\s*$/i.exec(String(h).split(',')[0]);if(!m)return null;let start,end;if(m[1]===''){const n=Number(m[2]);if(!Number.isInteger(n)||n<=0)return null;start=Math.max(size-n,0);end=size-1;}else{start=Number(m[1]);end=m[2]===''?size-1:Number(m[2]);}if(!Number.isInteger(start)||!Number.isInteger(end)||start<0)return null;if(start>=size||start>end)return {unsat:true};return {start,end:Math.min(end,size-1)};}
async function serveMedia(req,env,path){const url=new URL(req.url);const assetReq=new Request(url.origin+url.pathname+url.search,{method:'GET'});const r=await env.ASSETS.fetch(assetReq);if(r.status!==200)return r;const type=mediaType(path);const rangeH=req.headers.get('Range');if(!rangeH&&req.method!=='HEAD'){const n=new Response(r.body,r);n.headers.set('Accept-Ranges','bytes');if(type)n.headers.set('Content-Type',type);return n;}const buf=await r.arrayBuffer();const size=buf.byteLength;const headers=new Headers(r.headers);headers.set('Accept-Ranges','bytes');if(type)headers.set('Content-Type',type);const parsed=parseRange(rangeH,size);if(parsed&&parsed.unsat){headers.set('Content-Range','bytes */'+size);headers.delete('Content-Length');return new Response(null,{status:416,headers});}if(parsed){const slice=buf.slice(parsed.start,parsed.end+1);headers.set('Content-Range',`bytes ${parsed.start}-${parsed.end}/${size}`);headers.set('Content-Length',String(slice.byteLength));return new Response(req.method==='HEAD'?null:slice,{status:206,headers});}headers.set('Content-Length',String(size));return new Response(req.method==='HEAD'?null:buf,{status:200,headers});}
export default{async fetch(req,env){const u=new URL(req.url),p=u.pathname;if(u.protocol==='http:'&&/(^|\.)otonomevrak\.com$/.test(u.hostname)&&/"scheme":"http"/.test(req.headers.get('cf-visitor')||'')){u.protocol='https:';return Response.redirect(u.toString(),301);}if(req.method==='OPTIONS')return new Response(null,{headers:H});
if(!p.startsWith('/api/')){if(p==='/odeme/sonuc'||p==='/odeme/sonuc/')return odemeSonuc(req,env,u);const AL=ALIAS[p.replace(/\/+$/,'')];if(AL)return Response.redirect(u.origin+AL,301);if(MEDIA.test(p))return serveMedia(req,env,p);const r=await env.ASSETS.fetch(req);if(!p.startsWith('/data/'))return r;const n=new Response(r.body,r);n.headers.set('access-control-allow-origin','*');n.headers.set('cache-control','no-cache');return n;}
const ip=(env.PROXY_KEY&&req.headers.get('x-ey-proxy')===env.PROXY_KEY&&req.headers.get('x-ey-ip'))||req.headers.get('cf-connecting-ip')||'x';
if(p==='/api/prices')return j(prices(env));
if(p.startsWith('/api/odeme'))return odemeApi(req,env,u,ip);
if(p==='/api/yorumlar'){
  try{
    await ensureYorum(env);
    if(req.method==='GET'){
      const urun=kisa(u.searchParams.get('urun')||'',40);
      let q,binds;
      if(urun&&URUN_OK[urun]){q='SELECT id,ad,unvan,urun,puan,yorum,created FROM yorumlar WHERE durum=? AND urun=? ORDER BY created DESC LIMIT 100';binds=['onay',urun];}
      else{q='SELECT id,ad,unvan,urun,puan,yorum,created FROM yorumlar WHERE durum=? ORDER BY created DESC LIMIT 200';binds=['onay'];}
      const r=await env.DB.prepare(q).bind(...binds).all();
      return j({yorumlar:r.results||[]});
    }
    if(req.method!=='POST')return j({error:'method'},405);
    if(await limited(env,'yorum:'+ip,3,3600000)||await limited(env,'yorumg:'+ip,8,86400000))return j({error:'Çok fazla deneme. Bir süre sonra tekrar deneyin.'},429);
    const B=await req.json().catch(()=>({}));
    if(String(B.website||B.fax||B.url||'').trim())return j({ok:1});
    const ad=kisa(B.ad,80), unvan=kisa(B.unvan,80), urun=kisa(B.urun,40);
    const puan=+B.puan; const yorum=String(B.yorum||'').replace(/\r\n/g,'\n').trim();
    const kvkk=B.kvkk===true||B.kvkk===1||B.kvkk==='1'||B.kvkk==='on';
    if(!URUN_OK[urun])return j({error:'Lütfen bir ürün seçin.'},400);
    if(!(puan>=1&&puan<=5&&Number.isInteger(puan)))return j({error:'Puan 1 ile 5 arasında olmalıdır.'},400);
    if(yorum.length<10||yorum.length>2000)return j({error:'Yorum 10 ile 2000 karakter arasında olmalıdır.'},400);
    if(!kvkk)return j({error:'Yorum göndermek için KVKK onayını işaretleyin.'},400);
    await env.DB.prepare('INSERT INTO yorumlar(ad,unvan,urun,puan,yorum,kvkk,durum,ip,created) VALUES(?,?,?,?,?,?,?,?,?)').bind(ad||null,unvan||null,urun,puan,yorum,1,'pending',String(ip).slice(0,64),Date.now()).run();
    return j({ok:1,mesaj:'Yorumunuz alındı. Onaylandıktan sonra yayımlanır.'});
  }catch(e){return j({error:'Sunucu hatası'},500);}
}
if(p.startsWith('/api/admin/')){if(!env.ADMIN_KEY||!eq(req.headers.get('x-admin-key')||'',env.ADMIN_KEY))return j({error:'yetki'},403);const B=req.method==='POST'?await req.json():{};const now=Date.now();
 if(p==='/api/admin/school'){const c=code6();const r=await env.DB.prepare('INSERT INTO schools(name,code,created) VALUES(?,?,?)').bind(String(B.name||'Okul'),c,now).run();return j({school_id:r.meta.last_row_id,code:c});}
 if(p==='/api/admin/grant'){const plan=String(B.plan||'');if(!prices(env).planlar[plan])return j({error:'plan'},400);const exp=B.expires?Date.parse(B.expires):now+(+B.months||12)*30.44*86400000;let uid=null,sid=null;if(plan==='okul'||plan==='okul50'){sid=+B.school_id;if(!sid)return j({error:'school_id gerekli'},400);}else{const u2=await env.DB.prepare('SELECT id FROM users WHERE email=?').bind(String(B.email||'').toLowerCase()).first();if(!u2)return j({error:'kullanıcı yok'},404);uid=u2.id;}await env.DB.prepare('INSERT INTO licenses(user_id,school_id,plan,expires,source,note,created) VALUES(?,?,?,?,?,?,?)').bind(uid,sid,plan,exp,String(B.source||'manuel'),String(B.note||''),now).run();return j({ok:1,plan,expires:new Date(exp).toISOString()});}
 if(p==='/api/admin/revoke'){await env.DB.prepare('UPDATE licenses SET expires=? WHERE id=?').bind(now,+B.id).run();return j({ok:1});}
 if(p==='/api/admin/list'){const r=await env.DB.prepare('SELECT l.*,u.email,s.name school,s.code FROM licenses l LEFT JOIN users u ON u.id=l.user_id LEFT JOIN schools s ON s.id=l.school_id ORDER BY l.id DESC LIMIT 200').all();return j(r.results);}
 if(p==='/api/admin/yorumlar'){await ensureYorum(env);if(req.method==='GET'){const durum=kisa(u.searchParams.get('durum')||'pending',12);const ok={pending:1,onay:1,red:1};const d=ok[durum]?durum:'pending';const r=await env.DB.prepare('SELECT id,ad,unvan,urun,puan,yorum,durum,ip,created,decided FROM yorumlar WHERE durum=? ORDER BY created DESC LIMIT 200').bind(d).all();return j({yorumlar:r.results||[]});}const id=+B.id;const eylem=String(B.eylem||B.durum||'');if(!id||(eylem!=='onay'&&eylem!=='red'))return j({error:'id ve eylem (onay/red) gerekli'},400);const r=await env.DB.prepare('UPDATE yorumlar SET durum=?, decided=? WHERE id=?').bind(eylem,now,id).run();return j({ok:1,id,durum:eylem,degisen:r.meta&&r.meta.changes});}
 return j({error:'yok'},404);}
// Akbank 3D_PAY_HOSTING: /api/odeme/* ve /odeme/sonuc src/odeme.js içinde. Kart verisi bu sunucuya gelmez; gizli anahtar wrangler secret.
if(p.startsWith('/api/billing/'))return j({error:'Ödeme entegrasyonu henüz etkin değil (Google Play Billing / Iyzico / Shopier sonra eklenecek).'},501);
try{
if(p==='/api/register'||p==='/api/login'){if(req.method!=='POST')return j({error:'method'},405);const {email,password}=await req.json();const e=String(email||'').trim().toLowerCase();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)||String(password||'').length<8)return j({error:'E-posta geçersiz ya da şifre 8 karakterden kısa.'},400);
 if(await limited(env,'ip:'+ip,20,3600000)||await limited(env,'em:'+e,10,3600000))return j({error:'Çok fazla deneme. Bir saat sonra tekrar deneyin.'},429);
 if(p==='/api/register'){const ex=await env.DB.prepare('SELECT id FROM users WHERE email=?').bind(e).first();if(ex)return j({error:'Bu e-posta ile hesap var; giriş yapın.'},409);const salt=b64(crypto.getRandomValues(new Uint8Array(16)));const hash=await pbkdf2(password,salt);const r=await env.DB.prepare('INSERT INTO users(email,salt,hash,created) VALUES(?,?,?,?)').bind(e,salt,hash,Date.now()).run();return j({token:await session(env,r.meta.last_row_id),email:e});}
 const us=await env.DB.prepare('SELECT * FROM users WHERE email=?').bind(e).first();if(!us||!eq(await pbkdf2(password,us.salt),us.hash))return j({error:'E-posta veya şifre hatalı.'},401);return j({token:await session(env,us.id),email:e});}
const uid=await auth(req,env);if(!uid)return j({error:'Oturum yok veya süresi doldu.'},401);
if(p==='/api/logout'){await env.DB.prepare('DELETE FROM sessions WHERE token=?').bind((req.headers.get('authorization')||'').slice(7)).run();return j({ok:1});}
if(p==='/api/me'){const u3=await env.DB.prepare('SELECT email FROM users WHERE id=?').bind(uid).first();const sc=await env.DB.prepare('SELECT s.name,s.code FROM schools s JOIN school_members m ON m.school_id=s.id WHERE m.user_id=?').bind(uid).all();return j({email:u3&&u3.email,ent:await ent(env,uid),schools:sc.results});}
if(p==='/api/school/join'&&req.method==='POST'){if(await limited(env,'join:'+uid,10,3600000))return j({error:'Çok fazla deneme.'},429);const {code}=await req.json();const s2=await env.DB.prepare('SELECT id,name FROM schools WHERE code=?').bind(String(code||'').trim().toUpperCase()).first();if(!s2)return j({error:'Okul kodu bulunamadı.'},404);await env.DB.prepare('INSERT OR IGNORE INTO school_members VALUES(?,?,?)').bind(s2.id,uid,Date.now()).run();return j({ok:1,school:s2.name,ent:await ent(env,uid)});}
if(p==='/api/sync'&&req.method==='POST'){if(await limited(env,'sync:'+uid,240,3600000))return j({error:'Senkron sınırı aşıldı.'},429);const {app,since,changes}=await req.json();if(!APPS.includes(app))return j({error:'app'},400);if(!(await ent(env,uid))[app])return j({error:'Eşitleme ücretli plana dahildir. Ücretsiz sürümde veriler yalnızca bu cihazda kalır.',code:'plan'},402);
 const now=Date.now();const st=[];for(const c of (changes||[]).slice(0,500)){if(typeof c.k!=='string'||c.k.length>200||(c.v!=null&&String(c.v).length>1500000))continue;const t=Math.min(+c.t||now,now);
  st.push(env.DB.prepare('INSERT INTO records(user_id,app,k,v,t,deleted) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,app,k) DO UPDATE SET v=excluded.v,t=excluded.t,deleted=excluded.deleted WHERE excluded.t>records.t').bind(uid,app,c.k,c.v==null?null:String(c.v),t,c.v==null?1:0));}
 if(st.length)await env.DB.batch(st);
 const r=await env.DB.prepare('SELECT k,v,t,deleted FROM records WHERE user_id=? AND app=? AND t>? ORDER BY t LIMIT 2000').bind(uid,app,+since||0).all();
 return j({now,changes:r.results.map(x=>({k:x.k,v:x.deleted?null:x.v,t:x.t}))});}
if(p==='/api/delete-account'&&req.method==='POST'){await env.DB.batch([env.DB.prepare('DELETE FROM records WHERE user_id=?').bind(uid),env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(uid),env.DB.prepare('DELETE FROM licenses WHERE user_id=?').bind(uid),env.DB.prepare('DELETE FROM school_members WHERE user_id=?').bind(uid),env.DB.prepare('DELETE FROM users WHERE id=?').bind(uid)]);return j({ok:1});}
return j({error:'yok'},404);}catch(e){return j({error:'Sunucu hatası'},500);}}};
