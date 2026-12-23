/* Evrak Asistanı · ÖY · Sene Sonu Çalışma Raporum. Yayıncı: Eyüp ŞEKER.
   - Word/PDF/Yazdır ile alınan her evrak için bu cihazda yalnız şunlar kaydedilir: tarih, evrak türü/başlığı, kategori, sınıf ve ders (varsa).
     Öğrenci adı ve belge içeriği KAYDEDİLMEZ. Hiçbir veri ağa çıkmaz.
   - "Sene Sonu Çalışma Raporum" şablonu bu kayıt defterinden ay ve kategori özeti çıkarır; öğretmen satır ekleyip çıkarabilir, serbest metni düzenler,
     Word (.docx) olarak alır (uygulamanın evrak Word çıktısıyla aynı yöntem). */
(function (root) {
'use strict';
if (typeof document === 'undefined' || typeof OY === 'undefined' || !OY.T) return;
var KEY = 'oy_evrak_log', ID = 'sene_sonu_rapor';
var AYAD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
var DONEMLER = ['Tüm eğitim-öğretim yılı', '1. dönem (Eylül – Ocak)', '2. dönem (Şubat – Ağustos)'];
var NOT_RAPOR = 'Bu rapor, bu cihazda tutulan tarihli çalışma kayıtlarından (Word/PDF alınan evraklar) otomatik derlenmiş, öğretmen tarafından düzenlenmiştir. Kayıtlarda öğrenci adı veya belge içeriği bulunmaz.';

function LS(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
function SS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function bugun() { return OY.isGunuBugun ? OY.isGunuBugun() : new Date().toISOString().slice(0, 10); }
function trd(iso) { return OY.trDate ? OY.trDate(iso) : iso; }
function satirlar(v) { return String(v || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); }
function kisa(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function bilgi(t, err) { if (typeof root.msg === 'function') root.msg(t, err); }
function kayitlar() { var L = LS(KEY, []); return Array.isArray(L) ? L : []; }

/* ---------- 1) Kayıt defteri: tarih + evrak türü + sınıf/ders ---------- */
function etiketMi(b) {
  if (!b) return false;
  if (b.closest && b.closest('#' + ID + 'Kutu')) return false;
  if (/^(bDocx|bPdf|bPrint)$/.test(b.id || '')) return true;
  var t = (b.textContent || '').trim();
  return /^(Word \(\.docx\) indir|PDF olarak kaydet|Yazdır( \/ PDF)?)/.test(t) && !!(b.closest && b.closest('#work'));
}
function kayitEkle() {
  var c = root.cur || {}, F = root.F || {};
  if (c.id === ID) return;
  var h2 = document.querySelector('#work h2');
  var baslik = kisa(c.baslik || (h2 && h2.textContent) || '', 120);
  if (!baslik) return;
  var t = (typeof F.tarih === 'string' && /^\d{4}-\d\d-\d\d$/.test(F.tarih)) ? F.tarih : bugun();
  var r = { t: t, id: c.id || '', b: baslik, k: kisa(c.kat || '', 60), z: Date.now() };
  if (typeof F.sinif === 'string' && F.sinif.trim()) r.s = kisa(F.sinif, 24);
  if (typeof F.ders === 'string' && F.ders.trim()) r.d = kisa(F.ders, 40);
  var L = kayitlar();
  // Aynı evrak için Word + PDF + Yazdır art arda basılırsa tek kayıt sayılır (20 sn)
  if (L.some(function (x) { return x.id === r.id && x.b === r.b && x.t === r.t && (x.s || '') === (r.s || '') && Math.abs(r.z - x.z) < 20000; })) return;
  L.push(r); SS(KEY, L.slice(-5000));
}
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('button');
  if (!b || !etiketMi(b)) return;
  try { kayitEkle(); } catch (x) {}
}, true);

/* ---------- 2) Özet üretimi ---------- */
function aralik(f) {
  var m = /^(\d{4})/.exec(String(f.egitim_yili || '')), y = m ? +m[1] : (new Date().getMonth() >= 8 ? new Date().getFullYear() : new Date().getFullYear() - 1);
  var bas = y + '-09-01', bit = (y + 1) + '-08-31', d = String(f.donem || '');
  if (d.indexOf('1. dönem') === 0) { bas = y + '-09-01'; bit = (y + 1) + '-01-31'; }
  else if (d.indexOf('2. dönem') === 0) { bas = (y + 1) + '-02-01'; bit = (y + 1) + '-08-31'; }
  if (/^\d{4}-\d\d-\d\d$/.test(f.bas || '') && /^\d{4}-\d\d-\d\d$/.test(f.bit || '')) { bas = f.bas; bit = f.bit; }
  return [bas, bit];
}
function ozet(f) {
  var ar = aralik(f), L = kayitlar().filter(function (x) { return x && x.t >= ar[0] && x.t <= ar[1]; }).sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : (a.z || 0) - (b.z || 0); });
  var ay = {}, ayS = [], kat = {}, katS = [];
  L.forEach(function (x) {
    var a = x.t.slice(0, 7), k = x.k || 'Diğer';
    if (!ay[a]) { ay[a] = { n: 0, c: {} }; ayS.push(a); }
    ay[a].n++; ay[a].c[x.b] = (ay[a].c[x.b] || 0) + 1;
    if (!kat[k]) { kat[k] = { n: 0, c: {} }; katS.push(k); }
    kat[k].n++; kat[k].c[x.b] = (kat[k].c[x.b] || 0) + 1;
  });
  function dok(c) { return Object.keys(c).map(function (b) { return b + (c[b] > 1 ? ' (' + c[b] + ')' : ''); }).join('; '); }
  var ayM = ayS.sort().map(function (a) { var p = a.split('-'); return AYAD[+p[1] - 1] + ' ' + p[0] + ' – ' + ay[a].n + ' çalışma: ' + dok(ay[a].c); });
  var katM = katS.sort(function (a, b) { return kat[b].n - kat[a].n || a.localeCompare(b, 'tr'); }).map(function (k) { return k + ' – ' + kat[k].n + ': ' + dok(kat[k].c); });
  var lst = L.slice(0, 600).map(function (x) { return trd(x.t) + ' – ' + x.b + (x.s || x.d ? ' (' + [x.s, x.d].filter(Boolean).join(', ') + ')' : ''); });
  return { toplam: L.length, ay: ayM, kat: katM, liste: lst, aralik: ar };
}
function doldur(f) {
  var o = ozet(f);
  f.ay_ozet = o.ay.join('\n'); f.kat_ozet = o.kat.join('\n'); f.liste = o.liste.join('\n');
  return o;
}

