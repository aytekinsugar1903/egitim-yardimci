// Ürün bazlı indirme sayacı (kişisel veri yok: IP, e-posta, tarayıcı bilgisi saklanmaz).
// Sayımlar: /indir/ altındaki .zip/.exe/.msi/.apk kurulum-paket dosyaları + /dosyalar/eokul-formlar/*.zip
// Kurallar: yalnız GET; HEAD, bot/önizleme, başlangıcı 0 olmayan Range istekleri sayılmaz; yalnız 200/206 yanıtları.
const EXT=/\.(zip|exe|msi|apk)$/i;
const BOT=/bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|curl|wget|python-requests|python-urllib|go-http-client|headless|monitor|uptime|scan|scrapy|httpclient|libwww|axios|node-fetch|okhttp/i;
const ADLAR=[
 [/^okulpro-asistani/i,'eokul','Okul Pro Devamsızlık Rapor Asistanı'],
 [/^notgirisi-asistani/i,'not-girisi','Not Girişi Asistanı'],
 [/^evrak-asistani-ebys/i,'evrak','Evrak Asistanı EBYS'],
 [/^evrak-asistani-mudur-paketi/i,'mudur-paketi','Müdür Paketi'],
 [/^EvrakAsistani-OkulPaketi/i,'okul-paketi','Okul Paketi (Öğretmen + Müdür Yardımcısı, Windows)'],
 [/^ogretmen-yardimcisi-web/i,'ogretmen-yardimcisi-web','Öğretmen Yardımcısı web paketi'],
 [/^mudur-yardimcisi-web/i,'mudur-yardimcisi-web','Müdür Yardımcısı web paketi'],
 [/^FormToplayici/i,'form-toplayici','Form Toplayıcı'],
 [/^EvrakAsistani-SinifRehberlik/i,'sinif-rehberlik','Sınıf Rehberlik Yardımcısı (Windows)'],
 [/^sinif-rehberlik-yardimcisi/i,'sinif-rehberlik-zip','Sınıf Rehberlik Yardımcısı (zip)'],
 [/^EvrakAsistani-Rehberlik/i,'rehberlik','Rehberlik Yardımcısı (Windows)'],
 [/^rehberlik-yardimcisi/i,'rehberlik-zip','Rehberlik Yardımcısı (zip)'],
];
export function indirmeUrunu(path){
 let p;try{p=decodeURIComponent(path)}catch(e){p=path}
 if(!EXT.test(p))return null;
 const dosya=p.split('/').pop();
 if(p.startsWith('/dosyalar/eokul-formlar/'))return {urun:'eokul-formlar',ad:'e-Okul formları (aylık ZIP)',dosya};
 if(!p.startsWith('/indir/'))return null;
 for(const [re,urun,ad] of ADLAR)if(re.test(dosya))return {urun,ad,dosya};
 return {urun:'diger:'+dosya.toLowerCase().replace(/[^a-z0-9._-]/g,'_').slice(0,80),ad:dosya,dosya};
}
function bastanMi(rangeH){if(!rangeH)return true;const m=/^\s*bytes=(\d*)-/i.exec(String(rangeH));if(!m)return false;return m[1]===''?false:Number(m[1])===0;}
export function sayilmali(req,res,path){
 if(req.method!=='GET')return false;
 if(!(res.status===200||res.status===206))return false;
 if(!bastanMi(req.headers.get('Range')))return false;
 const sp=req.headers.get('Sec-Purpose')||req.headers.get('Purpose')||'';if(/prefetch|preview|prerender/i.test(sp))return false;
 const ua=req.headers.get('User-Agent')||'';if(!ua||BOT.test(ua))return false;
 return !!indirmeUrunu(path);
}
let hazir=null;
export function tablolariHazirla(env){if(!hazir){hazir=env.DB.batch([
 env.DB.prepare('CREATE TABLE IF NOT EXISTS indirme_sayac (urun TEXT PRIMARY KEY, ad TEXT, dosya TEXT, toplam INTEGER NOT NULL DEFAULT 0, son_tarih TEXT)'),
 env.DB.prepare('CREATE TABLE IF NOT EXISTS indirme_gunluk (tarih TEXT NOT NULL, urun TEXT NOT NULL, adet INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (tarih, urun))')
]).catch(e=>{hazir=null;throw e});}return hazir;}
export function istanbulGun(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);}
function gunOnce(n){return istanbulGun(new Date(Date.now()-n*86400000));}
export async function sayaciArtir(env,path){
 const u=indirmeUrunu(path);if(!u)return;
 await tablolariHazirla(env);
 const now=new Date().toISOString(),gun=istanbulGun();
 await env.DB.batch([
  env.DB.prepare('INSERT INTO indirme_sayac(urun,ad,dosya,toplam,son_tarih) VALUES(?,?,?,1,?) ON CONFLICT(urun) DO UPDATE SET toplam=toplam+1, dosya=excluded.dosya, ad=excluded.ad, son_tarih=excluded.son_tarih').bind(u.urun,u.ad,u.dosya,now),
  env.DB.prepare('INSERT INTO indirme_gunluk(tarih,urun,adet) VALUES(?,?,1) ON CONFLICT(tarih,urun) DO UPDATE SET adet=adet+1').bind(gun,u.urun)
 ]);
}
export async function ozet(env){
 await tablolariHazirla(env);
 const bugun=istanbulGun(),g7=gunOnce(6),g30=gunOnce(29);
 const t=await env.DB.prepare('SELECT urun,ad,dosya,toplam,son_tarih FROM indirme_sayac ORDER BY toplam DESC, urun').all();
 const g=await env.DB.prepare('SELECT urun, SUM(CASE WHEN tarih=? THEN adet ELSE 0 END) bugun, SUM(CASE WHEN tarih>=? THEN adet ELSE 0 END) son7, SUM(CASE WHEN tarih>=? THEN adet ELSE 0 END) son30 FROM indirme_gunluk GROUP BY urun').bind(bugun,g7,g30).all();
 const gm=new Map((g.results||[]).map(x=>[x.urun,x]));
 const bilinen=ADLAR.map(x=>({urun:x[1],ad:x[2]}));bilinen.push({urun:'eokul-formlar',ad:'e-Okul formları (aylık ZIP)'});
 const rows=new Map();
 for(const b of bilinen)rows.set(b.urun,{urun:b.urun,ad:b.ad,dosya:null,toplam:0,bugun:0,son7:0,son30:0,son_indirme:null});
 for(const x of (t.results||[])){const r=rows.get(x.urun)||{urun:x.urun,ad:x.ad||x.urun};const m=gm.get(x.urun)||{};rows.set(x.urun,{...r,ad:x.ad||r.ad,dosya:x.dosya,toplam:x.toplam||0,bugun:m.bugun||0,son7:m.son7||0,son30:m.son30||0,son_indirme:x.son_tarih});}
 const urunler=[...rows.values()].sort((a,b)=>b.toplam-a.toplam||a.ad.localeCompare(b.ad,'tr'));
 const top=k=>urunler.reduce((s,x)=>s+(x[k]||0),0);
 return {bugun_tarih:bugun,saat_dilimi:'Europe/Istanbul',toplam:{toplam:top('toplam'),bugun:top('bugun'),son7:top('son7'),son30:top('son30')},urunler};
}
export const ADMIN_HTML=`<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer">
<title>İndirme özeti — Yönetim</title>
<style>
body{margin:0;background:#fbf6ec;color:#2b2620;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.w{max-width:980px;margin:0 auto;padding:24px 16px}
h1{font-size:26px;margin:0 0 6px}.alt{color:#6b6258;margin:0 0 18px}
.kart{background:#fff;border:1px solid #eadfca;border-radius:14px;padding:16px;margin:0 0 16px;box-shadow:0 1px 3px rgba(0,0,0,.04)}
label{display:block;font-weight:600;margin-bottom:6px}
.satir{display:flex;gap:8px;flex-wrap:wrap}
input{flex:1;min-width:220px;padding:11px 12px;border:1px solid #d8c9ad;border-radius:10px;font-size:16px;background:#fffdf8}
button{padding:11px 18px;border:0;border-radius:10px;background:#c8642a;color:#fff;font-size:16px;font-weight:600;cursor:pointer}
button.ikincil{background:#efe4d0;color:#2b2620}
button:hover{filter:brightness(.96)}
.ozet{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 14px}
.kutu{flex:1;min-width:130px;background:#fff;border:1px solid #eadfca;border-radius:12px;padding:10px 14px}
.kutu b{display:block;font-size:24px}.kutu span{color:#6b6258;font-size:14px}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #eadfca;border-radius:12px;overflow:hidden}
th,td{padding:10px 12px;border-bottom:1px solid #f0e6d3;text-align:left}th{background:#f6ecda;font-size:14px}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
.tablo-sar{overflow-x:auto}
#durum{margin:8px 0;color:#8a3b12}
.gizli{display:none}
small{color:#6b6258}
</style></head>
<body><div class="w">
<h1>İndirme özeti</h1>
<p style="margin:0 0 10px"><a href="/admin" style="color:#8a3b12;cursor:pointer">← Yönetim paneli (yorumlar, indirmeler, lisanslar)</a></p>
<p class="alt">Ürün bazlı indirme sayıları. Kişisel veri tutulmaz. Tarihler Türkiye saatine (Europe/Istanbul) göredir.</p>
<div class="kart" id="giris">
<label for="anahtar">Yönetici anahtarı</label>
<div class="satir"><input id="anahtar" type="password" autocomplete="current-password" placeholder="Yönetici anahtarını yazın"><button id="goster" type="button">Özeti göster</button></div>
<p style="margin:10px 0 0"><label style="font-weight:400"><input id="hatirla" type="checkbox" style="min-width:auto"> Bu sekmede hatırla</label></p>
</div>
<p id="durum" role="status"></p>
<div id="sonuc" class="gizli">
<div class="ozet" id="kutular"></div>
<div class="tablo-sar"><table><thead><tr><th>Ürün</th><th>Son dosya</th><th class="n">Bugün</th><th class="n">Son 7 gün</th><th class="n">Son 30 gün</th><th class="n">Toplam</th><th>Son indirme</th></tr></thead><tbody id="govde"></tbody></table></div>
<p style="margin-top:12px"><button class="ikincil" id="yenile" type="button">Yenile</button> <button class="ikincil" id="cik" type="button">Anahtarı unut</button></p>
<p><small>HEAD istekleri, botlar ve devam ettirilen (baştan başlamayan) indirmeler sayılmaz.</small></p>
</div>
</div>
<script>
(function(){
var K='';var $=function(i){return document.getElementById(i)};
function durum(t){$('durum').textContent=t||'';}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function zaman(s){if(!s)return '—';try{return new Date(s).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'short',timeStyle:'short'});}catch(e){return esc(s);}}
function ciz(d){
 var t=d.toplam||{};
 $('kutular').innerHTML=[['Bugün',t.bugun],['Son 7 gün',t.son7],['Son 30 gün',t.son30],['Toplam',t.toplam]].map(function(x){return '<div class="kutu"><b>'+(x[1]||0)+'</b><span>'+x[0]+'</span></div>';}).join('');
 $('govde').innerHTML=(d.urunler||[]).map(function(u){return '<tr><td>'+esc(u.ad)+'</td><td><small>'+esc(u.dosya||'—')+'</small></td><td class="n">'+u.bugun+'</td><td class="n">'+u.son7+'</td><td class="n">'+u.son30+'</td><td class="n"><b>'+u.toplam+'</b></td><td>'+zaman(u.son_indirme)+'</td></tr>';}).join('');
 $('sonuc').classList.remove('gizli');
}
function yukle(){
 if(!K){durum('Önce yönetici anahtarını yazın.');return;}
 durum('Yükleniyor…');
 fetch('/api/admin/indirmeler',{headers:{'x-admin-key':K},cache:'no-store',credentials:'omit'}).then(function(r){
  if(r.status===403){durum('Anahtar yanlış.');$('sonuc').classList.add('gizli');try{sessionStorage.removeItem('indirmeAdmin')}catch(e){}return null;}
  if(!r.ok){durum('Sunucu hatası ('+r.status+').');return null;}
  return r.json();
 }).then(function(d){if(!d)return;ciz(d);durum('Güncellendi: '+new Date().toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul'}));if($('hatirla').checked){try{sessionStorage.setItem('indirmeAdmin',K)}catch(e){}}}).catch(function(){durum('Bağlantı hatası.');});
}
$('goster').addEventListener('click',function(){K=$('anahtar').value.trim();yukle();});
$('anahtar').addEventListener('keydown',function(e){if(e.key==='Enter'){K=$('anahtar').value.trim();yukle();}});
$('yenile').addEventListener('click',yukle);
$('cik').addEventListener('click',function(){K='';$('anahtar').value='';try{sessionStorage.removeItem('indirmeAdmin')}catch(e){}$('sonuc').classList.add('gizli');durum('Anahtar unutuldu.');});
try{var s=sessionStorage.getItem('indirmeAdmin');if(s){K=s;$('hatirla').checked=true;yukle();}}catch(e){}
})();
</script></body></html>`;
