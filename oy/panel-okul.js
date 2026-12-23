/* Sabit Bilgiler paneli — Müdür Yardımcısı ve Öğretmen Yardımcısı ortak taslak (18.12.2026). Yayınlanmadı. */
(function () {
'use strict';
if (window.PO) return;
var APP = /\/oy\//.test(location.pathname) ? 'oy' : 'myp';
var KEY = 'po_sabit_v1';
var GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
var DUZEYLER = ['H', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
var ROLLER0 = ['Atölye şefi', 'Dal şefi', 'Laboratuvar şefi', 'Alan şefi', 'Zümre başkanı', 'Sınıf rehber öğretmeni', 'Kulüp danışman öğretmeni'];
var BRANSLAR0 = ['Türk Dili ve Edebiyatı', 'Matematik', 'Fizik', 'Kimya', 'Biyoloji', 'Tarih', 'Coğrafya', 'Felsefe', 'Din Kültürü ve Ahlak Bilgisi', 'İngilizce', 'Almanca', 'Arapça', 'Beden Eğitimi', 'Görsel Sanatlar', 'Müzik', 'Bilişim Teknolojileri', 'Rehberlik', 'Meslek Dersleri'];

/* ---------- yardımcılar ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function trk(s) { return String(s == null ? '' : s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ı/g, 'i').replace(/\s+/g, ' ').trim(); }
function trUst(s) { return String(s || '').replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase(); }
function basHarf(s) {
  return String(s || '').trim().split(/\s+/).map(function (w) {
    if (!w) return w;
    if (/^[A-ZÇĞİÖŞÜ]\.([A-ZÇĞİÖŞÜ]\.)*$/.test(w)) return w;
    var l = w.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
    return l.replace(/(^|[\/\-(])([a-zçğıöşü])/g, function (m, a, b) { return a + trUst(b); });
  }).join(' ');
}
function uid() { return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function klon(o) { return JSON.parse(JSON.stringify(o)); }
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
var EPOSTA = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

/* ---------- durum ---------- */
function bos() {
  return { v: 1, okul: { okul: '', il: '', ilce: '', adres: '', telefon: '', epostalar: [''], mudur: '', myler: [''], tur: '', turEk: [], ogretim: '', yil: '2026-2027', detsis: '', ek: [] },
    ogretmenler: [], branslar: BRANSLAR0.slice(), roller: ROLLER0.slice(),
    ziller: { tam: [], sabah: [], ogle: [] },
    cerceve: { alanlar: [], ozel: '', onay: {} }, secimler: {},
    program: { kapali: [], atamalar: [], siniflar: [] },
    kisaltma: {}, bildirim: { konu: '', metin: '' }, ui: {} };
}
var D = null;
function yukle() {
  D = lsGet(KEY);
  if (!D || !D.okul) D = bos();
  var b = bos();
  Object.keys(b).forEach(function (k) { if (D[k] == null) D[k] = b[k]; });
  Object.keys(b.okul).forEach(function (k) { if (D.okul[k] == null) D.okul[k] = b.okul[k]; });
  ['tam', 'sabah', 'ogle'].forEach(function (k) { D.ziller[k] = D.ziller[k] || []; });
  D.program.siniflar = D.program.siniflar || [];
  mevcutVeriyiAl();
}
function kaydet() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { toast('Kaydedilemedi: ' + e.message); } durumYaz(); }
/* Mevcut profilden / öğretmen listesinden ilk açılışta veri al (üzerine yazmaz) */
function mevcutVeriyiAl() {
  var o = D.okul, p = null;
  try { if (APP === 'myp' && typeof S !== 'undefined' && S && S.profil) p = S.profil; } catch (e) {}
  if (!p && APP === 'myp') { var m = lsGet('myp_v1'); p = m && m.profil; }
  if (APP === 'oy') p = lsGet('oy_profil_v1');
  if (p) {
    if (!o.okul && p.okul) o.okul = p.okul;
    if (!o.il && p.il) o.il = p.il;
    if (!o.ilce && p.ilce) o.ilce = p.ilce;
    if (!o.mudur && p.mudur) o.mudur = p.mudur;
    if (!o.detsis && p.detsis) o.detsis = p.detsis;
    if (!o.tur && p.tur) { var t = turBul(p.tur); if (t) o.tur = t.id; else if (!o.turEk.includes(p.tur)) { o.turEk.push(p.tur); o.tur = 'ek:' + p.tur; } }
    if (p.my && (!o.myler.length || (o.myler.length === 1 && !o.myler[0]))) o.myler = [p.my];
  }
  if (!D.ogretmenler.length) {
    var kaynak = [];
    if (APP === 'myp') { var mm = lsGet('myp_v1'); if (mm && mm.ogretmen) kaynak = mm.ogretmen; }
    if (!kaynak.length) kaynak = lsGet('ea_ogretmenler') || [];
    kaynak.forEach(function (t) {
      var ad = typeof t === 'string' ? t : t.ad;
      if (!ad) return;
      D.ogretmenler.push({ id: uid(), ad: basHarf(ad), brans: bransDuzelt(typeof t === 'object' ? t.brans : ''), eposta: (t && t.eposta) || '', tel: (t && t.tel) || '', dal: '', sinif: '', roller: [], statu: (t && t.statu) || '' });
    });
  }
}
function mevcutlaraYaz() {
  try {
    if (APP === 'myp' && typeof S !== 'undefined' && S) {
      S.profil = S.profil || {};
      var o = D.okul;
      if (o.okul) S.profil.okul = o.okul; if (o.il) S.profil.il = o.il; if (o.ilce) S.profil.ilce = o.ilce;
      if (o.mudur) S.profil.mudur = o.mudur; if (o.detsis) S.profil.detsis = o.detsis;
      var my0 = (o.myler || []).filter(Boolean)[0]; if (my0) S.profil.my = my0;
      var ta = turAdi(o.tur); if (ta) S.profil.tur = ta;
      S.ogretmen = S.ogretmen || [];
      D.ogretmenler.forEach(function (t) {
        var e = S.ogretmen.find(function (x) { return trk(x.ad) === trk(t.ad); });
        if (e) { if (t.brans) e.brans = t.brans; if (t.tel) e.tel = t.tel; e.eposta = t.eposta || e.eposta || ''; }
        else S.ogretmen.push({ ad: t.ad, brans: t.brans || '', statu: t.statu || 'Kadrolu', tel: t.tel || '', eposta: t.eposta || '' });
      });
      if (typeof save === 'function') save();
    }
    if (APP === 'oy') {
      var p = lsGet('oy_profil_v1') || {};
      if (D.okul.okul) p.okul = D.okul.okul; if (D.okul.il) p.il = D.okul.il; if (D.okul.ilce) p.ilce = D.okul.ilce; if (D.okul.mudur) p.mudur = D.okul.mudur;
      localStorage.setItem('oy_profil_v1', JSON.stringify(p));
    }
  } catch (e) { console.warn('po sync', e); }
}

/* ---------- geri alma ---------- */
var geriYigin = [];
function anlikGoruntu(etiket) {
  geriYigin.push({ etiket: etiket, d: JSON.stringify(D), sec: seciliOgr, t: Date.now() });
  if (geriYigin.length > 40) geriYigin.shift();
}
function geriAl() {
  var g = geriYigin.pop();
  if (!g) { toast('Geri alınacak silme yok.'); return; }
  D = JSON.parse(g.d); if (g.sec && D.ogretmenler.some(function (x) { return x.id === g.sec; })) seciliOgr = g.sec; kaydet(); ciz();
  toast('Geri alındı: ' + g.etiket);
}
document.addEventListener('keydown', function (e) {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || (e.key !== 'z' && e.key !== 'Z')) return;
  if (!document.body.classList.contains('po-panel-acik')) return;
  if (!geriYigin.length) return;
  var son = geriYigin[geriYigin.length - 1];
  var a = document.activeElement, yaziyor = a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !a.readOnly;
  if (yaziyor && a._poZaman && a._poZaman > son.t) return;
  e.preventDefault(); geriAl();
}, true);
document.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('#poPanel')) e.target._poZaman = Date.now(); }, true);

/* ---------- bildirim ---------- */
var toastZaman = null;
function toast(msg, geriDugmesi) {
  var t = $('#poToast'); if (t) t.remove();
  t = document.createElement('div'); t.id = 'poToast';
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (geriDugmesi ? '<button type="button" data-po="gerial">Geri al (Ctrl+Z)</button>' : '');
  var st = document.getElementById('poStatus');
  if (st && document.body.classList.contains('po-acik')) { t.className = 'po-toast-durum'; st.appendChild(t); }
  else document.body.appendChild(t);
  clearTimeout(toastZaman); toastZaman = setTimeout(function () { t.remove(); }, geriDugmesi ? 7000 : 3500);
}

/* ---------- çerçeve programı ---------- */
var C = window.PO_CERCEVE || { turler: [], yillar: {}, mtal: {} };
function turBul(ad) {
  var a = trk(ad); if (!a) return null;
  var t = C.turler.find(function (x) { return x.id === a || trk(x.ad) === a; }); if (t) return t;
  if (/imam ?hatip ortaokul/.test(a)) return turId('iho');
  if (/imam ?hatip|ihl|aihl/.test(a)) return turId('aihl');
  if (/meslek|teknik|mtal|programli/.test(a)) return /teknik program|anadolu teknik/.test(a) && !/mesleki ve teknik/.test(a) ? turId('mtal_atp') : turId('mtal_amp');
  if (/sosyal bilim/.test(a)) return turId(/hazir/.test(a) ? 'sbl_haz' : 'sbl');
  if (/fen lisesi/.test(a)) return turId(/hazir/.test(a) ? 'fl_haz' : 'fl');
  if (/anadolu lisesi/.test(a)) return turId(/hazir/.test(a) ? 'al_haz' : 'al');
  if (/ortaokul/.test(a)) return turId('oo');
  if (/ilkokul/.test(a)) return turId('io');
  return null;
}
function turId(id) { return C.turler.find(function (x) { return x.id === id; }); }
function turAdi(id) { if (!id) return ''; if (/^ek:/.test(id)) return id.slice(3); var t = turId(id); return t ? t.ad : id; }
function turBilgi(id) { return turId(id) || null; }
function yilVeri(yil, tur) { var y = C.yillar[yil]; return y ? y[tur] : null; }
function kullaniciCerceve(yil, tur) { var k = lsGet('po_cerceve_kullanici') || {}; return k[yil + '|' + tur] || null; }
function kullaniciCerceveYaz(yil, tur, veri) { var k = lsGet('po_cerceve_kullanici') || {}; if (veri) k[yil + '|' + tur] = veri; else delete k[yil + '|' + tur]; localStorage.setItem('po_cerceve_kullanici', JSON.stringify(k)); }
function cerceveDurum(yil, tur) {
  if (!tur) return { durum: 'eksik', not: 'Okul türü seçilmedi.' };
  var u = kullaniciCerceve(yil, tur); if (u) return { durum: 'kullanici', not: 'Okulun yüklediği liste kullanılıyor (' + (u.kaynak || 'Excel') + ').' };
  if (/^ek:/.test(tur)) return { durum: 'eksik', not: 'Eklenen okul türü için liste yok. Excel ile yükleyin.' };
  if (!C.yillar[yil]) return { durum: 'eksik', not: yil + ' için çerçeve programı yüklü değil. Excel ile yükleyin.' };
  var v = yilVeri(yil, tur); if (!v) return { durum: 'eksik', not: 'Bu tür için liste yok.' };
  if (v.durum === 'kontrol' && D.cerceve.onay[yil + '|' + tur]) return { durum: 'onaylandi', not: 'Okul, önceki yıl listesini ' + yil + ' için onayladı.', v: v };
  return { durum: v.durum, not: v.not || '', v: v };
}
function mtalTablolar(alan) {
  var a = trk(alan);
  function bul(set) { var keys = Object.keys(set); var k = keys.find(function (x) { return trk(x) === a; }); if (!k && C.alanEsleme && C.alanEsleme[alan]) k = C.alanEsleme[alan]; return k ? set[k] : null; }
  var es = C.alanEsleme || {};
  var t26 = bul(C.mtal['2026'] || {}), t24 = bul(C.mtal['2024'] || {});
  if (!t24) { var eski = Object.keys(es).find(function (k) { return es[k] === alan; }); if (eski) t24 = (C.mtal['2024'] || {})[eski] || null; }
  return { '2026': t26, '2024': t24 };
}
function alanListesi() {
  var s = {};
  Object.keys(C.mtal['2026'] || {}).forEach(function (k) { s[k] = 1; });
  Object.keys(C.mtal['2024'] || {}).forEach(function (k) { s[k] = 1; });
  var es = C.alanEsleme || {}; Object.keys(es).forEach(function (k) { if (s[es[k]]) delete s[k]; });
  return Object.keys(s).sort(function (a, b) { return a.localeCompare(b, 'tr'); });
}
function dalListesi(alan) {
  var t = mtalTablolar(alan), s = {};
  ['2026', '2024'].forEach(function (y) { if (t[y]) Object.keys(t[y].dallar).forEach(function (d) { s[d] = 1; }); });
  return Object.keys(s).sort(function (a, b) { return a.localeCompare(b, 'tr'); });
}
function cerceveDersleri(yil, tur, secenek) {
  secenek = secenek || {};
  var sonuc = { satirlar: [], kaynaklar: [], eksik: [], durum: cerceveDurum(yil, tur) };
  var u = tur && kullaniciCerceve(yil, tur);
  if (u) { sonuc.satirlar = u.dersler || []; sonuc.kaynaklar.push(u.kaynak || 'Okulun yüklediği Excel'); return sonuc; }
  var tb = turBilgi(tur);
  if (!tb || sonuc.durum.durum === 'eksik') { sonuc.eksik.push(sonuc.durum.not || 'Liste yok'); return sonuc; }
  if (tb.tip === 'mtal') {
    var alanlar = secenek.alanlar || D.cerceve.alanlar;
    if (!alanlar.length) { sonuc.eksik.push('Meslek lisesi için alan ve dal seçilmedi.'); return sonuc; }
    var harita = (C.mtalYil || {})[yil];
    if (!harita) { sonuc.eksik.push(yil + ' için meslek lisesi çerçeve programı yüklü değil.'); return sonuc; }
    var prog = tb.prog + (D.cerceve.ozel ? '|' + D.cerceve.ozel : '');
    var birlesik = {};
    alanlar.forEach(function (al) {
      var T = mtalTablolar(al.alan);
      DUZEYLER.forEach(function (dz) {
        var y = harita[dz];
        var set = T[y];
        var kaynakAd = y === '2026' ? '2026 Çerçeve Öğretim Programı' : 'Önceki Çerçeve Öğretim Programı (2024)';
        if (!set && y === '2026') { set = T['2024']; if (set) { kaynakAd = 'Önceki ÇÖP (2024) — bu alanın 2026 dosyası yok'; y = '2024'; } }
        if (!set) { if (dz !== 'H') sonuc.eksik.push(al.alan + ': ' + kaynakAd + ' bulunamadı (eksik).'); return; }
        var dallar = Object.keys(set.dallar);
        var dal = al.dal && set.dallar[al.dal] ? al.dal : (dallar.find(function (d) { return al.dal && trk(d) === trk(al.dal); }) || dallar[0]);
        var tabs = set.dallar[dal] || {};
        var tab = tabs[prog] || tabs[tb.prog] || tabs[tb.prog + '|isletme11'] || tabs[Object.keys(tabs)[0]];
        if (!tab) { sonuc.eksik.push(al.alan + ' / ' + dal + ': çizelge yok (eksik).'); return; }
        if (D.cerceve.ozel && !tabs[prog]) { var uy = al.alan + ': "' + (D.cerceve.ozel === 'isletme11' ? 'İşletmelerde mesleki eğitime 11. sınıfta başlayan' : 'Protokol') + '" çizelgesi yok, standart çizelge kullanıldı.'; if (sonuc.eksik.indexOf(uy) < 0) sonuc.eksik.push(uy); }
        var kk = dzAd(dz) + ': ' + kaynakAd + ' · meslek.meb.gov.tr/upload/cop' + (y === '2026' ? '9' : '10') + '/' + tab.k + ' (s. ' + tab.s + ')';
        if (sonuc.kaynaklar.indexOf(kk) < 0) sonuc.kaynaklar.push(kk);
        tab.d.forEach(function (r) {
          var saat = r[2][dz]; if (!saat) return;
          var key = r[0] + '|' + al.alan + '|' + (r[1] === 'ortak' ? '' : dal);
          var s = birlesik[key] || (birlesik[key] = { ad: r[0], kat: r[1], saat: {}, alan: al.alan, dal: r[1] === 'ortak' ? '' : dal });
          s.saat[dz] = saat;
        });
      });
    });
    sonuc.satirlar = Object.keys(birlesik).map(function (k) { return birlesik[k]; });
    sonuc.eksik = sonuc.eksik.filter(function (x, i, a) { return a.indexOf(x) === i; });
    return sonuc;
  }
  var v = yilVeri(yil, tur);
  if (!v) { sonuc.eksik.push('Liste yok'); return sonuc; }
  sonuc.satirlar = (v.dersler || []).map(function (r) { return { ad: r[0], kat: r[1], saat: klon(r[2]) }; });
  if (/_haz$/.test(tur) && v.hazirlik) v.hazirlik.forEach(function (r) {
    var s = sonuc.satirlar.find(function (x) { return x.ad === r[0] && x.kat === r[1]; });
    if (s) s.saat = Object.assign({}, r[2], s.saat); else sonuc.satirlar.push({ ad: r[0], kat: r[1], saat: klon(r[2]) });
  });
  sonuc.kaynaklar.push((v.karar || '') + ' · ' + (v.kaynak || ''));
  return sonuc;
}
function sinifDuzeyleri() {
  var t = D.okul.tur;
  if (t === 'io') return ['1', '2', '3', '4'];
  if (t === 'oo' || t === 'iho') return ['5', '6', '7', '8'];
  var l = ['9', '10', '11', '12'];
  if (/_haz$/.test(t) || t === 'aihl') l.unshift('H');
  return l;
}
function dzAd(d) { return d === 'H' ? 'Hazırlık' : d + '. sınıf'; }