/* ---------- 3) Şablon (menüde: Raporlar) ---------- */
function ul(items, bos) { return { t: 'ul', items: items.length ? items : [bos] }; }
function serbest(v, bos) { var s = satirlar(v); return s.length > 1 ? [{ t: 'ul', items: s }] : [{ t: 'p', x: s[0] || bos }]; }
function sablon() {
  if (OY.T.some(function (t) { return t.id === ID; })) return;
  OY.T.push({
    id: ID, kat: 'Raporlar', baslik: 'Sene Sonu Çalışma Raporum', noEv: true,
    kaynak: 'Özgün rapor taslağı; resmî format zorunluluğu yoktur. Ay ve kategori özeti bu cihazda tutulan tarihli çalışma kayıtlarından çıkarılır (öğrenci adı/içerik tutulmaz); satırları +/− ile düzenleyebilirsiniz.',
    alan: [
      { k: 'donem', l: 'Dönem', type: 'select', opts: DONEMLER },
      { k: 'bas', l: 'Özel başlangıç tarihi (isteğe bağlı)', type: 'date' },
      { k: 'bit', l: 'Özel bitiş tarihi (isteğe bağlı)', type: 'date' },
      { k: 'ay_ozet', l: 'Aylara göre çalışma özeti', type: 'list', add: '+ Ay satırı ekle' },
      { k: 'kat_ozet', l: 'Kategorilere göre çalışma özeti', type: 'list', add: '+ Kategori satırı ekle' },
      { k: 'liste', l: 'Yapılan çalışmaların listesi', type: 'list', add: '+ Çalışma ekle' },
      { k: 'basarilar', l: 'Başarılar ve olumlu gelişmeler', type: 'area' },
      { k: 'sorunlar', l: 'Karşılaşılan sorunlar', type: 'area' },
      { k: 'oneriler', l: 'Öneriler', type: 'area' },
      { k: 'tarih', l: 'Rapor tarihi', type: 'date' }
    ],
    build: function (p, f) {
      p = p || {}; f = f || {};
      var ar = aralik(f), yil = f.egitim_yili || OY.egitimYili();
      var ust = OY.resmiUst ? OY.resmiUst(p) : [{ t: 'center', x: 'T.C.' }];
      var b = ust.concat([{ t: 'h1', x: (yil + ' EĞİTİM-ÖĞRETİM YILI SENE SONU ÇALIŞMA RAPORU').toLocaleUpperCase('tr-TR') }]);
      b.push({ t: 'kv', rows: [['Öğretmen', p.ad || '……………………'], ['Branş', p.brans || '……………………'], ['Okul', p.okul || '……………………'], ['Eğitim-öğretim yılı', yil], ['Rapor dönemi', (f.donem || DONEMLER[0]) + ' · ' + trd(ar[0]) + ' – ' + trd(ar[1])]] });
      b.push({ t: 'h2', x: '1. Aylara Göre Çalışma Özeti' }); b.push(ul(satirlar(f.ay_ozet), 'Bu dönem için kayıtlı çalışma bulunmamaktadır.'));
      b.push({ t: 'h2', x: '2. Kategorilere Göre Çalışma Özeti' }); b.push(ul(satirlar(f.kat_ozet), 'Bu dönem için kayıtlı çalışma bulunmamaktadır.'));
      b.push({ t: 'h2', x: '3. Yapılan Çalışmaların Listesi' }); b.push(ul(satirlar(f.liste), 'Liste boştur.'));
      b.push({ t: 'h2', x: '4. Başarılar ve Olumlu Gelişmeler' }); serbest(f.basarilar, 'Belirtilecek husus yoktur.').forEach(function (x) { b.push(x); });
      b.push({ t: 'h2', x: '5. Karşılaşılan Sorunlar' }); serbest(f.sorunlar, 'Belirtilecek sorun yoktur.').forEach(function (x) { b.push(x); });
      b.push({ t: 'h2', x: '6. Öneriler' }); serbest(f.oneriler, 'Belirtilecek öneri yoktur.').forEach(function (x) { b.push(x); });
      b.push({ t: 'note', x: NOT_RAPOR });
      b.push({ t: 'p', x: 'Bilgilerinize arz ederim. ' + trd(f.tarih || bugun()) });
      b.push({ t: 'sign', names: [(p.ad || '……………………') + '\n' + (p.brans ? p.brans + ' Öğretmeni' : 'Öğretmen')] });
      b.push({ t: 'onay', x: 'UYGUNDUR', tarih: trd(f.tarih || bugun()), ad: p.mudur || '……………………', unvan: 'Okul Müdürü' });
      return b;
    }
  });
}

