import test from 'node:test';
import assert from 'node:assert/strict';
import {odemeApi, odemeSonuc, hmacSha512B64} from '../src/odeme.js';

const PRICES = JSON.stringify({planlar:{
  eokul:{ad:'Okul Pro Devamsızlık Rapor Asistanı',fiyat:2000,fiyat_tek:4000},
  oy:{ad:'Öğretmen Yardımcısı',fiyat:500,fiyat_tek:1000}
}});

function mockDB(){
  const odemeler=new Map(), attempts=[];
  return {prepare(sql){
    const st={binds:[], bind(...a){st.binds=a;return st;},
      async run(){
        if(/INSERT INTO odemeler/i.test(sql)){
          const [id,created,durum,tutar,para,kalemler,ad,email,tel,fatura,ip]=st.binds;
          odemeler.set(id,{id,created,durum,tutar,para,kalemler,ad,email,tel,fatura,ip});
        } else if(/UPDATE odemeler SET durum/i.test(sql)){
          const [durum,banka_kod,banka_mesaj,banka_rrn,banka_auth,banka_ozet,sonuc_ts,id,notDurum]=st.binds;
          const r=odemeler.get(id); if(r && r.durum!==notDurum){ Object.assign(r,{durum,banka_kod,banka_mesaj,banka_rrn,banka_auth,banka_ozet,sonuc_ts}); }
        } else if(/INSERT INTO attempts/i.test(sql)){ attempts.push(st.binds); }
        return {meta:{changes:1}};
      },
      async first(){
        if(/COUNT\(\*\)/i.test(sql)) return {n:0};
        if(/FROM odemeler WHERE id/i.test(sql)) return odemeler.get(st.binds[0])||null;
        return null;
      }
    };
    return st;
  }, _odemeler:odemeler};
}

const envSecrets={
  PRICES,
  AKBANK_MERCHANT_SAFE_ID:'MERCH123',
  AKBANK_TERMINAL_SAFE_ID:'TERM123',
  AKBANK_SECRET_KEY:'secret-key-test',
  AKBANK_ENV:'test',
  DB:mockDB()
};

test('anahtarsız baslat 503 ve sahte form dönmez', async ()=>{
  const env={PRICES, DB:mockDB()};
  const req=new Request('http://127.0.0.1:8787/api/odeme/baslat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kalemler:[{id:'eokul',d:'y'}],ad:'Test',email:'t@t.com'})});
  const res=await odemeApi(req,env,new URL(req.url),'1.1.1.1');
  assert.equal(res.status,503);
  const j=await res.json();
  assert.equal(j.aktif,false);
  assert.equal(j.mesaj,'Kartla ödeme, bu sayfadaki Akbank güvenli ödeme formuyla yapılır. Test bilgileri bekleniyor.');
  assert.equal(j.gateway,undefined);
  assert.equal(j.alanlar,undefined);
});

test('kart alanı gelen baslat reddedilir', async ()=>{
  const req=new Request('http://127.0.0.1:8787/api/odeme/baslat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kalemler:[{id:'eokul',d:'y'}],ad:'Test',email:'t@t.com',creditCard:'4111111111111111',cvv:'123'})});
  const res=await odemeApi(req,envSecrets,new URL(req.url),'1.1.1.1');
  assert.equal(res.status,400);
  const j=await res.json();
  assert.match(j.error,/Kart bilgisi/);
});

test('başarılı baslat hash ve payhosting alanı üretir, kart alanı içermez, tutarı sunucu hesaplar', async ()=>{
  const env={...envSecrets, DB:mockDB()};
  const req=new Request('http://127.0.0.1:8787/api/odeme/baslat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kalemler:[{id:'eokul',d:'y',tutar:1}],ad:'Test Kullanici',email:'test@example.com'})});
  const res=await odemeApi(req,env,new URL(req.url),'203.0.113.9');
  assert.equal(res.status,200);
  const j=await res.json();
  assert.equal(j.aktif,true);
  assert.equal(j.tutar,'2000.00');
  assert.equal(j.gateway,'https://virtualpospaymentgatewaypre.akbank.com/payhosting');
  assert.equal(j.method,'POST');
  assert.equal(j.alanlar.paymentModel,'3D_PAY_HOSTING');
  assert.equal(j.alanlar.txnCode,'3000');
  assert.equal(j.alanlar.amount,'2000.00');
  assert.equal(j.alanlar.currencyCode,'949');
  assert.equal(j.alanlar.merchantSafeId,'MERCH123');
  assert.ok(j.alanlar.hash);
  assert.equal(j.alanlar.creditCard,undefined);
  assert.equal(j.alanlar.cvv,undefined);
  assert.equal(j.alanlar.expiredDate,undefined);
  const kayit=[...env.DB._odemeler.values()][0];
  assert.equal(kayit.tutar,'2000.00');
  assert.equal(kayit.durum,'bekliyor');
  assert.equal(kayit.ip,'203.0.113.9');
});

test('okUrl dönüşünde geçerli hash ve VPS-0000 siparişi odendi yapar', async ()=>{
  const env={...envSecrets, DB:mockDB()};
  const startReq=new Request('https://otonomevrak.com/api/odeme/baslat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kalemler:[{id:'ogretmen-yardimcisi',d:'y'}],ad:'Test',email:'test@example.com'})});
  const start=await odemeApi(startReq,env,new URL(startReq.url),'1.1.1.1');
  const j=await start.json();
  const orderId=j.siparis;
  const data={
    orderId,
    amount:'500.00',
    responseCode:'VPS-0000',
    responseMessage:'BASARILI',
    merchantSafeId:'MERCH123',
    terminalSafeId:'TERM123',
    hashParams:'orderId+amount+responseCode+merchantSafeId+terminalSafeId',
    rrn:'123',
    authCode:'ABC'
  };
  data.hash=await hmacSha512B64('secret-key-test', data.orderId+data.amount+data.responseCode+data.merchantSafeId+data.terminalSafeId);
  const body=new URLSearchParams(data).toString();
  const req=new Request('https://otonomevrak.com/odeme/sonuc',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body});
  const res=await odemeSonuc(req,env,new URL(req.url));
  assert.equal(res.status,200);
  const html=await res.text();
  assert.match(html,/Ödemeniz alındı/);
  assert.doesNotMatch(html,/4111|cvv/i);
  assert.equal(env.DB._odemeler.get(orderId).durum,'odendi');
});

test('sahte tutarlı dönüş hash_hata olur ve odendi sayılmaz', async ()=>{
  const env={...envSecrets, DB:mockDB()};
  const startReq=new Request('https://otonomevrak.com/api/odeme/baslat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kalemler:[{id:'eokul',d:'y'}],ad:'Test',email:'test@example.com'})});
  const start=await odemeApi(startReq,env,new URL(startReq.url),'1.1.1.1');
  const j=await start.json();
  const data={
    orderId:j.siparis,
    amount:'1.00',
    responseCode:'VPS-0000',
    merchantSafeId:'MERCH123',
    terminalSafeId:'TERM123',
    hashParams:'orderId+amount+responseCode+merchantSafeId+terminalSafeId'
  };
  data.hash=await hmacSha512B64('secret-key-test', data.orderId+data.amount+data.responseCode+data.merchantSafeId+data.terminalSafeId);
  const req=new Request('https://otonomevrak.com/odeme/sonuc',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()});
  const res=await odemeSonuc(req,env,new URL(req.url));
  const html=await res.text();
  assert.match(html,/doğrulanamadı/i);
  assert.equal(env.DB._odemeler.get(j.siparis).durum,'hash_hata');
});
