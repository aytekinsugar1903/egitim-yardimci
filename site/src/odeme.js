// Akbank 3D_PAY_HOSTING (Ortak Ödeme Sayfası) — kart verisi bu Worker'a hiç gelmez.
// Gizli anahtarlar yalnız wrangler secret ile: AKBANK_MERCHANT_SAFE_ID, AKBANK_TERMINAL_SAFE_ID, AKBANK_SECRET_KEY.
// İsteğe bağlı takma adlar: AKBANK_CLIENT_ID (merchant), AKBANK_STORE_KEY (secret). AKBANK_ENV=test|canli.
// Hash alanı sırası: mewebstudio/pos AkbankPosCrypt::create3DHash (Akbank yeni sanal POS, 22 alan, HMAC-SHA512, Base64).
// Form adresi (test): https://virtualpospaymentgatewaypre.akbank.com/payhosting
// Form adresi (canlı): https://virtualpospaymentgateway.akbank.com/payhosting
// Dönüş doğrulaması: bankanın hashParams sırası + orderId, amount, responseCode zorunlu; başarı kodu VPS-0000.

const HASH_ALANLARI = [
  'paymentModel', 'txnCode', 'merchantSafeId', 'terminalSafeId', 'orderId', 'lang',
  'amount', 'ccbRewardAmount', 'pcbRewardAmount', 'xcbRewardAmount', 'currencyCode',
  'installCount', 'okUrl', 'failUrl', 'emailAddress', 'subMerchantId',
  'creditCard', 'expiredDate', 'cvv', 'randomNumber', 'requestDateTime', 'b2bIdentityNumber'
];

const KART_ALANLARI = [
  'creditcard', 'expireddate', 'cvv', 'cvv2', 'cvc', 'cvc2', 'cardnumber', 'card_number',
  'pan', 'kartno', 'kart_no', 'kartnumarasi', 'kartnumarası', 'sonkullanma', 'skt',
  'expiry', 'expirymonth', 'expiryyear', 'expiry_month', 'expiry_year', 'cardholder',
  'number', 'password', 'sifre', 'şifre'
];

// Satış sayfasındaki ürün kimliği → PRICES plan kodu (tutar her zaman sunucudaki fiyat listesinden).
const PLAN_HARITA = {
  'ogretmen-yardimcisi': 'oy',
  'rehberlik': 'rehberlik',
  'sinif-rehberlik': 'rehberlikhafif',
  'form-toplayici': 'form',
  'form-toplayici-bireysel': 'form',
  'mudur-paketi': 'mudur',
  'evrak': 'evrak',
  'evrak-kurum': 'evrak_kurum',
  'evrak-kurum20': 'evrak_kurum20',
  'dys': 'evrak',
  'belgenet': 'evrak',
  'eokul': 'eokul',
  'not-girisi': 'notgirisi',
  'mudur-yardimcisi': 'myp',
  'paket-oy-myp': 'oymyp',
  'es-dost': 'esdost',
  'paket-oy-myp-eokul': 'oymypeokul',
  'okul-lisansi': 'okul',
  'okul-lisansi-50': 'okul50',
  'rehberlik-okul': 'rehberlik_okul',
  'form-toplayici-okul': 'form_okul',
  'form-toplayici-ilce': 'form_ilce',
  'form-toplayici-il': 'form_il',
  'form-toplayici-diger-ilce': 'form_diger_ilce',
  'form-toplayici-diger-il': 'form_diger_il'
};

const JSON_H = {
  'content-type': 'application/json; charset=utf-8',
  'access-control-allow-origin': 'https://otonomevrak.com',
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'cache-control': 'no-store'
};