/* ---------- kısaltmalar ---------- */
var KISALTMA0 = {
  'TDE': 'TÜRK DİLİ VE EDEBİYATI', 'EDB': 'TÜRK DİLİ VE EDEBİYATI', 'MAT': 'MATEMATİK', 'FZK': 'FİZİK', 'FİZ': 'FİZİK', 'KMY': 'KİMYA', 'KİM': 'KİMYA', 'BYL': 'BİYOLOJİ', 'BİY': 'BİYOLOJİ',
  'TAR': 'TARİH', 'COĞ': 'COĞRAFYA', 'COG': 'COĞRAFYA', 'FEL': 'FELSEFE', 'DKAB': 'DİN KÜLTÜRÜ VE AHLAK BİLGİSİ', 'DİN': 'DİN KÜLTÜRÜ VE AHLAK BİLGİSİ', 'İNG': 'İNGİLİZCE', 'YD': 'YABANCI DİL',
  'BED': 'BEDEN EĞİTİMİ VE SPOR', 'BE': 'BEDEN EĞİTİMİ VE SPOR', 'MÜZ': 'MÜZİK', 'GS': 'GÖRSEL SANATLAR', 'GRS': 'GÖRSEL SANATLAR', 'REH': 'REHBERLİK VE YÖNLENDİRME', 'SBTK': 'SAĞLIK BİLGİSİ VE TRAFİK KÜLTÜRÜ',
  'SB': 'SAĞLIK BİLGİSİ VE TRAFİK KÜLTÜRÜ', 'BTY': 'BİLİŞİM TEKNOLOJİLERİ VE YAZILIM', 'BT': 'BİLİŞİM TEKNOLOJİLERİ VE YAZILIM', 'İTA': 'T.C. İNKILAP TARİHİ VE ATATÜRKÇÜLÜK', 'TCİ': 'T.C. İNKILAP TARİHİ VE ATATÜRKÇÜLÜK',
  'İNK': 'T.C. İNKILAP TARİHİ VE ATATÜRKÇÜLÜK', 'MGA': 'MESLEKİ GELİŞİM ATÖLYESİ', 'İME': 'İŞLETMELERDE MESLEKİ EĞİTİM', 'KK': 'KUR’AN-I KERİM', 'ARP': 'ARAPÇA'
};
function kisKod(s) { return trUst(String(s || '').replace(/[\s.]/g, '')); }
function tumDersAdlari() {
  var s = {};
  function ek(n) { if (!n) return; s[n] = 1; String(n).split('/').forEach(function (p) { p = p.trim(); if (p) s[p] = 1; }); }
  Object.keys(C.yillar).forEach(function (y) { Object.keys(C.yillar[y]).forEach(function (t) { var v = C.yillar[y][t]; (v.dersler || []).concat(v.hazirlik || []).forEach(function (r) { ek(r[0]); }); }); });
  ['2026', '2024'].forEach(function (y) { var m = C.mtal[y] || {}; Object.keys(m).forEach(function (a) { var d = m[a].dallar; Object.keys(d).forEach(function (dl) { Object.keys(d[dl]).forEach(function (p) { d[dl][p].d.forEach(function (r) { ek(r[0]); }); }); }); }); });
  D.program.atamalar.forEach(function (a) { ek(a.ders); });
  Object.keys(D.secimler).forEach(function (k) { (D.secimler[k] || []).forEach(ek); });
  var kk = lsGet('po_cerceve_kullanici') || {}; Object.keys(kk).forEach(function (k) { (kk[k].dersler || []).forEach(function (r) { ek(r.ad); }); });
  return Object.keys(s);
}
function otomatikKisaltma(ad) {
  var w = trUst(ad).replace(/\(.*?\)/g, '').split(/[\s\/\-]+/).filter(function (x) { return x && !/^(VE|İLE|T\.C\.|TC)$/.test(x); });
  if (!w.length) return '';
  if (w.length === 1) return w[0].slice(0, 3);
  return w.map(function (x) { return x.charAt(0); }).join('');
}
function kisaltmaHaritasi() {
  var h = {}, adlar = tumDersAdlari(), say = {};
  adlar.forEach(function (ad) { var k = otomatikKisaltma(ad); if (!k) return; (say[k] = say[k] || []).push(ad); });
  Object.keys(say).forEach(function (k) { h[k] = { ad: say[k][0], kaynak: 'otomatik' }; if (say[k].length > 1) h[k].digerleri = say[k].slice(1); });
  Object.keys(KISALTMA0).forEach(function (k) { h[kisKod(k)] = { ad: KISALTMA0[k], kaynak: 'yaygın' }; });
  Object.keys(D.kisaltma).forEach(function (k) { h[kisKod(k)] = { ad: D.kisaltma[k], kaynak: 'okul' }; });
  return h;
}
function kisaltmaCoz(kod) {
  var k = kisKod(kod); if (!k) return null;
  var adlar = tumDersAdlari();
  var tam = adlar.find(function (a) { return kisKod(a) === k; }); if (tam) return { ad: tam, kaynak: 'tam ad' };
  var h = kisaltmaHaritasi(); if (h[k]) return h[k];
  var bas = adlar.filter(function (a) { return kisKod(a).indexOf(k) === 0; });
  if (bas.length === 1) return { ad: bas[0], kaynak: 'başlangıç' };
  if (bas.length > 1) return { ad: bas[0], digerleri: bas.slice(1), kaynak: 'birden çok eşleşme' };
  return null;
}
function dersTamAd(s) { var r = kisaltmaCoz(s); return r ? r.ad : s; }
function dersKisa(ad) {
  var h = kisaltmaHaritasi(), bulunan = null;
  Object.keys(D.kisaltma).some(function (k) { if (trk(D.kisaltma[k]) === trk(ad)) { bulunan = kisKod(k); return true; } return false; });
  if (bulunan) return bulunan;
  Object.keys(KISALTMA0).some(function (k) { if (trk(KISALTMA0[k]) === trk(ad)) { bulunan = k; return true; } return false; });
  return bulunan || otomatikKisaltma(ad);
}

/* ---------- branş ---------- */
var BRANS_ES = { 'turk dili ve edebiyati': 'Türk Dili ve Edebiyatı', 'edebiyat': 'Türk Dili ve Edebiyatı', 'tde': 'Türk Dili ve Edebiyatı', 'turkce': 'Türkçe', 'matematik': 'Matematik', 'mat': 'Matematik', 'fizik': 'Fizik', 'kimya': 'Kimya', 'biyoloji': 'Biyoloji', 'tarih': 'Tarih', 'cografya': 'Coğrafya', 'felsefe': 'Felsefe', 'felsefe grubu': 'Felsefe',
  'din kulturu ve ahlak bilgisi': 'Din Kültürü ve Ahlak Bilgisi', 'dkab': 'Din Kültürü ve Ahlak Bilgisi', 'din kulturu': 'Din Kültürü ve Ahlak Bilgisi', 'ingilizce': 'İngilizce', 'yabanci dil': 'İngilizce', 'almanca': 'Almanca', 'arapca': 'Arapça', 'beden egitimi': 'Beden Eğitimi', 'beden egitimi ve spor': 'Beden Eğitimi',
  'gorsel sanatlar': 'Görsel Sanatlar', 'resim': 'Görsel Sanatlar', 'muzik': 'Müzik', 'bilisim teknolojileri': 'Bilişim Teknolojileri', 'bilisim': 'Bilişim Teknolojileri', 'rehberlik': 'Rehberlik', 'rehber ogretmen': 'Rehberlik', 'meslek dersleri': 'Meslek Dersleri' };
function bransDuzelt(b) {
  b = String(b || '').replace(/\s+/g, ' ').trim(); if (!b) return '';
  var k = trk(b).replace(/\s*(ogretmeni|ogrt\.?|ogretmen)\s*$/, '').replace(/\s*(bransi|alani)$/, '').trim();
  if (BRANS_ES[k]) return BRANS_ES[k];
  var coz = kisaltmaCozSafe(b); if (coz) return basHarf(coz);
  var mevcut = D && D.branslar.find(function (x) { return trk(x) === k; }); if (mevcut) return mevcut;
  var ad = basHarf(b.replace(/\s*(öğretmeni|Öğretmeni|ÖĞRETMENİ|ogretmeni)\s*$/i, ''));
  if (D && ad && !D.branslar.some(function (x) { return trk(x) === trk(ad); })) D.branslar.push(ad);
  return ad;
}
function kisaltmaCozSafe(b) { if (!D || !/^[A-ZÇĞİÖŞÜa-zçğıöşü.]{2,6}$/.test(b.trim())) return null; var r = kisaltmaCoz(b); return r && r.kaynak !== 'başlangıç' ? r.ad : null; }

/* ---------- Excel ---------- */
function xlsxHazirla() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'xlsx.js'; s.onload = function () { ok(window.XLSX); }; s.onerror = function () { no(new Error('Excel okuyucu yüklenemedi.')); }; document.head.appendChild(s); });
}
function dosyaOku(file) {
  return xlsxHazirla().then(function (X) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { try { var wb = X.read(new Uint8Array(r.result), { type: 'array' }); ok({ X: X, wb: wb }); } catch (e) { no(e); } };
      r.onerror = function () { no(new Error('Dosya okunamadı')); };
      r.readAsArrayBuffer(file);
    });
  });
}
function sayfaSatirlari(X, wb, ad) { var ws = wb.Sheets[ad]; return ws ? X.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false }) : []; }

window.PO = { APP: APP, get D() { return D; }, cerceveDersleri: cerceveDersleri, kisaltmaCoz: kisaltmaCoz, geriAl: geriAl, get geriSayisi() { return geriYigin.length; } };

/* ================= ARAYÜZ ================= */
var sekme = 'sabit', alt = 'okul', panelAcik = true, mesaj = null, seciliOgr = null, onizleme = null, cerceveOnizleme = null;
var ALT = [
  { id: 'okul', ad: 'Okul Bilgileri', ic: '🏫', ac: 'Ad, adres, tür, yıl' },
  { id: 'excel', ad: 'Excel ile Al', ic: '📥', ac: 'Okul bilgilerini içe aktar' },
  { id: 'ogretmen', ad: 'Öğretmenler', ic: '👩‍🏫', ac: 'Ekle, branş, görev, e-posta' },
  { id: 'zil', ad: 'Zil Saatleri', ic: '🔔', ac: 'Elle veya Excel ile' },
  { id: 'cerceve', ad: 'Çerçeve Program ve Dersler', ic: '📚', ac: 'Zorunlu dersler, ders seçimi' },
  { id: 'program', ad: 'Haftalık Program', ic: '🗓️', ac: 'Gün kapatma, yer değişikliği' },
  { id: 'bildirim', ad: 'Bildirim Gönder', ic: '✉️', ac: 'E-posta ve WhatsApp, önce kontrol' },
  { id: 'cikti', ad: 'Okul Excel’i', ic: '📊', ac: 'Okul listesini indir' },
  { id: 'kisaltma', ad: 'Ders Kısaltmaları', ic: '🔤', ac: 'Kısa kod → ders adı' }
];
function altNo(id) { return ALT.findIndex(function (x) { return x.id === id; }) + 1; }

function gruplar() {
  if (APP === 'myp') {
    var gs = [];
    $$('#nav .grp').forEach(function (g) {
      var b = g.querySelector('button[data-g]');
      var ad = b ? (b.querySelectorAll('span')[1] || b).textContent.trim() : 'Bölüm';
      var items = $$('button[data-m]', g).map(function (x) { return { id: x.getAttribute('data-m'), ad: x.textContent.trim() }; });
      gs.push({ ad: ad, items: items });
    });
    return gs;
  }
  var gs2 = [];
  $$('aside #cats button[data-id]').forEach(function (b) {
    var bas = '';
    var kat = b.closest('.cat');
    if (kat) { var kb = kat.querySelector(':scope > button'); if (kb) { var sp = kb.querySelectorAll('span'); bas = (sp[1] || kb).textContent; } }
    var p = b.parentElement;
    while (!bas && p && p.id !== 'cats') { var h = p.querySelector(':scope > summary, :scope > h3, :scope > h4'); if (h) { bas = h.textContent; break; } p = p.parentElement; }
    bas = bas.replace(/[＋+−\-]\s*(Ekle|Çıkar)/g, '').replace(/\(\d+\)/g, '').replace(/[^\p{L}\p{N}\s\/]/gu, '').trim() || 'Diğer';
    var g = gs2.find(function (x) { return x.ad === bas; });
    if (!g) { g = { ad: bas, items: [] }; gs2.push(g); }
    g.items.push({ id: b.getAttribute('data-id'), ad: b.textContent.trim() });
  });
  // çok kategori varsa üst sekmeleri sade gruplara topla
  var kova = { 'Genel': /Tüm Evraklar|Hatırlat|Mevzuat|Yazı/i, 'Toplantı ve Kurullar': /Toplantı|Kurul|Komisyon/i, 'Plan ve Program': /Plan|Nöbet|Pansiyon|Yıllık/i, 'Öğrenci ve Veli': /Veli|Öğrenci|Rehberlik|BEP|Özel Eğitim|Proje Ödevi/i, 'Sınav ve Not': /Sınav|Yazılı|Not/i, 'Etkinlik ve Projeler': /Sosyal|Projeler|Kurs|Egzersiz/i, 'Dilekçe ve Rapor': /Dilekçe|Rapor/i, 'Şeflik (MTAL)': /Şeflik/i };
  var yeni = [];
  gs2.forEach(function (g) {
    var hedef = Object.keys(kova).find(function (k) { return kova[k].test(g.ad); }) || 'Diğer';
    var y = yeni.find(function (x) { return x.ad === hedef; });
    if (!y) { y = { ad: hedef, items: [], alt: [] }; yeni.push(y); }
    g.items.forEach(function (it) { it.grup = g.ad; y.items.push(it); });
  });
  return yeni;
}
var aktifGrup = null, grupAlt = null;

function kur() {
  if ($('#poPanel')) return;
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'panel-okul.css'; document.head.appendChild(css);
  var p = document.createElement('div'); p.id = 'poPanel';
  var main = document.querySelector('main');
  main.parentNode.insertBefore(p, main);
  document.body.classList.add('po-acik');
  yukle(); kaydet();
  panelGoster(true);
  ciz();
  ipucuKur();
  olaylar();
}
function panelGoster(acik) {
  panelAcik = acik;
  document.body.classList.toggle('po-panel-acik', acik);
  var w = document.getElementById('work'); if (w) w.style.display = acik ? 'none' : '';
  var st = $('#poStatus');
  if (acik && !st) { st = document.createElement('div'); st.id = 'poStatus'; document.body.appendChild(st); }
  /* Durum çubuğu içeriği örtmesin: sayfa içeriği ayrı bir kaydırma alanına alınır, çubuk onun altında kalır */
  var kd = document.getElementById('poKaydir');
  if (acik && !kd) {
    kd = document.createElement('div'); kd.id = 'poKaydir';
    var tasinacak = Array.prototype.filter.call(document.body.childNodes, function (n) { return !(n.nodeType === 1 && (n.id === 'poStatus' || n.tagName === 'SCRIPT')); });
    tasinacak.forEach(function (n) { kd.appendChild(n); });
    document.body.insertBefore(kd, st || null);
  } else if (!acik && kd) {
    while (kd.firstChild) document.body.insertBefore(kd.firstChild, kd);
    kd.remove();
  }
  if (st) st.style.display = acik ? '' : 'none';
  durumYaz();
}
function durumYaz() {
  var st = $('#poStatus'); if (!st || !D) return;
  var tz = $('#poToast'); if (tz && tz.parentNode === st) st.removeChild(tz);
  var eksikEposta = D.ogretmenler.filter(function (t) { return !t.eposta; }).length;
  st.innerHTML = '<span>' + esc(D.okul.okul || 'Okul adı girilmedi') + '</span><span>' + esc(turAdi(D.okul.tur) || 'Okul türü seçilmedi') + ' · ' + esc(ogretimAdi(D.okul.ogretim) || 'Öğretim şekli seçilmedi') + ' · ' + esc(D.okul.yil || '') + '</span><span>Öğretmen: ' + D.ogretmenler.length + (eksikEposta ? ' · e-postası eksik: ' + eksikEposta : '') + '</span>';
  if (tz) st.appendChild(tz);
}
function ogretimAdi(v) { return { ikili: 'İkili öğretim', sabah: 'Sabahçı', tam: 'Tam gün' }[v] || ''; }

function mevcutEkranAc(id) {
  panelGoster(false);
  if (APP === 'myp') { var b = document.querySelector('#nav button[data-m="' + id + '"]'); if (b) b.click(); else if (typeof go === 'function') go(id); }
  else { var b2 = document.querySelector('aside button[data-id="' + id + '"]'); if (b2) b2.click(); else if (typeof sel === 'function') sel(id); }
  ciz();
}

