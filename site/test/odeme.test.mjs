// Akbank 3D hash ve ödeme yardımcıları — mewebstudio/pos AkbankPosCrypt test vektörleri (herkese açık kütüphane örnekleri, bizim işyeri anahtarımız değil).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  olustur3DHash, dogrulaDonusHash, kartAlaniVar, kalemleriHesapla, formatTutar,
  alan, posAyar, hmacSha512B64, guvenliBankaKayit
} from '../src/odeme.js';

const SECRET = '3230323330393034313735303032363031353172675f357637355f3273387373745f7233725f73323333383737335f323272383774767276327672323531355f';

const hostForm = {
  paymentModel: 'MODEL_3D_HOST',
  txnCode: '3000',
  merchantSafeId: '2023090417500272654BD9A49CF07574',
  terminalSafeId: '2023090417500284633D137A249DBBEB',
  orderId: '20240404A4B0',
  lang: 'TR',
  amount: '1.01',
  ccbRewardAmount: '1.00',
  pcbRewardAmount: '1.00',
  xcbRewardAmount: '1.00',
  currencyCode: '949',
  installCount: '1',
  okUrl: 'http://localhost/akbankpos/3d/response.php',
  failUrl: 'http://localhost/akbankpos/3d/response.php',
  subMerchantId: null,
  emailAddress: 'test@test.com',
  randomNumber: 'AEDDD8688E11A3DC588DAB2ED59B2F64D45E798761CEFF17F4DB47581072697890180C4195986250F89C2C67A04A3B96F0AC66AE99B49BB7BEE618FBD621C4CD',
  requestDateTime: '2024-04-04T21:11:41.000'
};

test('3D_HOST hash mewebstudio vektörüyle eşleşir', async () => {
  const h = await olustur3DHash(SECRET, hostForm);
  assert.equal(h, '36uUlZFNi+Fs928RPt9CUfKfq+2hTWKK6idWFXjwnO47Qz4pVk6bliSUY+4RGw8Fzcqz+MUWQQ2Grz2zk4l9og==');
});

test('3D hash kart alanları boşken de hesaplanır', async () => {
  const form = {
    paymentModel: '3D_PAY_HOSTING',
    txnCode: '3000',
    merchantSafeId: 'M',
    terminalSafeId: 'T',
    orderId: 'OTN1',
    lang: 'TR',
    amount: '500.00',
    currencyCode: '949',
    installCount: '1',
    okUrl: 'https://otonomevrak.com/odeme/sonuc',
    failUrl: 'https://otonomevrak.com/odeme/sonuc',
    emailAddress: 'a@b.com',
    randomNumber: 'AA',
    requestDateTime: '2026-12-01T11:00:00.000'
  };
  const h = await olustur3DHash(SECRET, form);
  assert.equal(typeof h, 'string');
  assert.ok(h.endsWith('==') || h.length > 20);
  const again = await olustur3DHash(SECRET, form);
  assert.equal(h, again);
});

test('dönüş hash doğrulaması zorunlu alanları ve imzayı kontrol eder', async () => {
  const data = {
    orderId: 'OTN1',
    amount: '500.00',
    responseCode: 'VPS-0000',
    hashParams: 'orderId+amount+responseCode'
  };
  data.hash = await hmacSha512B64(SECRET, 'OTN1500.00VPS-0000');
  assert.equal(await dogrulaDonusHash(SECRET, data), true);
  assert.equal(await dogrulaDonusHash(SECRET, {...data, amount: '1.00'}), false);
  const eksik = {orderId: 'OTN1', amount: '500.00', responseCode: 'VPS-0000', hashParams: 'orderId+amount', hash: data.hash};
  assert.equal(await dogrulaDonusHash(SECRET, eksik), false);
});

test('kart alanı içeren istek tespit edilir; normal sepet tespit edilmez', () => {
  assert.equal(kartAlaniVar({ad: 'Ali', email: 'a@b.com', kalemler: [{id: 'eokul', d: 'y'}]}), false);
  assert.equal(kartAlaniVar({creditCard: '4111111111111111'}), true);
  assert.equal(kartAlaniVar({cvv: '123'}), true);
  assert.equal(kartAlaniVar({kart_no: '4111'}), true);
});

test('tutar sunucu fiyat listesinden hesaplanır, istemci tutarı yok sayılır', () => {
  const env = {PRICES: JSON.stringify({planlar: {
    eokul: {ad: 'Okul Pro', fiyat: 2000, fiyat_tek: 4000},
    oy: {ad: 'Öğretmen Yardımcısı', fiyat: 500, fiyat_tek: 1000}
  }})};
  const r = kalemleriHesapla(env, [{id: 'eokul', d: 'y', tutar: 1}, {id: 'ogretmen-yardimcisi', d: 't'}]);
  assert.equal(r.hata, undefined);
  assert.equal(r.tutar, '3000.00');
  const bad = kalemleriHesapla(env, [{id: 'olmayan', d: 'y'}]);
  assert.ok(bad.hata);
});

test('formatTutar iki ondalık ve nokta ayırıcı kullanır', () => {
  assert.equal(formatTutar(2000), '2000.00');
  assert.equal(formatTutar(1.5), '1.50');
  assert.equal(formatTutar(0), null);
});

test('anahtarlar yokken pos aktif değildir', () => {
  const a = posAyar({});
  assert.equal(a.aktif, false);
  assert.equal(a.canli, false);
  assert.match(a.formUrl, /virtualpospaymentgatewaypre\.akbank\.com\/payhosting/);
  const b = posAyar({
    AKBANK_MERCHANT_SAFE_ID: 'm',
    AKBANK_TERMINAL_SAFE_ID: 't',
    AKBANK_SECRET_KEY: 's',
    AKBANK_ENV: 'canli'
  });
  assert.equal(b.aktif, true);
  assert.equal(b.canli, true);
  assert.match(b.formUrl, /virtualpospaymentgateway\.akbank\.com\/payhosting/);
  const c = posAyar({AKBANK_CLIENT_ID: 'm', AKBANK_STORE_KEY: 's'});
  assert.equal(c.aktif, false); // terminal yok
});

test('banka kaydına kart alanı yazılmaz', () => {
  const o = guvenliBankaKayit({orderId: '1', amount: '1.00', creditCard: '4111', cvv: '123', responseCode: 'VPS-0000'});
  assert.equal(o.orderId, '1');
  assert.equal(o.creditCard, undefined);
  assert.equal(o.cvv, undefined);
});

test('alan null ve undefined boş dizgiye çevrilir', () => {
  assert.equal(alan(null), '');
  assert.equal(alan(undefined), '');
  assert.equal(alan(0), '0');
});