const HTML_H = {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff'};

export function prices(env) {
  try { return JSON.parse(env.PRICES); } catch (e) { return {planlar: {}}; }
}

export function posAyar(env) {
  const merchant = String(env.AKBANK_MERCHANT_SAFE_ID || env.AKBANK_CLIENT_ID || '').trim();
  const terminal = String(env.AKBANK_TERMINAL_SAFE_ID || '').trim();
  const secret = String(env.AKBANK_SECRET_KEY || env.AKBANK_STORE_KEY || '').trim();
  const envAd = String(env.AKBANK_ENV || 'test').trim().toLowerCase();
  const canli = envAd === 'canli' || envAd === 'production' || envAd === 'prod';
  const aktif = !!(merchant && terminal && secret);
  return {
    merchant,
    terminal,
    secret,
    aktif,
    canli,
    formUrl: canli
      ? 'https://virtualpospaymentgateway.akbank.com/payhosting'
      : 'https://virtualpospaymentgatewaypre.akbank.com/payhosting',
    apiUrl: canli
      ? 'https://api.akbank.com/api/v1/payment/virtualpos'
      : 'https://apipre.akbank.com/api/v1/payment/virtualpos'
  };
}

export function alan(v) {
  return v == null ? '' : String(v);
}

export async function hmacSha512B64(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    {name: 'HMAC', hash: 'SHA-512'},
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  const bytes = new Uint8Array(sig);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

export async function olustur3DHash(secret, form) {
  const birlesik = HASH_ALANLARI.map(k => alan(form[k])).join('');
  return hmacSha512B64(secret, birlesik);
}

export function hashParamsListesi(hashParams) {
  return String(hashParams || '').split('+').map(s => s.trim()).filter(Boolean);
}

export async function dogrulaDonusHash(secret, data, zorunlu) {
  const gerekli = zorunlu || ['orderId', 'amount', 'responseCode'];
  if (!secret || !data || !data.hashParams || !data.hash) return false;
  const params = hashParamsListesi(data.hashParams);
  for (const z of gerekli) {
    if (!params.includes(z) || !Object.prototype.hasOwnProperty.call(data, z)) return false;
  }
  const birlesik = params.map(k => alan(data[k])).join('');
  const hesap = await hmacSha512B64(secret, birlesik);
  return eq(hesap, String(data.hash));
}

export function eq(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function formatTutar(n) {
  const x = Math.round(Number(n) * 100) / 100;
  if (!Number.isFinite(x) || x <= 0) return null;
  return x.toFixed(2);
}

export function istanbulZaman(d) {
  const dt = d || new Date();
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23'
  });
  const p = {};
  for (const x of fmt.formatToParts(dt)) if (x.type !== 'literal') p[x.type] = x.value;
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}.000`;
}

export function rastgeleHex(byte) {
  const b = crypto.getRandomValues(new Uint8Array(byte || 64));
  return [...b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function siparisNo() {
  return 'OTN' + rastgeleHex(8);
}

export function kartAlaniVar(obj) {
  if (!obj || typeof obj !== 'object') return false;
  for (const k of Object.keys(obj)) {
    const n = k.toLowerCase().replace(/[\s-]/g, '');
    if (KART_ALANLARI.includes(n) || n.includes('creditcard') || n.includes('kartno')) return true;
    const v = obj[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && kartAlaniVar(v)) return true;
  }
  return false;
}

export function guvenliBankaKayit(data) {
  const al = [
    'txnCode', 'responseCode', 'responseMessage', 'hostResponseCode', 'hostMessage',
    'txnDateTime', 'merchantSafeId', 'terminalSafeId', 'orderId', 'authCode', 'rrn',
    'batchNumber', 'stan', 'amount', 'installCount', 'hashParams'
  ];
  const o = {};
  for (const k of al) if (data[k] != null) o[k] = String(data[k]).slice(0, 200);
  return o;
}

export function kalemleriHesapla(env, kalemler) {
  const P = prices(env).planlar || {};
  const adlar = {
    evrak: 'Evrak Asistanı',
    dys: 'Evrak Asistanı DYS',
    belgenet: 'Evrak Asistanı Belgenet'
  };
  if (!Array.isArray(kalemler) || !kalemler.length || kalemler.length > 12) return {hata: 'Sepet boş veya çok kalabalık.'};
  const satir = [];
  let toplam = 0;
  const gorulen = new Set();
  for (const k of kalemler) {
    const id = String((k && k.id) || '');
    const d = k && k.d === 't' ? 't' : 'y';
    const anahtar = id + ':' + d;
    if (gorulen.has(anahtar)) continue;
    const planKod = PLAN_HARITA[id];
    if (!planKod || !P[planKod]) return {hata: 'Geçersiz ürün: ' + id};
    const plan = P[planKod];
    const fiyat = d === 't' ? +plan.fiyat_tek : +plan.fiyat;
    if (!Number.isFinite(fiyat) || fiyat <= 0) return {hata: 'Ürün fiyatı tanımlı değil.'};
    gorulen.add(anahtar);
    toplam += fiyat;
    const ad = (id === 'dys' || id === 'belgenet') ? adlar[id] : (plan.ad || id);
    satir.push({id, plan: planKod, d, ad, tutar: fiyat});
  }
  if (!satir.length) return {hata: 'Sepet boş.'};
  const tutar = formatTutar(toplam);
  if (!tutar) return {hata: 'Tutar geçersiz.'};
  return {satir, tutar, toplam};
}

export function kisa(v, n) {
  v = String(v || '').replace(/\s+/g, ' ').trim();
  return v.length > n ? v.slice(0, n) : v;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
}

function j(o, s) {
  return new Response(JSON.stringify(o), {status: s || 200, headers: JSON_H});
}

export async function ensureOdeme(env) {
  await env.DB.prepare(
    'CREATE TABLE IF NOT EXISTS odemeler(id TEXT PRIMARY KEY, created INTEGER NOT NULL, durum TEXT NOT NULL, tutar TEXT NOT NULL, para TEXT NOT NULL DEFAULT \'TRY\', kalemler TEXT NOT NULL, ad TEXT, email TEXT, tel TEXT, fatura TEXT, ip TEXT, banka_kod TEXT, banka_mesaj TEXT, banka_rrn TEXT, banka_auth TEXT, banka_ozet TEXT, sonuc_ts INTEGER)'
  ).run();
  await env.DB.prepare('CREATE INDEX IF NOT EXISTS odeme_email ON odemeler(email, created)').run();
}

function izinliOrigin(u) {
  const h = (u.hostname || '').toLowerCase();
  if (h === 'otonomevrak.com' || h === 'www.otonomevrak.com') return u.origin.replace(/\/$/, '');
  if (h === 'localhost' || h === '127.0.0.1') return u.origin.replace(/\/$/, '');
  if (h.endsWith('.workers.dev') || h.endsWith('.pages.dev')) return u.origin.replace(/\/$/, '');
  return 'https://otonomevrak.com';
}

export function donusAdresi(req) {
  const u = new URL(req.url);
  return izinliOrigin(u) + '/odeme/sonuc';
}

async function limited(env, key, max, win) {
  const now = Date.now();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS attempts(key TEXT NOT NULL, ts INTEGER NOT NULL)').run();
  await env.DB.prepare('DELETE FROM attempts WHERE ts<?').bind(now - 86400000).run();
  const c = await env.DB.prepare('SELECT COUNT(*) n FROM attempts WHERE key=? AND ts>?').bind(key, now - win).first();
  if (c && c.n >= max) return true;
  await env.DB.prepare('INSERT INTO attempts VALUES(?,?)').bind(key, now).run();
  return false;
}

export async function odemeApi(req, env, u, ip) {
  const p = u.pathname.replace(/\/+$/, '') || u.pathname;
  if (req.method === 'OPTIONS') return new Response(null, {headers: JSON_H});
  if (p === '/api/odeme/durum') {
    const a = posAyar(env);
    return j({
      aktif: a.aktif,
      mesaj: a.aktif
        ? 'Kart ile ödeme, Akbank’ın güvenli ödeme sayfasında alınır. Kart bilgisi bu siteye girilmez.'
        : 'Kartla ödeme, bu sayfadaki Akbank güvenli ödeme formuyla yapılır. Test bilgileri bekleniyor.',
      model: '3D_PAY_HOSTING'
    });
  }
  if (p === '/api/odeme/baslat') return baslat(req, env, ip);
  if (p === '/api/odeme/sorgu') return sorgu(req, env, u);
  return j({error: 'yok'}, 404);
}

async function baslat(req, env, ip) {
  if (req.method !== 'POST') return j({error: 'method'}, 405);
  const a = posAyar(env);
  if (!a.aktif) return j({aktif: false, mesaj: 'Kartla ödeme, bu sayfadaki Akbank güvenli ödeme formuyla yapılır. Test bilgileri bekleniyor.'}, 503);
  let B;
  try { B = await req.json(); } catch (e) { return j({error: 'Geçersiz istek.'}, 400); }
  if (kartAlaniVar(B)) return j({error: 'Kart bilgisi bu sunucuya gönderilemez. Kart yalnızca Akbank’ın sayfasında girilir.'}, 400);
  try {
    if (await limited(env, 'odeme:' + ip, 8, 3600000)) return j({error: 'Çok fazla deneme. Bir süre sonra tekrar deneyin.'}, 429);
    await ensureOdeme(env);
    const ad = kisa(B.ad, 120), email = kisa(B.email || B.ep, 120).toLowerCase(), tel = kisa(B.tel, 40), fatura = kisa(B.fatura || B.fat, 500);
    if (!ad || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return j({error: 'Ad soyad / unvan ve geçerli bir e-posta gerekli.'}, 400);
    const hesap = kalemleriHesapla(env, B.kalemler || B.sepet);
    if (hesap.hata) return j({error: hesap.hata}, 400);
    const orderId = siparisNo();
    const now = Date.now();
    const okUrl = donusAdresi(req);
    const form = {
      paymentModel: '3D_PAY_HOSTING',
      txnCode: '3000',
      merchantSafeId: a.merchant,
      terminalSafeId: a.terminal,
      orderId,
      lang: 'TR',
      amount: hesap.tutar,
      currencyCode: '949',
      installCount: '1',
      okUrl,
      failUrl: okUrl,
      emailAddress: email,
      randomNumber: rastgeleHex(64),
      requestDateTime: istanbulZaman()
    };
    const hash = await olustur3DHash(a.secret, form);
    const gonder = {
      paymentModel: form.paymentModel,
      txnCode: form.txnCode,
      merchantSafeId: form.merchantSafeId,
      terminalSafeId: form.terminalSafeId,
      orderId: form.orderId,
      lang: form.lang,
      amount: form.amount,
      currencyCode: form.currencyCode,
      installCount: form.installCount,
      okUrl: form.okUrl,
      failUrl: form.failUrl,
      emailAddress: form.emailAddress,
      randomNumber: form.randomNumber,
      requestDateTime: form.requestDateTime,
      hash
    };
    await env.DB.prepare(
      'INSERT INTO odemeler(id,created,durum,tutar,para,kalemler,ad,email,tel,fatura,ip) VALUES(?,?,?,?,?,?,?,?,?,?,?)'
    ).bind(orderId, now, 'bekliyor', hesap.tutar, 'TRY', JSON.stringify(hesap.satir), ad, email, tel || null, fatura || null, String(ip || '').slice(0, 64)).run();
    return j({
      aktif: true,
      siparis: orderId,
      tutar: hesap.tutar,
      para: 'TRY',
      gateway: a.formUrl,
      method: 'POST',
      alanlar: gonder,
      mesaj: 'Kart bilgilerinizi Akbank’ın güvenli ödeme sayfasına girin. Kart numarası bu siteye gelmez.'
    });
  } catch (e) {
    return j({error: 'Sunucu hatası'}, 500);
  }
}

async function sorgu(req, env, u) {
  if (req.method !== 'GET') return j({error: 'method'}, 405);
  const id = kisa(u.searchParams.get('s') || u.searchParams.get('siparis') || '', 40);
  if (!id) return j({error: 'siparis gerekli'}, 400);
  try {
    await ensureOdeme(env);
    const r = await env.DB.prepare('SELECT id,created,durum,tutar,para,kalemler,banka_kod,banka_mesaj,sonuc_ts FROM odemeler WHERE id=?').bind(id).first();
    if (!r) return j({error: 'Sipariş bulunamadı.'}, 404);
    return j({
      siparis: r.id,
      durum: r.durum,
      tutar: r.tutar,
      para: r.para,
      kalemler: safeJson(r.kalemler),
      banka_kod: r.banka_kod || null,
      banka_mesaj: r.banka_mesaj || null,
      created: r.created,
      sonuc_ts: r.sonuc_ts || null
    });
  } catch (e) {
    return j({error: 'Sunucu hatası'}, 500);
  }
}

function safeJson(s) {
  try { return JSON.parse(s); } catch (e) { return []; }
}

function formDict(reqUrl, body) {
  const out = {};
  const src = body || new URL(reqUrl).searchParams;
  if (src && typeof src.forEach === 'function') {
    src.forEach((v, k) => { out[k] = v; });
  }
  return out;
}

export async function odemeSonuc(req, env, u) {
  const ip = (env.PROXY_KEY && req.headers.get('x-ey-proxy') === env.PROXY_KEY && req.headers.get('x-ey-ip'))
    || req.headers.get('cf-connecting-ip') || 'x';
  try {
    await ensureOdeme(env);
    if (req.method === 'GET' && (u.searchParams.get('s') || u.searchParams.get('siparis')) && !u.searchParams.get('responseCode')) {
      const id = kisa(u.searchParams.get('s') || u.searchParams.get('siparis') || '', 40);
      const r = await env.DB.prepare('SELECT * FROM odemeler WHERE id=?').bind(id).first();
      return sonucHtml(req, r, r ? {orderId: r.id, amount: r.tutar, responseCode: r.banka_kod, responseMessage: r.banka_mesaj} : null, r ? r.durum : 'yok');
    }
    let data = {};
    if (req.method === 'POST') {
      const ct = (req.headers.get('content-type') || '').toLowerCase();
      if (ct.includes('application/json')) {
        try { data = await req.json(); } catch (e) { data = {}; }
      } else {
        const txt = await req.text();
        data = formDict(req.url, new URLSearchParams(txt));
      }
    } else {
      data = formDict(req.url, u.searchParams);
    }
    if (kartAlaniVar({
      creditCard: data.creditCard, expiredDate: data.expiredDate, cvv: data.cvv,
      cardNumber: data.cardNumber, pan: data.pan
    })) {
      // Banka dönüşünde kart alanı beklenmez; varsa yok sayılır, kaydedilmez.
      delete data.creditCard; delete data.expiredDate; delete data.cvv;
      delete data.cardNumber; delete data.pan; delete data.cvc;
    }
    const a = posAyar(env);
    const orderId = kisa(data.orderId || data.siparis || '', 40);
    if (!orderId) return sonucHtml(req, null, null, 'eksik');
    const kayit = await env.DB.prepare('SELECT * FROM odemeler WHERE id=?').bind(orderId).first();
    if (!kayit) return sonucHtml(req, null, {orderId}, 'yok');
    if (kayit.durum === 'odendi') return sonucHtml(req, kayit, data, 'odendi');

    let durum = 'basarisiz';
    let kod = kisa(data.responseCode, 40);
    let mesaj = kisa(data.responseMessage || data.hostMessage, 200);
    if (!a.aktif) {
      durum = 'hash_hata';
      mesaj = 'Ödeme anahtarları tanımlı değil.';
    } else {
      const hashOk = await dogrulaDonusHash(a.secret, data);
      const tutarUyumu = eq(alan(data.amount), alan(kayit.tutar));
      const isyeriUyumu = eq(alan(data.merchantSafeId), a.merchant) && eq(alan(data.terminalSafeId), a.terminal);
      if (!hashOk || !tutarUyumu || !isyeriUyumu) {
        durum = 'hash_hata';
        kod = kod || 'HASH';
        mesaj = 'Ödeme doğrulanamadı.';
      } else if (kod === 'VPS-0000') {
        durum = 'odendi';
      } else {
        durum = 'basarisiz';
      }
    }
    const ozet = JSON.stringify(guvenliBankaKayit(data)).slice(0, 2000);
    await env.DB.prepare(
      'UPDATE odemeler SET durum=?, banka_kod=?, banka_mesaj=?, banka_rrn=?, banka_auth=?, banka_ozet=?, sonuc_ts=? WHERE id=? AND durum!=?'
    ).bind(
      durum,
      kod || null,
      mesaj || null,
      kisa(data.rrn, 40) || null,
      kisa(data.authCode, 40) || null,
      ozet,
      Date.now(),
      orderId,
      'odendi'
    ).run();
    const guncel = await env.DB.prepare('SELECT * FROM odemeler WHERE id=?').bind(orderId).first();
    return sonucHtml(req, guncel, data, guncel ? guncel.durum : durum);
  } catch (e) {
    return sonucHtml(req, null, null, 'hata');
  }
}

function kalemYazi(kayit) {
  const list = kayit && kayit.kalemler ? safeJson(kayit.kalemler) : [];
  if (!list.length) return '';
  return '<ul>' + list.map(x => '<li>' + esc(x.ad || x.id) + ' · ' + esc(x.d === 't' ? 'Tek seferlik' : 'Yıllık') + ' · ' + esc(String(x.tutar)) + ' TL</li>').join('') + '</ul>';
}

function sonucHtml(req, kayit, data, durum) {
  const origin = izinliOrigin(new URL(req.url));
  const basliklar = {
    odendi: 'Ödemeniz alındı',
    basarisiz: 'Ödeme tamamlanamadı',
    hash_hata: 'Ödeme doğrulanamadı',
    bekliyor: 'Ödeme bekleniyor',
    yok: 'Sipariş bulunamadı',
    eksik: 'Eksik bilgi',
    hata: 'Bir hata oluştu'
  };
  const baslik = basliklar[durum] || 'Ödeme sonucu';
  const siparis = kayit ? kayit.id : (data && data.orderId) || '';
  const tutar = kayit ? kayit.tutar : (data && data.amount) || '';
  let govde = '';
  if (durum === 'odendi') {
    govde = '<p>Kredi kartı ödemeniz Akbank güvenli ödeme sayfası üzerinden onaylandı. Lisans anahtarınız ve kurulum bilgileri, siparişte yazdığınız e-posta adresine kural olarak aynı veya en geç sonraki iş günü içinde gönderilir.</p>';
  } else if (durum === 'basarisiz') {
    govde = '<p>Ödeme banka tarafından onaylanmadı. Kartınızdan çekim yapılmamış olmalıdır. Dilerseniz yeniden deneyebilir veya havale / EFT ile sipariş verebilirsiniz.</p>';
  } else if (durum === 'hash_hata') {
    govde = '<p>Dönüş bilgisi doğrulanamadı; sipariş ödenmiş sayılmaz. Sorun sürerse <a href="/iletisim/">iletişim</a> sayfasından yazın.</p>';
  } else if (durum === 'bekliyor') {
    govde = '<p>Bu sipariş için henüz banka onayı gelmedi.</p>';
  } else if (durum === 'yok' || durum === 'eksik') {
    govde = '<p>Bu bağlantıyla eşleşen bir sipariş yok. Ödeme sayfasından yeniden deneyebilirsiniz.</p>';
  } else {
    govde = '<p>Sonuç şu an gösterilemiyor. Bir süre sonra tekrar deneyin veya bizimle iletişime geçin.</p>';
  }
  if (siparis) govde += '<p><b>Sipariş no:</b> ' + esc(siparis) + (tutar ? '<br><b>Tutar:</b> ' + esc(tutar) + ' TL' : '') + '</p>';
  if (kayit) govde += kalemYazi(kayit);
  if (durum === 'basarisiz' && kayit && kayit.banka_mesaj) govde += '<p><small>' + esc(kayit.banka_mesaj) + '</small></p>';
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(baslik)} – Evrak Asistanı</title>
<meta name="robots" content="noindex,nofollow">
<link rel="stylesheet" href="/site.css">
<script src="/ux.js" defer></script><script src="/tema.js" defer></script>
<style>.od-kart{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px;box-shadow:var(--sh);max-width:640px}.btn{cursor:pointer}a.btn{text-decoration:none}</style>
</head><body>
<a class="skip" href="#ana">İçeriğe geç</a>
<header class="top"><div class="w"><a class="logo" href="/"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="9" width="22" height="17" rx="5" fill="#0b1a33" stroke="#22d3ee" stroke-width="2"/><circle cx="12" cy="17" r="2.4" fill="#22d3ee"/><circle cx="20" cy="17" r="2.4" fill="#22d3ee"/><path d="M12 22h8M16 9V5" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="4" r="2" fill="#60a5fa"/></svg><span>Evrak Asistanı</span></a></div></header>
<main id="ana"><div class="w page"><p class="crumb"><a href="/">← Ana sayfa</a> · <a href="/odeme/">Sepet ve ödeme</a></p>
<section class="od-kart"><h1>${esc(baslik)}</h1>${govde}
<div class="btns" style="margin-top:16px"><a class="btn p" href="/odeme/">Ödeme sayfasına dön</a><a class="btn s" href="/iletisim/">İletişim</a></div>
</section></div></main>
<script>
(function(){
  try{
    if(window.top && window.top!==window.self){
      var u=new URL(location.href);
      if(!u.searchParams.get('ust')){
        u.searchParams.set('ust','1');
        if(${JSON.stringify(siparis)} && !u.searchParams.get('s')) u.searchParams.set('s', ${JSON.stringify(siparis)});
        window.top.location.replace(u.pathname+u.search);
      }
    }
  }catch(e){}
})();
</script>
</body></html>`;
  return new Response(html, {status: durum === 'odendi' ? 200 : (durum === 'yok' || durum === 'eksik' ? 404 : 200), headers: HTML_H});
}

export {HASH_ALANLARI, PLAN_HARITA, KART_ALANLARI};