function ciz() {
  var p = $('#poPanel'); if (!p) return;
  var gs = gruplar();
  var h = '<div class="po-ust"><div class="po-logo">🏫</div><div><h1>' + (APP === 'myp' ? 'Müdür Yardımcısı' : 'Öğretmen Yardımcısı') + '</h1><div class="po-okulad po-kes" style="max-width:520px" data-tip="' + esc(D.okul.okul || '') + '">' + esc(D.okul.okul || 'Okul bilgileri girilmedi') + '</div></div>' +
    '<div class="po-sag"><button type="button" class="po-geri" data-po="gerial" title="Yanlışlıkla silinen kaydı geri getirir (Ctrl+Z)">↩ Geri al' + (geriYigin.length ? ' (' + geriYigin.length + ')' : '') + '</button></div></div>';
  h += '<div class="po-tabs" role="tablist"><button type="button" data-sekme="sabit" class="' + (panelAcik && sekme === 'sabit' ? 'on' : '') + '">Sabit Bilgiler</button>';
  gs.forEach(function (g, i) { h += '<button type="button" data-sekme="g' + i + '" class="' + (sekme === 'g' + i ? 'on' : '') + '">' + esc(g.ad) + '</button>'; });
  h += '</div>';
  if (sekme === 'sabit') {
    h += '<div class="po-sub">';
    ALT.forEach(function (a, i) { h += '<button type="button" data-alt="' + a.id + '" class="' + (panelAcik && alt === a.id ? 'on' : '') + '"><span class="no">' + (i + 1) + '</span>' + esc(a.ad) + '</button>'; });
    h += '</div>';
  } else if (!panelAcik) {
    // mevcut ekran açıkken: bulunduğu gruba dönüş ve aynı gruptaki diğer ekranlar tek satırda
    var gi = +sekme.slice(1), g = gs[gi];
    h += '<div class="po-sub po-sub-grup">';
    if (g) {
      h += '<button type="button" class="po-geri-grup" data-sekme="' + esc(sekme) + '" title="' + esc(g.ad) + ' kutularına dön">← ' + esc(g.ad) + '</button>';
      if (APP === 'oy') {
        var altlar = []; g.items.forEach(function (it) { if (altlar.indexOf(it.grup) < 0) altlar.push(it.grup); });
        altlar.forEach(function (x) { h += '<button type="button" data-galt="' + esc(x) + '" class="' + (grupAlt === x ? 'on' : '') + '">' + esc(x) + '</button>'; });
      } else {
        grupEkranlari(g, gs).forEach(function (it) { h += '<button type="button" data-ac="' + esc(it.id) + '" class="' + (grupAlt === it.id ? 'on' : '') + '">' + esc(it.ad) + '</button>'; });
      }
    }
    h += '</div>';
  }
  if (panelAcik) {
    h += '<div class="po-icerik">';
    if (mesaj) { h += '<div class="po-msg ' + (mesaj.tur || '') + '">' + mesaj.html + '</div>'; }
    if (sekme !== 'sabit') h = h; 
    if (sekme === 'sabit') {
      if (alt === 'ana') h += ekranAna();
      else h += ({ okul: ekranOkul, excel: ekranExcel, ogretmen: ekranOgretmen, zil: ekranZil, cerceve: ekranCerceve, program: ekranProgram, bildirim: ekranBildirim, cikti: ekranCikti, kisaltma: ekranKisaltma }[alt] || ekranAna)();
    } else h += ekranGrup(gs[+sekme.slice(1)]);
    h += '</div>';
  }
  p.innerHTML = h;
  durumYaz();
}
function kutular(liste) {
  return '<div class="po-tiles">' + liste.map(function (a) { return '<button type="button" class="po-tile" data-alt="' + a.id + '" title="' + esc(a.no + '. ' + a.ad + ' — ' + a.ac) + '"><span class="no">' + a.no + '</span><span class="ic">' + a.ic + '</span><span>' + esc(a.ad) + '</span><small>' + esc(a.ac) + '</small></button>'; }).join('') + '</div>';
}
function ekranAna() {
  return '<h2>Sabit Bilgiler</h2><p class="po-note">İşlemleri sırayla yapın. Numaralar önerilen sıradır.</p>' + kutular(ALT.map(function (a, i) { return Object.assign({ no: i + 1 }, a); }));
}
/* Kategori sıralaması: birbirine yakın türler yan yana. Listede olmayan bölümler kaybolmaz, sona eklenir. */
var KUME = {
  myp: {
    'Genel': [['Okul ve yönetim', ['profil', 'myler']], ['Görevler ve öğretmenler', ['gorev', 'ogretmen']], ['Genel bakış', ['dash', 'check', 'e2_aylik']], ['Takvim', ['takvim']], ['Evrak ve takip', ['tum', 'hatir']]],
    'Evrak': [['Yazışma ve evrak', ['gelen', 'uret', 'yazi', 'belge']], ['Listeler ve takip', ['ogretmen', 'ogrenci', 'matris']], ['Rapor ve mevzuat', ['donemrapor', 'mevzuat']]],
    'Eğitim-öğretim': [['Nöbet', ['nobet', 'ek20nobet']], ['Ders programı ve ek ders', ['ek20ders', 'ek20ekd', 'e2_kar']], ['Sınav ve not', ['sinav', 'ek20sor', 'notgir', 'ek20yedek']], ['Kurullar', ['kurul', 'sok', 'e2_onur']], ['Sosyal etkinlik', ['sosyal', 'oe_sosyal', 'bgh']], ['Projeler', ['proje', 'pgorev', 'oe_proje']], ['Disiplin', ['dis', 'e2_disiplin']], ['Rehberlik ve öğrenci işleri', ['rehber', 'e2_ogrenci']], ['Şeflik ve işletmede mesleki eğitim', ['staj', 'ek20sef']]],
    'İdari ve mali': [['Mali işler', ['mali', 'oab']], ['Taşınır', ['tas']], ['Kantin', ['kantin', 'e2_kantin']], ['Taşıma ve servis', ['servis', 'e2_servis']], ['Güvenlik, İSG ve sağlık', ['isg', 'e2_isg', 'e2_guvenlik', 'saglik']], ['Personel', ['oe_hizmetli', 'e2_personel', 'e2_norm', 'e2_muhakkik']]],
    'Alan şefliği': [['Alan şefliği', ['beceri', 'sgorev']]],
    'Ölçme ve Değerlendirme': [['Ölçme', ['olcme_kutuphane']]]
  },
  oy: {
    'Genel': [['Evrak ve hatırlatma', ['Tüm Evraklar']], ['Yazı şablonları', ['Yazı Şablonları']], ['Mevzuat', ['Mevzuat']], ['Yazılı ve sınav', ['Yazılı / Sınav']], ['Sınav görev yazışması', ['Sınav Görev Yazışması']]],
    'Toplantı ve Kurullar': [['Toplantı tutanakları', ['Toplantı Tutanakları']], ['Kurul ve komisyonlar', ['Kurul ve Komisyonlar']]],
    'Plan ve Program': [['Plan', ['Plan']], ['Yıllık plan', ['Yıllık Plan']], ['Nöbet', ['Nöbet']], ['Pansiyon', ['Pansiyon']]],
    'Öğrenci ve Veli': [['Öğrenci', ['Öğrenci']], ['Veli', ['Veli']], ['Rehberlik', ['Rehberlik']], ['Proje ödevi', ['Proje Ödevi']], ['BEP ve kaynaştırma', ['BEP']], ['Özel eğitim', ['Özel Eğitim']]],
    'Etkinlik ve Projeler': [['Sosyal etkinlik ve kulüp', ['Sosyal Etkinlik ve Kulüp']], ['Projeler', ['Projeler']], ['Kurs ve egzersiz', ['Kurs ve Egzersiz']]],
    'Dilekçe ve Rapor': [['Dilekçeler', ['Dilekçeler']], ['Raporlar', ['Raporlar']]],
    'Şeflik (MTAL)': [],
    'Diğer': [['Sınıf listeleri ve kayıtlar', ['Sınıf Listeleri ve Kayıtlar']], ['Ölçme ve değerlendirme', ['Ölçme ve Değerlendirme']], ['PBÖ', ['PBÖ Performansa Dayalı Ölçme']], ['Maarif modeli', ['Maarif Modeli']], ['Hârezmî', ['Hârezmî Eğitim Modeli']], ['Alan şefliği dosyası', ['Alan Şefliği Dosyası']]]
  }
};
var KUME_OGE = {
  'Yazılı / Sınav': ['sv_hazirla', 'ek_yazili', 'sv_kagitA', 'sv_kagitB', 'sv_anahtarA', 'sv_anahtarB', 'sv_optik', 'sv_tutanak', 'e2_kelebek', 'sv_sonuc', 'sv_analiz', 'sa_analiz', 'sv_perf', 'perf_excel', 'belge_benzer', 'sv_kural'],
  'Toplantı Tutanakları': ['zumre', 'sok', 'ok_cagri', 'ok_gundem', 'ok'],
  'Kurul ve Komisyonlar': ['komisyon', 'rpd_karar', 'rpd', 'psiko', 'isg', 'omy'],
  'Plan': ['gunluk_plan', 'ev_telafi', 'e2_kar'],
  'Veli': ['veli_davet', 'veli', 'veli_imza', 'veli_onam'],
  'Rehberlik': ['sinif_rehberlik', 'rehber_etkinlik', 'rhb_aylik', 'ev_rehber_yilsonu', 'rehber_ogrenci_gorusme', 'rhb_bireysel', 'rehber_veli_gorusme', 'rehber_ev_ziyareti', 'rehber_aile_bilgi', 'rehber_gozlem', 'rhb_sosyometri', 'rhb_risk', 'rehber_rpd_yonlendirme'],
  'Öğrenci': ['e2_oturma', 'ev_okuma', 'ev_odul', 'ev_olay'],
  'Sosyal Etkinlik ve Kulüp': ['sek', 'oe_sosyal', 'belirli', 'ev_toren', 'ev_gezi', 'kulup', 'kulup_yillik', 'kulup_toplanti', 'kulup_katilim', 'kulup_aylik', 'kulup_yilsonu', 'kulup_belge', 'kulup_toplum', 'cocuk_kulup'],
  'Projeler': ['oe_proje', 'proj_pokul', 'proj_p4006', 'proj_petw', 'etw_rapor', 'proj_perasmus', 'proj_podev'],
  'Kurs ve Egzersiz': ['ev_egzersiz', 'egz_sec', 'egz_haftalik', 'e2_egzersiz', 'ev_dyk', 'ev_iyep'],
  'Dilekçeler': ['ev_izin', 'ev_gorevizin', 'ev_ekders'],
  'Raporlar': ['aylik_rapor', 'e2_kesim', 'ev_seminer', 'ev_yilsonu_evrak'],
  'Şeflik (MTAL)': ['sef_gorev', 'sef_tanim', 'sef_zumre', 'sef_demirbas', 'sef_sarf', 'sef_doner', 'sef_isg', 'sef_makine', 'sef_yoklama', 'sef_ime'],
  'Alan Şefliği Dosyası': ['be_plan', 'be_dagilim', 'be_devam', 'be_gun', 'be_ay', 'be_ziyaret', 'be_not', 'be_dekont', 'be_fesih']
};
var KUME_OY_SEFLIK = [['Görevlendirme ve plan', ['sef_gorev', 'sef_tanim', 'sef_zumre']], ['Demirbaş, malzeme ve döner sermaye', ['sef_demirbas', 'sef_sarf', 'sef_doner']], ['İş güvenliği', ['sef_isg', 'sef_makine']], ['Öğrenci ve işletme', ['sef_yoklama', 'sef_ime']]];
function sirala(list, sira, anahtar) { if (!sira) return list; return list.slice().sort(function (a, b) { var ia = sira.indexOf(anahtar(a)), ib = sira.indexOf(anahtar(b)); if (ia < 0) ia = 999; if (ib < 0) ib = 999; return ia - ib; }); }

function grupEkranlari(g, gs) {
  if (!g) return [];
  var tanim = (APP === 'myp' ? (KUME.myp[g.ad] || []) : []);
  var havuz = g.items.slice();
  if (APP === 'myp' && g.ad === 'Genel' && !havuz.some(function (it) { return it.id === 'ogretmen'; })) {
    (gs || []).forEach(function (x) { x.items.forEach(function (it) { if (it.id === 'ogretmen') havuz.push(it); }); });
  }
  if (APP !== 'myp' || !tanim.length) return havuz;
  var out = [], kul = {};
  tanim.forEach(function (k) { k[1].forEach(function (id) { var it = havuz.find(function (x) { return x.id === id; }); if (it && !kul[id]) { out.push(it); kul[id] = 1; } }); });
  havuz.forEach(function (it) { if (!kul[it.id]) out.push(it); });
  return out;
}
function ekranGrup(g) {
  if (!g) return '';
  var ikon = ['📄', '📋', '🗂️', '📝', '📁', '🧾'];
  var no = 0;
  function kutu(it) { no++; return '<button type="button" class="po-tile" data-ac="' + esc(it.id) + '" title="' + esc(it.ad) + '"><span class="no">' + no + '</span><span class="ic">' + ikon[(no - 1) % ikon.length] + '</span><span class="po-kes">' + esc(it.ad) + '</span></button>'; }
  var h = '<h2>' + esc(g.ad) + '</h2><p class="po-note">Bir bölüme tıklayın; mevcut ekran aynen açılır. Birbirine yakın türdeki bölümler yan yanadır.</p>';
  var kumeler = [];
  if (APP === 'oy') {
    var altlar = []; g.items.forEach(function (it) { if (altlar.indexOf(it.grup) < 0) altlar.push(it.grup); });
    var tanim = (KUME.oy[g.ad] || []).slice();
    if (g.ad === 'Şeflik (MTAL)') tanim = KUME_OY_SEFLIK.map(function (k) { return [k[0], ['Şeflik (MTAL)'], k[1]]; });
    var kullanilan = {};
    tanim.forEach(function (k) {
      var its = [];
      k[1].forEach(function (alt) { g.items.filter(function (it) { return it.grup === alt || (g.ad === 'Şeflik (MTAL)' && k[2] && k[2].indexOf(it.id) >= 0); }).forEach(function (it) { if (!kullanilan[it.id] && (!k[2] || k[2].indexOf(it.id) >= 0)) { its.push(it); kullanilan[it.id] = 1; } }); });
      if (!k[2]) its = siralaCok(its, k[1]);
      else its = sirala(its, k[2], function (it) { return it.id; });
      if (its.length) kumeler.push({ ad: k[0], items: its });
    });
    var kalan = g.items.filter(function (it) { return !kullanilan[it.id]; });
    if (kalan.length) {
      var kalt = []; kalan.forEach(function (it) { if (kalt.indexOf(it.grup) < 0) kalt.push(it.grup); });
      kalt.forEach(function (x) { kumeler.push({ ad: x, items: sirala(kalan.filter(function (it) { return it.grup === x; }), KUME_OGE[x], function (it) { return it.id; }) }); });
    }
  } else {
    var tanimM = KUME.myp[g.ad] || [];
    var kul = {};
    var havuzM = grupEkranlari(g, gruplar());
    tanimM.forEach(function (k) { var its = []; k[1].forEach(function (id) { var it = havuzM.find(function (x) { return x.id === id; }); if (it && !kul[id]) { its.push(it); kul[id] = 1; } }); if (its.length) kumeler.push({ ad: k[0], items: its }); });
    var kal = havuzM.filter(function (it) { return !kul[it.id]; });
    if (kal.length) kumeler.push({ ad: 'Diğer', items: kal });
  }
  var baslikGoster = kumeler.length > 1;
  kumeler.forEach(function (k) {
    if (baslikGoster) h += '<h3 class="po-altbaslik">' + esc(k.ad) + '</h3>';
    h += '<div class="po-tiles">' + k.items.map(kutu).join('') + '</div>';
  });
  return h;
}
function siralaCok(its, altlar) {
  var out = [];
  altlar.forEach(function (a) { sirala(its.filter(function (it) { return it.grup === a; }), KUME_OGE[a], function (it) { return it.id; }).forEach(function (it) { out.push(it); }); });
  return out;
}
function baslikSatiri(id, ek) {
  var a = ALT.find(function (x) { return x.id === id; });
  return '<div class="po-bar"><button type="button" class="po-btn sec" data-alt="ana">← Sabit Bilgiler</button><h2 style="margin:0"><span class="po-adim">' + altNo(id) + '</span>' + esc(a.ad) + '</h2>' + (ek || '') + '</div>';
}
function secenek(v, ad, sec) { return '<option value="' + esc(v) + '"' + (String(sec) === String(v) ? ' selected' : '') + '>' + esc(ad) + '</option>'; }

/* ---------- 1 Okul bilgileri ---------- */
function turSecenekleri() {
  var h = secenek('', '— Seçin —', D.okul.tur), kat = '';
  C.turler.forEach(function (t) { if (t.kat !== kat) { if (kat) h += '</optgroup>'; kat = t.kat; h += '<optgroup label="' + esc(kat) + '">'; } h += secenek(t.id, t.ad, D.okul.tur); });
  if (kat) h += '</optgroup>';
  if (D.okul.turEk.length) { h += '<optgroup label="Okulun eklediği türler">'; D.okul.turEk.forEach(function (t) { h += secenek('ek:' + t, t, D.okul.tur); }); h += '</optgroup>'; }
  return h;
}
function ekranOkul() {
  var o = D.okul;
  var h = baslikSatiri('okul');
  h += '<div class="po-card"><h3>Okul</h3><div class="po-grid">' +
    alan('okul', 'Okul adı', o.okul) + alan('il', 'İl', o.il) + alan('ilce', 'İlçe', o.ilce) + alan('adres', 'Adres', o.adres) + alan('telefon', 'Telefon', o.telefon) + alan('mudur', 'Okul müdürü', o.mudur) + alan('detsis', 'DETSİS no', o.detsis) +
    '<label>Eğitim öğretim yılı<select data-o="yil">' + yilSecenekleri(o.yil) + '</select></label>' +
    '</div>';
  h += '<div class="po-grid" style="margin-top:10px"><label>Okul türü<select data-o="tur">' + turSecenekleri() + '</select></label>' +
    '<label>Yeni okul türü ekle<span class="po-sec-satir"><input type="text" id="poTurYeni" placeholder="ör. Çok Programlı Anadolu Lisesi"><button type="button" class="po-btn mini" data-po="turekle" title="Okul türünü listeye ekler">+</button></span></label>' +
    '<label>Öğretim şekli<select data-o="ogretim">' + secenek('', '— Seçin —', o.ogretim) + secenek('ikili', 'İkili öğretim (sabah + öğle)', o.ogretim) + secenek('sabah', 'Sabah', o.ogretim) + secenek('tam', 'Tam gün', o.ogretim) + '</select></label></div>';
  var d = cerceveDurum(o.yil, o.tur);
  if (o.tur) h += '<p class="po-note" style="margin-top:8px">Çerçeve programı: ' + durumRozet(d) + ' ' + esc(d.not || '') + '</p>';
  h += '</div>';
  h += '<div class="po-iki"><div class="po-card"><h3>E-posta adresleri</h3>' + listeSatirlari('epostalar', o.epostalar, 'email', 'ör. okul@meb.k12.tr') + '</div>';
  h += '<div class="po-card"><h3>Müdür yardımcıları</h3>' + listeSatirlari('myler', o.myler, 'text', 'Adı soyadı') + '</div></div>';
  h += '<div class="po-card"><h3>Diğer okul bilgileri</h3><div class="po-tw"><table class="po-tbl"><thead><tr><th>Bilgi</th><th>Değer</th><th style="width:50px"></th></tr></thead><tbody>';
  o.ek.forEach(function (e, i) { h += '<tr><td><input type="text" data-ek="ad" data-i="' + i + '" value="' + esc(e.ad) + '"></td><td><input type="text" data-ek="deger" data-i="' + i + '" value="' + esc(e.deger) + '"></td><td><button type="button" class="po-btn mini red" data-po="eksil" data-i="' + i + '" title="Bu bilgiyi sil">−</button></td></tr>'; });
  h += '</tbody></table></div><div class="po-bar"><button type="button" class="po-btn mini" data-po="ekekle" title="Bilgi satırı ekle">+</button> <span class="po-note">ör. okul kodu, web sitesi, pansiyon</span></div></div>';
  h += '<div class="po-bar"><button type="button" class="po-btn" data-po="okulkaydet">Kaydet</button><button type="button" class="po-btn sec" data-alt="excel">2. Excel ile Al →</button></div>';
  return h;
}
function yilSecenekleri(sec) {
  var ys = Object.keys(C.yillar); ['2024-2025', '2027-2028'].forEach(function (y) { if (ys.indexOf(y) < 0) ys.push(y); });
  if (sec && ys.indexOf(sec) < 0) ys.push(sec);
  ys.sort();
  return ys.map(function (y) { return secenek(y, y, sec); }).join('');
}
function alan(k, ad, v) { return '<label>' + esc(ad) + '<input type="text" data-o="' + k + '" value="' + esc(v) + '"></label>'; }
function listeSatirlari(k, arr, tip, ph) {
  var h = '';
  arr.forEach(function (v, i) { h += '<div class="po-sec-satir" style="margin:4px 0"><input type="' + tip + '" data-liste="' + k + '" data-i="' + i + '" value="' + esc(v) + '" placeholder="' + esc(ph) + '"><button type="button" class="po-btn mini red" data-po="listesil" data-liste="' + k + '" data-i="' + i + '" title="Satırı sil">−</button></div>'; });
  h += '<div class="po-bar"><button type="button" class="po-btn mini" data-po="listeekle" data-liste="' + k + '" title="Satır ekle">+</button></div>';
  return h;
}
function durumRozet(d) {
  var m = { dogrulandi: ['ok', 'Doğrulandı'], kontrol: ['kontrol', 'Kontrol edilmeli'], onaylandi: ['ok', 'Okul onayladı'], kullanici: ['ok', 'Okulun listesi'], eksik: ['eksik', 'Eksik'] };
  var x = m[d.durum] || m.eksik; return '<span class="po-badge ' + x[0] + '">' + x[1] + '</span>';
}