/* ---------- 4) Ekranda "Kayıtlardan doldur" kutusu ---------- */
function kutu() {
  var form = document.getElementById('dform'); if (!form || document.getElementById(ID + 'Kutu')) return;
  var n = kayitlar().length, sayi = document.createElement('span');
  sayi.textContent = 'Bu cihazdaki çalışma kaydı: ' + n + '. ';
  var d = document.createElement('div'); d.id = ID + 'Kutu'; d.className = 'noprint';
  d.setAttribute('style', 'border:2px solid #c2410c;border-radius:8px;padding:8px 12px;margin:8px 0;background:#eef3ff');
  var b = document.createElement('b'); b.textContent = 'Kayıtlardan doldur: ';
  var a = document.createElement('span'); a.setAttribute('style', 'font-size:14px;color:#333'); a.textContent = 'Seçtiğiniz dönemdeki Word/PDF/Yazdır kayıtlarından ay ve kategori özetini ve listeyi yeniden oluşturur (bu üç liste değiştirilir; serbest metinleriniz korunur). Öğrenci adı ve belge içeriği tutulmaz.';
  var btn = document.createElement('button'); btn.id = ID + 'Btn'; btn.type = 'button'; btn.textContent = 'Kayıtlardan doldur'; btn.style.cursor = 'pointer';
  btn.addEventListener('click', function () {
    var F = root.F; form.querySelectorAll('[name]').forEach(function (i) { F[i.name] = i.value; });
    var o = doldur(F); SS('oy_f_' + ID, F); root.sel(ID);
    bilgi(o.toplam ? o.toplam + ' kayıttan özet oluşturuldu. Satırları +/− ile düzenleyebilirsiniz.' : 'Seçilen dönemde kayıt bulunamadı. Evraklardan Word/PDF aldıkça kayıt oluşur; satırları elle de ekleyebilirsiniz.', !o.toplam);
  });
  var tem = document.createElement('button'); tem.type = 'button'; tem.className = 'sec'; tem.textContent = 'Kayıt defterini temizle'; tem.style.cursor = 'pointer'; tem.style.marginLeft = '8px';
  tem.addEventListener('click', function () { if (tem.dataset.c !== '1') { tem.dataset.c = '1'; tem.textContent = 'Emin misiniz? Tekrar tıklayın'; return; } SS(KEY, []); root.sel(ID); });
  d.appendChild(b); d.appendChild(sayi); d.appendChild(a); d.appendChild(document.createElement('br')); d.appendChild(btn); d.appendChild(tem);
  form.parentNode.insertBefore(d, form);
}

function kanca() {
  sablon();
  if (typeof root.sel !== 'function') { setTimeout(kanca, 30); return; }
  if (!root.__senesonuSel) {
    root.__senesonuSel = true;
    var eski = root.sel;
    var yeni = function (id) {
      var ilk = false;
      if (id === ID) { var s = LS('oy_f_' + ID, null); ilk = !s || (!s.ay_ozet && !s.kat_ozet && !s.liste); }
      var r = eski.apply(this, arguments);
      if (id === ID) {
        try {
          if (ilk && kayitlar().length && root.F) { var F = root.F; doldur(F); SS('oy_f_' + ID, F); var r2 = eski.apply(this, arguments); kutu(); return r2; }
          kutu();
        } catch (e) {}
      }
      return r;
    };
    root.sel = yeni; try { sel = yeni; } catch (e) {}
  }
  if (typeof root.cats === 'function') root.cats();
}
kanca();
root.SeneSonuRapor = { KEY: KEY, ozet: ozet, kayitlar: kayitlar };
})(window);