/* ---------- 2 Excel ile okul bilgileri ---------- */
var excelSonuc = null;
function ekranExcel() {
  var h = baslikSatiri('excel');
  h += '<div class="po-card"><p class="po-note"><span class="po-adim">a</span>Örnek şablonu indirin veya kendi dosyanızı kullanın. İki düzen tanınır: <b>Bilgi | Değer</b> satırları ya da başlık satırı (Okul adı, İl, İlçe, Adres, E-posta, Müdür, Müdür yardımcıları, Okul türü, Öğretim şekli, Eğitim öğretim yılı, DETSİS). <b>Zil</b> ve <b>Öğretmenler</b> sayfaları varsa onlar da alınır.</p>' +
    '<div class="po-bar"><button type="button" class="po-btn sec" data-po="sablon">Örnek şablonu indir</button><label class="po-file po-btn">Excel / CSV dosyası seç<input type="file" id="poExcelDosya" accept=".xlsx,.xls,.csv,.ods"></label></div>';
  if (excelSonuc) {
    h += '<h3>Önizleme — kaydetmeden önce kontrol edin</h3><div class="po-tw"><table class="po-tbl"><thead><tr><th>Bilgi</th><th>Dosyadaki değer</th><th>Şimdiki değer</th></tr></thead><tbody>';
    excelSonuc.alanlar.forEach(function (a) { h += '<tr><td>' + esc(a.ad) + '</td><td>' + esc(a.deger) + '</td><td>' + esc(a.eski || '—') + '</td></tr>'; });
    h += '</tbody></table></div>';
    if (excelSonuc.zil.length) h += '<p class="po-note">Zil saatleri: ' + excelSonuc.zil.length + ' satır bulundu.</p>';
    if (excelSonuc.ogr.length) h += '<p class="po-note">Öğretmenler sayfası: ' + excelSonuc.ogr.length + ' satır bulundu (Öğretmenler ekranında önizlenir).</p>';
    if (excelSonuc.uyari.length) h += '<div class="po-msg warn">' + excelSonuc.uyari.map(esc).join('<br>') + '</div>';
    h += '<div class="po-bar"><button type="button" class="po-btn" data-po="exceluygula">Bilgileri uygula</button><button type="button" class="po-btn sec" data-po="excelvazgec">Vazgeç</button></div>';
  }
  h += '</div>';
  return h;
}
var OKUL_ALAN = [
  ['okul', /^(okul(un)? ad[ıi]|okul|kurum ad[ıi]|okul ismi)$/], ['il', /^il[i]?$/], ['ilce', /^ilce(si)?$/], ['adres', /adres/], ['telefon', /^(telefon|tel|okul telefonu)$/],
  ['eposta', /e-?posta|mail/], ['my', /mudur yardimci|yardimci/], ['mudur', /^(okul )?mudur(u)?$/], ['tur', /okul turu|kurum turu|^tur(u)?$/], ['ogretim', /ogretim (sekli|turu)|ogretim$/], ['yil', /egitim ogretim yili|ogretim yili|egitim yili|^yil$/], ['detsis', /detsis/]
];
function okulAlanBul(etiket) { var e = trk(etiket).replace(/[:：*]/g, '').trim(); if (!e) return null; var f = OKUL_ALAN.find(function (a) { return a[1].test(e); }); return f ? f[0] : null; }
function okulAdi(k) { return { okul: 'Okul adı', il: 'İl', ilce: 'İlçe', adres: 'Adres', telefon: 'Telefon', eposta: 'E-posta', mudur: 'Müdür', my: 'Müdür yardımcıları', tur: 'Okul türü', ogretim: 'Öğretim şekli', yil: 'Eğitim öğretim yılı', detsis: 'DETSİS no' }[k] || k; }
function ogretimCoz(v) { var a = trk(v); if (/ikili/.test(a)) return 'ikili'; if (/tam/.test(a)) return 'tam'; if (/sabah/.test(a)) return 'sabah'; return ''; }
function okulExcelCoz(X, wb) {
  var sonuc = { alanlar: [], zil: [], ogr: [], uyari: [], veri: {} };
  var adlar = wb.SheetNames;
  var okulSayfa = adlar.find(function (n) { return /okul/.test(trk(n)); }) || adlar[0];
  var rows = sayfaSatirlari(X, wb, okulSayfa);
  var bulundu = {};
  // düzen 1: Bilgi | Değer
  rows.forEach(function (r) {
    for (var c = 0; c < Math.min(r.length, 3); c++) {
      var k = okulAlanBul(r[c]);
      if (k && !bulundu[k]) { var v = String(r[c + 1] == null ? '' : r[c + 1]).trim(); if (v && !(v.length < 30 && okulAlanBul(v))) { bulundu[k] = v; } break; }
    }
  });
  // düzen 2: başlık satırı
  for (var i = 0; Object.keys(bulundu).length < 2 && i < Math.min(rows.length, 10); i++) {
    var bas = rows[i].map(function (c) { return String(c).length < 30 ? okulAlanBul(c) : null; });
    if (bas.filter(Boolean).length >= 2) {
      var veri = rows[i + 1] || [];
      bas.forEach(function (k, c) { if (k && !bulundu[k] && String(veri[c] || '').trim()) bulundu[k] = String(veri[c]).trim(); });
      // müdür yardımcıları alt alta olabilir
      if (bas.indexOf('my') >= 0) { var c2 = bas.indexOf('my'); var liste = []; for (var j = i + 1; j < rows.length; j++) { var vv = String(rows[j][c2] || '').trim(); if (vv) liste.push(vv); } if (liste.length > 1) bulundu.my = liste.join('; '); }
      break;
    }
  }
  sonuc.veri = bulundu;
  Object.keys(bulundu).forEach(function (k) {
    var eski = k === 'eposta' ? D.okul.epostalar.filter(Boolean).join(', ') : k === 'my' ? D.okul.myler.filter(Boolean).join(', ') : k === 'tur' ? turAdi(D.okul.tur) : k === 'ogretim' ? ogretimAdi(D.okul.ogretim) : D.okul[k];
    sonuc.alanlar.push({ k: k, ad: okulAdi(k), deger: bulundu[k], eski: eski });
  });
  if (!sonuc.alanlar.length) sonuc.uyari.push('Okul bilgisi bulunamadı. Başlıkları kontrol edin (ör. "Okul adı").');
  if (bulundu.ogretim && !ogretimCoz(bulundu.ogretim)) sonuc.uyari.push('Öğretim şekli anlaşılamadı: ' + bulundu.ogretim + ' (ikili / sabah / tam gün yazın).');
  var zilSayfa = adlar.find(function (n) { return /zil/.test(trk(n)); });
  if (zilSayfa) sonuc.zil = zilCoz(sayfaSatirlari(X, wb, zilSayfa));
  var ogrSayfa = adlar.find(function (n) { return /ogretmen/.test(trk(n)); });
  if (ogrSayfa) sonuc.ogr = sayfaSatirlari(X, wb, ogrSayfa);
  return sonuc;
}
function okulExcelUygula() {
  if (!excelSonuc) return;
  anlikGoruntu('Excel ile alınan okul bilgileri öncesi');
  var v = excelSonuc.veri, o = D.okul;
  ['okul', 'il', 'ilce', 'adres', 'telefon', 'mudur', 'detsis'].forEach(function (k) { if (v[k]) o[k] = v[k]; });
  if (v.eposta) o.epostalar = v.eposta.split(/[;,\/\n]+/).map(function (x) { return x.trim(); }).filter(Boolean);
  if (v.my) o.myler = v.my.split(/[;,\n]+/).map(function (x) { return basHarf(x); }).filter(Boolean);
  if (v.tur) { var t = turBul(v.tur); if (t) o.tur = t.id; else { if (!o.turEk.includes(v.tur)) o.turEk.push(v.tur); o.tur = 'ek:' + v.tur; } }
  if (v.ogretim && ogretimCoz(v.ogretim)) o.ogretim = ogretimCoz(v.ogretim);
  if (v.yil) { var m = String(v.yil).match(/(20\d\d)\s*[-\/–]\s*(20\d\d)/); o.yil = m ? m[1] + '-' + m[2] : String(v.yil).trim(); }
  var ek = [];
  if (excelSonuc.zil.length) { zilUygula(excelSonuc.zil); ek.push(excelSonuc.zil.length + ' zil satırı'); }
  kaydet(); mevcutlaraYaz();
  if (excelSonuc.ogr.length) { onizleme = ogretmenListesiCoz(excelSonuc.ogr); alt = 'ogretmen'; }
  excelSonuc = null;
  mesaj = { html: 'Okul bilgileri Excel’den alındı.' + (ek.length ? ' ' + ek.join(', ') + ' alındı.' : '') + (onizleme ? ' Öğretmen listesi önizlemeye alındı; kontrol edip onaylayın.' : '') };
  ciz();
}
function sablonIndir() {
  xlsxHazirla().then(function (X) {
    var wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Bilgi', 'Değer'], ['Okul adı', ''], ['İl', ''], ['İlçe', ''], ['Adres', ''], ['Telefon', ''], ['E-posta', ''], ['Müdür', ''], ['Müdür yardımcıları', ''], ['Okul türü', ''], ['Öğretim şekli', ''], ['Eğitim öğretim yılı', '2026-2027'], ['DETSİS', '']]), 'Okul Bilgileri');
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Devre', 'Ders', 'Başlangıç', 'Bitiş'], ['Tam gün', 1, '08:30', '09:10']]), 'Zil Saatleri');
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Adı Soyadı', 'Branşı', 'E-posta', 'Telefon', 'Dalı', 'Sınıfı', 'Görevleri']]), 'Öğretmenler');
    X.writeFile(wb, 'okul-bilgileri-sablonu.xlsx');
  });
}

/* ---------- zil ---------- */
function saatDuzelt(v) {
  v = String(v == null ? '' : v).trim();
  var m = v.match(/^(\d{1,2})[:.](\d{2})/); if (m) return ('0' + m[1]).slice(-2) + ':' + m[2];
  if (/^0?\.\d+$/.test(v)) { var f = parseFloat(v) * 24 * 60; var hh = Math.floor(f / 60), mm = Math.round(f % 60); return ('0' + hh).slice(-2) + ':' + ('0' + mm).slice(-2); }
  m = v.match(/^(\d{3,4})$/); if (m) { var s = ('0000' + m[1]).slice(-4); return s.slice(0, 2) + ':' + s.slice(2); }
  return v;
}
function devreCoz(v) { var a = trk(v); if (/ogle|ogleden sonra/.test(a)) return 'ogle'; if (/sabah/.test(a)) return 'sabah'; return 'tam'; }
function zilCoz(rows) {
  var out = [], hi = -1, cols = {};
  for (var i = 0; i < Math.min(rows.length, 10); i++) {
    var r = rows[i].map(trk);
    if (r.some(function (c) { return /baslangic|baslama|giris/.test(c); })) {
      hi = i;
      r.forEach(function (c, j) { if (/devre|ogretim/.test(c)) cols.devre = j; else if (/^ders|saat no|sira/.test(c) && cols.ders == null) cols.ders = j; else if (/baslangic|baslama|giris/.test(c)) cols.bas = j; else if (/bitis|cikis/.test(c)) cols.bit = j; });
      break;
    }
  }
  if (hi < 0) { cols = { ders: 0, bas: 1, bit: 2 }; hi = -1; }
  var sayac = {};
  for (var k = hi + 1; k < rows.length; k++) {
    var rr = rows[k]; if (!rr || !rr.some(function (c) { return String(c).trim(); })) continue;
    var bas = saatDuzelt(rr[cols.bas]), bit = cols.bit != null ? saatDuzelt(rr[cols.bit]) : '';
    if (!/^\d\d:\d\d$/.test(bas)) continue;
    var devre = cols.devre != null ? devreCoz(rr[cols.devre]) : 'tam';
    if (D.okul.ogretim === 'ikili' && cols.devre == null) devre = 'sabah';
    sayac[devre] = (sayac[devre] || 0) + 1;
    var ders = cols.ders != null ? parseInt(String(rr[cols.ders]).replace(/\D/g, ''), 10) || sayac[devre] : sayac[devre];
    out.push({ devre: devre, ders: ders, bas: bas, bit: /^\d\d:\d\d$/.test(bit) ? bit : '' });
  }
  return out;
}
function zilUygula(liste) {
  ['tam', 'sabah', 'ogle'].forEach(function (d) { if (liste.some(function (z) { return z.devre === d; })) D.ziller[d] = []; });
  liste.forEach(function (z) { D.ziller[z.devre].push({ ders: z.ders, bas: z.bas, bit: z.bit }); });
}
function aktifDevreler() { return D.okul.ogretim === 'ikili' ? ['sabah', 'ogle'] : D.okul.ogretim === 'sabah' ? ['sabah'] : ['tam']; }
function devreAdi(d) { return { tam: 'Tam gün', sabah: 'Sabah devresi', ogle: 'Öğle devresi' }[d]; }
var zilSonuc = null;
function ekranZil() {
  var h = baslikSatiri('zil');
  h += '<p class="po-note">Öğretim şekli: <b>' + esc(ogretimAdi(D.okul.ogretim) || 'seçilmedi') + '</b>. ' + (D.okul.ogretim === 'ikili' ? 'İkili öğretimde sabah ve öğle devresi ayrı girilir.' : 'Öğretim şeklini 1. Okul Bilgileri ekranından değiştirebilirsiniz.') + '</p>';
  h += '<div class="po-bar"><label class="po-file po-btn sec">Excel’den zil saatleri al<input type="file" id="poZilDosya" accept=".xlsx,.xls,.csv"></label><span class="po-note">Sütunlar: Devre (isteğe bağlı) · Ders · Başlangıç · Bitiş</span></div>';
  if (zilSonuc) h += '<div class="po-msg">Dosyada ' + zilSonuc.length + ' zil satırı bulundu. <button type="button" class="po-btn" data-po="ziluygula">Uygula</button> <button type="button" class="po-btn sec" data-po="zilvazgec">Vazgeç</button></div>';
  h += '<div class="po-iki">';
  aktifDevreler().forEach(function (dv) {
    var L = D.ziller[dv];
    h += '<div class="po-card"><h3>' + devreAdi(dv) + '</h3><table class="po-tbl"><thead><tr><th style="width:70px">Ders</th><th>Başlangıç</th><th>Bitiş</th><th style="width:50px"></th></tr></thead><tbody>';
    L.forEach(function (z, i) { h += '<tr><td class="c">' + esc(z.ders) + '.</td><td><input type="time" data-zil="' + dv + '" data-i="' + i + '" data-k="bas" value="' + esc(z.bas) + '"></td><td><input type="time" data-zil="' + dv + '" data-i="' + i + '" data-k="bit" value="' + esc(z.bit) + '"></td><td><button type="button" class="po-btn mini red" data-po="zilsil" data-zil="' + dv + '" data-i="' + i + '" title="' + esc(z.ders + '. ders zilini sil') + '">−</button></td></tr>'; });
    if (!L.length) h += '<tr><td colspan="4" class="po-note">Henüz zil saati yok. + ile ekleyin.</td></tr>';
    h += '</tbody></table><div class="po-bar"><button type="button" class="po-btn mini" data-po="zilekle" data-zil="' + dv + '" title="Ders saati ekle">+</button><span class="po-note">Ders saati ekle</span></div></div>';
  });
  h += '</div>';
  return h;
}

/* ---------- 3 Öğretmenler ---------- */
function rolAnahtar(r) { var a = trk(r); if (/atolye sef/.test(a)) return 'atolye'; if (/dal sef/.test(a)) return 'dal'; if (/laboratuvar sef|lab sef/.test(a)) return 'lab'; return null; }
function bransSecenekleri(sec) {
  var l = D.branslar.slice(); if (sec && !l.some(function (b) { return b === sec; })) l.push(sec);
  l.sort(function (a, b) { return a.localeCompare(b, 'tr'); });
  return secenek('', '— Branş —', sec) + l.map(function (b) { return secenek(b, b, sec); }).join('');
}
function ekranOgretmen() {
  var h = baslikSatiri('ogretmen');
  h += '<div class="po-card"><div class="po-bar"><label class="po-file po-btn">📥 Öğretmen listesi yükle (Excel / CSV)<input type="file" id="poOgrDosya" accept=".xlsx,.xls,.csv"></label>' +
    '<button type="button" class="po-btn sec" data-po="ogrekle">+ Öğretmen ekle</button><span class="po-note">Karışık liste yüklenebilir: adlar, branşlar ve e-postalar düzeltilip önizlemede gösterilir.</span></div>';
  var eksik = D.ogretmenler.filter(function (t) { return !t.eposta; }).length;
  if (eksik) h += '<div class="po-msg warn">' + eksik + ' öğretmenin e-posta adresi eksik. E-posta ile bildirim için her öğretmende adres olmalı.</div>';
  if (onizleme) h += ogretmenOnizlemeHtml();
  h += '<div class="po-tw"><table class="po-tbl" id="poOgrTablo"><thead><tr><th style="width:34px">#</th><th>Adı Soyadı</th><th>Branşı</th><th>E-posta</th><th>Telefon</th><th>Dalı</th><th>Sınıfı</th><th>Görevleri</th><th style="width:44px"></th></tr></thead><tbody>';
  D.ogretmenler.forEach(function (t, i) {
    h += '<tr data-tid="' + t.id + '" class="po-tik' + (seciliOgr === t.id ? ' sec' : '') + '"><td class="c">' + (i + 1) + '</td>' +
      '<td><input type="text" data-t="ad" value="' + esc(t.ad) + '" title="' + esc(t.ad) + '"></td>' +
      '<td><select data-t="brans" title="' + esc(t.brans) + '">' + bransSecenekleri(t.brans) + '</select></td>' +
      '<td><input type="email" data-t="eposta" value="' + esc(t.eposta) + '" title="' + esc(t.eposta || 'E-posta eksik') + '" placeholder="e-posta"' + (!t.eposta ? ' style="background:#fdecea"' : '') + '></td>' +
      '<td><input type="text" data-t="tel" value="' + esc(t.tel) + '"></td>' +
      '<td><input type="text" data-t="dal" value="' + esc(t.dal) + '" title="' + esc(t.dal) + '"></td>' +
      '<td><input type="text" data-t="sinif" value="' + esc(t.sinif) + '" placeholder="ör. 9-A"></td>' +
      '<td><div class="po-chips">' + t.roller.map(function (r, ri) { return '<span class="po-chip">' + esc(r) + '<button type="button" class="po-btn mini red" style="padding:0 5px" data-po="rolsil" data-ri="' + ri + '" title="' + esc(r + ' görevini kaldır') + '">−</button></span>'; }).join('') +
      '<select data-t="rolekle" title="Görev ekle" style="width:auto;min-width:36px"><option value="">+</option>' + D.roller.filter(function (r) { return t.roller.indexOf(r) < 0; }).map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('') + '</select></div></td>' +
      '<td><button type="button" class="po-btn mini red" data-po="ogrsil" title="' + esc(t.ad + ' öğretmenini sil') + '">−</button></td></tr>';
  });
  if (!D.ogretmenler.length) h += '<tr><td colspan="9" class="po-note">Henüz öğretmen yok. Liste yükleyin veya + Öğretmen ekle.</td></tr>';
  h += '</tbody></table></div>';
  h += '<div class="po-bar"><span class="po-note">Satıra tıklayınca öğretmenin nöbet yeri, dersleri, sınıfları ve mekânları altta görünür.</span></div></div>';
  h += '<div class="po-iki"><div class="po-card"><h3>Branş listesi</h3><div class="po-chips">' + D.branslar.map(function (b, i) { return '<span class="po-chip">' + esc(b) + '<button type="button" class="po-btn mini" style="padding:0 5px" data-po="branssil" data-i="' + i + '" title="' + esc(b + ' branşını listeden kaldır') + '">−</button></span>'; }).join('') + '</div>' +
    '<div class="po-sec-satir" style="margin-top:6px"><input type="text" id="poBransYeni" placeholder="Yeni branş"><button type="button" class="po-btn mini" data-po="bransekle" title="Branş ekle">+</button></div></div>';
  h += '<div class="po-card"><h3>Görev listesi</h3><div class="po-chips">' + D.roller.map(function (b, i) { return '<span class="po-chip">' + esc(b) + '<button type="button" class="po-btn mini" style="padding:0 5px" data-po="gorevsil" data-i="' + i + '" title="' + esc(b + ' görevini listeden kaldır') + '">−</button></span>'; }).join('') + '</div>' +
    '<div class="po-sec-satir" style="margin-top:6px"><input type="text" id="poGorevYeni" placeholder="Yeni görev (ör. bölüm şefi)"><button type="button" class="po-btn mini" data-po="gorevekle" title="Görev ekle">+</button></div></div></div>';
  h += ogretmenDetayHtml();
  h += '<div class="po-bar"><button type="button" class="po-btn" data-po="ogrkaydet">Kaydet</button></div>';
  return h;
}
function ogretmenOnizlemeHtml() {
  var h = '<div class="po-card" style="background:#fffaf3" id="poOgrOnizleme"><h3>Önizleme — listeyi kontrol edin</h3><p class="po-note">' + onizleme.satirlar.length + ' satır okundu. ' + esc(onizleme.not || '') + '</p><div class="po-tw po-onzw"><table class="po-tbl"><thead><tr><th>Al</th><th>Adı Soyadı</th><th>Branşı</th><th>E-posta</th><th>Telefon</th><th>Dalı</th><th>Sınıfı</th><th>Görevleri</th><th>Düzeltmeler</th></tr></thead><tbody>';
  onizleme.satirlar.forEach(function (s, i) {
    h += '<tr><td class="c"><input type="checkbox" data-onz="' + i + '"' + (s.al ? ' checked' : '') + '></td><td>' + esc(s.ad) + (s.ham && s.ham !== s.ad ? '<br><small class="po-note">gelen: ' + esc(s.ham) + '</small>' : '') + '</td><td>' + esc(s.brans) + '</td><td' + (!s.eposta ? ' style="background:#fdecea"' : '') + '>' + esc(s.eposta || 'eksik') + '</td><td>' + esc(s.tel) + '</td><td>' + esc(s.dal) + '</td><td>' + esc(s.sinif) + '</td><td>' + esc(s.roller.join(', ')) + '</td><td><small>' + esc(s.notlar.join('; ')) + '</small></td></tr>';
  });
  h += '</tbody></table></div><div class="po-bar"><label style="font-size:13px"><input type="radio" name="ponzmod" value="ekle" checked> Mevcut listeye ekle</label><label style="font-size:13px"><input type="radio" name="ponzmod" value="degistir"> Mevcut listeyi değiştir</label>' +
    '<button type="button" class="po-btn" data-po="onzonay">Onayla ve listeye al</button><button type="button" class="po-btn sec" data-po="onzvazgec">Vazgeç</button></div></div>';
  return h;
}
/* karışık öğretmen listesi çözümleme */
var BASLIK = {
  ad: /^(adi soyadi|ad soyad|ad soyadi|adsoyad|isim|ogretmen|ogretmen adi|ogretmenin adi soyadi|adi ve soyadi|ad[ıi] soyad[ıi])$/, soyad: /^(soyadi|soyad)$/, sadecead: /^(adi|ad)$/,
  brans: /brans|alan/, eposta: /e-?posta|mail/, tel: /telefon|gsm|^tel|cep/, dal: /^dal|dali/, sinif: /sinif|sube/,
  atolye: /atolye sef/, dalsef: /dal sef/, lab: /laboratuvar sef|lab sef/, alansef: /alan sef/, gorev: /gorev|unvan|rol/, statu: /statu|kadro/
};
function ogretmenListesiCoz(rows) {
  rows = rows.filter(function (r) { return r && r.some(function (c) { return String(c).trim(); }); });
  var hi = -1, map = {};
  for (var i = 0; i < Math.min(rows.length, 15); i++) {
    var m = {}, n = 0;
    rows[i].forEach(function (c, j) { var t = trk(c).replace(/[:*]/g, ''); ['atolye', 'dalsef', 'lab', 'alansef', 'soyad', 'sadecead', 'ad', 'eposta', 'tel', 'dal', 'sinif', 'gorev', 'statu', 'brans'].some(function (k) { if (BASLIK[k].test(t) && m[k] == null && Object.keys(m).every(function (q) { return m[q] !== j; })) { m[k] = j; n++; return true; } return false; }); });
    if (m.ad != null && n >= 1 || (m.sadecead != null && m.soyad != null)) { hi = i; map = m; break; }
  }
  var not = '';
  if (hi < 0) {
    // başlık yok: sütunları içeriğe göre tahmin et
    not = 'Başlık satırı bulunamadı; sütunlar içeriğe göre tahmin edildi.';
    var ncol = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    var skor = [];
    for (var c = 0; c < ncol; c++) {
      var mail = 0, tel = 0, ad = 0, dolu = 0;
      rows.forEach(function (r) { var v = String(r[c] || '').trim(); if (!v) return; dolu++; if (EPOSTA.test(v)) mail++; else if (/^[\d\s()+-]{10,}$/.test(v)) tel++; else if (/^[A-Za-zÇĞİÖŞÜçğıöşü.\s'-]{4,}$/.test(v) && v.split(/\s+/).length >= 2) ad++; });
      skor.push({ c: c, mail: mail, tel: tel, ad: ad, dolu: dolu });
    }
    var adS = skor.filter(function (s) { return s.ad > 0; }).sort(function (a, b) { return b.ad - a.ad; })[0];
    if (adS) map.ad = adS.c;
    var mS = skor.find(function (s) { return s.mail > 0; }); if (mS) map.eposta = mS.c;
    var tS = skor.find(function (s) { return s.tel > 0; }); if (tS) map.tel = tS.c;
    var kalan = skor.filter(function (s) { return s.dolu > 0 && s.c !== map.ad && s.c !== map.eposta && s.c !== map.tel; });
    if (kalan.length) map.brans = kalan[0].c;
  }
  var out = [], gorulen = {};
  for (var k = hi + 1; k < rows.length; k++) {
    var r = rows[k].map(function (x) { return String(x == null ? '' : x).replace(/\s+/g, ' ').trim(); });
    var notlar = [];
    var ham = map.ad != null ? r[map.ad] : '';
    if (!ham && map.sadecead != null) ham = (r[map.sadecead] + ' ' + (map.soyad != null ? r[map.soyad] : '')).trim();
    if (!ham) { var aday = r.find(function (v) { return /^[A-Za-zÇĞİÖŞÜçğıöşü.\s'-]{4,}$/.test(v) && v.split(' ').length >= 2 && !EPOSTA.test(v); }); if (aday) { ham = aday; notlar.push('ad başka sütunda bulundu'); } }
    if (!ham) continue;
    if (/^(toplam|sira|adi soyadi)$/.test(trk(ham))) continue;
    var ad = ham.replace(/^\d+\s*[-.)]?\s*/, '');
    var bransHam = map.brans != null ? r[map.brans] : '';
    // "AHMET YILMAZ - MATEMATİK" gibi tek hücre
    var ay = ad.split(/\s+[-–\/]\s+|\s*[-–]\s*(?=[A-Za-zÇĞİÖŞÜçğıöşü])/);
    if (ay.length === 2 && !bransHam) { ad = ay[0]; bransHam = ay[1]; notlar.push('ad ve branş ayrıldı'); }
    ad = ad.replace(/\b(SN|SAYIN)\.?\s+/i, '');
    var ad2 = basHarf(ad);
    if (ad2 !== ham) notlar.push('yazım düzeltildi');
    var eposta = '';
    if (map.eposta != null) { var mm = String(r[map.eposta]).match(EPOSTA); if (mm) eposta = mm[0].toLowerCase(); else if (r[map.eposta]) notlar.push('e-posta geçersiz: ' + r[map.eposta]); }
    if (!eposta) { var herhangi = r.map(function (v) { return v.match(EPOSTA); }).find(Boolean); if (herhangi) { eposta = herhangi[0].toLowerCase(); notlar.push('e-posta başka sütunda bulundu'); } }
    var tel = map.tel != null ? r[map.tel].replace(/[^\d+]/g, '') : '';
    if (!tel) { var tt = r.find(function (v) { return /^(\+?90|0)?\s*\(?5\d{2}\)?[\s.-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}$/.test(v); }); if (tt) tel = tt.replace(/[^\d+]/g, ''); }
    var brans = bransDuzelt(bransHam);
    if (brans && bransHam && trk(brans) !== trk(bransHam)) notlar.push('branş düzeltildi: ' + bransHam);
    var roller = [];
    [['atolye', 'Atölye şefi'], ['dalsef', 'Dal şefi'], ['lab', 'Laboratuvar şefi'], ['alansef', 'Alan şefi']].forEach(function (x) { if (map[x[0]] != null && /^(evet|x|var|1|\+|✓|e)$/.test(trk(r[map[x[0]]]))) roller.push(x[1]); });
    if (map.gorev != null && r[map.gorev]) r[map.gorev].split(/[,;\/]+/).forEach(function (g) { g = basHarf(g); if (g && roller.indexOf(g) < 0) roller.push(g); if (g && !D.roller.some(function (q) { return trk(q) === trk(g); })) D.roller.push(g); });
    var s = { ham: ham, ad: ad2, brans: brans, eposta: eposta, tel: tel, dal: map.dal != null ? basHarf(r[map.dal]) : '', sinif: map.sinif != null ? trUst(r[map.sinif]).replace(/\s+/g, '') : '', roller: roller, statu: map.statu != null ? r[map.statu] : '', notlar: notlar, al: true };
    var key = trk(ad2);
    if (gorulen[key] != null) { s.notlar.push('tekrar eden ad — alınmayacak'); s.al = false; }
    else if (D.ogretmenler.some(function (t) { return trk(t.ad) === key; })) s.notlar.push('listede zaten var — bilgiler güncellenir');
    gorulen[key] = k;
    if (!eposta) s.notlar.push('e-posta eksik');
    out.push(s);
  }
  return { satirlar: out, not: not };
}
function onizlemeOnayla() {
  if (!onizleme) return;
  var mod = (document.querySelector('input[name=ponzmod]:checked') || {}).value || 'ekle';
  anlikGoruntu('öğretmen listesi içe aktarma öncesi');
  if (mod === 'degistir') D.ogretmenler = [];
  var eklenen = 0, guncellenen = 0;
  onizleme.satirlar.forEach(function (s, i) {
    var cb = document.querySelector('[data-onz="' + i + '"]'); if (cb && !cb.checked) return;
    var e = D.ogretmenler.find(function (t) { return trk(t.ad) === trk(s.ad); });
    if (e) { ['brans', 'eposta', 'tel', 'dal', 'sinif', 'statu'].forEach(function (k) { if (s[k]) e[k] = s[k]; }); s.roller.forEach(function (r) { if (e.roller.indexOf(r) < 0) e.roller.push(r); }); guncellenen++; }
    else { D.ogretmenler.push({ id: uid(), ad: s.ad, brans: s.brans, eposta: s.eposta, tel: s.tel, dal: s.dal, sinif: s.sinif, roller: s.roller.slice(), statu: s.statu }); eklenen++; }
  });
  onizleme = null; kaydet(); mevcutlaraYaz();
  mesaj = { html: 'Öğretmen listesi alındı: ' + eklenen + ' yeni, ' + guncellenen + ' güncellendi. Yanlışsa Ctrl+Z ile geri alabilirsiniz.' };
  ciz();
}

/* ---------- öğretmen ayrıntısı ---------- */
function ogretmenDetay(t) {
  var d = { nobet: [], dersler: [], siniflar: [], mekanlar: [], kaynak: [] };
  var ad = trk(t.ad);
  var nv = lsGet('nobet_v1');
  if (nv && nv.plan && nv.places) {
    Object.keys(nv.plan).forEach(function (slot) {
      var v = nv.plan[slot]; var isim = typeof v === 'string' ? v : (v && (v.ad || v.ogretmen)) || '';
      if (trk(isim) !== ad) return;
      var p = slot.split('|'), pi = +p[1], k = +p[2];
      var yer = nv.places[pi]; var yerAd = yer ? (yer.ad || yer.adı || ('Yer ' + (pi + 1))) : 'Yer ' + (pi + 1);
      d.nobet.push((GUNLER[+p[0]] || p[0]) + ' — ' + yerAd + (k ? ' (' + (k + 1) + ')' : ''));
    });
    if (d.nobet.length) d.kaynak.push('Nöbet Programı (adil)');
  }
  try {
    if (typeof S !== 'undefined' && S && S.nobet && S.nobet.tablo) {
      Object.keys(S.nobet.tablo).forEach(function (key) {
        var v = S.nobet.tablo[key]; var isimler = Array.isArray(v) ? v : [v];
        if (isimler.some(function (x) { return trk(typeof x === 'string' ? x : (x && x.ad) || '') === ad; })) { var pp = key.split('|'); d.nobet.push(pp.join(' — ')); }
      });
    }
  } catch (e) {}
  var dp = lsGet('dersprog_v1');
  if (dp && dp.sonuc && dp.sonuc.plan && dp.lessons) {
    dp.sonuc.plan.forEach(function (it) {
      var dersler = [];
      if (it.li != null && dp.lessons[it.li]) dersler.push(dp.lessons[it.li]);
      if (it.g != null && dp.secmeli && dp.secmeli[it.g]) (dp.secmeli[it.g].lessons || dp.secmeli[it.g].dersler || []).forEach(function (l) { dersler.push(typeof l === 'number' ? dp.lessons[l] : l); });
      dersler.forEach(function (l) {
        if (!l || trk(l.ogretmen) !== ad) return;
        var mek = '';
        if (it.rs && dp.rooms) mek = (Array.isArray(it.rs) ? it.rs : [it.rs]).map(function (r) { var rm = dp.rooms[r]; return rm ? (rm.ad || rm.name || rm) : r; }).join(', ');
        var sb = l.sube; if (sb != null && dp.subeler && dp.subeler[sb]) sb = dp.subeler[sb].ad || dp.subeler[sb];
        d.dersler.push({ ders: l.ders, sinif: sb || '', gun: GUNLER[it.d] || '', saat: (it.p != null ? (it.p + 1) + '. ders' : '') + (ikiliMi() && sb ? ' (' + devreKisa(sinifDevre(String(sb))) + ')' : ''), mekan: mek, kaynak: 'Ders Programı (otomatik)' });
      });
    });
    if (d.dersler.length) d.kaynak.push('Ders Programı (otomatik)');
  }
  D.program.atamalar.forEach(function (a) {
    if (a.ogretmen !== t.id) return;
    d.dersler.push({ ders: a.ders, sinif: a.sinif, gun: a.gun, saat: a.saat ? dersSaatYazi(a) : '', mekan: a.mekan || sinifMekan(a.sinif), kaynak: 'Haftalık Program' });
  });
  if (D.program.atamalar.some(function (a) { return a.ogretmen === t.id; })) d.kaynak.push('Haftalık Program (Sabit Bilgiler)');
  d.dersler.forEach(function (x) { if (x.sinif && d.siniflar.indexOf(x.sinif) < 0) d.siniflar.push(x.sinif); if (x.mekan && d.mekanlar.indexOf(x.mekan) < 0) d.mekanlar.push(x.mekan); });
  if (t.sinif && d.siniflar.indexOf(t.sinif) < 0) d.siniflar.push(t.sinif + ' (sınıf rehberliği)');
  d.siniflar.forEach(function (s) { var m = sinifMekan(s); if (m && !d.mekanlar.some(function (x) { return x.indexOf(m) >= 0; })) d.mekanlar.push(s + ': ' + m); });
  return d;
}
function sinifMekan(ad) { var s = D.program.siniflar.find(function (x) { return trk(x.ad) === trk(ad); }); return s ? s.mekan || '' : ''; }
function ogretmenDetayHtml() {
  var h = '<div class="po-card po-det" id="poOgrDetay"><h3>Öğretmen ayrıntısı</h3>';
  var t = D.ogretmenler.find(function (x) { return x.id === seciliOgr; });
  if (!t) return h + '<p class="po-note">Ayrıntı için yukarıdaki listeden bir öğretmen seçin.</p></div>';
  var d = ogretmenDetay(t);
  h += '<div class="po-grid"><div><b>' + esc(t.ad) + '</b><br><span class="po-note">' + esc(t.brans || 'branş yok') + (t.roller.length ? ' · ' + esc(t.roller.join(', ')) : '') + '</span><br>' + esc(t.eposta || 'e-posta eksik') + '</div></div><dl>';
  h += '<dt>Nöbet yeri</dt><dd>' + (d.nobet.length ? '<ul class="po-liste">' + d.nobet.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<span class="po-note">Nöbet programında kayıt yok.</span>') + '</dd>';
  h += '<dt>Girdiği dersler</dt><dd>' + (d.dersler.length ? '<div class="po-tw"><table class="po-tbl"><thead><tr><th>Ders</th><th>Sınıf</th><th>Gün</th><th>Saat</th><th>Mekân</th><th>Kaynak</th></tr></thead><tbody>' + d.dersler.map(function (x) { return '<tr><td title="' + esc(dersTamAd(x.ders)) + '">' + esc(x.ders) + '</td><td>' + esc(x.sinif) + '</td><td>' + esc(x.gun) + '</td><td>' + esc(x.saat) + '</td><td>' + esc(x.mekan || '—') + '</td><td>' + esc(x.kaynak) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<span class="po-note">Ders programında kayıt yok.</span>') + '</dd>';
  h += '<dt>Sınıfları</dt><dd>' + (d.siniflar.length ? esc(d.siniflar.join(', ')) : '<span class="po-note">—</span>') + '</dd>';
  h += '<dt>Sınıfların mekân / derslik numaraları</dt><dd>' + (d.mekanlar.length ? esc(d.mekanlar.join(', ')) : '<span class="po-note">Mekân girilmemiş. Sınıf–mekân eşlemesi 6. Haftalık Program ekranında yapılır.</span>') + '</dd>';
  h += '</dl><p class="po-note">Kaynak: ' + esc(d.kaynak.join(', ') || 'henüz program yok') + '</p></div>';
  return h;
}

/* ---------- 5 Çerçeve program ve ders seçimleri ---------- */
function secimAnahtar(dz) { return D.okul.yil + '|' + D.okul.tur + '|' + dz; }
function ekranCerceve() {
  var o = D.okul, h = baslikSatiri('cerceve');
  var tb = turBilgi(o.tur), d = cerceveDurum(o.yil, o.tur);
  h += '<div class="po-card"><div class="po-grid"><label>Eğitim öğretim yılı<select data-o="yil">' + yilSecenekleri(o.yil) + '</select></label><label>Okul türü<select data-o="tur">' + turSecenekleri() + '</select></label>';
  if (tb && tb.tip === 'mtal') h += '<label>Çizelge türü<select data-po-ozel="1">' + secenek('', 'Standart', D.cerceve.ozel) + secenek('isletme11', 'İşletmelerde mesleki eğitime 11. sınıfta başlayan', D.cerceve.ozel) + secenek('protokol', 'Protokol kapsamındaki okullar', D.cerceve.ozel) + '</select></label>';
  h += '</div><p class="po-note" style="margin-top:8px">Durum: ' + durumRozet(d) + ' ' + esc(d.not || '') + '</p>';
  if (d.durum === 'kontrol') h += '<div class="po-bar"><button type="button" class="po-btn sec" data-po="cerceveonay">Bu listeyi ' + esc(o.yil) + ' için onaylıyorum</button></div>';
  if (tb && tb.tip === 'mtal') {
    h += '<h3>Okulun alanları ve dalları</h3><table class="po-tbl"><thead><tr><th>Alan</th><th>Dal</th><th style="width:50px"></th></tr></thead><tbody>';
    D.cerceve.alanlar.forEach(function (a, i) {
      h += '<tr><td><select data-alan="' + i + '">' + secenek('', '— Alan seçin —', a.alan) + alanListesi().map(function (x) { return secenek(x, basHarf(x), a.alan); }).join('') + '</select></td>' +
        '<td><select data-dal="' + i + '">' + secenek('', '— Dal seçin —', a.dal) + dalListesi(a.alan).map(function (x) { return secenek(x, basHarf(x), a.dal); }).join('') + '</select></td>' +
        '<td><button type="button" class="po-btn mini red" data-po="alansil" data-i="' + i + '" title="Bu alanı kaldır">−</button></td></tr>';
    });
    h += '</tbody></table><div class="po-bar"><button type="button" class="po-btn mini" data-po="alanekle" title="Alan ekle">+</button><span class="po-note">Alan ekle</span></div>';
  }
  h += '</div>';
  var r = cerceveDersleri(o.yil, o.tur);
  h += '<div class="po-card"><h3>Olması gereken dersler (otomatik)</h3>';
  if (r.eksik.length) h += '<div class="po-msg warn">' + r.eksik.map(esc).join('<br>') + '</div>';
  if (r.satirlar.length) {
    var dz = sinifDuzeyleri();
    var katSira = { ortak: 0, meslek: 1, rehberlik: 2 };
    var ilkDuzey = function (s) { var k = DUZEYLER.findIndex(function (g) { return s.saat[g]; }); return k < 0 ? 9 : k; };
    var zorunlu = r.satirlar.filter(function (s) { return s.kat !== 'secmeli'; }).sort(function (a, b) { return ilkDuzey(a) - ilkDuzey(b) || (katSira[a.kat] || 0) - (katSira[b.kat] || 0); });
    var secmeli = r.satirlar.filter(function (s) { return s.kat === 'secmeli'; });
    h += '<div class="po-tw"><table class="po-tbl" id="poCerceveTablo"><thead><tr><th>Kısaltma</th><th>Ders</th><th>Türü</th>' + (zorunlu.some(function (s) { return s.dal; }) ? '<th>Dal</th>' : '') + dz.map(function (x) { return '<th class="c">' + dzAd(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    var dalVar = zorunlu.some(function (s) { return s.dal; });
    zorunlu.forEach(function (s) {
      var kis = dersKisa(s.ad);
      h += '<tr><td class="c" title="' + esc(kis + ' = ' + s.ad) + '">' + esc(kis) + '</td><td title="' + esc(s.ad) + '">' + esc(basHarf(s.ad)) + '</td><td>' + esc({ ortak: 'Ortak ders', meslek: 'Meslek dersi', rehberlik: 'Rehberlik' }[s.kat] || s.kat) + '</td>' + (dalVar ? '<td class="po-kes" title="' + esc(s.dal || '') + '">' + esc(s.dal ? basHarf(s.dal) : '') + '</td>' : '') +
        dz.map(function (x) { return '<td class="c">' + (s.saat[x] ? esc(s.saat[x]) : '–') + '</td>'; }).join('') + '</tr>';
    });
    h += '</tbody></table></div><p class="po-note">Sayılar haftalık ders saatidir. Kısaltmanın ya da sığmayan ders adının üzerine gelince tam adı görünür.</p>';
    h += '<p class="po-note">Kaynak:<br>' + r.kaynaklar.map(esc).join('<br>') + '</p>';
    h += '<h3>Ders seçimleri (seçmeli dersler)</h3>';
    if (!secmeli.length) h += '<p class="po-note">Bu liste için seçmeli dersler yüklü değil. Okul seçmeli dersleri aşağıdan ekleyebilir.</p>';
    h += '<div class="po-tw"><table class="po-tbl"><thead><tr><th>Seçmeli ders</th>' + dz.map(function (x) { return '<th class="c">' + dzAd(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    var ekSec = D.cerceve.ekSecmeli || [];
    secmeli.concat(ekSec.map(function (n) { return { ad: n, saat: {}, ek: true }; })).forEach(function (s) {
      h += '<tr><td title="' + esc(s.ad) + '">' + esc(basHarf(s.ad)) + (s.ek ? ' <small class="po-note">(okul ekledi)</small>' : '') + '</td>' + dz.map(function (x) {
        var L = D.secimler[secimAnahtar(x)] || [];
        return '<td class="c"><input type="checkbox" data-sec="' + esc(x) + '" data-ders="' + esc(s.ad) + '"' + (L.indexOf(s.ad) >= 0 ? ' checked' : '') + ' title="' + esc(dzAd(x) + ': ' + s.ad) + '"></td>';
      }).join('') + '</tr>';
    });
    h += '</tbody></table></div><div class="po-sec-satir" style="margin-top:6px;max-width:480px"><input type="text" id="poSecYeni" placeholder="Listede olmayan seçmeli ders"><button type="button" class="po-btn mini" data-po="secekle" title="Seçmeli ders ekle">+</button></div>';
  }
  h += '</div>';
  h += '<div class="po-card"><h3>Yeni yılın programını yükle / değiştir</h3><p class="po-note">Çerçeve öğretim programı her yıl değişebilir. Seçili okul türü ve yıl için yeni listeyi Excel ile yükleyin; yüklenen liste yerleşik listenin yerine geçer. Sütunlar: Ders · Türü (ortak / meslek / seçmeli) · Hazırlık · 9 · 10 · 11 · 12.</p>' +
    '<div class="po-bar"><label class="po-file po-btn sec">Çerçeve program Excel’i seç<input type="file" id="poCerceveDosya" accept=".xlsx,.xls,.csv"></label>' + (kullaniciCerceve(o.yil, o.tur) ? '<button type="button" class="po-btn sec" data-po="cercevegerial">Yüklenen listeyi kaldır, yerleşik listeye dön</button>' : '') + '</div>';
  if (cerceveOnizleme) {
    h += '<div class="po-msg">' + esc(o.yil) + ' · ' + esc(turAdi(o.tur)) + ' için ' + cerceveOnizleme.dersler.length + ' ders okundu. <button type="button" class="po-btn" data-po="cerceveuygula">Bu listeyi kullan</button> <button type="button" class="po-btn sec" data-po="cercevevazgec">Vazgeç</button></div>';
    h += '<ul class="po-liste">' + cerceveOnizleme.dersler.slice(0, 60).map(function (x) { return '<li>' + esc(basHarf(x.ad)) + ' <small>(' + esc(x.kat) + ')</small></li>'; }).join('') + '</ul>';
  }
  h += '</div>';
  return h;
}
function cerceveExcelCoz(rows) {
  var hi = -1, cols = {};
  for (var i = 0; i < Math.min(rows.length, 10); i++) {
    var r = rows[i].map(trk);
    var j = r.findIndex(function (c) { return /^ders/.test(c); });
    if (j >= 0) { hi = i; cols.ad = j; r.forEach(function (c, k) { if (/tur|kategori/.test(c)) cols.kat = k; if (/hazir/.test(c)) cols.H = k; var m = c.match(/^(9|10|11|12)/); if (m) cols[m[1]] = k; }); break; }
  }
  if (hi < 0) return [];
  var out = [];
  for (var k = hi + 1; k < rows.length; k++) {
    var rr = rows[k]; var ad = String(rr[cols.ad] || '').replace(/\s+/g, ' ').trim(); if (!ad || /toplam/i.test(ad)) continue;
    var kat = cols.kat != null ? trk(rr[cols.kat]) : 'ortak'; kat = /secmeli/.test(kat) ? 'secmeli' : /meslek/.test(kat) ? 'meslek' : /rehber/.test(kat) ? 'rehberlik' : 'ortak';
    var saat = {}; ['H', '9', '10', '11', '12'].forEach(function (g) { if (cols[g] != null) { var v = String(rr[cols[g]] || '').trim(); if (v && v !== '-' && v !== '0') saat[g] = /^\d+$/.test(v) ? +v : v; } });
    out.push({ ad: ad, kat: kat, saat: saat });
  }
  return out;
}

/* ---------- 6 Haftalık program ---------- */
var prg = { sinif: '', gun: '', saat: '', ders: '', ogretmen: '', mekan: '' };
var takas = { brans: '', a: '', b: '' };
function sinifDuzey(ad) { var m = String(ad).match(/^\s*(H|HZ|Hazırlık|\d{1,2})/i); if (!m) return ''; return /h/i.test(m[1]) ? 'H' : m[1]; }
function ogrAd(id) { var t = D.ogretmenler.find(function (x) { return x.id === id; }); return t ? t.ad : ''; }
function ikiliMi() { return D.okul.ogretim === 'ikili'; }
function sinifDevre(ad) { if (!ikiliMi()) return aktifDevreler()[0]; var s = D.program.siniflar.find(function (x) { return x.ad === ad; }); var d = s && s.devre; return d === 'ogle' ? 'ogle' : 'sabah'; }
function devreKisa(d) { return d === 'ogle' ? 'Öğle' : 'Sabah'; }
function atamaDevre(a) { if (a.sinif && D.program.siniflar.some(function (x) { return x.ad === a.sinif; })) return sinifDevre(a.sinif); return a.devre === 'ogle' ? 'ogle' : 'sabah'; }
function dersSaatYazi(a) { return a.saat + '. ders' + (ikiliMi() ? ' (' + devreKisa(atamaDevre(a)) + ')' : ''); }
function zilListesi(dv) { dv = dv || aktifDevreler()[0]; return (D.ziller[dv] || []).length ? D.ziller[dv] : [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return { ders: n, bas: '', bit: '' }; }); }
function ekranProgram() {
  var h = baslikSatiri('program');
  h += '<div class="po-card"><h3>Gün kapatma</h3><p class="po-note">Haftalık programda kullanılmayacak güne tıklayın; tekrar tıklayınca açılır.</p><div class="po-days">';
  GUNLER.forEach(function (g) { var k = D.program.kapali.indexOf(g) >= 0; h += '<button type="button" class="po-day' + (k ? ' kapali' : '') + '" data-po="gunkapat" data-gun="' + g + '" title="' + (k ? g + ' kapalı — açmak için tıklayın' : g + ' açık — kapatmak için tıklayın') + '">' + g + '<br><small>' + (k ? 'Kapalı' : 'Açık') + '</small></button>'; });
  h += '</div></div>';
  h += '<div class="po-card"><h3>Sınıflar ve mekânlar</h3><table class="po-tbl"><thead><tr><th>Sınıf / şube</th><th>Mekân / derslik no</th>' + (ikiliMi() ? '<th style="width:170px">Devre</th>' : '') + '<th style="width:50px"></th></tr></thead><tbody>';
  D.program.siniflar.forEach(function (s, i) { h += '<tr><td><input type="text" data-sn="ad" data-i="' + i + '" value="' + esc(s.ad) + '" placeholder="ör. 9-A"></td><td><input type="text" data-sn="mekan" data-i="' + i + '" value="' + esc(s.mekan) + '" placeholder="ör. 201"></td>' + (ikiliMi() ? '<td><select data-sn="devre" data-i="' + i + '" title="İkili öğretimde sınıfın devresi">' + secenek('sabah', 'Sabah devresi', s.devre === 'ogle' ? 'ogle' : 'sabah') + secenek('ogle', 'Öğle devresi', s.devre === 'ogle' ? 'ogle' : 'sabah') + '</select></td>' : '') + '<td><button type="button" class="po-btn mini red" data-po="sinifsil" data-i="' + i + '" title="' + esc(s.ad + ' sınıfını sil') + '">−</button></td></tr>'; });
  h += '</tbody></table><div class="po-bar"><button type="button" class="po-btn mini" data-po="sinifekle" title="Sınıf ekle">+</button><span class="po-note">Sınıf ekle</span></div></div>';
  var siniflar = D.program.siniflar.map(function (s) { return s.ad; }).filter(Boolean);
  if (!prg.sinif || siniflar.indexOf(prg.sinif) < 0) prg.sinif = siniflar[0] || '';
  h += '<div class="po-card"><h3>Ders yerleştirme</h3>';
  if (!siniflar.length) h += '<p class="po-note">Önce yukarıdan sınıf ekleyin.</p>';
  h += '<div class="po-grid"><label>Sınıf<select data-prg="sinif">' + siniflar.map(function (s) { return secenek(s, s, prg.sinif); }).join('') + '</select></label>' +
    '<label>Gün<select data-prg="gun">' + GUNLER.filter(function (g) { return D.program.kapali.indexOf(g) < 0; }).map(function (g) { return secenek(g, g, prg.gun); }).join('') + '</select></label>' +
    (ikiliMi() && prg.sinif ? '<label>Devre<input type="text" readonly value="' + esc(devreAdi(sinifDevre(prg.sinif))) + '" title="Sınıfın devresi yukarıdaki sınıf listesinden değiştirilir"></label>' : '') + '<label>Ders saati<select data-prg="saat">' + zilListesi(sinifDevre(prg.sinif)).map(function (z) { return secenek(z.ders, z.ders + '. ders' + (z.bas ? ' (' + z.bas + '–' + z.bit + ')' : ''), prg.saat); }).join('') + '</select></label>' +
    '<label>Ders<select data-prg="ders">' + dersSecenekleri() + '</select></label>' +
    '<label>Öğretmen<select data-prg="ogretmen">' + secenek('', '— Seçin —', prg.ogretmen) + D.ogretmenler.map(function (t) { return secenek(t.id, t.ad + (t.brans ? ' (' + t.brans + ')' : ''), prg.ogretmen); }).join('') + '</select></label>' +
    '<label>Mekân<input type="text" data-prg="mekan" value="' + esc(prg.mekan || sinifMekan(prg.sinif)) + '"></label></div>' +
    '<div class="po-bar"><button type="button" class="po-btn" data-po="atamaekle">+ Programa ekle</button></div>';
  if (prg.sinif) h += programTablosu(prg.sinif, sinifDevre(prg.sinif));
  h += '</div>';
  // branş içi yer değişikliği
  var branslar = []; D.ogretmenler.forEach(function (t) { if (t.brans && branslar.indexOf(t.brans) < 0) branslar.push(t.brans); });
  if (!takas.brans || branslar.indexOf(takas.brans) < 0) takas.brans = branslar[0] || '';
  var ayni = D.ogretmenler.filter(function (t) { return t.brans === takas.brans; });
  h += '<div class="po-card"><h3>Aynı branştaki öğretmenler arasında yer değişikliği</h3><p class="po-note">İki öğretmenin haftalık programdaki ders yerleri karşılıklı değiştirilir.</p><div class="po-grid">' +
    '<label>Branş<select data-takas="brans">' + branslar.map(function (b) { return secenek(b, b, takas.brans); }).join('') + '</select></label>' +
    '<label>1. öğretmen<select data-takas="a">' + secenek('', '— Seçin —', takas.a) + ayni.map(function (t) { return secenek(t.id, t.ad, takas.a); }).join('') + '</select></label>' +
    '<label>2. öğretmen<select data-takas="b">' + secenek('', '— Seçin —', takas.b) + ayni.filter(function (t) { return t.id !== takas.a; }).map(function (t) { return secenek(t.id, t.ad, takas.b); }).join('') + '</select></label></div>' +
    '<div class="po-bar"><button type="button" class="po-btn" data-po="takas">⇄ Yerlerini değiştir</button></div>';
  if (takas.a || takas.b) h += '<div class="po-iki">' + [takas.a, takas.b].filter(Boolean).map(function (id) { var L = D.program.atamalar.filter(function (a) { return a.ogretmen === id; }); return '<div><b>' + esc(ogrAd(id)) + '</b> (' + L.length + ' ders)<ul class="po-liste">' + L.map(function (a) { return '<li>' + esc(a.gun + ' ' + dersSaatYazi(a) + ' · ' + a.sinif + ' · ' + basHarf(a.ders)) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>';
  h += '</div>';
  return h;
}
function dersSecenekleri() {
  var dz = sinifDuzey(prg.sinif);
  var r = cerceveDersleri(D.okul.yil, D.okul.tur);
  var liste = [];
  r.satirlar.forEach(function (s) { if (s.kat !== 'secmeli' && (!dz || s.saat[dz]) && liste.indexOf(s.ad) < 0) liste.push(s.ad); });
  if (dz) (D.secimler[secimAnahtar(dz)] || []).forEach(function (s) { if (liste.indexOf(s) < 0) liste.push(s); });
  D.program.atamalar.forEach(function (a) { if (liste.indexOf(a.ders) < 0) liste.push(a.ders); });
  return secenek('', liste.length ? '— Ders seçin —' : '— Çerçeve programdan ders gelmedi —', prg.ders) + liste.map(function (s) { return secenek(s, basHarf(s) + ' (' + dersKisa(s) + ')', prg.ders); }).join('');
}
function programTablosu(sinif, devre) {
  var zl = zilListesi(devre);
  devre = devre || aktifDevreler()[0];
  var h = '<div class="po-tw"><table class="po-tbl" id="poProgramTablo"><thead><tr><th>Saat</th>' + GUNLER.map(function (g) { return '<th class="c' + (D.program.kapali.indexOf(g) >= 0 ? ' po-kapali' : '') + '">' + g + (D.program.kapali.indexOf(g) >= 0 ? ' (kapalı)' : '') + '</th>'; }).join('') + '</tr></thead><tbody>';
  zl.forEach(function (z) {
    h += '<tr><td>' + z.ders + '.' + (z.bas ? '<br><small>' + esc(z.bas) + '</small>' : '') + '</td>';
    GUNLER.forEach(function (g) {
      if (D.program.kapali.indexOf(g) >= 0) { h += '<td class="c po-kapali">—</td>'; return; }
      var a = D.program.atamalar.filter(function (x) { return x.sinif === sinif && x.gun === g && +x.saat === +z.ders && (!ikiliMi() || (x.devre || 'sabah') === devre); });
      h += '<td>' + a.map(function (x) { var tam = dersTamAd(x.ders); return '<div style="display:flex;align-items:center;gap:4px"><span class="po-kes" style="max-width:120px;display:inline-block" title="' + esc(tam + ' · ' + (ogrAd(x.ogretmen) || 'öğretmen yok') + ' · ' + sinif + ' · ' + g + ' ' + z.ders + '. ders · Mekân: ' + (x.mekan || sinifMekan(sinif) || '—')) + '"><b>' + esc(dersKisa(x.ders)) + '</b> ' + esc(ogrAd(x.ogretmen)) + '</span><button type="button" class="po-btn mini red" style="padding:0 5px" data-po="atamasil" data-id="' + x.id + '" title="Bu dersi programdan sil">−</button></div>'; }).join('') + '</td>';
    });
    h += '</tr>';
  });
  return h + '</tbody></table></div><p class="po-note">' + esc(sinif) + (ikiliMi() ? ' (' + devreAdi(devre) + ')' : '') + ' haftalık programı. Hücredeki kısaltmanın üzerine gelince ders, öğretmen ve mekân bilgisi görünür.</p>';
}

/* ---------- 7 Bildirim ---------- */
var bil = { tur: 'bildirim', sinif: '', secili: {} };
function bilMetinVarsayilan() {
  if (D.bildirim.metin) return D.bildirim.metin;
  return 'Sayın öğretmenimiz,\n\n';
}
function programMetni(t) {
  var L = D.program.atamalar.filter(function (a) { return a.ogretmen === t.id; });
  var s = t.ad + ' — haftalık ders programı (' + (D.okul.yil || '') + ')\n';
  GUNLER.forEach(function (g) {
    if (D.program.kapali.indexOf(g) >= 0) return;
    var d = L.filter(function (a) { return a.gun === g; }).sort(function (a, b) { return a.saat - b.saat; });
    if (d.length) s += g + ': ' + d.map(function (a) { return dersSaatYazi(a) + ' ' + a.sinif + ' ' + basHarf(a.ders); }).join(', ') + '\n';
  });
  return s;
}
function ekranBildirim() {
  var h = baslikSatiri('bildirim');
  h += '<div class="po-msg warn">Hiçbir ileti kendiliğinden gönderilmez. Önce listeyi kontrol edin; e-posta veya WhatsApp düğmesi yalnız sizin tıklamanızla ilgili uygulamayı açar.</div>';
  h += '<div class="po-card"><div class="po-grid"><label>Gönderilecek içerik<select id="poBilTur">' + secenek('bildirim', 'Bildirim / duyuru', bil.tur) + secenek('program', 'Öğretmenin haftalık ders programı', bil.tur) + '</select></label>' +
    '<label>Konu<input type="text" id="poBilKonu" value="' + esc(D.bildirim.konu || (D.okul.okul ? D.okul.okul + ' — ' : '') + 'Bilgilendirme') + '"></label></div>' +
    '<label style="display:block;margin-top:8px;font-weight:600;font-size:13px">Metin<textarea id="poBilMetin" rows="4" style="width:100%;font:inherit;padding:6px;border:1px solid #cdbda8;border-radius:6px">' + esc(bilMetinVarsayilan()) + '</textarea></label></div>';
  var hepsi = D.ogretmenler.every(function (t) { return bil.secili[t.id] !== false; });
  h += '<div class="po-card"><h3>Alıcılar</h3><div class="po-bar"><button type="button" class="po-btn sec" data-po="bilhepsi">Tümünü seç</button><button type="button" class="po-btn sec" data-po="bilhic">Seçimi kaldır</button></div>';
  h += '<div class="po-tw"><table class="po-tbl" id="poBilTablo"><thead><tr><th>Seç</th><th>Öğretmen</th><th>E-posta</th><th>Telefon</th><th>E-posta ile</th><th>WhatsApp ile</th></tr></thead><tbody>';
  var konu = D.bildirim.konu || (D.okul.okul ? D.okul.okul + ' — ' : '') + 'Bilgilendirme';
  D.ogretmenler.forEach(function (t) {
    var sec = bil.secili[t.id] !== false;
    var govde = (bil.tur === 'program' ? programMetni(t) + '\n' : '') + (D.bildirim.metin || '');
    var mailto = 'mailto:' + encodeURIComponent(t.eposta) + '?subject=' + encodeURIComponent(konu) + '&body=' + encodeURIComponent('Sayın ' + t.ad + ',\n\n' + govde);
    var tel = (t.tel || '').replace(/\D/g, ''); if (tel.length === 10) tel = '90' + tel; else if (tel.length === 11 && tel[0] === '0') tel = '9' + tel;
    var wa = 'https://wa.me/' + tel + '?text=' + encodeURIComponent('Sayın ' + t.ad + ',\n\n' + govde);
    h += '<tr><td class="c"><input type="checkbox" data-bil="' + t.id + '"' + (sec ? ' checked' : '') + '></td><td>' + esc(t.ad) + '</td><td>' + esc(t.eposta || '—') + '</td><td>' + esc(t.tel || '—') + '</td>' +
      '<td>' + (t.eposta ? '<a class="po-btn sec" style="text-decoration:none;display:inline-block" target="_blank" rel="noopener" href="' + esc(mailto) + '">E-posta hazırla</a>' : '<span class="po-badge eksik">e-posta yok</span>') + '</td>' +
      '<td>' + (tel ? '<a class="po-btn sec" style="text-decoration:none;display:inline-block" target="_blank" rel="noopener" href="' + esc(wa) + '">WhatsApp hazırla</a>' : '<span class="po-badge eksik">telefon yok</span>') + '</td></tr>';
  });
  h += '</tbody></table></div>';
  var epostalar = D.ogretmenler.filter(function (t) { return bil.secili[t.id] !== false && t.eposta; }).map(function (t) { return t.eposta; });
  h += '<div class="po-bar"><a class="po-btn" style="text-decoration:none" target="_blank" rel="noopener" id="poBilToplu" href="mailto:?bcc=' + encodeURIComponent(epostalar.join(',')) + '&subject=' + encodeURIComponent(konu) + '&body=' + encodeURIComponent(D.bildirim.metin || '') + '">Seçilen ' + epostalar.length + ' öğretmene toplu e-posta hazırla (Gizli)</a>' +
    '<button type="button" class="po-btn sec" data-po="bilkopya">E-posta adreslerini kopyala</button></div><p class="po-note">WhatsApp toplu gönderime izin vermediği için her öğretmen için ayrı “WhatsApp hazırla” bağlantısı vardır.</p></div>';
  return h;
}

/* ---------- 8 Okul Excel ---------- */
function ekranCikti() {
  var h = baslikSatiri('cikti');
  h += '<div class="po-card"><p class="po-note">Okul Excel’i şu sayfaları içerir: <b>Öğretmenler</b> (Adı Soyadı, Dalı, Sınıfı, Branşı, Atölye şefi, Dal şefi, Laboratuvar şefi, diğer görevler, E-posta, Telefon), <b>Okul Bilgileri</b>, <b>Zil Saatleri</b>, <b>Haftalık Program</b>, <b>Çerçeve Dersler</b>.</p>' +
    '<div class="po-bar"><button type="button" class="po-btn" data-po="okulexcel">📊 Okul Excel’ini indir</button></div>';
  h += '<div class="po-tw"><table class="po-tbl"><thead><tr><th>Adı Soyadı</th><th>Dalı</th><th>Sınıfı</th><th>Branşı</th><th>Atölye şefi</th><th>Dal şefi</th><th>Laboratuvar şefi</th><th>E-posta</th></tr></thead><tbody>';
  ogretmenSatirlari().forEach(function (r) { h += '<tr>' + [0, 1, 2, 3, 4, 5, 6, 8].map(function (i) { return '<td>' + esc(r[i]) + '</td>'; }).join('') + '</tr>'; });
  h += '</tbody></table></div></div>';
  return h;
}
function ogretmenSatirlari() {
  return D.ogretmenler.map(function (t) {
    var rol = function (k) { return t.roller.some(function (r) { return rolAnahtar(r) === k; }) ? 'Evet' : ''; };
    var diger = t.roller.filter(function (r) { return !rolAnahtar(r); }).join(', ');
    return [t.ad, t.dal, t.sinif, t.brans, rol('atolye'), rol('dal'), rol('lab'), diger, t.eposta, t.tel];
  });
}
function okulExcelIndir() {
  xlsxHazirla().then(function (X) {
    var wb = X.utils.book_new(), o = D.okul;
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Adı Soyadı', 'Dalı', 'Sınıfı', 'Branşı', 'Atölye şefi', 'Dal şefi', 'Laboratuvar şefi', 'Diğer görevler', 'E-posta', 'Telefon']].concat(ogretmenSatirlari())), 'Öğretmenler');
    var ob = [['Bilgi', 'Değer'], ['Okul adı', o.okul], ['İl', o.il], ['İlçe', o.ilce], ['Adres', o.adres], ['Telefon', o.telefon], ['E-posta', o.epostalar.filter(Boolean).join(', ')], ['Müdür', o.mudur], ['Müdür yardımcıları', o.myler.filter(Boolean).join('; ')], ['Okul türü', turAdi(o.tur)], ['Öğretim şekli', ogretimAdi(o.ogretim)], ['Eğitim öğretim yılı', o.yil], ['DETSİS', o.detsis]];
    o.ek.forEach(function (e) { ob.push([e.ad, e.deger]); });
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(ob), 'Okul Bilgileri');
    var z = [['Devre', 'Ders', 'Başlangıç', 'Bitiş']]; aktifDevreler().forEach(function (dv) { D.ziller[dv].forEach(function (x) { z.push([devreAdi(dv), x.ders, x.bas, x.bit]); }); });
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(z), 'Zil Saatleri');
    var ik = ikiliMi(); var p = [['Sınıf', 'Gün', 'Ders saati'].concat(ik ? ['Devre'] : [], ['Ders', 'Kısaltma', 'Öğretmen', 'Mekân'])];
    D.program.atamalar.forEach(function (a) { p.push([a.sinif, a.gun + (D.program.kapali.indexOf(a.gun) >= 0 ? ' (kapalı)' : ''), a.saat].concat(ik ? [devreKisa(atamaDevre(a)) + ' devresi'] : [], [basHarf(dersTamAd(a.ders)), dersKisa(a.ders), ogrAd(a.ogretmen), a.mekan || sinifMekan(a.sinif)])); });
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(p), 'Haftalık Program');
    var c = cerceveDersleri(o.yil, o.tur), dz = sinifDuzeyleri();
    var cd = [['Ders', 'Kısaltma', 'Türü', 'Dal'].concat(dz.map(dzAd))];
    c.satirlar.forEach(function (s) { cd.push([basHarf(s.ad), dersKisa(s.ad), s.kat, s.dal ? basHarf(s.dal) : ''].concat(dz.map(function (g) { return s.saat[g] || ''; }))); });
    cd.push([]); cd.push(['Durum', c.durum.durum]); c.kaynaklar.forEach(function (k) { cd.push(['Kaynak', k]); });
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(cd), 'Çerçeve Dersler');
    var ad = (o.okul || 'okul').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase();
    X.writeFile(wb, ad + '-okul-listesi.xlsx');
    toast('Okul Excel’i indirildi.');
  });
}

/* ---------- 9 Kısaltmalar ---------- */
var kisDeneme = '';
function ekranKisaltma() {
  var h = baslikSatiri('kisaltma');
  var sonuc = kisDeneme ? kisaltmaCoz(kisDeneme) : null;
  h += '<div class="po-card"><div class="po-sec-satir" style="max-width:520px"><input type="text" id="poKisDeneme" placeholder="Kısaltma yazın, ör. TDE, MAT, DKAB" value="' + esc(kisDeneme) + '"><button type="button" class="po-btn" data-po="kiscoz">Çöz</button></div>';
  if (kisDeneme) h += '<div class="po-msg' + (sonuc ? '' : ' err') + '" id="poKisSonuc">' + (sonuc ? '<b>' + esc(kisDeneme) + '</b> → ' + esc(basHarf(sonuc.ad)) + ' <small>(' + esc(sonuc.kaynak) + ')</small>' + (sonuc.digerleri && sonuc.digerleri.length ? '<br><small>Diğer olası dersler: ' + esc(sonuc.digerleri.map(basHarf).join(', ')) + '</small>' : '') : '<b>' + esc(kisDeneme) + '</b> için eşleşme bulunamadı. Aşağıdan okul kısaltması ekleyin.') + '</div>';
  h += '</div>';
  var hh = kisaltmaHaritasi();
  var keys = Object.keys(hh).sort(function (a, b) { return a.localeCompare(b, 'tr'); });
  h += '<div class="po-card"><h3>Kısaltma listesi (' + keys.length + ')</h3><div class="po-sec-satir" style="max-width:620px;margin-bottom:6px"><input type="text" id="poKisKod" placeholder="Kısaltma" style="max-width:140px"><input type="text" id="poKisAd" placeholder="Dersin tam adı"><button type="button" class="po-btn mini" data-po="kisekle" title="Kısaltma ekle">+</button></div>';
  h += '<div class="po-tw" style="max-height:420px;overflow:auto"><table class="po-tbl" id="poKisTablo"><thead><tr><th>Kısaltma</th><th>Ders</th><th>Kaynak</th><th style="width:44px"></th></tr></thead><tbody>';
  keys.forEach(function (k) { var x = hh[k]; h += '<tr><td><b>' + esc(k) + '</b></td><td title="' + esc(x.ad) + '">' + esc(basHarf(x.ad)) + (x.digerleri ? ' <small class="po-note">(başka: ' + esc(x.digerleri.map(basHarf).join(', ')) + ')</small>' : '') + '</td><td>' + esc(x.kaynak) + '</td><td>' + (x.kaynak === 'okul' ? '<button type="button" class="po-btn mini red" data-po="kissil" data-k="' + esc(k) + '" title="' + esc(k + ' kısaltmasını sil') + '">−</button>' : '') + '</td></tr>'; });
  h += '</tbody></table></div><p class="po-note">Otomatik kısaltmalar ders adlarının baş harflerinden üretilir; yaygın kısaltmalar hazır gelir. Okul kendi kısaltmasını ekleyebilir.</p></div>';
  return h;
}

/* ---------- ipucu (tooltip) ---------- */
function ipucuKur() {
  var tip = null, aktif = null;
  function baslikGeri(el) { if (el && el.hasAttribute && el.hasAttribute('data-title')) { el.setAttribute('title', el.getAttribute('data-title')); el.removeAttribute('data-title'); } }
  function gizle() { if (tip) { tip.remove(); tip = null; } aktif = null; $$('[data-title]').forEach(baslikGeri); }
  function tasti(el) { return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2; }
  function baslik(el) { return el.getAttribute('title') || el.getAttribute('data-title') || ''; }
  function bul(t) {
    if (!t || !t.closest) return null;
    if (!t.closest('#poPanel') && !t.closest('#poStatus')) return null;
    var tb = t.closest('[title], [data-title]');
    if (tb && (tb.closest('#poPanel') || tb.closest('#poStatus'))) return tb;
    return t.closest('input, select, textarea, .po-kes, td, th, .po-chip, #poStatus');
  }
  function metinBul(el) {
    var metin = baslik(el);
    if (el.matches('input, textarea')) {
      var v = el.value || '';
      if (v && tasti(el)) return v;
      return '';
    }
    if (el.matches('select')) {
      var op = el.options[el.selectedIndex]; var tx = op ? op.text : '';
      if (metin) return metin;
      if (!tx || /^—/.test(tx)) return '';
      return tx;
    }
    if (metin) return metin;
    if (tasti(el)) return el.textContent.trim();
    var kes = el.querySelector && el.querySelector('.po-kes');
    if (kes && tasti(kes)) return baslik(kes) || kes.textContent.trim();
    return '';
  }
  function goster(el, metin) {
    if (el.getAttribute('title')) { el.setAttribute('data-title', el.getAttribute('title')); el.removeAttribute('title'); }
    aktif = el;
    tip = document.createElement('div'); tip.id = 'poTip'; tip.setAttribute('role', 'tooltip'); tip.textContent = metin; document.body.appendChild(tip);
    var r = el.getBoundingClientRect();
    var top = r.bottom + 6; if (top + tip.offsetHeight > innerHeight - 8) top = r.top - tip.offsetHeight - 6;
    var left = Math.min(r.left, innerWidth - tip.offsetWidth - 8);
    tip.style.top = Math.max(4, top) + 'px'; tip.style.left = Math.max(4, left) + 'px';
  }
  document.addEventListener('mouseover', function (e) {
    var el = bul(e.target);
    if (el && el === aktif && tip) return;
    gizle();
    if (!el) return;
    var metin = metinBul(el);
    if (!metin) return;
    goster(el, metin);
  });
  document.addEventListener('mouseout', function (e) {
    if (!aktif) return;
    var to = e.relatedTarget;
    if (to && (aktif.contains(to) || to === tip)) return;
    gizle();
  });
  document.addEventListener('mousedown', gizle, true);
  document.addEventListener('scroll', function () {
    // fareyle üzerine gelince sayfa kendiliğinden kayabiliyor; öğe hâlâ yerindeyse ipucunu gizleme, taşı
    if (!tip || !aktif) return;
    if (!document.contains(aktif)) { gizle(); return; }
    var r = aktif.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) { gizle(); return; }
    var top = r.bottom + 6; if (top + tip.offsetHeight > innerHeight - 8) top = r.top - tip.offsetHeight - 6;
    var left = Math.min(r.left, innerWidth - tip.offsetWidth - 8);
    tip.style.top = Math.max(4, top) + 'px'; tip.style.left = Math.max(4, left) + 'px';
  }, true);
  window.addEventListener('blur', gizle);
}

/* ---------- olaylar ---------- */
function olaylar() {
  var p = $('#poPanel');
  p.addEventListener('click', function (e) {
    var b = e.target.closest('button, a');
    var tr = e.target.closest('tr[data-tid]');
    if (tr && !e.target.closest('button, input, select')) { seciliOgr = tr.getAttribute('data-tid'); ciz(); return; }
    if (!b || b.tagName === 'A') return;
    if (b.dataset.sekme) { sekme = b.dataset.sekme; mesaj = null; grupAlt = null; if (sekme === 'sabit') alt = 'ana'; panelGoster(true); ciz(); return; }
    if (b.dataset.alt) { alt = b.dataset.alt; sekme = 'sabit'; mesaj = null; panelGoster(true); ciz(); return; }
    if (b.dataset.galt) { grupAlt = b.dataset.galt; panelGoster(true); ciz(); return; }
    if (b.dataset.ac) { grupAlt = b.dataset.ac; mevcutEkranAc(b.dataset.ac); return; }
    var a = b.dataset.po; if (!a) return;
    eylem(a, b);
  });
  p.addEventListener('focusin', function (e) { var tr = e.target.closest('tr[data-tid]'); if (tr && seciliOgr !== tr.getAttribute('data-tid')) { seciliOgr = tr.getAttribute('data-tid'); $$('#poOgrTablo tr').forEach(function (x) { x.classList.toggle('sec', x === tr); }); var d = $('#poOgrDetay'); if (d) { var tmp = document.createElement('div'); tmp.innerHTML = ogretmenDetayHtml(); d.replaceWith(tmp.firstChild); } } });
  p.addEventListener('change', function (e) { degisti(e); });
  p.addEventListener('input', function (e) { var t = e.target; if (t.id === 'poBilMetin') { D.bildirim.metin = t.value; kaydet(); } if (t.id === 'poBilKonu') { D.bildirim.konu = t.value; kaydet(); } });
  document.body.addEventListener('click', function (e) { var b = e.target.closest('#poToast [data-po=gerial]'); if (b) geriAl(); });
  // mevcut menüden ekran açılırsa panel içeriği gizlensin
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#nav button[data-m], aside button[data-id]');
    if (b && !e.target.closest('#poPanel')) { panelGoster(false); }
  }, true);
  // Üst arama sonucundan evrak açılınca yeni panel editörü gizli bırakıyordu.
  document.addEventListener('click', function (e) {
    if (e.target.closest('.gsItem')) { panelGoster(false); ciz(); }
  }, true);
}
function alanOku(b, sel) { var el = $(sel); return el ? el.value.trim() : ''; }
function eylem(a, b) {
  var i = +b.dataset.i, o = D.okul;
  switch (a) {
    case 'gerial': geriAl(); return;
    case 'turekle': { var v = alanOku(0, '#poTurYeni'); if (!v) return; var t = C.turler.find(function (x) { return trk(x.ad) === trk(v); }); if (!t && !o.turEk.some(function (x) { return trk(x) === trk(v); })) o.turEk.push(v); o.tur = t ? t.id : 'ek:' + v; break; }
    case 'listeekle': { o[b.dataset.liste].push(''); break; }
    case 'listesil': { var L = o[b.dataset.liste]; anlikGoruntu((b.dataset.liste === 'myler' ? 'müdür yardımcısı' : 'e-posta') + ' silindi: ' + (L[i] || 'boş satır')); L.splice(i, 1); if (!L.length) L.push(''); kaydet(); ciz(); toast('Silindi.', true); return; }
    case 'ekekle': o.ek.push({ ad: '', deger: '' }); break;
    case 'eksil': anlikGoruntu('okul bilgisi silindi: ' + (o.ek[i].ad || 'boş satır')); o.ek.splice(i, 1); kaydet(); ciz(); toast('Silindi.', true); return;
    case 'okulkaydet': kaydet(); mevcutlaraYaz(); mesaj = { html: 'Okul bilgileri kaydedildi.' }; break;
    case 'sablon': sablonIndir(); return;
    case 'exceluygula': okulExcelUygula(); return;
    case 'excelvazgec': excelSonuc = null; break;
    case 'zilekle': { var dv = b.dataset.zil, Z = D.ziller[dv]; var son = Z[Z.length - 1]; Z.push({ ders: Z.length + 1, bas: son ? son.bit : '', bit: '' }); break; }
    case 'zilsil': { var dv2 = b.dataset.zil, Z2 = D.ziller[dv2]; anlikGoruntu(devreAdi(dv2) + ' ' + Z2[i].ders + '. ders zili silindi'); Z2.splice(i, 1); Z2.forEach(function (z, k) { z.ders = k + 1; }); kaydet(); ciz(); toast('Zil satırı silindi.', true); return; }
    case 'ziluygula': if (zilSonuc) { anlikGoruntu('zil saatleri Excel’den alınmadan önceki hâli'); zilUygula(zilSonuc); zilSonuc = null; kaydet(); mesaj = { html: 'Zil saatleri Excel’den alındı.' }; } break;
    case 'zilvazgec': zilSonuc = null; break;
    case 'ogrekle': D.ogretmenler.push({ id: uid(), ad: '', brans: '', eposta: '', tel: '', dal: '', sinif: '', roller: [], statu: '' }); break;
    case 'ogrsil': { var tr = b.closest('tr'), id = tr.getAttribute('data-tid'); var t = D.ogretmenler.find(function (x) { return x.id === id; }); anlikGoruntu('öğretmen silindi: ' + (t.ad || 'boş satır')); D.ogretmenler = D.ogretmenler.filter(function (x) { return x.id !== id; }); D.program.atamalar = D.program.atamalar.filter(function (x) { return x.ogretmen !== id; }); if (seciliOgr === id) seciliOgr = null; kaydet(); ciz(); toast('Öğretmen silindi.', true); return; }
    case 'rolsil': { var tr2 = b.closest('tr'), t2 = D.ogretmenler.find(function (x) { return x.id === tr2.getAttribute('data-tid'); }); anlikGoruntu(t2.ad + ' görevinden ' + t2.roller[+b.dataset.ri] + ' kaldırıldı'); t2.roller.splice(+b.dataset.ri, 1); kaydet(); ciz(); toast('Görev kaldırıldı.', true); return; }
    case 'bransekle': { var bv = alanOku(0, '#poBransYeni'); if (bv && !D.branslar.some(function (x) { return trk(x) === trk(bv); })) D.branslar.push(basHarf(bv)); break; }
    case 'branssil': anlikGoruntu('branş listesinden kaldırıldı: ' + D.branslar[i]); D.branslar.splice(i, 1); kaydet(); ciz(); toast('Branş kaldırıldı.', true); return;
    case 'gorevekle': { var gv = alanOku(0, '#poGorevYeni'); if (gv && !D.roller.some(function (x) { return trk(x) === trk(gv); })) D.roller.push(basHarf(gv)); break; }
    case 'gorevsil': anlikGoruntu('görev listesinden kaldırıldı: ' + D.roller[i]); D.roller.splice(i, 1); kaydet(); ciz(); toast('Görev kaldırıldı.', true); return;
    case 'onzonay': onizlemeOnayla(); return;
    case 'onzvazgec': onizleme = null; break;
    case 'ogrkaydet': kaydet(); mevcutlaraYaz(); mesaj = { html: 'Öğretmen listesi kaydedildi.' }; break;
    case 'alanekle': D.cerceve.alanlar.push({ alan: '', dal: '' }); break;
    case 'alansil': anlikGoruntu('alan kaldırıldı: ' + (D.cerceve.alanlar[i].alan || 'boş satır')); D.cerceve.alanlar.splice(i, 1); kaydet(); ciz(); toast('Alan kaldırıldı.', true); return;
    case 'cerceveonay': D.cerceve.onay[o.yil + '|' + o.tur] = true; break;
    case 'cerceveuygula': if (cerceveOnizleme) { kullaniciCerceveYaz(o.yil, o.tur, cerceveOnizleme); cerceveOnizleme = null; mesaj = { html: 'Yüklenen çerçeve program listesi kullanılıyor.' }; } break;
    case 'cercevevazgec': cerceveOnizleme = null; break;
    case 'cercevegerial': anlikGoruntu('yüklenen çerçeve listesi kaldırıldı'); kullaniciCerceveYaz(o.yil, o.tur, null); break;
    case 'secekle': { var sv = alanOku(0, '#poSecYeni'); if (sv) { D.cerceve.ekSecmeli = D.cerceve.ekSecmeli || []; D.cerceve.ekSecmeli.push(sv); } break; }
    case 'gunkapat': { var g = b.dataset.gun, k = D.program.kapali.indexOf(g); if (k >= 0) D.program.kapali.splice(k, 1); else D.program.kapali.push(g); break; }
    case 'sinifekle': D.program.siniflar.push({ ad: '', mekan: '' }); break;
    case 'sinifsil': anlikGoruntu('sınıf silindi: ' + (D.program.siniflar[i].ad || 'boş satır')); D.program.siniflar.splice(i, 1); kaydet(); ciz(); toast('Sınıf silindi.', true); return;
    case 'atamaekle': {
      if (!prg.sinif) { toast('Önce sınıf ekleyin.'); return; }
      if (!prg.ders) { toast('Ders seçin.'); return; }
      var gun = prg.gun || GUNLER.filter(function (x) { return D.program.kapali.indexOf(x) < 0; })[0];
      var dv = sinifDevre(prg.sinif);
      var saat = prg.saat || (zilListesi(dv)[0] || {}).ders || 1;
      if (D.program.kapali.indexOf(gun) >= 0) { toast('Bu gün kapalı.'); return; }
      var cakisan = D.program.atamalar.find(function (x) { return x.sinif === prg.sinif && x.gun === gun && +x.saat === +saat && (!ikiliMi() || (x.devre || 'sabah') === dv); });
      if (cakisan) { toast(prg.sinif + ' için ' + gun + ' ' + saat + '. ders dolu.'); return; }
      if (prg.ogretmen && D.program.atamalar.some(function (x) { return x.ogretmen === prg.ogretmen && x.gun === gun && +x.saat === +saat && (!ikiliMi() || (x.devre || 'sabah') === dv); })) { toast(ogrAd(prg.ogretmen) + ' bu saatte başka sınıfta.'); return; }
      D.program.atamalar.push({ id: uid(), sinif: prg.sinif, gun: gun, saat: +saat, ders: prg.ders, ogretmen: prg.ogretmen, mekan: prg.mekan || sinifMekan(prg.sinif), devre: dv });
      break;
    }
    case 'atamasil': { var aid = b.dataset.id, at = D.program.atamalar.find(function (x) { return x.id === aid; }); anlikGoruntu('programdan ders silindi: ' + (at ? at.sinif + ' ' + at.gun + ' ' + at.saat + '. ders ' + basHarf(at.ders) : '')); D.program.atamalar = D.program.atamalar.filter(function (x) { return x.id !== aid; }); kaydet(); ciz(); toast('Ders programdan silindi.', true); return; }
    case 'takas': {
      if (!takas.a || !takas.b || takas.a === takas.b) { toast('Aynı branştan iki farklı öğretmen seçin.'); return; }
      var A = D.ogretmenler.find(function (x) { return x.id === takas.a; }), B = D.ogretmenler.find(function (x) { return x.id === takas.b; });
      if (!A || !B || A.brans !== B.brans) { toast('Öğretmenler aynı branşta olmalı.'); return; }
      var na = D.program.atamalar.filter(function (x) { return x.ogretmen === A.id; }).length, nb = D.program.atamalar.filter(function (x) { return x.ogretmen === B.id; }).length;
      if (!na && !nb) { toast('Bu öğretmenlerin programda dersi yok.'); return; }
      anlikGoruntu(A.ad + ' ile ' + B.ad + ' yer değişikliği öncesi');
      D.program.atamalar.forEach(function (x) { if (x.ogretmen === A.id) x.ogretmen = B.id; else if (x.ogretmen === B.id) x.ogretmen = A.id; });
      kaydet(); ciz(); toast(A.ad + ' (' + na + ' ders) ile ' + B.ad + ' (' + nb + ' ders) yer değiştirdi. Geri almak için Ctrl+Z.', true); return;
    }
    case 'bilhepsi': bil.secili = {}; break;
    case 'bilhic': D.ogretmenler.forEach(function (t) { bil.secili[t.id] = false; }); break;
    case 'bilkopya': { var ep = D.ogretmenler.filter(function (t) { return bil.secili[t.id] !== false && t.eposta; }).map(function (t) { return t.eposta; }).join(', '); if (navigator.clipboard) navigator.clipboard.writeText(ep).then(function () { toast('E-posta adresleri kopyalandı.'); }, function () { toast(ep); }); else toast(ep); return; }
    case 'okulexcel': okulExcelIndir(); return;
    case 'kiscoz': kisDeneme = alanOku(0, '#poKisDeneme'); break;
    case 'kisekle': { var kk = kisKod(alanOku(0, '#poKisKod')), ka = alanOku(0, '#poKisAd'); if (kk && ka) D.kisaltma[kk] = trUst(ka); break; }
    case 'kissil': { var kd = b.dataset.k; anlikGoruntu('kısaltma silindi: ' + kd); delete D.kisaltma[kd]; kaydet(); ciz(); toast('Kısaltma silindi.', true); return; }
  }
  kaydet(); ciz();
}
function degisti(e) {
  var t = e.target, o = D.okul;
  if (t.dataset.o) { o[t.dataset.o] = t.value; if (t.dataset.o === 'tur' || t.dataset.o === 'yil') { prg.ders = ''; } kaydet(); if (['tur', 'yil', 'ogretim'].indexOf(t.dataset.o) >= 0) { mevcutlaraYaz(); ciz(); } else durumYaz(); return; }
  if (t.dataset.liste) { o[t.dataset.liste][+t.dataset.i] = t.value.trim(); kaydet(); return; }
  if (t.dataset.ek) { o.ek[+t.dataset.i][t.dataset.ek] = t.value; kaydet(); return; }
  if (t.id === 'poExcelDosya' && t.files[0]) { dosyaOku(t.files[0]).then(function (r) { excelSonuc = okulExcelCoz(r.X, r.wb); mesaj = null; ciz(); }, function (err) { mesaj = { tur: 'err', html: 'Dosya okunamadı: ' + esc(err.message) }; ciz(); }); return; }
  if (t.id === 'poZilDosya' && t.files[0]) { dosyaOku(t.files[0]).then(function (r) { var rows = []; r.wb.SheetNames.forEach(function (n) { if (!rows.length) rows = zilCoz(sayfaSatirlari(r.X, r.wb, n)); }); zilSonuc = rows; if (!rows.length) mesaj = { tur: 'err', html: 'Zil saati bulunamadı. Sütunlar: Ders · Başlangıç · Bitiş.' }; ciz(); }, function (err) { mesaj = { tur: 'err', html: 'Dosya okunamadı: ' + esc(err.message) }; ciz(); }); return; }
  if (t.id === 'poOgrDosya' && t.files[0]) { dosyaOku(t.files[0]).then(function (r) { var rows = []; var n = r.wb.SheetNames.find(function (x) { return /ogretmen/.test(trk(x)); }) || r.wb.SheetNames[0]; rows = sayfaSatirlari(r.X, r.wb, n); onizleme = ogretmenListesiCoz(rows); mesaj = null; ciz(); }, function (err) { mesaj = { tur: 'err', html: 'Dosya okunamadı: ' + esc(err.message) }; ciz(); }); return; }
  if (t.id === 'poCerceveDosya' && t.files[0]) { dosyaOku(t.files[0]).then(function (r) { var d = cerceveExcelCoz(sayfaSatirlari(r.X, r.wb, r.wb.SheetNames[0])); if (!d.length) { mesaj = { tur: 'err', html: 'Ders satırı bulunamadı. İlk sütun başlığı "Ders" olmalı.' }; } else cerceveOnizleme = { dersler: d, kaynak: t.files[0].name }; ciz(); }); return; }
  if (t.dataset.zil) { D.ziller[t.dataset.zil][+t.dataset.i][t.dataset.k] = t.value; kaydet(); return; }
  var tr = t.closest('tr[data-tid]');
  if (tr && t.dataset.t) {
    var tt = D.ogretmenler.find(function (x) { return x.id === tr.getAttribute('data-tid'); });
    if (t.dataset.t === 'rolekle') { if (t.value && tt.roller.indexOf(t.value) < 0) tt.roller.push(t.value); }
    else if (t.dataset.t === 'ad') tt.ad = basHarf(t.value);
    else if (t.dataset.t === 'eposta') tt.eposta = t.value.trim().toLowerCase();
    else tt[t.dataset.t] = t.value;
    kaydet(); ciz(); return;
  }
  if (t.dataset.poOzel) { D.cerceve.ozel = t.value; kaydet(); ciz(); return; }
  if (t.dataset.alan != null) { D.cerceve.alanlar[+t.dataset.alan].alan = t.value; D.cerceve.alanlar[+t.dataset.alan].dal = ''; kaydet(); ciz(); return; }
  if (t.dataset.dal != null) { D.cerceve.alanlar[+t.dataset.dal].dal = t.value; kaydet(); ciz(); return; }
  if (t.dataset.sec) { var k = secimAnahtar(t.dataset.sec); var L = D.secimler[k] || (D.secimler[k] = []); var ix = L.indexOf(t.dataset.ders); if (t.checked && ix < 0) L.push(t.dataset.ders); if (!t.checked && ix >= 0) { anlikGoruntu('ders seçimi kaldırıldı: ' + t.dataset.ders); L.splice(ix, 1); } kaydet(); return; }
  if (t.dataset.sn) { var sn0 = D.program.siniflar[+t.dataset.i]; if (t.dataset.sn === 'devre' && sn0.ad) { var eskiDv = sn0.devre || 'sabah'; D.program.atamalar.forEach(function (a) { if (a.sinif === sn0.ad && (a.devre || 'sabah') === eskiDv) a.devre = t.value; }); } sn0[t.dataset.sn] = t.value.trim(); kaydet(); ciz(); return; }
  if (t.dataset.prg) { prg[t.dataset.prg] = t.value; if (t.dataset.prg === 'sinif') { prg.ders = ''; prg.mekan = ''; ciz(); } return; }
  if (t.dataset.takas) { takas[t.dataset.takas] = t.value; if (t.dataset.takas === 'brans') { takas.a = ''; takas.b = ''; } ciz(); return; }
  if (t.id === 'poBilTur') { bil.tur = t.value; ciz(); return; }
  if (t.dataset.bil) { bil.secili[t.dataset.bil] = t.checked; ciz(); return; }
  if (t.id === 'poKisDeneme') { kisDeneme = t.value.trim(); ciz(); return; }
}
function basla() {
  var n = 0;
  (function bekle() {
    var hazir = document.querySelector('main') && (APP === 'myp' ? document.querySelector('#nav button[data-m]') : document.querySelector('aside button[data-id]'));
    if (hazir || n > 40) { try { kur(); } catch (e) { console.error('panel', e); } return; }
    n++; setTimeout(bekle, 250);
  })();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
window.PO.ciz = function () { ciz(); };
window.PO.ac = function (a) { alt = a; sekme = 'sabit'; panelGoster(true); ciz(); };
})();
