/* Evrak Asistanı · Okul ek modülleri (Hizmetli ve destek personeli, Sosyal Etkinlikler Eylem Planı,
   Okul Projeleri, TYMM Ders Ölçekleri). Yayıncı: Eyüp ŞEKER. Metinler özgün taslaktır.
   Tüm kayıtlar yalnızca bu cihazda (localStorage) kalır; sunucuya veya yapay zekâya gönderilmez.
   Personel formlarında T.C. kimlik numarası alanı yoktur (KVKK). */
(function () {
  'use strict';
  if (window.OE_EKLER) return;
  var APP = (typeof MD !== 'undefined' && typeof NAV !== 'undefined') ? 'myp' : 'oy';
  if (window.OY_PAKET) return; /* rehberlik paketlerinde yüklenmez */
  var KEY = 'ea_okul_ekler_v1_' + APP;
  var D = (function () { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  function tr(s) { return String(s == null ? '' : s).toLocaleUpperCase('tr-TR'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function bugun() { var d = new Date(); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }
  function el(t, a, c) {
    var e = document.createElement(t);
    for (var k in a || {}) {
      var v = a[k]; if (v == null || v === false) continue;
      if (k === 'on') { for (var ev in v) e.addEventListener(ev, v[ev]); }
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'value') e.value = v;
      else if (k === 'checked') e.checked = !!v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    (c || []).forEach(function (x) { if (x != null && x !== false) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
    return e;
  }
  function btn(text, fn, cls, title) { return el('button', { type: 'button', class: 'oe-btn ' + (cls || ''), title: title || null, on: { click: fn } }, [text]); }
  function inp(val, fn, ph, type) {
    var e = el('input', { type: type || 'text', value: val == null ? '' : val, placeholder: ph || '' });
    e.addEventListener('input', function () { fn(e.value); }); return e;
  }
  function selBox(opts, val, fn) {
    var s = el('select', { 'data-eaders': '1' });
    opts.forEach(function (o) { var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; var op = el('option', { value: v, text: l }); if (String(v) === String(val)) op.selected = true; s.appendChild(op); });
    s.addEventListener('change', function () { fn(s.value); }); return s;
  }
  function lab(t, c, wide) { return el('label', { class: 'oe-lab' + (wide ? ' wide' : '') }, [el('span', { text: t }), c]); }
  function stepper(val, min, max, fn) {
    var v = +val || min; var out = el('b', { class: 'oe-stv', text: String(v) });
    function set(n) { v = Math.max(min, Math.min(max, n)); out.textContent = String(v); fn(v); }
    return el('span', { class: 'oe-step' }, [btn('−', function () { set(v - 1); }, 'sec', 'Azalt'), out, btn('+', function () { set(v + 1); }, 'sec', 'Artır')]);
  }
  function bolum(baslik, acikMi, icerik, anahtar) {
    var k = 'oe_ac_' + APP + '_' + (anahtar || baslik); var ac = localStorage.getItem(k); ac = ac == null ? !!acikMi : ac === '1';
    var govde = el('div', { class: 'oe-sec-b' + (ac ? '' : ' oe-gizli') }, [icerik]);
    var pm = el('span', { class: 'oe-pm', text: ac ? '−' : '+' });
    var b = el('button', { type: 'button', class: 'oe-sec-h', 'aria-expanded': String(ac), on: { click: function () { ac = !ac; govde.classList.toggle('oe-gizli', !ac); pm.textContent = ac ? '−' : '+'; b.setAttribute('aria-expanded', String(ac)); localStorage.setItem(k, ac ? '1' : '0'); } } }, [el('span', { text: baslik }), pm]);
    return el('div', { class: 'oe-sec' }, [b, govde]);
  }
  function prof() {
    var p = {};
    try { if (APP === 'myp' && typeof S === 'object' && S && S.profil) { var q = S.profil; p = { okul: q.okul, il: q.il, ilce: q.ilce, mudur: q.mudur, my: q.my, ad: q.my }; } } catch (e) {}
    try { if (APP === 'oy' && typeof P === 'object' && P) { p = { okul: P.okul, il: P.il, ilce: P.ilce, mudur: P.mudur, ad: P.ad, brans: P.brans, sinif: P.sinif }; } } catch (e) {}
    return p;
  }
  function okulAd() { return prof().okul || '……………… Okulu'; }
  function ust(baslik, yil) {
    var p = prof(), b;
    if (window.OY && typeof OY.resmiUst === 'function') b = OY.resmiUst(p).slice();
    else b = [{ t: 'center', x: 'T.C.' }, { t: 'center', x: tr((p.ilce || '……') + ' KAYMAKAMLIĞI') }, { t: 'center', x: tr(p.okul || '…… MÜDÜRLÜĞÜ') }];
    b.push({ t: 'h1', x: tr((yil ? yil + ' EĞİTİM-ÖĞRETİM YILI ' : '') + baslik) });
    return b;
  }
  function imza() { return { t: 'sign', names: [].slice.call(arguments) }; }
  function mudurImza() { return (prof().mudur || '……………………') + '\nOkul Müdürü'; }
  function myImza() { return (prof().my || (APP === 'myp' ? '' : '') || '……………………') + '\nMüdür Yardımcısı'; }
  function onay(tarih) { return { t: 'onay', x: 'OLUR', tarih: tarih || '…/…/20…', ad: prof().mudur || '……………………', unvan: 'Okul Müdürü' }; }

  /* ---------- çıktı: önizleme, Word, PDF/yazdır, Excel ---------- */
  function html(bl) {
    if (window.OY && typeof OY.toHtml === 'function') return OY.toHtml(bl);
    return bl.map(function (b) { return '<p>' + esc(b.x || '') + '</p>'; }).join('');
  }
  function dosyaAd(t, ext) { return String(t || 'belge').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) + '.' + ext; }
  function indir(blob, ad) { var a = el('a', { href: URL.createObjectURL(blob), download: ad }); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  function word(bl, ad) {
    if (!(window.OY && OY.toDocx)) { alert('Word çıktısı bu sayfada kullanılamıyor.'); return; }
    indir(new Blob([OY.toDocx(bl)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), dosyaAd(ad, 'docx'));
    durum('Word dosyası indirildi: ' + dosyaAd(ad, 'docx'));
  }
  function yazdir(icerikHtml, yatay, ad) {
    var eski = document.getElementById('oePrint'); if (eski) eski.remove();
    var st = document.getElementById('oePrintPage'); if (st) st.remove();
    st = el('style', { id: 'oePrintPage' }); st.textContent = '@page{size:A4 ' + (yatay ? 'landscape' : 'portrait') + ';margin:9mm}'; document.head.appendChild(st);
    var d = el('div', { id: 'oePrint', class: 'oe-doc', html: icerikHtml }); document.body.appendChild(d);
    document.body.classList.add('oe-printing');
    var t0 = document.title; if (ad) document.title = String(ad).slice(0, 80);
    function bitir() { document.body.classList.remove('oe-printing'); var x = document.getElementById('oePrint'); if (x) x.remove(); var y = document.getElementById('oePrintPage'); if (y) y.remove(); document.title = t0; window.removeEventListener('afterprint', bitir); }
    window.addEventListener('afterprint', bitir);
    setTimeout(function () { try { window.print(); } catch (e) {} setTimeout(bitir, 1500); }, 60);
  }
  function xlsxHazir(cb) {
    if (window.XLSX) return cb();
    var s = el('script', { src: 'xlsx.js' }); s.onload = function () { cb(); }; s.onerror = function () { alert('Excel kütüphanesi yüklenemedi.'); }; document.head.appendChild(s);
  }
  function excel(sayfalar, ad) {
    xlsxHazir(function () {
      var wb = XLSX.utils.book_new();
      sayfalar.forEach(function (sf, i) { var ws = XLSX.utils.aoa_to_sheet(sf.aoa); if (sf.cols) ws['!cols'] = sf.cols; XLSX.utils.book_append_sheet(wb, ws, String(sf.ad || ('Sayfa ' + (i + 1))).replace(/[\\/?*\[\]:]/g, ' ').slice(0, 31)); });
      XLSX.writeFile(wb, dosyaAd(ad, 'xlsx')); durum('Excel dosyası indirildi: ' + dosyaAd(ad, 'xlsx'));
    });
  }
  var durumEl = null;
  function durum(t, hata) { if (!durumEl) return; durumEl.textContent = t; durumEl.className = 'oe-durum' + (hata ? ' err' : ''); clearTimeout(durum.t); durum.t = setTimeout(function () { if (durumEl) durumEl.className = 'oe-durum oe-gizli'; }, 6000); }
  /* belge: {ad, bl:[blok] veya sayfalar:[[blok]], yatay, excel:function()->sayfalar} */
  function belgeGoster(kutu, b) {
    kutu.innerHTML = '';
    var sayfalar = b.sayfalar || [b.bl];
    var tumBl = []; sayfalar.forEach(function (s, i) { if (i) tumBl.push({ t: 'p', x: ' ' }); tumBl = tumBl.concat(s); });
    if (b.yatay && !tumBl.some(function (x) { return x.t === 'landscape'; })) tumBl.unshift({ t: 'landscape' });
    var ic = sayfalar.map(function (s) { return '<div class="oe-sayfa">' + html(s) + '</div>'; }).join('<div class="oe-pb"></div>');
    var bar = el('div', { class: 'oe-bar noprint' }, [
      btn('Word (.docx) indir', function () { word(tumBl, b.ad); }),
      btn('PDF olarak kaydet / Yazdır', function () { durum('Yazdırma ekranında hedef olarak "PDF olarak kaydet"i seçebilirsiniz.'); yazdir(ic, b.yatay, b.ad); }),
      b.excel ? btn('Excel (.xlsx) indir', function () { excel(b.excel(), b.ad); }, 'sec') : null,
      sayfalar.length > 1 ? el('span', { class: 'oe-muted', text: sayfalar.length + ' sayfa (her biri ayrı sayfada yazdırılır)' }) : null
    ]);
    kutu.appendChild(bar);
    kutu.appendChild(el('div', { class: 'oe-doc oe-onizleme', html: ic }));
  }
  /* belge listesi: [{id, ad, acik, yap:function()->belge, alan:function(kutu,yenile)}] */
  function belgeListesi(w, liste, anahtar, ipucu) {
    var secili = (D._sec = D._sec || {})[anahtar] || liste[0].id;
    var sol = el('div', { class: 'oe-belgeler' }), sag = el('div', { class: 'oe-belge-ic' });
    function ciz() {
      sol.innerHTML = '';
      liste.forEach(function (x, i) {
        sol.appendChild(el('button', { type: 'button', class: 'oe-bl-btn' + (x.id === secili ? ' on' : ''), on: { click: function () { secili = x.id; D._sec[anahtar] = secili; save(); ciz(); } } }, [el('b', { text: (i + 1) + '. ' }), x.ad]));
      });
      var x = liste.filter(function (y) { return y.id === secili; })[0] || liste[0];
      sag.innerHTML = '';
      sag.appendChild(el('h3', { text: x.ad }));
      if (x.acik) sag.appendChild(el('p', { class: 'oe-muted', text: x.acik }));
      var ayar = el('div', { class: 'oe-ayar' }), cikti = el('div', {});
      function yenile() { try { belgeGoster(cikti, x.yap()); } catch (e) { cikti.innerHTML = ''; cikti.appendChild(el('p', { class: 'oe-durum err', text: 'Belge oluşturulamadı: ' + e.message })); } }
      if (x.alan) { x.alan(ayar, yenile); sag.appendChild(ayar); }
      sag.appendChild(cikti); yenile();
    }
    w.appendChild(el('div', { class: 'oe-iki' }, [sol, sag]));
    if (ipucu) w.insertBefore(el('p', { class: 'oe-muted', text: ipucu }), w.lastChild);
    ciz();
  }
  /* satır listesi editörü (+/−) */
  function satirEditor(dizi, alanlar, yeni, degisti) {
    var kutu = el('div', { class: 'oe-satirlar' });
    function ciz() {
      kutu.innerHTML = '';
      var tb = el('table', { class: 'oe-tab' });
      tb.appendChild(el('thead', {}, [el('tr', {}, alanlar.map(function (a) { return el('th', { text: a[1] }); }).concat([el('th', { text: '' })]))]));
      var g = el('tbody', {});
      dizi.forEach(function (r, i) {
        var tr_ = el('tr', {});
        alanlar.forEach(function (a) {
          var c;
          if (a[2] === 'sel') c = selBox(a[3], r[a[0]], function (v) { r[a[0]] = v; save(); degisti && degisti(); });
          else if (a[2] === 'chk') { c = el('input', { type: 'checkbox', checked: !!r[a[0]], 'aria-label': a[1] }); c.addEventListener('change', function () { r[a[0]] = c.checked; save(); degisti && degisti(); }); }
          else if (a[2] === 'num') c = stepper(r[a[0]] || 1, 1, 9999, function (v) { r[a[0]] = v; save(); degisti && degisti(); });
          else { c = inp(r[a[0]], function (v) { r[a[0]] = v; save(); degisti && degisti(true); }, a[3] || ''); }
          tr_.appendChild(el('td', { 'data-l': a[1] }, [c]));
        });
        tr_.appendChild(el('td', {}, [btn('−', function () { dizi.splice(i, 1); save(); ciz(); degisti && degisti(); }, 'sec oe-sil', 'Satırı sil')]));
        g.appendChild(tr_);
      });
      tb.appendChild(g); kutu.appendChild(el('div', { class: 'oe-tw' }, [tb]));
      kutu.appendChild(btn('+ Satır ekle', function () { dizi.push(yeni()); save(); ciz(); degisti && degisti(); }, 'sec'));
    }
    ciz(); return kutu;
  }
  function metinListesi(dizi, etiket, degisti) {
    var kutu = el('div', { class: 'oe-satirlar' });
    function ciz() {
      kutu.innerHTML = '';
      dizi.forEach(function (v, i) {
        kutu.appendChild(el('div', { class: 'oe-sat' }, [inp(v, function (x) { dizi[i] = x; save(); degisti && degisti(true); }, etiket), btn('−', function () { dizi.splice(i, 1); save(); ciz(); degisti && degisti(); }, 'sec oe-sil', 'Sil')]));
      });
      kutu.appendChild(btn('+ ' + etiket + ' ekle', function () { dizi.push(''); save(); ciz(); degisti && degisti(); }, 'sec'));
    }
    ciz(); return kutu;
  }
  function gecikmeli(fn) { var t; return function (hafif) { clearTimeout(t); t = setTimeout(fn, hafif ? 450 : 0); }; }

  /* ---------- tarih yardımcıları ---------- */
  var AY_AD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  var GUN_AD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  function ymNow() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function ymEkle(ym, n) { var p = ym.split('-'), d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function ymAd(ym) { var p = ym.split('-'); return AY_AD[+p[1] - 1] + ' ' + p[0]; }
  function ayGun(ym) { var p = ym.split('-'); return new Date(+p[0], +p[1], 0).getDate(); }
  function haftaGunu(ym, g) { var p = ym.split('-'); return new Date(+p[0], +p[1] - 1, g).getDay(); }
  function ymSecenek() { var o = [], s = '2026-09'; for (var i = 0; i < 24; i++) { var y = ymEkle(s, i - 3); o.push([y, ymAd(y)]); } return o; }
  /* resmî tatiller (2026-2027; dinî bayramlar Diyanet ilanıyla kontrol edilmelidir) */
  var TATIL = { '2026-10-29': 'Cumhuriyet Bayramı', '2027-01-01': 'Yılbaşı', '2027-03-09': 'Ramazan Bayramı (tahmini)', '2027-03-10': 'Ramazan Bayramı (tahmini)', '2027-03-11': 'Ramazan Bayramı (tahmini)', '2027-04-23': 'Ulusal Egemenlik ve Çocuk Bayramı', '2027-05-01': 'Emek ve Dayanışma Günü', '2027-05-16': 'Kurban Bayramı (tahmini)', '2027-05-17': 'Kurban Bayramı (tahmini)', '2027-05-18': 'Kurban Bayramı (tahmini)', '2027-05-19': 'Atatürk\'ü Anma, Gençlik ve Spor Bayramı', '2027-07-15': 'Demokrasi ve Millî Birlik Günü', '2026-08-30': 'Zafer Bayramı', '2027-08-30': 'Zafer Bayramı' };

  /* =====================================================================
     1) HİZMETLİ VE DESTEK PERSONELİ (Müdür Yardımcısı)
     ===================================================================== */
  var GOREVLER = ['TYP Temizlik', 'TYP Bahçe Görevlisi', 'İUP', '696 KHK İşçi', 'PİKTES', 'Hizmetli', 'Güvenlik Görevlisi', 'Diğer'];
  var KOD = ['D', 'R', 'İ', 'MZ', 'X'];
  var KOD_AD = { D: 'Devam', R: 'Raporlu', 'İ': 'İzinli', MZ: 'Mazeretli', X: 'Gelmedi', HS: 'Hafta sonu', RT: 'Resmî tatil' };
  function hz() {
    D.hz = D.hz || {};
    var h = D.hz;
    h.personel = h.personel || []; h.devam = h.devam || {}; h.tatil = h.tatil || {};
    h.saatler = h.saatler || ['08.00', '10.00', '12.00', '14.00', '17.00'];
    h.alanlar = h.alanlar || ['Zemin kat tuvaletleri', '1. kat koridor ve tuvaletler'];
    h.kalemler = h.kalemler || ['Zemin ve lavabo temizliği', 'Sabun / kâğıt havlu kontrolü', 'Çöp boşaltma', 'Havalandırma'];
    h.malzeme = h.malzeme || { rows: [{ ad: 'Temizlik deterjanı', ozellik: '5 L', miktar: 2, birim: 'adet' }], veren: '', alan: '', tarih: '' };
    h.dagHiz = h.dagHiz || [];
    h.dagGuv = h.dagGuv || [{ nokta: 'Ana giriş kapısı', vardiya: '07.30-12.30', ad: '', gorev: 'Ziyaretçi kaydı, giriş-çıkış denetimi' }, { nokta: 'Bahçe ve arka kapı', vardiya: '12.30-17.30', ad: '', gorev: 'Bahçe turu, kapı kontrolü, servis saatlerinde düzen' }];
    h.bahce = h.bahce || BAHCE_MADDE.slice();
    h.puTur = h.puTur || 'iup_typ'; h.ym = h.ym || ymNow();
    return h;
  }
  var HIZ_GOREV_VARS = 'Sorumlu olduğu katın sınıf, koridor ve merdivenlerinin günlük temizliği; tuvaletlerin gün içinde belirlenen saatlerde kontrolü; çöplerin boşaltılması; arıza ve eksiklerin idareye bildirilmesi';
  var BAHCE_MADDE = [
    'Okul bahçesini ders başlamadan önce dolaşarak kırık cam, sivri cisim ve tehlikeli nesneleri toplar.',
    'Bahçe kapılarının açılış-kapanış saatlerine uyar; okul idaresinin verdiği talimat dışında kapıyı açık bırakmaz.',
    'Çiçek, ağaç ve yeşil alanların sulama, budama ve bakımını mevsimine uygun yapar.',
    'Bahçedeki çöp kutularını günlük boşaltır, atıkları ayrıştırarak ilgili konteynere taşır.',
    'Oyun alanı, oturma bankları ve spor alanlarındaki hasarları fotoğraflayarak idareye bildirir.',
    'Kış aylarında giriş yollarındaki kar ve buzlanmaya karşı önlem alır, tuzlama yapar.',
    'Bahçe aletlerini kullanım sonrası temizleyip kilitli depoda saklar; öğrencilerin ulaşamayacağı yerde tutar.',
    'Kimyasal gübre ve ilaçları yalnızca idarenin onayıyla, öğrencisiz saatlerde kullanır.',
    'Okul güvenliğini tehdit eden bir durum gördüğünde nöbetçi idareciye ve okul müdürlüğüne haber verir.',
    'İş sağlığı ve güvenliği kurallarına uyar, verilen kişisel koruyucu donanımı kullanır.'
  ];
  function persByGorev(list) { return hz().personel.filter(function (p) { return list.indexOf(p.gorev) >= 0; }); }
  function aktif(p, ym) { return !p.bas || p.bas <= ym; }
  function kodu(p, ym, g) {
    var h = hz(); var d = ym + '-' + pad(g);
    var o = ((h.devam[ym] || {})[p.id] || {})[g];
    if (o) return o;
    var wd = haftaGunu(ym, g); if (wd === 0 || wd === 6) return 'HS';
    if ((h.tatil[ym] || {})[g] || TATIL[d]) return 'RT';
    return 'D';
  }
  function hucreYaz(k) { return k === 'D' ? '✓' : k === 'HS' ? 'HS' : k === 'RT' ? 'RT' : k; }
  function toplam(p, gunler) {
    var t = { D: 0, R: 0, 'İ': 0, MZ: 0, X: 0 };
    gunler.forEach(function (x) { var k = kodu(p, x[0], x[1]); if (t[k] != null) t[k]++; });
    return t;
  }
  function gunlerAy(ym) { var a = []; for (var g = 1; g <= ayGun(ym); g++) a.push([ym, g]); return a; }
  function gunler696(ym) { var a = [], n = ymEkle(ym, 1); for (var g = 15; g <= ayGun(ym); g++) a.push([ym, g]); for (g = 1; g <= 14; g++) a.push([n, g]); return a; }
  function puantajBelge(baslik, kisiler, gunler, alt, donemAd) {
    var head = ['S.No', 'Adı Soyadı', 'Görevi'].concat(gunler.map(function (x) { return String(x[1]); })).concat(['Çalışılan', 'Rapor', 'İzin', 'Mazeret', 'Devamsız']);
    var rows = kisiler.map(function (p, i) { var t = toplam(p, gunler); return [String(i + 1), p.ad || '', p.gorev || ''].concat(gunler.map(function (x) { return hucreYaz(kodu(p, x[0], x[1])); })).concat([t.D, t.R, t['İ'], t.MZ, t.X].map(String)); });
    if (!rows.length) rows = [['', '(Bu göreve kayıtlı personel yok. Personel listesinden ekleyin.)', ''].concat(gunler.map(function () { return ''; })).concat(['', '', '', '', ''])];
    var bl = [{ t: 'landscape' }].concat(ust(baslik)).concat([
      { t: 'kv', rows: [['Kurum', okulAd()], ['Dönem', donemAd], ['Düzenleme tarihi', bugun()]] },
      { t: 'table', head: head, rows: rows, small: true },
      { t: 'note', x: 'İşaretler: ✓ çalıştı, R raporlu, İ izinli, MZ mazeretli, X gelmedi, HS hafta sonu, RT resmî tatil. ' + (alt || '') + ' Formda T.C. kimlik numarası bulunmaz; kimlik bilgisi gereken durumlarda ilgili kurumun kendi sistemi kullanılır.' },
      imza(myImza(), mudurImza())
    ]);
    var aoa = [[okulAd() + ' · ' + baslik + ' · ' + donemAd], head].concat(rows);
    return { ad: baslik + ' ' + donemAd, bl: bl, yatay: true, excel: function () { return [{ ad: 'Puantaj', aoa: aoa }]; } };
  }
  function devamFormu(baslik, kisiler, gunler, donemAd) {
    var rows = kisiler.map(function (p, i) { var t = toplam(p, gunler); var x = gunler.filter(function (g) { return kodu(p, g[0], g[1]) === 'X'; }).map(function (g) { return g[1] + '.' + g[0].slice(5); }); return [String(i + 1), p.ad || '', p.gorev || '', String(t.D), String(t.R + t['İ'] + t.MZ), x.join(', ') || '—', '']; });
    return ust(baslik).concat([
      { t: 'kv', rows: [['Kurum', okulAd()], ['Dönem', donemAd]] },
      { t: 'p', x: 'Aşağıda adı yazılı program katılımcılarının ' + donemAd + ' dönemine ait devam durumu, kurumumuz devam çizelgesindeki kayıtlara göre düzenlenmiştir.' },
      { t: 'table', head: ['S.No', 'Adı Soyadı', 'Görevi', 'Çalışılan gün', 'Rapor/İzin/Mazeret', 'Gelmediği günler', 'İmza'], rows: rows.length ? rows : [['', '', '', '', '', '', '']] },
      { t: 'p', x: 'Bilgilerin doğruluğunu onaylarım.' },
      imza(myImza(), mudurImza())
    ]);
  }
  function imzaCizelgesi(baslik, p, ym) {
    var rows = gunlerAy(ym).map(function (x) {
      var k = kodu(p, ym, x[1]), wd = haftaGunu(ym, x[1]);
      var acik = k === 'D' ? '' : (KOD_AD[k] || k) + (k === 'RT' && TATIL[ym + '-' + pad(x[1])] ? ' – ' + TATIL[ym + '-' + pad(x[1])] : '');
      var kapali = k !== 'D';
      return [pad(x[1]) + '.' + ym.slice(5) + '.' + ym.slice(0, 4), GUN_AD[wd], kapali ? '—' : '', kapali ? '—' : '', kapali ? '—' : '', kapali ? '—' : '', acik];
    });
    return ust(baslik).concat([
      { t: 'kv', rows: [['Adı Soyadı', p.ad || '……………'], ['Görevi', p.gorev || ''], ['Ay', ymAd(ym)], ['Kurum', okulAd()]] },
      { t: 'table', head: ['Tarih', 'Gün', 'Giriş saati', 'İmza', 'Çıkış saati', 'İmza', 'Açıklama'], rows: rows, small: true },
      { t: 'note', x: 'Hafta sonu, resmî tatil ve devam çizelgesinde rapor/izin işaretlenen günler kendiliğinden kapatılmıştır.' },
      imza(myImza(), mudurImza())
    ]);
  }

  function hizmetliUI(w) {
    var h = hz();
    w.appendChild(el('div', { class: 'oe-hero' }, [el('h2', { text: 'Hizmetli ve Destek Personeli' }),
      el('p', { text: 'Personeli bir kez yazın; devam çizelgesi, puantajlar ve imza çizelgeleri bu listeden dolar. Görevi seçtiğinizde ilgili puantaj kendiliğinden o personeli alır.' }),
      el('ol', { class: 'oe-adim' }, [el('li', { text: 'Personel listesine adı ve görevi yazın (T.C. kimlik no istenmez).' }), el('li', { text: 'Devam takipte yalnızca farklı günleri tıklayın (hafta içi kendiliğinden D).' }), el('li', { text: 'Puantaj veya çizelgeyi seçip Word / PDF / Excel alın.' })])]));
    var sekmeler = [['per', 'Personel listesi'], ['dev', 'Devam takip'], ['pua', 'Puantajlar'], ['imz', 'Personel imza çizelgesi'], ['tem', 'Temizlik takip çizelgesi'], ['mal', 'Malzeme teslim tesellüm'], ['dag', 'Görev dağılımı'], ['teb', 'Görev tebliğleri']];
    var aktifS = h.sekme || 'per';
    var nav = el('div', { class: 'oe-sekmeler', role: 'tablist' }), ic = el('div', {});
    function ciz() {
      nav.innerHTML = '';
      sekmeler.forEach(function (s) { nav.appendChild(el('button', { type: 'button', role: 'tab', class: 'oe-sekme' + (s[0] === aktifS ? ' on' : ''), on: { click: function () { aktifS = s[0]; h.sekme = s[0]; save(); ciz(); } } }, [s[1]])); });
      ic.innerHTML = '';
      ({ per: hzPersonel, dev: hzDevam, pua: hzPuantaj, imz: hzImza, tem: hzTemizlik, mal: hzMalzeme, dag: hzDagilim, teb: hzTeblig })[aktifS](ic);
    }
    w.appendChild(nav); w.appendChild(ic); ciz();
  }
  function hzPersonel(w) {
    var h = hz();
    w.appendChild(el('p', { class: 'oe-muted', text: 'Eklenen kişi, eklendiği aydan itibaren sonraki bütün aylarda listede kalır. Ayrılan personeli satırın − düğmesiyle silebilirsiniz.' }));
    w.appendChild(satirEditor(h.personel, [['ad', 'Adı Soyadı', 'txt', 'Ad Soyad'], ['gorev', 'Görevi', 'sel', GOREVLER], ['bas', 'Başlangıç ayı', 'sel', ymSecenek()], ['not', 'Not', 'txt', 'Kat / alan']], function () { return { id: uid(), ad: '', gorev: 'Hizmetli', bas: ymNow(), not: '' }; }));
  }
  function aySecici(h, alan, fn) {
    var s = selBox(ymSecenek(), h[alan], function (v) { h[alan] = v; save(); fn(); });
    return el('span', { class: 'oe-step' }, [btn('◀', function () { h[alan] = ymEkle(h[alan], -1); save(); fn(); }, 'sec', 'Önceki ay'), s, btn('▶', function () { h[alan] = ymEkle(h[alan], 1); save(); fn(); }, 'sec', 'Sonraki ay')]);
  }
  function hzDevam(w) {
    var h = hz(); var kutu = el('div', {});
    function ciz() {
      kutu.innerHTML = '';
      var ym = h.ym, n = ayGun(ym);
      kutu.appendChild(el('div', { class: 'oe-bar' }, [aySecici(h, 'ym', ciz), el('span', { class: 'oe-muted', text: 'Hücreye tıklayın: D Devam → R Raporlu → İ İzinli → MZ Mazeret → X Gelmedi. Gün başlığına tıklayarak o günü tatil/izin günü yapabilirsiniz.' })]));
      var kisiler = h.personel.filter(function (p) { return aktif(p, ym); });
      if (!kisiler.length) { kutu.appendChild(el('p', { class: 'oe-durum err', text: 'Bu ay için personel yok. Önce "Personel listesi" sekmesinden ekleyin.' })); return; }
      var tb = el('table', { class: 'oe-tab oe-devam' }), hr = el('tr', {}, [el('th', { text: 'Adı Soyadı' })]);
      for (var g = 1; g <= n; g++) (function (g) {
        var wd = haftaGunu(ym, g), hs = wd === 0 || wd === 6, tt = (h.tatil[ym] || {})[g] || TATIL[ym + '-' + pad(g)];
        hr.appendChild(el('th', { class: (hs ? 'hs ' : '') + (tt ? 'rt ' : '') + (hs ? '' : 'oe-tik'), title: tt ? String(tt === 1 ? 'Tatil' : tt) : (hs ? 'Hafta sonu' : 'Tatil yapmak için tıklayın'), on: hs ? null : { click: function () { h.tatil[ym] = h.tatil[ym] || {}; if (h.tatil[ym][g]) delete h.tatil[ym][g]; else h.tatil[ym][g] = 'Tatil / idari izin'; save(); ciz(); } } }, [el('span', { text: String(g) }), el('small', { text: GUN_KISA[wd] })]));
      })(g);
      ['D', 'R', 'İ', 'MZ', 'X'].forEach(function (k) { hr.appendChild(el('th', { text: k })); });
      tb.appendChild(el('thead', {}, [hr]));
      var body = el('tbody', {});
      kisiler.forEach(function (p) {
        var r = el('tr', {}, [el('td', { class: 'ad' }, [el('b', { text: p.ad || '(adsız)' }), el('small', { text: ' ' + p.gorev })])]);
        for (var g = 1; g <= n; g++) (function (g) {
          var k = kodu(p, ym, g), kapali = k === 'HS' || k === 'RT';
          r.appendChild(el('td', { class: 'k k-' + (k === 'İ' ? 'I' : k) + (kapali ? '' : ' oe-tik'), title: KOD_AD[k] || k, on: kapali ? null : { click: function () {
            var i = KOD.indexOf(k), yeni = KOD[(i + 1) % KOD.length];
            h.devam[ym] = h.devam[ym] || {}; h.devam[ym][p.id] = h.devam[ym][p.id] || {};
            if (yeni === 'D') delete h.devam[ym][p.id][g]; else h.devam[ym][p.id][g] = yeni; save(); ciz(); } } }, [k === 'HS' || k === 'RT' ? '·' : k]));
        })(g);
        var t = toplam(p, gunlerAy(ym)); ['D', 'R', 'İ', 'MZ', 'X'].forEach(function (k) { r.appendChild(el('td', { class: 'tp', text: String(t[k]) })); });
        body.appendChild(r);
      });
      tb.appendChild(body); kutu.appendChild(el('div', { class: 'oe-tw' }, [tb]));
      var cikti = el('div', {}); kutu.appendChild(bolum('Aylık devam çizelgesi çıktısı (PDF / Excel)', false, cikti, 'hzdevcikti'));
      belgeGoster(cikti, puantajBelge('Personel Aylık Devam Çizelgesi', kisiler, gunlerAy(ym), '', ymAd(ym)));
    }
    w.appendChild(kutu); ciz();
  }
  function hzPuantaj(w) {
    var h = hz(); var kutu = el('div', {});
    var TUR = [['iup_typ', 'İUP / TYP Temizlik Puantajı'], ['typ_bahce', 'TYP Bahçe Görevlisi Puantajı'], ['khk696', '696 KHK İşçi Puantajı (15\'inden 14\'üne)'], ['piktes', 'PİKTES Personeli Giriş-Çıkış İmza Puantajı']];
    function ciz() {
      kutu.innerHTML = '';
      var tur = h.puTur, ym = h.ym;
      var ayar = el('div', { class: 'oe-bar' }, [lab('Puantaj türü', selBox(TUR, tur, function (v) { h.puTur = v; save(); ciz(); })), aySecici(h, 'ym', ciz)]);
      if (tur === 'typ_bahce') ayar.appendChild(el('span', { class: 'oe-step' }, [btn('Bu ay', function () { h.ym = ymNow(); save(); ciz(); }, 'sec'), btn('Önceki ay', function () { h.ym = ymEkle(ymNow(), -1); save(); ciz(); }, 'sec')]));
      kutu.appendChild(ayar);
      var cikti = el('div', {}), ek = el('div', {});
      if (tur === 'iup_typ') {
        var k1 = persByGorev(['TYP Temizlik', 'İUP']).filter(function (p) { return aktif(p, ym); });
        kutu.appendChild(el('p', { class: 'oe-muted', text: 'Görevi "TYP Temizlik" veya "İUP" olan ' + k1.length + ' kişi kendiliğinden alındı. Puantaj cetveli (Excel) ve devam durum formu (Word) birlikte hazırlanır.' }));
        belgeGoster(cikti, puantajBelge('İUP / TYP Temizlik Personeli Puantaj Cetveli', k1, gunlerAy(ym), 'İŞKUR program düzenindeki puantaj çizelgesine göre hazırlanmıştır; il müdürlüğü veya İŞKUR\'un güncel form numarası (ör. EK-6) farklıysa başlığı düzenleyiniz.', ymAd(ym)));
        belgeGoster(ek, { ad: 'İUP TYP Devam Durum Formu ' + ymAd(ym), bl: devamFormu('İUP / TYP Katılımcıları Aylık Devam Durum Formu', k1, gunlerAy(ym), ymAd(ym)) });
      } else if (tur === 'typ_bahce') {
        var k2 = persByGorev(['TYP Bahçe Görevlisi']).filter(function (p) { return aktif(p, ym); });
        kutu.appendChild(el('p', { class: 'oe-muted', text: 'Görevi "TYP Bahçe Görevlisi" olan ' + k2.length + ' kişi alındı.' }));
        belgeGoster(cikti, puantajBelge('TYP Bahçe Görevlisi Puantaj Cetveli', k2, gunlerAy(ym), '', ymAd(ym)));
        belgeGoster(ek, { ad: 'TYP Bahçe Devam Durum Formu ' + ymAd(ym), bl: devamFormu('TYP Bahçe Görevlisi Aylık Devam Durum Formu', k2, gunlerAy(ym), ymAd(ym)) });
      } else if (tur === 'khk696') {
        var gl = gunler696(ym), dad = '15 ' + ymAd(ym) + ' – 14 ' + ymAd(ymEkle(ym, 1));
        var k3 = persByGorev(['696 KHK İşçi']).filter(function (p) { return aktif(p, ym); });
        kutu.appendChild(el('p', { class: 'oe-muted', text: 'Dönem: ' + dad + '. Ay okları ile geçmiş dönemlere dönebilirsiniz. Görevi "696 KHK İşçi" olan ' + k3.length + ' kişi alındı.' }));
        belgeGoster(cikti, puantajBelge('696 KHK Kapsamındaki Sürekli İşçi Puantaj Cetveli', k3, gl, 'Puantaj dönemi ayın 15\'inden ertesi ayın 14\'üne kadardır.', dad));
        belgeGoster(ek, { ad: '696 KHK Devam Durum Formu ' + dad, bl: devamFormu('696 KHK Sürekli İşçi Devam Durum Formu', k3, gl, dad) });
      } else {
        var k4 = persByGorev(['PİKTES']).filter(function (p) { return aktif(p, ym); });
        kutu.appendChild(el('p', { class: 'oe-muted', text: 'Görevi "PİKTES" olan ' + k4.length + ' kişi için aylık giriş-çıkış imza çizelgesi; her kişi ayrı sayfada.' }));
        var sayfalar = (k4.length ? k4 : [{ ad: '', gorev: 'PİKTES' }]).map(function (p) { return imzaCizelgesi('PİKTES Personeli Aylık Giriş-Çıkış İmza Çizelgesi', p, ym); });
        belgeGoster(cikti, { ad: 'PİKTES Puantajı ' + ymAd(ym), sayfalar: sayfalar, excel: function () { return (k4.length ? k4 : [{ ad: 'Personel' }]).map(function (p) { var aoa = [[okulAd() + ' · PİKTES · ' + (p.ad || '') + ' · ' + ymAd(ym)], ['Tarih', 'Gün', 'Giriş', 'İmza', 'Çıkış', 'İmza', 'Açıklama']]; gunlerAy(ym).forEach(function (x) { var kk = kodu(p, ym, x[1]); aoa.push([pad(x[1]) + '.' + ym.slice(5) + '.' + ym.slice(0, 4), GUN_AD[haftaGunu(ym, x[1])], '', '', '', '', kk === 'D' ? '' : KOD_AD[kk]]); }); return { ad: p.ad || 'Personel', aoa: aoa }; }); } });
        ek = null;
      }
      kutu.appendChild(cikti);
      if (ek) kutu.appendChild(bolum('Devam durum formu (Word)', true, ek, 'hzdevform'));
    }
    w.appendChild(kutu); ciz();
  }
  function hzImza(w) {
    var h = hz(); var kutu = el('div', {});
    h.imzaKim = h.imzaKim || 'hepsi';
    function ciz() {
      kutu.innerHTML = '';
      var ym = h.ym, kisiler = h.personel.filter(function (p) { return aktif(p, ym); });
      var sec = [['hepsi', 'Tüm personel (her biri ayrı sayfa)']].concat(kisiler.map(function (p) { return [p.id, p.ad + ' · ' + p.gorev]; }));
      kutu.appendChild(el('div', { class: 'oe-bar' }, [aySecici(h, 'ym', ciz), lab('Personel', selBox(sec, h.imzaKim, function (v) { h.imzaKim = v; save(); ciz(); }))]));
      kutu.appendChild(el('p', { class: 'oe-muted', text: 'Hafta sonları kendiliğinden kapanır. Resmî tatilleri ve izin/rapor günlerini "Devam takip" sekmesinden işaretleyin; çizelgede o günler kapalı ve açıklamalı görünür.' }));
      var ks = h.imzaKim === 'hepsi' ? kisiler : kisiler.filter(function (p) { return p.id === h.imzaKim; });
      if (!ks.length) ks = [{ ad: '', gorev: '' }];
      var c = el('div', {}); kutu.appendChild(c);
      belgeGoster(c, { ad: 'Personel İmza Çizelgesi ' + ymAd(ym), sayfalar: ks.map(function (p) { return imzaCizelgesi('Personel Aylık Giriş-Çıkış İmza Çizelgesi', p, ym); }), excel: function () { return ks.map(function (p) { var aoa = [[okulAd() + ' · ' + (p.ad || '') + ' · ' + ymAd(ym)], ['Tarih', 'Gün', 'Giriş', 'İmza', 'Çıkış', 'İmza', 'Açıklama']]; gunlerAy(ym).forEach(function (x) { var kk = kodu(p, ym, x[1]); aoa.push([pad(x[1]) + '.' + ym.slice(5) + '.' + ym.slice(0, 4), GUN_AD[haftaGunu(ym, x[1])], '', '', '', '', kk === 'D' ? '' : KOD_AD[kk]]); }); return { ad: p.ad || 'Personel', aoa: aoa }; }); } });
    }
    w.appendChild(kutu); ciz();
  }
  function hzTemizlik(w) {
    var h = hz(); var c = el('div', {});
    var yen = gecikmeli(function () { belgeGoster(c, temizlikBelge()); });
    w.appendChild(el('div', { class: 'oe-bar' }, [aySecici(h, 'ym', function () { yen(); })]));
    w.appendChild(el('div', { class: 'oe-iki2' }, [lab('Kontrol saatleri', metinListesi(h.saatler, 'Saat', yen), true), lab('Alanlar (her alan ayrı sayfa)', metinListesi(h.alanlar, 'Alan', yen), true), lab('Kontrol kalemleri (çizelge altına yazılır)', metinListesi(h.kalemler, 'Kalem', yen), true)]));
    w.appendChild(c); yen();
  }
  function temizlikBelge() {
    var h = hz(), ym = h.ym, saat = h.saatler.filter(Boolean);
    var alanlar = h.alanlar.filter(Boolean); if (!alanlar.length) alanlar = ['……………'];
    var sayfalar = alanlar.map(function (a) {
      var rows = gunlerAy(ym).map(function (x) { var wd = haftaGunu(ym, x[1]); var kap = wd === 0 || wd === 6 || TATIL[ym + '-' + pad(x[1])]; return [pad(x[1]) + ' ' + GUN_KISA[wd]].concat(saat.map(function () { return kap ? '—' : ''; })).concat(['']); });
      return ust('Temizlik Takip Çizelgesi').concat([
        { t: 'kv', rows: [['Alan', a], ['Ay', ymAd(ym)], ['Kurum', okulAd()]] },
        { t: 'table', head: ['Gün'].concat(saat).concat(['Kontrol eden']), rows: rows, small: true },
        { t: 'note', x: 'Temizliği yapan personel ilgili saat sütununa paraf atar. Kontrol kalemleri: ' + (h.kalemler.filter(Boolean).join('; ') || '—') + '.' },
        imza(myImza())
      ]);
    });
    return { ad: 'Temizlik Takip Çizelgesi ' + ymAd(ym), sayfalar: sayfalar, excel: function () { return alanlar.map(function (a) { var aoa = [[okulAd() + ' · ' + a + ' · ' + ymAd(ym)], ['Gün'].concat(saat).concat(['Kontrol eden'])]; gunlerAy(ym).forEach(function (x) { aoa.push([pad(x[1]) + ' ' + GUN_KISA[haftaGunu(ym, x[1])]]); }); return { ad: a, aoa: aoa }; }); } };
  }
  function hzMalzeme(w) {
    var h = hz(), m = h.malzeme, c = el('div', {});
    var yen = gecikmeli(function () { belgeGoster(c, malzemeBelge()); });
    w.appendChild(el('div', { class: 'oe-form' }, [lab('Teslim eden', inp(m.veren, function (v) { m.veren = v; save(); yen(true); }, 'Ad soyad / unvan')), lab('Teslim alan', inp(m.alan, function (v) { m.alan = v; save(); yen(true); }, 'Ad soyad / unvan')), lab('Teslim tarihi', inp(m.tarih, function (v) { m.tarih = v; save(); yen(true); }, 'gg.aa.yyyy'))]));
    w.appendChild(satirEditor(m.rows, [['ad', 'Malzemenin adı', 'txt'], ['ozellik', 'Özelliği', 'txt'], ['miktar', 'Miktar', 'num'], ['birim', 'Birim', 'sel', ['adet', 'paket', 'koli', 'litre', 'kg', 'rulo', 'takım', 'çift']]], function () { return { ad: '', ozellik: '', miktar: 1, birim: 'adet' }; }, yen));
    w.appendChild(c); yen();
  }
  function malzemeBelge() {
    var m = hz().malzeme;
    var rows = m.rows.map(function (r, i) { return [String(i + 1), r.ad || '', r.ozellik || '', String(r.miktar || ''), r.birim || '']; });
    function kopya(no) { return [{ t: 'center', x: okulAd() }, { t: 'h1', x: 'MALZEME TESLİM TESELLÜM TUTANAĞI (' + no + ')' }, { t: 'p', x: 'Aşağıda cinsi, özelliği ve miktarı yazılı malzemeler ' + (m.tarih || '…/…/20…') + ' tarihinde eksiksiz ve sağlam olarak teslim edilmiş ve teslim alınmıştır.' }, { t: 'table', head: ['S.No', 'Malzemenin adı', 'Özelliği', 'Miktar', 'Birim'], rows: rows.length ? rows : [['1', '', '', '', '']] }, imza('Teslim Eden\n' + (m.veren || '……………………'), 'Teslim Alan\n' + (m.alan || '……………………'))]; }
    var bl = kopya('1. nüsha · kurumda kalır').concat([{ t: 'p', x: '✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -' }]).concat(kopya('2. nüsha · teslim alana verilir'));
    return { ad: 'Malzeme Teslim Tesellüm ' + (m.tarih || bugun()), bl: bl, excel: function () { return [{ ad: 'Teslim', aoa: [['Malzeme Teslim Tesellüm', okulAd(), m.tarih || ''], ['S.No', 'Malzemenin adı', 'Özelliği', 'Miktar', 'Birim']].concat(rows).concat([[], ['Teslim eden', m.veren || ''], ['Teslim alan', m.alan || '']]) }]; } };
  }
  function hzDagilim(w) {
    var h = hz();
    var c1 = el('div', {}), c2 = el('div', {}), c3 = el('div', {});
    if (!h.dagHiz.length) h.personel.filter(function (p) { return /Hizmetli|TYP Temizlik|İUP|696/.test(p.gorev); }).forEach(function (p) { h.dagHiz.push({ ad: p.ad, alan: p.not || '', saat: '07.30-16.30', gorev: HIZ_GOREV_VARS }); });
    if (!h.dagHiz.length) h.dagHiz.push({ ad: '', alan: 'Zemin kat', saat: '07.30-16.30', gorev: HIZ_GOREV_VARS });
    var y1 = gecikmeli(function () { belgeGoster(c1, { ad: 'Hizmetli Görev Dağılımı', bl: ust('Hizmetli Personel Görev Dağılım Çizelgesi', egitimYili()).concat([{ t: 'table', head: ['S.No', 'Adı Soyadı', 'Sorumlu olduğu alan / kat', 'Çalışma saati', 'Görevleri'], rows: h.dagHiz.map(function (r, i) { return [String(i + 1), r.ad || '', r.alan || '', r.saat || '', r.gorev || '']; }) }, { t: 'note', x: 'Görev dağılımı ihtiyaç hâlinde okul müdürlüğünce değiştirilebilir. Personel kendi alanındaki eksik ve arızaları nöbetçi idareciye bildirir.' }, imza(myImza()), onay()]), excel: function () { return [{ ad: 'Dağılım', aoa: [['S.No', 'Adı Soyadı', 'Alan', 'Saat', 'Görevleri']].concat(h.dagHiz.map(function (r, i) { return [i + 1, r.ad, r.alan, r.saat, r.gorev]; })) }]; } }); });
    var y2 = gecikmeli(function () { belgeGoster(c2, { ad: 'Güvenlik Görevlisi Görev Dağılımı', bl: ust('Güvenlik Görevlisi Görev Dağılımı ve Görevleri', egitimYili()).concat([{ t: 'table', head: ['S.No', 'Görev noktası', 'Vardiya / saat', 'Görevli', 'Görevleri'], rows: h.dagGuv.map(function (r, i) { return [String(i + 1), r.nokta || '', r.vardiya || '', r.ad || '', r.gorev || '']; }) }, { t: 'h2', x: 'GENEL GÖREVLER' }, { t: 'ol', items: ['Okula giriş-çıkışları denetler, ziyaretçileri kimlik bilgisi istemeden ziyaret defterine adı ve ziyaret nedeniyle kaydeder.', 'Ders saatlerinde öğrencilerin izinsiz okul dışına çıkmasına engel olur, durumu nöbetçi idareciye bildirir.', 'Servis araçlarının giriş-çıkış saatlerinde bahçe düzenini sağlar.', 'Şüpheli paket, kişi veya araç gördüğünde idareye ve gerektiğinde kolluğa haber verir.', 'Acil durum ve tahliye planında kendisine verilen görevi bilir, tatbikatlara katılır.', 'Vardiya devrini görev defterine yazarak yapar.'] }, imza(myImza()), onay()]) }); });
    var y3 = gecikmeli(function () { belgeGoster(c3, { ad: 'Bahçe Görevlisi Talimatnamesi', bl: ust('Bahçe Görevlisi Görev Talimatnamesi', egitimYili()).concat([{ t: 'p', x: 'Okulumuzda bahçe görevlisi olarak çalışan personel aşağıdaki görevleri yerine getirir:' }, { t: 'ol', items: h.bahce.filter(Boolean) }, { t: 'p', x: 'Talimatnameyi okudum, bir örneğini aldım.' }, imza('Tebliğ Eden\n' + myImza(), 'Tebellüğ Eden\n……………………\nBahçe Görevlisi'), onay()]) }); });
    w.appendChild(bolum('Hizmetli görev dağılım çizelgesi', true, el('div', {}, [satirEditor(h.dagHiz, [['ad', 'Adı Soyadı', 'txt'], ['alan', 'Alan / kat', 'txt'], ['saat', 'Saat', 'txt'], ['gorev', 'Görevleri', 'txt']], function () { return { ad: '', alan: '', saat: '07.30-16.30', gorev: HIZ_GOREV_VARS }; }, y1), c1]), 'hzdag1'));
    w.appendChild(bolum('Güvenlik görevlisi görev dağılımı', false, el('div', {}, [satirEditor(h.dagGuv, [['nokta', 'Görev noktası', 'txt'], ['vardiya', 'Vardiya', 'txt'], ['ad', 'Görevli', 'txt'], ['gorev', 'Görevleri', 'txt']], function () { return { nokta: '', vardiya: '', ad: '', gorev: '' }; }, y2), c2]), 'hzdag2'));
    w.appendChild(bolum('Bahçe görevlisi talimatnamesi', false, el('div', {}, [metinListesi(h.bahce, 'Madde', y3), c3]), 'hzdag3'));
    y1(); y2(); y3();
  }
  function hzTeblig(w) {
    w.appendChild(el('p', { text: 'Görev tebliğleri uygulamada zaten var; burada yeniden oluşturulmadı. Resmî yazı düzenindeki tebliğler, numaralı görev maddeleri ve tebellüğ bölümüyle Yazı Şablonları içindedir:' }));
    w.appendChild(el('ul', {}, ['Hizmetli Görev Tebliği', 'Güvenlik Görevlisi Görev Tebliği', 'Bahçe Görevlisi Görev Talimatnamesi Tebliği', 'Sürekli İşçi Görev Tebliği (696 KHK)', 'TYP Çalışanı Görev Tebliği', 'İUP Personeli Görev Tebliği'].map(function (x) { return el('li', { text: x }); })));
    w.appendChild(btn('Yazı Şablonları › Tebliğler ve Görevlendirmeler bölümünü aç', function () { yaziAc(); }));
  }
  function yaziAc() {
    try { if (APP === 'myp' && typeof go === 'function' && V && V.yazi) return go('yazi'); } catch (e) {}
    try { if (APP === 'oy' && typeof window.sel === 'function') return window.sel('yazi'); } catch (e) {}
  }
  function egitimYili() { try { if (window.OY && OY.egitimYili) return OY.egitimYili(); } catch (e) {} return '2026-2027'; }

  /* =====================================================================
     2) SOSYAL ETKİNLİKLER EYLEM PLANI (her iki uygulama)
     ===================================================================== */
  var TEMA = [['KD', 'Kültür Dünyamız'], ['SN', 'Sanat'], ['SP', 'Spor'], ['BL', 'Bilim'], ['DCT', 'Doğa-Çevre-Toplum']];
  var TEMA_AD = {}; TEMA.forEach(function (t) { TEMA_AD[t[0]] = t[1]; });
  var KULUP_TEMA = {
    KD: ['Ahilik ve Fütüvvet Kulübü', 'Tarih ve Kültürel Miras Kulübü', 'Medeniyet ve Düşünce Kulübü', 'Edebiyat ve Yazarlık Kulübü', 'Dil, Hitabet ve İletişim Kulübü', 'Kültür ve Yayıncılık Kulübü', 'Gezi ve Turizm Kulübü', 'Felsefe ve Münazara Kulübü', 'Sosyal Bilimler Kulübü', 'Demokrasi ve İnsan Hakları Kulübü', 'Diplomasi ve Müzakere Kulübü'],
    SN: ['Görsel Sanatlar Kulübü', 'Müzik Kulübü', 'Sahne Sanatları Kulübü', 'Gelenekli Sanatlar Kulübü', 'Dijital Sanatlar Kulübü', 'Fotoğrafçılık ve Film Kulübü', 'Halk Oyunları Kulübü'],
    SP: ['Spor Kulübü', 'Ata Sporları Kulübü', 'İzcilik ve Doğa Sporları Kulübü', 'Sağlıklı Yaşam ve Fiziksel Aktivite Kulübü', 'Çocuk Oyunları Kulübü', 'Akıl ve Zekâ Oyunları Kulübü'],
    BL: ['Bilim ve Teknoloji Kulübü', 'Matematik Kulübü', 'Yapay Zekâ Kulübü', 'Dijital Beceriler Kulübü', 'Havacılık ve Uzay Kulübü', 'Tasarım ve Mühendislik Kulübü', 'Analoji ve Tasarım Kulübü', 'Proje ve Araştırma Kulübü', 'Medya ve Bilgi Okuryazarlığı Kulübü', 'Dijital Vatandaşlık, Güvenli İnternet ve Sosyal Medya Kulübü', 'Girişimcilik ve Üretkenlik Kulübü', 'Meslekî Tanıtım ve Meslekî Gelişim Kulübü'],
    DCT: ['Tabiat ve Yaşanabilir Çevre Kulübü', 'Sıfır Atık Kulübü', 'Afet Farkındalığı Kulübü', 'Trafik ve İlk Yardım Kulübü', 'Kızılay Kulübü', 'Yeşilay Kulübü', 'Beyazay Kulübü', 'Siberay Kulübü', 'İyilik Hareketi Kulübü', 'Kapsayıcı Yaşam Kulübü', 'Yaşam Becerileri Kulübü', 'Nezaket Hareketi Kulübü']
  };
  var TUM_KULUP = []; var KULUP_T = {}; TEMA.forEach(function (t) { KULUP_TEMA[t[0]].forEach(function (k) { TUM_KULUP.push(k); KULUP_T[k] = t[0]; }); });
  var VARS_KULUP = {
    'İlkokul': ['Çocuk Oyunları Kulübü', 'Görsel Sanatlar Kulübü', 'Tabiat ve Yaşanabilir Çevre Kulübü', 'Bilim ve Teknoloji Kulübü', 'Kızılay Kulübü', 'Yeşilay Kulübü', 'Edebiyat ve Yazarlık Kulübü', 'Nezaket Hareketi Kulübü'],
    'Ortaokul': ['Spor Kulübü', 'Müzik Kulübü', 'Tarih ve Kültürel Miras Kulübü', 'Bilim ve Teknoloji Kulübü', 'Sıfır Atık Kulübü', 'Kızılay Kulübü', 'Yeşilay Kulübü', 'Akıl ve Zekâ Oyunları Kulübü', 'İyilik Hareketi Kulübü'],
    'Lise': ['Felsefe ve Münazara Kulübü', 'Proje ve Araştırma Kulübü', 'Sahne Sanatları Kulübü', 'Spor Kulübü', 'Yapay Zekâ Kulübü', 'Afet Farkındalığı Kulübü', 'Kızılay Kulübü', 'Yeşilay Kulübü', 'Meslekî Tanıtım ve Meslekî Gelişim Kulübü', 'İyilik Hareketi Kulübü']
  };
  var TEMA_ETK = {
    KD: ['Okulun çevresindeki tarihî bir yapıyı tanıtan sözlü tarih çalışması', 'Büyüklerimizden dinlediğimiz masal ve hikâyeleri derleme', 'Mahallemizin eski meslekleri söyleşisi', 'Ayın kitabı okuma ve tartışma halkası', 'Geleneksel çocuk ve gençlik oyunları günü', 'Yöresel yemek ve kültür tanıtım köşesi', 'Şehrimizin önemli şahsiyetleri sunum dizisi', 'Kelime avcısı: unutulan Türkçe sözcükler panosu', 'Kültürel miras fotoğraf sergisi', 'Yıl sonu kültür şöleni hazırlığı'],
    SN: ['Serbest resim ve afiş atölyesi', 'Okul koro çalışması', 'Kısa skeç / drama gösterisi', 'Geri dönüşüm malzemeleriyle sanat sergisi', 'Ebru, hat veya çini tanışma atölyesi', 'Okul müzik dinletisi', 'Kısa film ve fotoğraf çekim atölyesi', 'Halk oyunları ekip çalışması', 'Sınıflar arası pano tasarımı', 'Yıl sonu sanat sergisi ve gösteri'],
    SP: ['Teneffüs hareket oyunları', 'Sınıflar arası futbol / voleybol turnuvası', 'Doğa yürüyüşü ve oryantiring', 'Akıl ve zekâ oyunları turnuvası', 'Ata sporları tanıtım günü', 'Sağlıklı beslenme ve hareket haftası', 'Satranç turnuvası', 'Okul atletizm şenliği', 'Geleneksel çocuk oyunları şenliği', 'Yıl sonu spor şenliği'],
    BL: ['Okul bilim köşesi ve basit deney gösterileri', 'Kodlama ve robotik tanışma atölyesi', 'Gökyüzü gözlemi ve uzay söyleşisi', 'Matematik oyunları günü', 'Güvenli internet ve medya okuryazarlığı söyleşisi', 'Mucitlik ve tasarım atölyesi', 'Proje fikri geliştirme çalışması', 'Bilim insanlarını tanıyoruz sunumları', 'Meslek tanıtım söyleşisi', 'Okul bilim şenliği / sergi'],
    DCT: ['Okul bahçesinde fidan dikimi ve bakım nöbeti', 'Sıfır atık ayrıştırma kampanyası', 'Afet çantası hazırlama ve tahliye eğitimi', 'Kızılay kan bağışı / iyilik kampanyası farkındalık çalışması', 'Bağımlılıkla mücadele söyleşisi', 'Huzurevi veya kreş ziyareti / mektup', 'Trafik güvenliği ve ilk yardım eğitimi', 'Su ve enerji tasarrufu ölçüm çalışması', 'Sokak hayvanları için mama-su noktası', 'Toplum hizmeti projesi sunumu']
  };
  var VARS_HEDEF = {
    KD: [['Kültürel mirası tanıyan etkinliklere öğrenci katılımını artırmak', 'Etkinliğe katılan öğrenci oranı (%)'], ['Okuma alışkanlığını yaygınlaştırmak', 'Ayda en az bir kitap okuyan öğrenci oranı (%)'], ['Yerel kültürü tanıtan ürünler oluşturmak', 'Hazırlanan sergi / sunum sayısı']],
    SN: [['Öğrencilerin sanatsal ürün ortaya koymasını desteklemek', 'Sergilenen öğrenci ürünü sayısı'], ['Sahne ve müzik etkinliklerine katılımı artırmak', 'Gösteride görev alan öğrenci sayısı'], ['Geleneksel sanatları tanıtmak', 'Düzenlenen atölye sayısı']],
    SP: [['Düzenli fiziksel etkinliğe katılımı artırmak', 'Haftada en az bir spor etkinliğine katılan öğrenci oranı (%)'], ['Okul içi turnuvalar düzenlemek', 'Düzenlenen turnuva sayısı'], ['Geleneksel oyun ve ata sporlarını yaşatmak', 'Oyun günü / tanıtım sayısı']],
    BL: [['Bilimsel düşünme ve araştırma becerilerini geliştirmek', 'Hazırlanan proje / deney sayısı'], ['Dijital ve medya okuryazarlığını güçlendirmek', 'Eğitime katılan öğrenci sayısı'], ['Bilim şenliğine katılımı artırmak', 'Şenlikte ürün sergileyen öğrenci sayısı']],
    DCT: [['Çevre bilinci ve sıfır atık alışkanlığı kazandırmak', 'Ayrıştırılan atık miktarı (kg) / kampanya sayısı'], ['Afet ve güvenlik farkındalığını artırmak', 'Tatbikat ve eğitime katılan öğrenci oranı (%)'], ['Toplum hizmeti ve iyilik çalışmalarını yaygınlaştırmak', 'Tamamlanan toplum hizmeti çalışması sayısı']]
  };
  var SE_AY = ['Eylül', 'Ekim', 'Kasım', 'Aralık', 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran'];
  var SE_AYNO = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
  function se() {
    D.se = D.se || {};
    var s = D.se;
    s.kademe = s.kademe || (APP === 'oy' && prof().sinif && /^(9|10|11|12)/.test(prof().sinif) ? 'Lise' : 'Lise');
    s.yil = s.yil || '2026-2027'; s.uyeler = s.uyeler || ['', '', '']; s.kulupler = s.kulupler || null;
    s.temaN = s.temaN || 1; s.hedefler = s.hedefler || null; s.izAy = s.izAy || 'Eylül';
    s.puan = s.puan || {}; s.belgeTur = s.belgeTur || 'EK-1'; s.belgeAd = s.belgeAd || '';
    if (!s.kulupler) s.kulupler = VARS_KULUP[s.kademe].map(function (k) { return { ad: k, tema: KULUP_T[k], danisman: '', zorunlu: false }; });
    if (!s.hedefler) { s.hedefler = {}; TEMA.forEach(function (t) { s.hedefler[t[0]] = VARS_HEDEF[t[0]].map(function (h, i) { return { kod: t[0] + '-' + (i + 1), alt: h[0], gosterge: h[1], mevcut: '', hedef: '' }; }); }); }
    if (!s.plan) s.plan = planUret();
    return s;
  }
  function bghTema(ad, ner) {
    var x = (ad + ' ' + (ner || '')).toLocaleLowerCase('tr-TR');
    if (/spor|olimpi|gençlik ve spor|hareket|yürüyüş/.test(x)) return 'SP';
    if (/bilim|teknoloji|enerji|uzay|matematik|internet|bilişim|kodlama|icat|mucit|astronomi|pi günü/.test(x)) return 'BL';
    if (/sanat|müzik|tiyatro|resim|şiir|film|sinema|halk oyun/.test(x)) return 'SN';
    if (/çevre|orman|hava|su |su\)|hayvan|iklim|afet|deprem|sağlık|kızılay|yeşilay|trafik|engelli|tüketici|tasarruf|organ|lösemi|kanser|atık|ağaç|erozyon|ilk yardım|sivil savunma|aile|yaşlı|bağımlı|beslenme|diyabet|sigara|kan bağış/.test(x)) return 'DCT';
    return 'KD';
  }
  function kulupSec(tema, ner, liste) {
    var n = String(ner || '').toLocaleLowerCase('tr-TR');
    var aday = liste.filter(function (k) { var a = k.ad.toLocaleLowerCase('tr-TR').replace(' kulübü', ''); return a && n.indexOf(a.split(/[ ,]/)[0]) >= 0; })[0];
    if (aday) return aday;
    return liste.filter(function (k) { return k.tema === tema; })[0] || null;
  }
  function planUret() {
    var s = D.se, yil = +String(s.yil || '2026-2027').slice(0, 4), rows = [];
    var bgh = (window.MEB && MEB.myp_bgh) ? MEB.myp_bgh : [];
    SE_AY.forEach(function (ay, i) {
      var mn = SE_AYNO[i], yy = mn >= 9 ? yil : yil + 1, ymS = yy + '-' + pad(mn);
      bgh.filter(function (r) { return r[1] && r[1].slice(0, 7) === ymS; }).forEach(function (r) {
        var tm = bghTema(r[0], r[4]), k = kulupSec(tm, r[4], s.kulupler);
        rows.push({ ay: ay, tarih: r[1].split('-').reverse().join('.') + (r[2] ? ' – ' + r[2].split('-').reverse().join('.') : ''), etkinlik: r[0], tema: tm, kulup: k ? k.ad : '', sorumlu: k && k.danisman ? k.danisman : (r[4] || ''), hedef: tm + '-1', bgh: true });
      });
      TEMA.forEach(function (t, ti) {
        for (var j = 0; j < (s.temaN || 1); j++) {
          var havuz = TEMA_ETK[t[0]], e = havuz[(i + j * 5 + ti) % havuz.length];
          if (i === 9 && j === 0) e = havuz[havuz.length - 1];
          var ks = s.kulupler.filter(function (k) { return k.tema === t[0]; }), k = ks.length ? ks[(i + j) % ks.length] : null;
          rows.push({ ay: ay, tarih: ay + ' ' + (yy), etkinlik: e, tema: t[0], kulup: k ? k.ad : '', sorumlu: k ? k.danisman : '', hedef: t[0] + '-' + ((i + j) % 3 + 1), bgh: false });
        }
      });
    });
    return rows;
  }
  function donemOf(ay) { return SE_AY.indexOf(ay) <= 4 ? 1 : 2; }
  function ozet(plan) {
    return TEMA.map(function (t) { var a = plan.filter(function (r) { return r.tema === t[0] && donemOf(r.ay) === 1; }).length, b = plan.filter(function (r) { return r.tema === t[0] && donemOf(r.ay) === 2; }).length; return [t[1], String(a), String(b), String(a + b)]; })
      .concat([['Toplam', String(plan.filter(function (r) { return donemOf(r.ay) === 1; }).length), String(plan.filter(function (r) { return donemOf(r.ay) === 2; }).length), String(plan.length)]]);
  }
  function kurulImzalar() {
    var s = se(), ad = [];
    ad.push((s.baskan || prof().my || '……………………') + '\nKurul Başkanı (Müdür Yardımcısı)');
    s.uyeler.forEach(function (u) { ad.push((u || '……………………') + '\nÜye Öğretmen'); });
    ad.push((s.veli || '……………………') + '\nOkul-Aile Birliği Temsilcisi'); ad.push((s.ogrTem || '……………………') + '\nÖğrenci Temsilcisi');
    return imza.apply(null, ad);
  }
  function seBas(baslik) { var s = se(); return ust(s.kademe + ' ' + baslik, s.yil); }
  function seKv() { var s = se(); return { t: 'kv', rows: [['Okul', okulAd()], ['Kademe', s.kademe], ['Eğitim-öğretim yılı', s.yil], ['Kurul başkanı', s.baskan || prof().my || '……………']] }; }
  function puanSkor() {
    var s = se();
    return TEMA.map(function (t) { var p = s.puan[t[0]] || {}; var o = +p.ogr || 0, g = +p.ogt || 0, r = +p.reh || 3, im = +p.imk || 3; return { k: t[0], ad: t[1], o: o, g: g, r: r, im: im, skor: Math.round((o * 0.4 + g * 0.3) + r * 4 + im * 3) }; }).sort(function (a, b) { return b.skor - a.skor; });
  }
  function aylikIzleme(ay) {
    var s = se(), r = s.plan.filter(function (x) { return x.ay === ay; });
    return seBas('Sosyal Etkinlikler Aylık İzleme Formu').concat([
      { t: 'kv', rows: [['Okul', okulAd()], ['Ay', ay], ['Planlanan etkinlik', String(r.length)]] },
      { t: 'table', head: ['S.No', 'Etkinlik', 'Tema', 'Kulüp', 'Yapıldı / Ertelendi / Yapılmadı', 'Katılımcı sayısı', 'Kanıt (fotoğraf, ürün, tutanak)'], rows: (r.length ? r : [{}]).map(function (x, i) { return [String(i + 1), x.etkinlik || '', TEMA_AD[x.tema] || '', x.kulup || '', '', '', '']; }), small: true },
      { t: 'p', x: 'Ayın genel değerlendirmesi: ………………………………………………………………………………' },
      { t: 'p', x: 'Ertelenen etkinlikler için yeni tarih: ………………………………………' },
      imza((s.baskan || prof().my || '……………') + '\nKurul Başkanı', mudurImza())
    ]);
  }
  function seBelgeler() {
    var s = se();
    var L = [];
    function ekle(id, ad, acik, yap, alan) { L.push({ id: id, ad: ad, acik: acik, yap: yap, alan: alan }); }
    ekle('ep', 'Okul Temelli Sosyal Etkinlikler Eylem Planı', 'Belirli gün ve haftalar ile kulüp etkinlikleri aylara ve temalara kendiliğinden yerleşir. Satırları aşağıdaki "Plan satırları" bölümünden düzenleyin.', function () {
      return { ad: s.kademe + ' Sosyal Etkinlikler Eylem Planı ' + s.yil, yatay: true, bl: [{ t: 'landscape' }].concat(seBas('Okul Temelli Sosyal Etkinlikler Eylem Planı')).concat([seKv(),
        { t: 'table', head: ['Ay', 'Tarih', 'Etkinlik', 'Tema', 'Alt hedef', 'Etkinliği planlayan kulüp', 'Sorumlu / danışman'], rows: s.plan.map(function (r) { return [r.ay, r.tarih || '', r.etkinlik || '', TEMA_AD[r.tema] || r.tema || '', r.hedef || '', r.kulup || '', r.sorumlu || '']; }), small: true },
        { t: 'h2', x: 'TEMALARA GÖRE ETKİNLİK DAĞILIMI' }, { t: 'table', head: ['Tema', '1. dönem', '2. dönem', 'Toplam'], rows: ozet(s.plan) },
        { t: 'note', x: 'Belirli gün ve haftaların tarihleri MEB çizelgesindeki kurala göre hesaplanmıştır; hicrî takvime bağlı günler Diyanet duyurusuyla kontrol edilmelidir. Plan Sosyal Etkinlikler Kurulunca hazırlanıp okul müdürünün onayıyla yürürlüğe girer.' },
        kurulImzalar(), onay()]), excel: function () { return [{ ad: 'Eylem Planı', aoa: [['Ay', 'Tarih', 'Etkinlik', 'Tema', 'Alt hedef', 'Kulüp', 'Sorumlu']].concat(s.plan.map(function (r) { return [r.ay, r.tarih, r.etkinlik, TEMA_AD[r.tema] || r.tema, r.hedef, r.kulup, r.sorumlu]; })) }, { ad: 'Özet', aoa: [['Tema', '1. dönem', '2. dönem', 'Toplam']].concat(ozet(s.plan)) }]; } };
    }, function (k, yen) {
      var y = gecikmeli(yen);
      k.appendChild(el('div', { class: 'oe-bar' }, [el('span', { text: 'Her tema için ayda etkinlik sayısı: ' }), stepper(s.temaN, 1, 3, function (v) { s.temaN = v; save(); }), btn('Planı yeniden oluştur', function () { if (!confirm('Plan satırları kulüp listesine ve belirli gün çizelgesine göre yeniden oluşturulacak. Elle yaptığınız değişiklikler silinir. Devam edilsin mi?')) return; s.plan = planUret(); save(); seYenidenCiz(); }, 'sec')]));
      k.appendChild(bolum('Plan satırları (' + s.plan.length + ')', false, satirEditor(s.plan, [['ay', 'Ay', 'sel', SE_AY], ['tarih', 'Tarih', 'txt'], ['etkinlik', 'Etkinlik', 'txt'], ['tema', 'Tema', 'sel', TEMA], ['hedef', 'Alt hedef', 'txt'], ['kulup', 'Kulüp', 'txt'], ['sorumlu', 'Sorumlu', 'txt']], function () { return { ay: 'Eylül', tarih: '', etkinlik: '', tema: 'KD', hedef: 'KD-1', kulup: '', sorumlu: '' }; }, y), 'seplan'));
    });
    ekle('th', 'Tema Yıllık Plan Hedefleri', 'Beş temanın alt hedefleri, göstergeleri, mevcut durum ve yıl hedefi.', function () {
      var bl = seBas('Tema Yıllık Plan Hedefleri').concat([seKv()]);
      TEMA.forEach(function (t) { bl.push({ t: 'h2', x: tr(t[1]) }); bl.push({ t: 'table', head: ['Kod', 'Alt hedef', 'Gösterge', 'Mevcut durum', s.yil + ' hedefi'], rows: s.hedefler[t[0]].map(function (h) { return [h.kod, h.alt, h.gosterge, h.mevcut || '', h.hedef || '']; }) }); });
      bl.push(kurulImzalar()); return { ad: 'Tema Yıllık Plan Hedefleri ' + s.yil, bl: bl };
    }, function (k, yen) { var y = gecikmeli(yen); TEMA.forEach(function (t) { k.appendChild(bolum(t[1] + ' alt hedefleri', false, satirEditor(s.hedefler[t[0]], [['kod', 'Kod', 'txt'], ['alt', 'Alt hedef', 'txt'], ['gosterge', 'Gösterge', 'txt'], ['mevcut', 'Mevcut', 'txt'], ['hedef', 'Hedef', 'txt']], function () { return { kod: t[0] + '-' + (s.hedefler[t[0]].length + 1), alt: '', gosterge: '', mevcut: '', hedef: '' }; }, y), 'seh' + t[0])); }); });
    ekle('kl', 'Öğrenci Kulüpleri ve Danışman Öğretmenler Listesi', 'Kulüpler "Okul bilgileri ve kulüpler" bölümünden düzenlenir. Zorunlu kulüpleri Bakanlığın güncel yazısına göre işaretleyin; liste her temada en az bir kulüp olup olmadığını ve danışmanı boş kulüpleri kontrol eder.', function () {
      var uy = [];
      TEMA.forEach(function (t) { if (!s.kulupler.some(function (k) { return k.tema === t[0]; })) uy.push(t[1] + ' temasında kulüp yok.'); });
      var bos = s.kulupler.filter(function (k) { return !k.danisman; }).map(function (k) { return k.ad; }); if (bos.length) uy.push('Danışmanı yazılmamış kulüp: ' + bos.join(', ') + '.');
      var zd = s.kulupler.filter(function (k) { return k.zorunlu && !k.danisman; }); if (zd.length) uy.push('Zorunlu işaretli ' + zd.length + ' kulübün danışmanı eksik.');
      return { ad: 'Kulüpler ve Danışmanlar ' + s.yil, bl: seBas('Öğrenci Kulüpleri ve Danışman Öğretmenler Listesi').concat([seKv(), { t: 'table', head: ['S.No', 'Kulüp', 'Tema', 'Danışman öğretmen(ler)', 'Zorunlu'], rows: s.kulupler.map(function (k, i) { return [String(i + 1), k.ad, TEMA_AD[k.tema] || '', k.danisman || '', k.zorunlu ? '✓' : '']; }) }, { t: 'h2', x: 'KONTROL' }, uy.length ? { t: 'ul', items: uy } : { t: 'p', x: 'Her temada en az bir kulüp var ve bütün kulüplerin danışmanı yazılmış.' }, kurulImzalar(), onay()]) };
    });
    ekle('bk', 'Belirli Gün ve Haftalar – Kulüp Eşleştirme Çizelgesi', 'Eylem planındaki belirli gün ve hafta satırları sorumlu kulüplerle listelenir.', function () {
      var r = s.plan.filter(function (x) { return x.bgh; });
      return { ad: 'BGH Kulüp Eşleştirme ' + s.yil, bl: seBas('Belirli Gün ve Haftalar – Kulüp Eşleştirme Çizelgesi').concat([seKv(), { t: 'table', head: ['S.No', 'Tarih', 'Belirli gün / hafta', 'Tema', 'Sorumlu kulüp', 'Danışman / sorumlu'], rows: r.map(function (x, i) { return [String(i + 1), x.tarih, x.etkinlik, TEMA_AD[x.tema] || '', x.kulup || '', x.sorumlu || '']; }), small: true }, { t: 'note', x: r.length ? 'Toplam ' + r.length + ' belirli gün ve hafta eşleştirildi.' : 'Belirli gün verisi bulunamadı; satırları eylem planından elle ekleyiniz.' }, kurulImzalar(), onay()]) };
    });
    ekle('it', 'Sosyal Etkinlikler İş ve İşlem Takvimi', 'Okul müdürlüğünün planlama ve uygulama adımları, sorumlular ve kontrol sütunu.', function () {
      var r = [['Eylül 1. hafta', 'Sosyal Etkinlikler Kurulunun oluşturulması ve görevlendirme yazısının tebliği', 'Okul müdürü'], ['Eylül 1-2. hafta', 'Öğrenci ilgi ve ihtiyaç anketinin uygulanması', 'Sınıf rehber öğretmenleri'], ['Eylül 2. hafta', 'Öğretmen görüş formlarının toplanması', 'Kurul başkanı'], ['Eylül 2. hafta', 'Rehberlik servisi değerlendirme formunun hazırlanması', 'Okul rehber öğretmeni'], ['Eylül 3. hafta', 'İhtiyaç analizi ve tema önceliklendirme raporunun hazırlanması', 'Sosyal Etkinlikler Kurulu'], ['Eylül (sene başı)', 'Öğretmenler kurulunda öncelikli temalar, kulüpler ve danışmanların karara bağlanması', 'Öğretmenler kurulu'], ['Eylül 4. hafta', 'Dönem başı planlama toplantısı ve eylem planının hazırlanması', 'Sosyal Etkinlikler Kurulu'], ['Ekim 1. hafta', 'Eylem planının okul müdürünce onaylanması ve duyurulması', 'Okul müdürü'], ['Ekim 2. hafta', 'Kulüp yıllık çalışma planlarının incelenmesi ve onayı', 'Kurul / okul müdürü'], ['Ekim', 'Öğrencilerin kulüplere kaydı ve e-Okul işlemleri', 'Danışman öğretmenler, müdür yardımcısı'], ['Her ay sonu', 'Aylık izleme formlarının doldurulması', 'Kurul başkanı'], ['Her etkinlik öncesi', 'Etkinlik öncesi yönetim kontrol listesinin doldurulması', 'Etkinlik sorumlusu'], ['Ocak (dönem sonu)', 'Birinci dönem sonu değerlendirme toplantısı', 'Sosyal Etkinlikler Kurulu'], ['Haziran 1-2. hafta', 'İkinci dönem sonu değerlendirme toplantısı', 'Sosyal Etkinlikler Kurulu'], ['Haziran', 'Yıl sonu izleme ve değerlendirme raporunun hazırlanması ve İlçe MEM\'e gönderilmesi', 'Kurul başkanı, okul müdürü'], ['Haziran', 'Katılım, başarı ve teşekkür belgelerinin hazırlanması', 'Danışman öğretmenler']];
      return { ad: 'Sosyal Etkinlikler İş ve İşlem Takvimi ' + s.yil, bl: seBas('Sosyal Etkinlikler İş ve İşlem Takvimi').concat([seKv(), { t: 'table', head: ['S.No', 'Zaman', 'Yapılacak iş', 'Sorumlu', 'Yapıldı (✓)'], rows: r.map(function (x, i) { return [String(i + 1), x[0], x[1], x[2], '']; }) }, { t: 'note', x: 'Tarihler okulun çalışma takvimine göre düzenlenebilir.' }, onay()]) };
    });
    ekle('an', 'Öğrenci İlgi ve İhtiyaç Belirleme Anketi', 'Temalara ve kulüplere yönelik öğrenci tercih anketi. Ad yazmak isteğe bağlıdır.', function () {
      return { ad: 'Öğrenci İlgi ve İhtiyaç Anketi', bl: seBas('Öğrenci İlgi ve İhtiyaç Belirleme Anketi').concat([{ t: 'p', x: 'Sevgili öğrencimiz, bu yıl okulumuzda yapılacak sosyal etkinlikleri senin ilgi ve isteklerine göre planlamak istiyoruz. Doğru ya da yanlış cevap yoktur.' }, { t: 'kv', rows: [['Sınıf / şube', ''], ['Adı (isteğe bağlı)', '']] }, { t: 'h2', x: '1. TEMALARI İLGİNE GÖRE SIRALA (1 = en çok ilgilendiğim)' }, { t: 'table', head: ['Tema', 'Sıra (1-5)'], rows: TEMA.map(function (t) { return [t[1], '']; }) }, { t: 'h2', x: '2. KATILMAK İSTEDİĞİN KULÜPLER (en fazla 3 tanesini işaretle)' }, { t: 'table', head: ['Kulüp', 'Tema', '✓'], rows: s.kulupler.map(function (k) { return [k.ad, TEMA_AD[k.tema] || '', '☐']; }), small: true }, { t: 'h2', x: '3. AÇIK UÇLU SORULAR' }, { t: 'ol', items: ['Okulda en çok hangi etkinliğe katılmaktan hoşlandın?', 'Bu yıl okulumuzda olmasını istediğin bir etkinlik var mı?', 'Etkinliklere katılmanı zorlaştıran bir durum var mı? (zaman, ulaşım, maliyet vb.)', 'Kendini hangi konuda geliştirmek istersin?'] }, { t: 'p', x: '…………………………………………………………………………………………………………………………………' }]) };
    });
    ekle('og', 'Öğretmen Görüş Formu', 'Öğretmenlerin tema önceliği, kulüp ve etkinlik önerileri.', function () {
      return { ad: 'Öğretmen Görüş Formu', bl: seBas('Sosyal Etkinlikler Öğretmen Görüş Formu').concat([{ t: 'kv', rows: [['Adı Soyadı', ''], ['Branşı', ''], ['Danışmanlık yapmak istediği kulüp', '']] }, { t: 'h2', x: 'TEMA ÖNCELİĞİ' }, { t: 'table', head: ['Tema', 'Öncelik (1-5)', 'Gerekçe'], rows: TEMA.map(function (t) { return [t[1], '', '']; }) }, { t: 'h2', x: 'ETKİNLİK ÖNERİLERİ' }, { t: 'table', head: ['Önerilen etkinlik', 'Tema', 'Ay', 'Gerekli imkân'], rows: [['', '', '', ''], ['', '', '', ''], ['', '', '', '']] }, { t: 'p', x: 'Öğrencilerde gözlediğim ilgi ve ihtiyaçlar: ……………………………………………………………' }, imza('……………………\nÖğretmen')]) };
    });
    ekle('rh', 'Rehberlik Servisi Değerlendirme Formu', 'Rehberlik servisinin öğrenci ihtiyaçlarına ilişkin değerlendirmesi.', function () {
      return { ad: 'Rehberlik Servisi Değerlendirme Formu', bl: seBas('Rehberlik Servisi Sosyal Etkinlik Değerlendirme Formu').concat([{ t: 'p', x: 'Okul rehberlik servisinin yıl başı gözlemleri, görüşmeleri ve uyguladığı tarama sonuçlarına göre sosyal etkinlik ihtiyaçlarına ilişkin değerlendirmesidir. Öğrenci adı yazılmaz; yalnızca genel eğilimler belirtilir.' }, { t: 'table', head: ['Alan', 'Gözlenen ihtiyaç (genel)', 'Önerilen tema', 'Öncelik (1-5)'], rows: [['Uyum ve aidiyet', '', '', ''], ['Akran ilişkileri ve iletişim', '', '', ''], ['Kendini ifade etme / özgüven', '', '', ''], ['Fiziksel etkinlik ve sağlıklı yaşam', '', '', ''], ['Dijital yaşam ve ekran süresi', '', '', ''], ['Bağımlılık ve risklerden korunma', '', '', ''], ['Kariyer ve ilgi alanı keşfi', '', '', ''], ['Özel gereksinimli öğrencilerin katılımı', '', '', '']] }, { t: 'p', x: 'Genel değerlendirme ve öneriler: ………………………………………………………………' }, imza('……………………\nOkul Rehber Öğretmeni')]) };
    });
    ekle('ia', 'İhtiyaç Analizi ve Tema Önceliklendirme Raporu', 'Anket, öğretmen görüşü, rehberlik önceliği ve okul imkânı puanlarını girin; temalar kendiliğinden sıralanır. Puan = öğrenci tercihi×0,4 + öğretmen önerisi×0,3 + rehberlik önceliği×4 + imkân×3.', function () {
      var sk = puanSkor();
      return { ad: 'İhtiyaç Analizi ve Tema Önceliklendirme Raporu', bl: seBas('İhtiyaç Analizi ve Tema Önceliklendirme Raporu').concat([seKv(), { t: 'p', x: 'Öğrenci ilgi ve ihtiyaç anketi, öğretmen görüş formları, rehberlik servisi değerlendirmesi ve okulun fiziki imkânları birlikte değerlendirilmiştir.' }, { t: 'table', head: ['Sıra', 'Tema', 'Öğrenci tercihi (1. sıra sayısı)', 'Öğretmen önerisi', 'Rehberlik önceliği (1-5)', 'Okul imkânı (1-5)', 'Puan'], rows: sk.map(function (x, i) { return [String(i + 1), x.ad, String(x.o), String(x.g), String(x.r), String(x.im), String(x.skor)]; }) }, { t: 'h2', x: 'SONUÇ' }, { t: 'p', x: 'Bu yıl öncelikli temalar ' + sk.slice(0, 2).map(function (x) { return x.ad; }).join(' ve ') + ' olarak belirlenmiştir. Diğer temalarda da her dönem en az bir etkinlik planlanacaktır.' }, kurulImzalar()]) };
    }, function (k, yen) { TEMA.forEach(function (t) { var p = s.puan[t[0]] = s.puan[t[0]] || { ogr: 0, ogt: 0, reh: 3, imk: 3 }; k.appendChild(el('div', { class: 'oe-bar' }, [el('b', { class: 'oe-tema', text: t[1] }), el('span', { text: 'Öğrenci' }), stepper(p.ogr, 0, 2000, function (v) { p.ogr = v; save(); yen(); }), el('span', { text: 'Öğretmen' }), stepper(p.ogt, 0, 300, function (v) { p.ogt = v; save(); yen(); }), el('span', { text: 'Rehberlik' }), stepper(p.reh, 1, 5, function (v) { p.reh = v; save(); yen(); }), el('span', { text: 'İmkân' }), stepper(p.imk, 1, 5, function (v) { p.imk = v; save(); yen(); })])); }); });
    ekle('gy', 'Sosyal Etkinlikler Kurulu Görevlendirme Yazısı', 'Kurul üyeleri, veli ve öğrenci temsilcilerinin görevlendirilmesi.', function () {
      var uy = [[s.baskan || prof().my || '……………', 'Müdür Yardımcısı', 'Kurul Başkanı']].concat(s.uyeler.map(function (u) { return [u || '……………', 'Öğretmen', 'Üye']; })).concat([[s.veli || '……………', 'Okul-Aile Birliği', 'Veli temsilcisi'], [s.ogrTem || '……………', 'Öğrenci', 'Öğrenci temsilcisi']]);
      return { ad: 'Sosyal Etkinlikler Kurulu Görevlendirme', bl: ust('').filter(function (b) { return b.t !== 'h1'; }).concat([{ t: 'kv', rows: [['Sayı', '……………'], ['Tarih', bugun()], ['Konu', 'Sosyal Etkinlikler Kurulu görevlendirmesi']] }, { t: 'p', x: 'Okulumuzda ' + s.yil + ' eğitim-öğretim yılında sosyal etkinliklerin planlanması, yürütülmesi ve değerlendirilmesi amacıyla Sosyal Etkinlikler Kurulu aşağıdaki şekilde oluşturulmuştur.' }, { t: 'table', head: ['S.No', 'Adı Soyadı', 'Unvanı', 'Kuruldaki görevi', 'Tebellüğ imzası'], rows: uy.map(function (x, i) { return [String(i + 1), x[0], x[1], x[2], '']; }) }, { t: 'p', x: 'Kurul; ihtiyaç analizini yapmak, eylem planını hazırlamak, kulüp planlarını incelemek, etkinlikleri aylık izlemek ve dönem sonlarında değerlendirme raporu hazırlamakla görevlidir. Bilgilerinizi ve gereğini rica ederim.' }, imza(mudurImza())]) };
    });
    ekle('ok', 'Öğretmenler Kurulu Sosyal Etkinlik Kararları', 'Öncelikli temalar ihtiyaç analizinden, kulüp ve danışmanlar kulüp listesinden alınır.', function () {
      var sk = puanSkor();
      var k = ['İhtiyaç analizi sonucunda ' + sk.slice(0, 2).map(function (x) { return x.ad; }).join(' ve ') + ' temalarının öncelikli olmasına,', 'Okulumuzda ' + s.kulupler.length + ' öğrenci kulübü kurulmasına ve danışmanlıklarının ekli listede gösterildiği şekilde verilmesine,', 'Belirli gün ve haftaların eylem planında gösterilen kulüplerce yürütülmesine,', 'Etkinliklerde öğrenci güvenliği için etkinlik öncesi yönetim kontrol listesinin doldurulmasına,', 'Toplum hizmeti çalışmalarının kulüp planlarında yer almasına ve öğrencilerin katılımlarının kayıt altına alınmasına,', 'Etkinlik fotoğraf ve görüntülerinin veli izni alınmadan paylaşılmamasına,', 'Dönem sonlarında değerlendirme toplantısı yapılmasına ve yıl sonu raporunun İlçe Millî Eğitim Müdürlüğüne gönderilmesine'];
      return { ad: 'Öğretmenler Kurulu Sosyal Etkinlik Kararları', bl: seBas('Öğretmenler Kurulu Sosyal Etkinlik Kararları').concat([{ t: 'kv', rows: [['Toplantı tarihi', '…/…/20…'], ['Yer', 'Öğretmenler odası'], ['Başkan', prof().mudur || '……………']] }, { t: 'ol', items: k }, { t: 'p', x: 'karar verilmiştir.' }, { t: 'h2', x: 'EK: KULÜPLER VE DANIŞMANLAR' }, { t: 'table', head: ['Kulüp', 'Tema', 'Danışman'], rows: s.kulupler.map(function (x) { return [x.ad, TEMA_AD[x.tema] || '', x.danisman || '']; }) }, imza(mudurImza(), '……………………\nKurul Yazmanı')]) };
    });
    ekle('dt', 'Sosyal Etkinlikler Kurulu Dönem Başı Planlama Toplantı Tutanağı', 'Eylem planının hazırlandığı toplantının tutanağı ve imza çizelgesi.', function () {
      return { ad: 'Dönem Başı Planlama Toplantı Tutanağı', bl: seBas('Sosyal Etkinlikler Kurulu Dönem Başı Planlama Toplantı Tutanağı').concat([{ t: 'kv', rows: [['Toplantı tarihi / saati', '…/…/20… · ……'], ['Yer', '……………'], ['Toplantı no', '1']] }, { t: 'h2', x: 'GÜNDEM' }, { t: 'ol', items: ['Açılış ve yoklama', 'İhtiyaç analizi raporunun görüşülmesi', 'Öncelikli temaların ve alt hedeflerin belirlenmesi', 'Belirli gün ve haftaların kulüplere dağıtılması', 'Eylem planının hazırlanması', 'Dilek ve temenniler'] }, { t: 'h2', x: 'GÖRÜŞMELER' }, { t: 'p', x: 'Kurul başkanı ihtiyaç analizi sonuçlarını üyelere sundu. Temalara göre etkinlik dağılımı görüşüldü; eylem planında ' + s.plan.length + ' etkinlik yer aldı. Belirli gün ve haftaların sorumlu kulüplerle eşleştirilmesi incelendi.' }, { t: 'h2', x: 'KARARLAR' }, { t: 'ol', items: ['Eylem planının ekteki şekliyle okul müdürünün onayına sunulmasına,', 'Kulüplerin yıllık çalışma planlarını Ekim ayının ikinci haftasına kadar kurula teslim etmesine,', 'Aylık izleme formlarının her ay sonunda kurul başkanınca doldurulmasına karar verildi.'] }, { t: 'h2', x: 'İMZA ÇİZELGESİ' }, { t: 'table', head: ['Adı Soyadı', 'Görevi', 'İmza'], rows: [[s.baskan || prof().my || '', 'Kurul Başkanı', '']].concat(s.uyeler.map(function (u) { return [u || '', 'Üye', '']; })).concat([[s.veli || '', 'Veli temsilcisi', ''], [s.ogrTem || '', 'Öğrenci temsilcisi', '']]) }]) };
    });
    ekle('ko', 'Kulüp Yıllık Çalışma Planları İnceleme ve Onay Çizelgesi', 'Kulüp listesine göre dolar; teslim ve uygunluk sütunları elle işaretlenir.', function () {
      return { ad: 'Kulüp Planları İnceleme ve Onay Çizelgesi', yatay: true, bl: [{ t: 'landscape' }].concat(seBas('Kulüp Yıllık Çalışma Planları İnceleme ve Onay Çizelgesi')).concat([{ t: 'table', head: ['S.No', 'Kulüp', 'Danışman', 'Teslim tarihi', 'Tema ile uyumlu', 'BGH görevleri yer alıyor', 'Toplum hizmeti var', 'Sonuç (Uygun / Düzeltme)', 'İnceleyen imza'], rows: s.kulupler.map(function (k, i) { return [String(i + 1), k.ad, k.danisman || '', '', '☐', '☐', '☐', '', '']; }) }, kurulImzalar(), onay()]) };
    });
    ekle('ai', 'Aylık İzleme Formları (Eylül–Haziran)', 'Seçtiğiniz ayın planlı etkinlikleri forma gelir. "Tüm aylar" seçilirse 10 sayfa birlikte hazırlanır.', function () {
      if (s.izAy === 'Tümü') return { ad: 'Aylık İzleme Formları Eylül-Haziran', sayfalar: SE_AY.map(aylikIzleme) };
      return { ad: 'Aylık İzleme Formu ' + s.izAy, bl: aylikIzleme(s.izAy) };
    }, function (k, yen) { k.appendChild(lab('Ay', selBox(SE_AY.concat([['Tümü', 'Tüm aylar (Eylül–Haziran)']]), s.izAy, function (v) { s.izAy = v; save(); yen(); }))); });
    ekle('ek', 'Etkinlik Öncesi Yönetim Kontrol Listesi', 'Her etkinlikten önce sorumlu öğretmen ve müdür yardımcısı birlikte doldurur.', function () {
      var m = ['Etkinlik eylem planında yer alıyor veya kurul kararı var', 'Okul dışı etkinlik için gerekli izin / onay alındı', 'Veli izin belgeleri tamamlandı', 'Görevli öğretmen sayısı öğrenci sayısına uygun', 'Ulaşım aracı ve şoför belgeleri kontrol edildi', 'Etkinlik alanı güvenlik açısından incelendi (risk değerlendirmesi)', 'Sağlık sorunu olan öğrenciler ve ilaçları belirlendi', 'İlk yardım çantası ve acil durum telefonları hazır', 'Özel gereksinimli öğrencilerin katılımı için düzenleme yapıldı', 'Harcama varsa kaynağı ve onayı belli', 'Fotoğraf / görüntü paylaşımı için veli açık rızası var', 'Etkinlik sonrası kanıt ve katılım listesi tutulacak'];
      return { ad: 'Etkinlik Öncesi Yönetim Kontrol Listesi', bl: seBas('Etkinlik Öncesi Yönetim Kontrol Listesi').concat([{ t: 'kv', rows: [['Etkinliğin adı', ''], ['Tarih / yer', ''], ['Sorumlu kulüp / öğretmen', ''], ['Katılımcı sayısı', '']] }, { t: 'table', head: ['S.No', 'Kontrol maddesi', 'Evet', 'Hayır', 'Uygulanmaz', 'Açıklama'], rows: m.map(function (x, i) { return [String(i + 1), x, '☐', '☐', '☐', '']; }) }, imza('……………………\nSorumlu Öğretmen', myImza())]) };
    });
    function donemTutanak(no) {
      var ays = no === 1 ? SE_AY.slice(0, 5) : SE_AY.slice(5);
      var r = s.plan.filter(function (x) { return ays.indexOf(x.ay) >= 0; });
      var oz = TEMA.map(function (t) { return [t[1], String(r.filter(function (x) { return x.tema === t[0]; }).length), '', '']; });
      return seBas((no === 1 ? 'Birinci' : 'İkinci') + ' Dönem Sonu Sosyal Etkinlikler Değerlendirme Toplantı Tutanağı').concat([{ t: 'kv', rows: [['Toplantı tarihi', '…/…/20…'], ['Yer', '……………'], ['Değerlendirilen dönem', ays[0] + ' – ' + ays[ays.length - 1]]] }, { t: 'h2', x: 'GÜNDEM' }, { t: 'ol', items: ['Açılış ve yoklama', 'Dönem içinde yapılan etkinliklerin değerlendirilmesi', 'Alt hedeflere ulaşma durumunun görüşülmesi', 'Yapılamayan etkinlikler ve nedenleri', no === 1 ? 'İkinci dönem için düzenlemeler' : 'Yıl sonu raporu ve gelecek yıl önerileri', 'Dilek ve temenniler'] }, { t: 'h2', x: 'DÖNEM ÖZETİ' }, { t: 'table', head: ['Tema', 'Planlanan', 'Yapılan', 'Katılımcı sayısı'], rows: oz }, { t: 'h2', x: 'GÖRÜŞMELER VE KARARLAR' }, { t: 'p', x: 'Dönem içinde planlanan ' + r.length + ' etkinliğin uygulanma durumu aylık izleme formları üzerinden incelendi. ……………………………………………………' }, { t: 'ol', items: [no === 1 ? 'Yapılamayan etkinliklerin ikinci döneme aktarılmasına,' : 'Yıl sonu izleme ve değerlendirme raporunun hazırlanarak İlçe Millî Eğitim Müdürlüğüne gönderilmesine,', 'Katılımı düşük kalan temalarda öğrenci görüşü alınarak etkinliklerin yenilenmesine,', no === 1 ? 'Aylık izleme formlarının zamanında doldurulmasına karar verildi.' : 'Katılım, başarı ve teşekkür belgelerinin hazırlanmasına karar verildi.'] }, kurulImzalar()]);
    }
    ekle('d1', 'Birinci Dönem Sonu Değerlendirme Toplantı Tutanağı', 'Eylül–Ocak planı özetlenir; "Yapılan" ve katılımcı sütunlarını izleme formlarından doldurun.', function () { return { ad: '1. Dönem Sonu Değerlendirme Tutanağı', bl: donemTutanak(1) }; });
    ekle('d2', 'İkinci Dönem Sonu Değerlendirme Toplantı Tutanağı', 'Şubat–Haziran planı özetlenir.', function () { return { ad: '2. Dönem Sonu Değerlendirme Tutanağı', bl: donemTutanak(2) }; });
    ekle('yr', 'Sosyal Etkinlikler Yıl Sonu İzleme ve Değerlendirme Raporu', 'Plan özeti ve tema hedefleri rapora kendiliğinden gelir.', function () {
      var bl = seBas('Sosyal Etkinlikler Yıl Sonu İzleme ve Değerlendirme Raporu').concat([seKv(), { t: 'h2', x: '1. GENEL BİLGİLER' }, { t: 'kv', rows: [['Kulüp sayısı', String(s.kulupler.length)], ['Planlanan etkinlik', String(s.plan.length)], ['Belirli gün ve hafta', String(s.plan.filter(function (x) { return x.bgh; }).length)]] }, { t: 'h2', x: '2. TEMALARA GÖRE DAĞILIM' }, { t: 'table', head: ['Tema', '1. dönem', '2. dönem', 'Toplam'], rows: ozet(s.plan) }, { t: 'h2', x: '3. HEDEFLERE ULAŞMA DURUMU' }]);
      var hr = []; TEMA.forEach(function (t) { s.hedefler[t[0]].forEach(function (h) { hr.push([h.kod, h.alt, h.gosterge, h.hedef || '', '', '']); }); });
      bl.push({ t: 'table', head: ['Kod', 'Alt hedef', 'Gösterge', 'Hedef', 'Gerçekleşen', 'Ulaşıldı mı?'], rows: hr, small: true });
      bl = bl.concat([{ t: 'h2', x: '4. GÜÇLÜ YÖNLER' }, { t: 'p', x: '……………………………………………………………………' }, { t: 'h2', x: '5. GELİŞİME AÇIK YÖNLER VE KARŞILAŞILAN GÜÇLÜKLER' }, { t: 'p', x: '……………………………………………………………………' }, { t: 'h2', x: '6. GELECEK YIL İÇİN ÖNERİLER' }, { t: 'p', x: '……………………………………………………………………' }, kurulImzalar(), onay()]);
      return { ad: 'Sosyal Etkinlikler Yıl Sonu Raporu ' + s.yil, bl: bl };
    });
    ekle('uy', 'Yıl Sonu Raporu İlçe MEM Üst Yazısı', 'Yıl sonu raporunu İlçe Millî Eğitim Müdürlüğüne gönderen resmî yazı.', function () {
      var p = prof();
      return { ad: 'Yıl Sonu Raporu Üst Yazısı', bl: ust('').filter(function (b) { return b.t !== 'h1'; }).concat([{ t: 'kv', rows: [['Sayı', '……………'], ['Tarih', bugun()], ['Konu', s.yil + ' sosyal etkinlikler yıl sonu raporu']] }, { t: 'center', x: tr((p.ilce || '……') + ' İLÇE MİLLÎ EĞİTİM MÜDÜRLÜĞÜNE') }, { t: 'p', x: 'Okulumuzda ' + s.yil + ' eğitim-öğretim yılında Sosyal Etkinlikler Kurulu tarafından hazırlanan eylem planı doğrultusunda yürütülen etkinliklere ait yıl sonu izleme ve değerlendirme raporu ekte sunulmuştur.' }, { t: 'p', x: 'Bilgilerinize arz ederim.' }, imza(mudurImza()), { t: 'p', x: 'Ek: Yıl Sonu İzleme ve Değerlendirme Raporu (… sayfa)' }]) };
    });
    ekle('bg', 'Sosyal Etkinlik Katılım, Başarı ve Teşekkür Belgeleri (EK-1, EK-2, EK-3)', 'Her satıra bir öğrenci yazın: "Ad Soyad | Kulüp veya etkinlik". Her öğrenci için ayrı sayfa hazırlanır. Öğrenci bilgisi bu cihazda kalır.', function () {
      var tur = s.belgeTur, satir = String(s.belgeAd || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      if (!satir.length) satir = ['…………………… | ……………'];
      var bas = { 'EK-1': 'SOSYAL ETKİNLİK KATILIM BELGESİ', 'EK-2': 'SOSYAL ETKİNLİK BAŞARI BELGESİ', 'EK-3': 'TEŞEKKÜR BELGESİ' }[tur];
      var sayfalar = satir.map(function (x) { var p = x.split('|'), ad = (p[0] || '').trim(), et = (p[1] || '').trim() || '……………';
        var metin = tur === 'EK-1' ? s.yil + ' eğitim-öğretim yılında okulumuz ' + et + ' çalışmalarına düzenli katılarak sosyal etkinliklere katkı sunduğunuz için bu belge verilmiştir.' : tur === 'EK-2' ? s.yil + ' eğitim-öğretim yılında ' + et + ' kapsamında gösterdiğiniz üstün gayret ve başarı nedeniyle bu belgeyi almaya hak kazandınız. Başarılarınızın devamını dileriz.' : s.yil + ' eğitim-öğretim yılında ' + et + ' çalışmalarında gösterdiğiniz özveri ve katkılarınız için teşekkür ederiz.';
        return [{ t: 'center', x: 'T.C.' }, { t: 'center', x: tr(okulAd()) }, { t: 'center', x: '(' + tur + ')' }, { t: 'h1', x: bas }, { t: 'p', x: ' ' }, { t: 'center', x: ad || '……………………' }, { t: 'p', x: metin }, { t: 'p', x: ' ' }, imza('……………………\nDanışman Öğretmen', mudurImza())]; });
      return { ad: tur + ' ' + bas, sayfalar: sayfalar };
    }, function (k, yen) { var y = gecikmeli(yen); k.appendChild(lab('Belge türü', selBox([['EK-1', 'EK-1 Katılım Belgesi'], ['EK-2', 'EK-2 Başarı Belgesi'], ['EK-3', 'EK-3 Teşekkür Belgesi']], s.belgeTur, function (v) { s.belgeTur = v; save(); yen(); }))); var ta = el('textarea', { rows: '5', placeholder: 'Ad Soyad | Kulüp veya etkinlik' }); ta.value = s.belgeAd; ta.addEventListener('input', function () { s.belgeAd = ta.value; save(); y(true); }); k.appendChild(lab('Öğrenciler', ta, true)); });
    return L;
  }
  var seYenidenCiz = function () {};
  var seYenidenCizTam = function () {};
  function sosyalUI(w) {
    var s = se();
    w.appendChild(el('div', { class: 'oe-hero' }, [el('h2', { text: 'Sosyal Etkinlikler Eylem Planı ve Kurul Evrakları' }), el('p', { text: 'Kademe seçin, kurul ve kulüp bilgilerini girin; eylem planı belirli gün ve haftalar ile kulüp etkinlikleriyle aylara ve beş temaya (Kültür Dünyamız, Sanat, Spor, Bilim, Doğa-Çevre-Toplum) kendiliğinden yerleşir. 20 belge aynı bilgilerle dolar.' }),
      el('ol', { class: 'oe-adim' }, [el('li', { text: 'Kademe ve kurul üyelerini girin.' }), el('li', { text: 'Kulüp listesini ve danışmanları düzenleyin.' }), el('li', { text: 'Soldaki listeden belgeyi seçip Word / PDF alın.' })]),
      prof().okul ? null : el('p', { class: 'oe-durum err', text: 'Okul adı profilde boş. Belgelerde okul adının çıkması için önce profil / okul bilgilerini kaydedin.' })]));
    var ayar = el('div', { class: 'oe-form' });
    ayar.appendChild(lab('Kademe', selBox(['İlkokul', 'Ortaokul', 'Lise'], s.kademe, function (v) { var eski = s.kademe; s.kademe = v; if (confirm('Kulüp listesi ' + v + ' için önerilen listeyle değiştirilsin ve plan yeniden oluşturulsun mu? (İptal: yalnızca kademe adı değişir)')) { s.kulupler = VARS_KULUP[v].map(function (k) { return { ad: k, tema: KULUP_T[k], danisman: '', zorunlu: false }; }); s.plan = planUret(); } save(); seYenidenCizTam(); })));
    ayar.appendChild(lab('Eğitim-öğretim yılı', inp(s.yil, function (v) { s.yil = v; save(); })));
    ayar.appendChild(lab('Kurul başkanı (müdür yardımcısı)', inp(s.baskan || prof().my || '', function (v) { s.baskan = v; save(); })));
    ayar.appendChild(lab('Okul-Aile Birliği temsilcisi', inp(s.veli, function (v) { s.veli = v; save(); })));
    ayar.appendChild(lab('Öğrenci temsilcisi', inp(s.ogrTem, function (v) { s.ogrTem = v; save(); })));
    ayar.appendChild(lab('Kurul üyesi öğretmenler', metinListesi(s.uyeler, 'Üye'), true));
    var kl = satirEditor(s.kulupler, [['ad', 'Kulüp', 'sel', TUM_KULUP.concat(['Diğer'])], ['tema', 'Tema', 'sel', TEMA], ['danisman', 'Danışman öğretmen', 'txt'], ['zorunlu', 'Zorunlu', 'chk']], function () { return { ad: TUM_KULUP[0], tema: KULUP_T[TUM_KULUP[0]], danisman: '', zorunlu: false }; });
    w.appendChild(bolum('Okul bilgileri, kurul ve kulüpler', true, el('div', {}, [ayar, el('h3', { text: 'Kulüpler ve danışmanlar' }), kl, el('p', { class: 'oe-muted', text: 'Kulüp değiştirildikten sonra eylem planını "Planı yeniden oluştur" ile güncelleyebilirsiniz.' })]), 'seayar'));
    var alan = el('div', {}); w.appendChild(alan);
    seYenidenCiz = function () { alan.innerHTML = ''; belgeListesi(alan, seBelgeler(), 'se'); };
    seYenidenCiz();
  }

  /* =====================================================================
     3) OKULDA UYGULANAN PROJELER 2026-2027 (her iki uygulama)
     ===================================================================== */
  function T(ad, head, rows, acik) { return { ad: ad, head: head, rows: rows, acik: acik }; }
  var BOS = function (n, c) { var a = []; for (var i = 0; i < n; i++) { var r = []; for (var j = 0; j < c; j++) r.push(''); a.push(r); } return a; };
  var PROJELER = [
    { ad: 'Liselerde Bilim Uygulamaları', amac: 'Lise öğrencilerinin bilimsel araştırma yapma, bulgularını sunma ve tartışma becerilerini okul içi ve il geneli bilimsel toplantılarla geliştirmek.', faal: ['Okul yürütme ekibinin kurulması ve araştırma alanlarının duyurulması', 'Öğrenci araştırma gruplarının ve danışmanların belirlenmesi', 'Araştırma önerilerinin yazılması ve ön değerlendirme', 'Veri toplama ve deney çalışmaları', 'Okul içi bilimsel toplantı (sunum günü)', 'Seçilen çalışmaların il geneli toplantıya hazırlanması'], ekstra: [T('Okul İçi Bilimsel Toplantı Programı', ['Saat', 'Sunum başlığı', 'Sunan öğrenci(ler)', 'Danışman', 'Oturum başkanı'], BOS(8, 5)), T('Araştırma Grupları ve Danışman Listesi', ['S.No', 'Araştırma konusu', 'Alan', 'Öğrenciler', 'Danışman'], BOS(10, 5))] },
    { ad: 'Dilimizin Zenginlikleri', amac: 'Türkçenin söz varlığını, deyim ve atasözlerini, yerel ağızları ve edebî mirası öğrencilerin günlük yaşamına taşımak; okul genelinde dil bilinci oluşturmak.', faal: ['Okul yürütme komisyonunun kurulması ve öğretmen görevlendirmesi', 'Ayın kelimeleri panosu ve sınıf sözlüğü çalışması', 'Deyim ve atasözü hikâyeleştirme etkinliği', 'Yerel söz varlığı derleme (aile büyükleriyle)', 'Şiir, türkü ve hikâye okuma saatleri', 'Yıl sonu dil şöleni ve ürün sergisi'], ekstra: [T('Kademeye Göre Faaliyet ve Adım Planı', ['Ay', 'Faaliyet', 'Uygulama adımı', 'Sorumlu', 'Kanıt'], [['Ekim', 'Söz varlığı panosu', 'Haftanın 5 kelimesi seçilir, anlamları sınıfta konuşulur', '', ''], ['Kasım', 'Sınıf sözlüğü', 'Öğrenciler yeni öğrendikleri kelimeleri deftere ekler', '', ''], ['Aralık', 'Deyim hikâyeleri', 'Her öğrenci bir deyimi kısa hikâyeye dönüştürür', '', ''], ['Ocak', 'Ara değerlendirme', 'Kelime sayısı ve ürünler incelenir', '', ''], ['Şubat', 'Yerel söz varlığı', 'Ailelerden yöresel kelime derlenir', '', ''], ['Mart', 'Şiir ve marş', 'İstiklâl Marşı\'ndaki kelimeler üzerine çalışma', '', ''], ['Nisan', 'Okuma saatleri', 'Okul genelinde ortak okuma', '', ''], ['Mayıs', 'Türkü ve ezgi', 'Türkülerdeki kelimelerin anlamları', '', ''], ['Haziran', 'Dil şöleni', 'Ürünlerin sergilenmesi ve değerlendirme', '', '']]), T('Aile Bilgilendirme Mektubu (metin)', ['Bölüm', 'İçerik'], [['Hitap', 'Değerli velimiz,'], ['Amaç', 'Okulumuz bu yıl Dilimizin Zenginlikleri çalışmaları kapsamında çocuklarımızın kelime dağarcığını ve Türkçeyi doğru kullanma becerisini geliştirecek etkinlikler yapacaktır.'], ['Evde destek', 'Evde birlikte kitap okumanız, aile büyüklerinin kullandığı eski ve yöresel kelimeleri çocuğunuzla paylaşmanız çalışmalara büyük katkı sağlar.'], ['İletişim', 'Sorularınız için sınıf öğretmeni / rehber öğretmenle görüşebilirsiniz.'], ['İmza', 'Okul Müdürlüğü']])] },
    { ad: 'Yeşil Vatan', amac: 'Okul ve aile iş birliğiyle çevre, fidan, su ve enerji tasarrufu bilinci kazandırmak; geleceğe yönelik çevre dostu alışkanlıklar geliştirmek.', faal: ['Okul ekibinin ve sorumlu öğretmenlerin görevlendirilmesi', 'Fidan dikimi ve okul bahçesi bakım nöbeti', 'Aile ile birlikte çevre görevleri (aile kartı)', 'Su ve enerji tasarrufu ölçümü', 'Atık ayrıştırma kampanyası', 'Rozet / sertifika ve yıl sonu değerlendirme'], ekstra: [T('Aile Çevre Görev Kartı', ['Ay', 'Aile ile yapılan görev', 'Tarih', 'Veli imzası', 'Öğretmen onayı'], [['Ekim', 'Evde atıkları ayrıştırmak', '', '', ''], ['Kasım', 'Bir fidan / bitki yetiştirmek', '', '', ''], ['Aralık', 'Elektrik tüketimini bir hafta izlemek', '', '', ''], ['Şubat', 'Su tasarrufu için üç önlem almak', '', '', ''], ['Mart', 'Doğa yürüyüşü yapmak', '', '', ''], ['Nisan', 'Atık malzemeden yararlı bir eşya yapmak', '', '', ''], ['Mayıs', 'Mahallede temizlik etkinliğine katılmak', '', '', '']]), T('Rozet ve Sertifika Takip Çizelgesi', ['S.No', 'Öğrenci', 'Tamamlanan görev sayısı', 'Rozet', 'Sertifika'], BOS(12, 5))] },
    { ad: 'TEKNOFEST', amac: 'Öğrencilerin teknoloji yarışmalarına takım hâlinde katılımını desteklemek; tasarım, kodlama ve mühendislik becerilerini geliştirmek.', faal: ['Yarışma kategorilerinin öğrencilere duyurulması', 'Takımların ve danışmanların belirlenmesi', 'Başvuruların yarışma takvimine göre yapılması', 'Ön tasarım raporlarının hazırlanması', 'Prototip ve test çalışmaları', 'Final hazırlığı ve değerlendirme'], ekstra: [T('Takım ve Başvuru Takip Çizelgesi', ['S.No', 'Yarışma kategorisi', 'Takım adı', 'Öğrenciler', 'Danışman', 'Başvuru tarihi', 'Aşama / sonuç'], BOS(8, 7))] },
    { ad: 'TÜBİTAK', amac: 'Bilim olimpiyatları, 2204 araştırma projeleri ve 4006 bilim fuarı gibi programlara okulun planlı katılımını sağlamak.', faal: ['Programların ve takvimlerin duyurulması', 'Proje ekiplerinin ve danışmanların belirlenmesi', 'Proje önerilerinin yazılması', 'Veri toplama ve analiz', 'Başvuru / sergi hazırlığı', 'Sonuçların değerlendirilmesi'], not: 'Uygulamadaki mevcut TÜBİTAK belgeleri ayrıca kullanılabilir; burada yalnızca okul düzeyi plan ve takip belgeleri üretilir.', ekstra: [T('Proje ve Başvuru Takip Çizelgesi', ['S.No', 'Program (2204 / 4006 / olimpiyat)', 'Proje / öğrenci', 'Danışman', 'Başvuru tarihi', 'Sonuç'], BOS(10, 6))] },
    { ad: 'Okul Gelişim Projesi', amac: 'Okulun öz değerlendirme ve denetim sonuçlarına göre öncelikli gelişim alanlarını belirleyip ölçülebilir hedeflerle iyileştirmek.', faal: ['Okul gelişim ekibinin kurulması', 'Öz değerlendirme ve mevcut durum analizi', 'Öncelikli gelişim alanlarının seçilmesi', 'Faaliyetlerin uygulanması', 'Ara izleme', 'Yıl sonu sonuç raporu'], ekstra: [T('Okul Gelişim Planı Formu', ['Gelişim alanı', 'Mevcut durum', 'Hedef', 'Faaliyet', 'Gösterge', 'Sorumlu', 'Süre'], BOS(6, 7))] },
    { ad: 'Okul Özel Projesi', amac: 'Okulun kendi ihtiyacından doğan, okul yönetimi ve öğretmenlerce tasarlanan özgün bir projeyi plan, uygulama ve değerlendirme aşamalarıyla yürütmek.', faal: ['İhtiyacın belirlenmesi ve proje fikrinin yazılması', 'Ekip, hedef kitle ve kaynakların belirlenmesi', 'Onay ve duyuru', 'Etkinliklerin uygulanması', 'Ara izleme', 'Sonuç raporu ve yaygınlaştırma'], ekstra: [T('Proje Tanıtım Formu', ['Başlık', 'İçerik'], [['Projenin adı', ''], ['Gerekçe / ihtiyaç', ''], ['Amaç', ''], ['Hedef kitle', ''], ['Süre', ''], ['Faaliyetler', ''], ['Beklenen sonuçlar', ''], ['Değerlendirme yöntemi', ''], ['Bütçe / kaynak', '']])] },
    { ad: 'Kudüs Ben\'im Projesi', amac: 'Öğrencilerin Kudüs\'ün tarihî, kültürel ve medeniyet mirasını tanımasına yönelik okul etkinliklerini planlamak.', faal: ['Proje ekibinin oluşturulması', 'Tanıtım sunumu ve söyleşi', 'Okuma ve araştırma çalışmaları', 'Resim, şiir ve kompozisyon etkinlikleri', 'Pano ve sergi hazırlığı', 'Yıl sonu değerlendirme'], ekstra: [T('Etkinlik Katılım ve Ürün Teslim Formu', ['S.No', 'Öğrenci', 'Sınıf', 'Etkinlik türü (resim, şiir, kompozisyon vb.)', 'Teslim tarihi', 'Danışman'], BOS(12, 6))] },
    { ad: 'İyilikte Yarışan Sınıflar', amac: 'Sınıfları yardımlaşma, paylaşma ve gönüllülük çalışmalarında iyi örnekler üretmeye özendirmek.', faal: ['Sınıf temsilcileri ve sorumlu öğretmenlerin belirlenmesi', 'Sınıf iyilik planlarının hazırlanması', 'Aylık iyilik görevlerinin uygulanması', 'Kanıtların toplanması', 'Sınıf sunumları', 'Yıl sonu değerlendirme ve teşekkür'], ekstra: [T('Sınıf İyilik Çalışmaları Takip Çizelgesi', ['Sınıf', 'Eylül-Ekim', 'Kasım-Aralık', 'Ocak-Şubat', 'Mart-Nisan', 'Mayıs-Haziran', 'Toplam çalışma'], BOS(10, 7))] },
    { ad: 'ÇEDES', amac: 'Çevreme Duyarlıyım, Değerlerime Sahip Çıkıyorum yaklaşımıyla değerler eğitimi ve çevre duyarlılığını haftalık / aylık etkinliklerle okul yaşamına yerleştirmek.', faal: ['Okul yürütme komisyonunun kurulması', 'Yıllık planın ayın değerlerine göre hazırlanması', 'Ayın değeri etkinliklerinin uygulanması', 'Çevre ve toplum hizmeti çalışmaları', 'Aylık faaliyet raporlarının hazırlanması', 'Yıl sonu değerlendirme'], not: 'Haftalık etkinlik arşivleri burada tek tek çoğaltılmadı; okulun temel plan, görevlendirme, takip ve rapor belgeleri üretilir.', ekstra: [T('Aylık Değer ve Etkinlik Takip Çizelgesi', ['Ay', 'Ayın değeri', 'Yapılan etkinlik', 'Katılan sınıflar', 'Sorumlu', 'Kanıt'], SE_AY.map(function (a) { return [a, '', '', '', '', '']; }))] },
    { ad: 'Ailemle Eğitim Yolculuğum', amac: 'Ailelerin okul sürecine etkin katılımını artırmak; evde öğrenmeyi destekleyen okul-aile iş birliği etkinlikleri yapmak.', faal: ['Aile bilgilendirme toplantısı', 'Aile katılımlı sınıf etkinlikleri', 'Evde birlikte okuma / oyun görevleri', 'Aile eğitim seminerleri', 'Aile katılım takibi', 'Yıl sonu aile buluşması'], ekstra: [T('Aile Katılım Takip Çizelgesi', ['S.No', 'Sınıf', 'Etkinlik', 'Tarih', 'Katılan aile sayısı', 'Not'], BOS(10, 6))] },
    { ad: 'Tertemiz Yarınlar Okullardan Başlar', amac: 'Atık azaltma, geri dönüşüm ve temiz çevre konusunda öğrencilerin sosyal sorumluluk çalışmaları yapmasını ve sonuçlarını ölçmesini sağlamak.', faal: ['Ekibin kurulması ve yarışma koşullarının incelenmesi', 'Ön ölçüm (okulda atık miktarı)', 'Farkındalık ve ayrıştırma çalışmaları', 'Toplum hizmeti uygulaması', 'Son ölçüm ve karşılaştırma', 'Rapor ve başvuru dosyası'], ekstra: [T('Ön Ölçüm – Son Ölçüm Formu', ['Atık türü', 'Ön ölçüm (kg / adet)', 'Tarih', 'Son ölçüm (kg / adet)', 'Tarih', 'Değişim (%)'], [['Kâğıt-karton', '', '', '', '', ''], ['Plastik', '', '', '', '', ''], ['Cam', '', '', '', '', ''], ['Metal', '', '', '', '', ''], ['Organik', '', '', '', '', ''], ['Karışık çöp', '', '', '', '', '']])] },
    { ad: 'Anadolu Mektebi Yazar Okumaları', amac: 'Ortaokul ve lise öğrencilerinin Türk edebiyatının seçkin yazarlarını tanımasını, düzenli okuma ve tartışma alışkanlığı kazanmasını sağlamak.', faal: ['Okuma listesinin ve sorumlu öğretmenlerin belirlenmesi', 'Okuma gruplarının oluşturulması', 'Aylık yazar ve eser okumaları', 'Okuma sonrası tartışma ve yazma etkinlikleri', 'Yazar söyleşisi / sunum', 'Yıl sonu değerlendirme'], ekstra: [T('Öğrenci Okuma Takip Çizelgesi', ['S.No', 'Öğrenci', 'Sınıf', 'Eser / yazar', 'Başlama', 'Bitiş', 'Okuma sonrası ürün'], BOS(15, 7))] },
    { ad: 'Maarifin Kalbinde Oyun', amac: 'Yılın teması doğrultusunda oyunu öğrenmenin ve okul yaşamının doğal bir parçası hâline getirmek; güvenli ve kapsayıcı oyun alanları oluşturmak.', faal: ['Okul oyun ekibinin oluşturulması', 'Teneffüs ve bahçe oyun alanlarının düzenlenmesi', 'Derslerde oyunla öğrenme etkinlikleri', 'Geleneksel oyunlar haftası', 'Aileyle oyun günü', 'Yıl sonu oyun şenliği'], ekstra: [T('Aylık Oyun Etkinlikleri Planı', ['Ay', 'Oyun / etkinlik', 'Amaç', 'Sınıflar', 'Sorumlu'], SE_AY.map(function (a) { return [a, '', '', '', '']; }))] },
    { ad: 'Değerler Eğitimi Projeleri', amac: 'Saygı, sorumluluk, dürüstlük, yardımseverlik gibi değerleri aylık temalar ve okul geneli etkinliklerle öğrencilerin davranışına yansıtmak.', faal: ['Değerler eğitimi ekibinin kurulması', 'Ayın değerlerinin belirlenmesi', 'Sınıf ve okul geneli etkinlikleri', 'Aile iş birliği çalışmaları', 'Örnek davranışların takdir edilmesi', 'Yıl sonu değerlendirme'], ekstra: [T('Aylık Değer Planı', ['Ay', 'Değer', 'Örnek etkinlik', 'Sorumlu öğretmen'], [['Eylül', 'Saygı', 'Sınıf kurallarını birlikte yazma', ''], ['Ekim', 'Vatanseverlik', 'Cumhuriyet temalı pano', ''], ['Kasım', 'Sevgi', 'Öğretmenlere mektup', ''], ['Aralık', 'Sorumluluk', 'Sınıf görev çizelgesi', ''], ['Ocak', 'Dürüstlük', 'Hikâye tamamlama', ''], ['Şubat', 'Yardımseverlik', 'İhtiyaç sahiplerine destek kampanyası', ''], ['Mart', 'Vefa', 'Şehitlerimizi anma ve aile büyüklerine ziyaret', ''], ['Nisan', 'Paylaşma', 'Kitap paylaşım köşesi', ''], ['Mayıs', 'Çalışkanlık', 'Emek ve meslekler söyleşisi', ''], ['Haziran', 'Adalet', 'Yıl sonu sınıf değerlendirmesi', '']])] },
    { ad: 'Okul Temelli Sosyal Etkinlikler', amac: 'Sosyal etkinliklerin okulun ihtiyaç analizine dayalı eylem planıyla yürütülmesi.', faal: ['Sosyal Etkinlikler Kurulunun oluşturulması', 'İhtiyaç analizi', 'Eylem planının hazırlanması', 'Kulüp etkinlikleri', 'Aylık izleme', 'Yıl sonu raporu'], not: 'Bu projenin ayrıntılı 20 belgesi "Sosyal Etkinlikler Eylem Planı" modülündedir.', ekstra: [] },
    { ad: 'Mavi Yeşil Okul', amac: 'Su, enerji, atık, biyoçeşitlilik ve iklim konularında okulun çevre performansını izleyip iyileştirmek ve etiket sürecine hazırlanmak.', faal: ['Okul çevre ekibinin kurulması', 'Öz değerlendirme formunun doldurulması', 'Eylem planının hazırlanması', 'Uygulama ve ölçüm', 'Ara izleme', 'Başvuru / yıl sonu değerlendirme'], ekstra: [T('Öz Değerlendirme Formu', ['Alan', 'Ölçüt', 'Var', 'Kısmen', 'Yok', 'Kanıt'], [['Su', 'Su tüketimi aylık izleniyor', '☐', '☐', '☐', ''], ['Su', 'Musluk ve rezervuar kaçakları giderildi', '☐', '☐', '☐', ''], ['Enerji', 'Elektrik tüketimi aylık izleniyor', '☐', '☐', '☐', ''], ['Enerji', 'Boş sınıflarda ışıklar kapatılıyor', '☐', '☐', '☐', ''], ['Atık', 'Ayrıştırma kutuları her katta var', '☐', '☐', '☐', ''], ['Atık', 'Atık miktarı kayıt altına alınıyor', '☐', '☐', '☐', ''], ['Biyoçeşitlilik', 'Okul bahçesinde bitki / fidan alanı var', '☐', '☐', '☐', ''], ['İklim', 'İklim değişikliği farkındalık etkinliği yapıldı', '☐', '☐', '☐', ''], ['Katılım', 'Öğrenci ve veliler çevre çalışmalarına katılıyor', '☐', '☐', '☐', '']])] },
    { ad: 'Adını Yaşatan Okullar', amac: 'Okula adını veren kişinin hayatını, eserlerini ve topluma katkısını öğrencilere tanıtmak; okul kimliği ve aidiyet duygusunu güçlendirmek.', faal: ['Okul adının hikâyesinin araştırılması', 'Tanıtım panosu ve köşe hazırlığı', 'Aile / yakınlarla söyleşi (mümkünse)', 'Anma veya tanıtım programı', 'Öğrenci ürünleri (kompozisyon, resim, sunum)', 'Yıl sonu değerlendirme'], ekstra: [T('Anma / Tanıtım Programı Akışı', ['Saat', 'Program bölümü', 'Görevli', 'Not'], [['', 'Saygı duruşu ve İstiklâl Marşı', '', ''], ['', 'Açılış konuşması', '', ''], ['', 'Okula adını veren kişinin hayatı (sunum)', '', ''], ['', 'Öğrenci şiir / kompozisyon okumaları', '', ''], ['', 'Söyleşi / anı paylaşımı', '', ''], ['', 'Sergi gezisi ve kapanış', '', '']])] },
    { ad: 'Harezmi Eğitim Modeli', amac: 'Disiplinler arası, problem çözmeye dayalı Harezmi etkinliklerini öğretmen iş birliğiyle planlayıp uygulamak.', faal: ['Uygulama ekibinin belirlenmesi', 'Etkinliklerin seçilmesi ve ders saatlerinin planlanması', 'Uygulama', 'Öğrenci ürünlerinin değerlendirilmesi', 'Ara izleme', 'Yıl sonu raporu'], not: 'Uygulamadaki mevcut Harezmi belgeleri değiştirilmedi; burada yalnızca okul düzeyi takip belgeleri vardır.', ekstra: [T('Etkinlik Uygulama Takip Çizelgesi', ['S.No', 'Etkinlik', 'Sınıf', 'Öğretmenler', 'Tarih', 'Ürün / kanıt'], BOS(10, 6))] },
    { ad: 'Yaşam Becerileri Projesi', amac: 'Öğrencilere iletişim, karar verme, güvenlik, finansal okuryazarlık ve öz bakım gibi günlük yaşam becerilerini uygulamalı etkinliklerle kazandırmak.', faal: ['Ekibin ve hedef becerilerin belirlenmesi', 'İletişim ve problem çözme atölyeleri', 'Güvenlik ve ilk yardım eğitimi', 'Finansal okuryazarlık etkinliği', 'Öz bakım ve sağlıklı yaşam çalışmaları', 'Yıl sonu değerlendirme'], ekstra: [T('Beceri Kazanım İzleme Çizelgesi', ['Beceri', 'Etkinlik', 'Tarih', 'Katılan öğrenci', 'Gözlem'], [['İletişim', '', '', '', ''], ['Karar verme', '', '', '', ''], ['Güvenlik', '', '', '', ''], ['Finansal okuryazarlık', '', '', '', ''], ['Öz bakım', '', '', '', ''], ['Zaman yönetimi', '', '', '', '']])] },
    { ad: 'Genç-Tek Projesi', amac: 'Öğrencilerin teknoloji, kodlama ve dijital üretim alanındaki eğitimlere katılımını sağlamak; ürettikleri projeleri görünür kılmak.', faal: ['Program duyurusu ve öğrenci başvuruları', 'Eğitim gruplarının oluşturulması', 'Eğitimlere katılımın takibi', 'Öğrenci projelerinin geliştirilmesi', 'Proje sunumu', 'Yıl sonu değerlendirme'], ekstra: [T('Öğrenci Eğitim Katılım Takip Çizelgesi', ['S.No', 'Öğrenci', 'Sınıf', 'Eğitim / modül', 'Başlama', 'Tamamlama', 'Proje'], BOS(15, 7))] }
  ];
  var PJ_BELGE = [['gor', 'Proje Ekibi Görevlendirme Yazısı'], ['plan', 'Yıllık Uygulama Planı'], ['izl', 'Aylık İzleme ve Faaliyet Formu'], ['tut', 'Proje Ekibi Toplantı Tutanağı'], ['rap', 'Dönem / Yıl Sonu Uygulama Raporu'], ['ust', 'Raporun İlçe MEM\'e Gönderilmesi (üst yazı)'], ['veli', 'Veli Bilgilendirme ve Onay Formu'], ['bel', 'Katılım / Teşekkür Belgesi']];
  function pj() {
    D.pj = D.pj || {};
    var s = D.pj;
    if (!s.rows) s.rows = PROJELER.map(function (p) { return { ad: p.ad, uyg: false, sorumlu: '', not: '' }; });
    s.sec = s.sec || PROJELER[1].ad; s.belge = s.belge || 'gor'; s.ekip = s.ekip || ['', '']; s.izAy = s.izAy || 'Eylül'; s.donem = s.donem || 'Yıl sonu'; s.belgeAd = s.belgeAd || '';
    return s;
  }
  function pjBilgi(ad) { return PROJELER.filter(function (p) { return p.ad === ad; })[0] || { ad: ad, amac: 'Okulun kendi belirlediği proje.', faal: ['Ekibin kurulması', 'Planın hazırlanması', 'Uygulama', 'Ara izleme', 'Sonuçların değerlendirilmesi', 'Rapor'], ekstra: [] }; }
  function pjRow(ad) { return pj().rows.filter(function (r) { return r.ad === ad; })[0] || {}; }
  function pjPlanSatir(p) {
    var f = p.faal, r = [];
    SE_AY.forEach(function (ay, i) {
      var is = i === 0 ? f[0] : i === 9 ? (f[f.length - 1] + ' ve yıl sonu raporu') : i === 4 ? 'Birinci dönem ara değerlendirmesi; ' + f[Math.min(f.length - 2, 2)] : f[1 + ((i - 1) % (f.length - 1))];
      r.push([ay, is, pjRow(p.ad).sorumlu || 'Proje ekibi', '', '']);
    });
    return r;
  }
  function pjBelgeYap() {
    var s = pj(), p = pjBilgi(s.sec), r = pjRow(s.sec), yil = egitimYili(), ekip = [r.sorumlu || '……………'].concat(s.ekip.filter(Boolean));
    var bas = function (b) { return ust(p.ad + ' ' + b, yil); };
    var tip = s.belge, bl, ad = p.ad + ' ' + (PJ_BELGE.filter(function (x) { return x[0] === tip; })[0] || [0, ''])[1];
    if (tip.indexOf('ek') === 0) {
      var e = p.ekstra[+tip.slice(2)];
      bl = bas(e.ad).concat([{ t: 'kv', rows: [['Okul', okulAd()], ['Sorumlu', r.sorumlu || '……………']] }, { t: 'table', head: e.head, rows: e.rows }, { t: 'note', x: 'Form okulun ihtiyacına göre düzenlenebilir; projenin güncel uygulama yönergesiyle karşılaştırınız.' }, imza((r.sorumlu || '……………') + '\nProje Sorumlusu', mudurImza())]);
      return { ad: p.ad + ' ' + e.ad, bl: bl, yatay: e.head.length > 6 };
    }
    if (tip === 'gor') bl = ust('').filter(function (b) { return b.t !== 'h1'; }).concat([{ t: 'kv', rows: [['Sayı', '……………'], ['Tarih', bugun()], ['Konu', p.ad + ' görevlendirmesi']] }, { t: 'p', x: 'Okulumuzda ' + yil + ' eğitim-öğretim yılında uygulanacak ' + p.ad + ' kapsamındaki çalışmaları planlamak, yürütmek ve raporlamak üzere aşağıda adı yazılı personel görevlendirilmiştir.' }, { t: 'table', head: ['S.No', 'Adı Soyadı', 'Görevi', 'Tebellüğ imzası'], rows: ekip.map(function (x, i) { return [String(i + 1), x, i ? 'Ekip üyesi' : 'Proje sorumlusu', '']; }) }, { t: 'p', x: 'Projenin amacı: ' + p.amac }, { t: 'p', x: 'Ekip; yıllık uygulama planını hazırlamak, faaliyetleri aylık izlemek, kanıtları saklamak ve dönem sonlarında rapor hazırlamakla görevlidir. Bilgilerinizi ve gereğini rica ederim.' }, imza(mudurImza())]);
    else if (tip === 'plan') bl = [{ t: 'landscape' }].concat(bas('Yıllık Uygulama Planı')).concat([{ t: 'kv', rows: [['Okul', okulAd()], ['Proje sorumlusu', r.sorumlu || '……………'], ['Ekip', ekip.join(', ')]] }, { t: 'p', x: 'Amaç: ' + p.amac }, { t: 'table', head: ['Ay', 'Faaliyet', 'Sorumlu', 'Kanıt / çıktı', 'Yapıldı'], rows: pjPlanSatir(p) }, p.not ? { t: 'note', x: p.not } : null, imza((r.sorumlu || '……………') + '\nProje Sorumlusu', mudurImza()), onay()].filter(Boolean));
    else if (tip === 'izl') { var pl = pjPlanSatir(p).filter(function (x) { return x[0] === s.izAy; })[0]; bl = bas('Aylık İzleme ve Faaliyet Formu').concat([{ t: 'kv', rows: [['Okul', okulAd()], ['Ay', s.izAy], ['Planlanan faaliyet', pl ? pl[1] : '']] }, { t: 'table', head: ['S.No', 'Yapılan faaliyet', 'Tarih', 'Katılımcı (öğrenci / öğretmen / veli)', 'Kanıt'], rows: BOS(5, 5).map(function (x, i) { x[0] = String(i + 1); return x; }) }, { t: 'p', x: 'Karşılaşılan güçlükler: ……………………………………………' }, { t: 'p', x: 'Gelecek ay yapılacaklar: ……………………………………………' }, imza((r.sorumlu || '……………') + '\nProje Sorumlusu', mudurImza())]); }
    else if (tip === 'tut') bl = bas('Proje Ekibi Toplantı Tutanağı').concat([{ t: 'kv', rows: [['Toplantı tarihi', '…/…/20…'], ['Yer', '……………'], ['Toplantı no', '……']] }, { t: 'h2', x: 'GÜNDEM' }, { t: 'ol', items: ['Açılış ve yoklama', 'Projenin amacı ve yıllık planın görüşülmesi', 'Görev dağılımı', 'Faaliyet takvimi ve kanıt toplama', 'Dilek ve temenniler'] }, { t: 'h2', x: 'KARARLAR' }, { t: 'ol', items: ['Yıllık uygulama planının okul müdürünün onayına sunulmasına,', 'Her ay sonunda izleme formunun proje sorumlusunca doldurulmasına,', 'Etkinlik fotoğraflarının veli izni olmadan paylaşılmamasına,', 'Dönem sonunda uygulama raporunun hazırlanmasına karar verildi.'] }, { t: 'h2', x: 'KATILIMCILAR' }, { t: 'table', head: ['Adı Soyadı', 'Görevi', 'İmza'], rows: ekip.map(function (x, i) { return [x, i ? 'Üye' : 'Proje sorumlusu', '']; }) }]);
    else if (tip === 'rap') bl = bas(s.donem + ' Uygulama Raporu').concat([{ t: 'kv', rows: [['Okul', okulAd()], ['Dönem', s.donem], ['Proje sorumlusu', r.sorumlu || '……………'], ['Uygulandı mı?', r.uyg ? 'Evet' : 'İşaretlenmedi']] }, { t: 'h2', x: '1. PROJENİN AMACI' }, { t: 'p', x: p.amac }, { t: 'h2', x: '2. YAPILAN FAALİYETLER' }, { t: 'table', head: ['Ay', 'Planlanan faaliyet', 'Gerçekleşme durumu', 'Katılımcı sayısı'], rows: pjPlanSatir(p).map(function (x) { return [x[0], x[1], '', '']; }), small: true }, { t: 'h2', x: '3. SONUÇLAR VE KAZANIMLAR' }, { t: 'p', x: '……………………………………………………' }, { t: 'h2', x: '4. KARŞILAŞILAN GÜÇLÜKLER' }, { t: 'p', x: '……………………………………………………' }, { t: 'h2', x: '5. ÖNERİLER' }, { t: 'p', x: '……………………………………………………' }, imza((r.sorumlu || '……………') + '\nProje Sorumlusu', mudurImza())]);
    else if (tip === 'ust') bl = ust('').filter(function (b) { return b.t !== 'h1'; }).concat([{ t: 'kv', rows: [['Sayı', '……………'], ['Tarih', bugun()], ['Konu', p.ad + ' ' + s.donem.toLocaleLowerCase('tr-TR') + ' raporu']] }, { t: 'center', x: tr((prof().ilce || '……') + ' İLÇE MİLLÎ EĞİTİM MÜDÜRLÜĞÜNE') }, { t: 'p', x: 'Okulumuzda ' + yil + ' eğitim-öğretim yılında yürütülen ' + p.ad + ' kapsamındaki çalışmalara ait ' + s.donem.toLocaleLowerCase('tr-TR') + ' uygulama raporu ekte sunulmuştur.' }, { t: 'p', x: 'Bilgilerinize arz ederim.' }, imza(mudurImza()), { t: 'p', x: 'Ek: Uygulama raporu (… sayfa)' }]);
    else if (tip === 'veli') bl = bas('Veli Bilgilendirme ve Onay Formu').concat([{ t: 'p', x: 'Değerli velimiz, okulumuzda bu yıl ' + p.ad + ' kapsamında çalışmalar yapılacaktır. Amaç: ' + p.amac }, { t: 'p', x: 'Çalışmalar ders saatlerini aksatmadan, öğretmen gözetiminde yürütülecektir. Öğrencinin kişisel bilgileri yalnızca proje kayıtlarında kullanılır; fotoğraf ve görüntüler aşağıdaki izin olmadan paylaşılmaz.' }, { t: 'table', head: ['Onay', 'Evet', 'Hayır'], rows: [['Çocuğumun proje çalışmalarına katılmasına izin veriyorum.', '☐', '☐'], ['Etkinlik fotoğraflarının okulun resmî hesaplarında paylaşılmasına izin veriyorum.', '☐', '☐']] }, { t: 'kv', rows: [['Öğrencinin adı soyadı / sınıfı', ''], ['Velinin adı soyadı', ''], ['Tarih / imza', '']] }]);
    else { var satir = String(s.belgeAd || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); if (!satir.length) satir = ['……………………']; return { ad: p.ad + ' Katılım Belgesi', sayfalar: satir.map(function (n) { return [{ t: 'center', x: 'T.C.' }, { t: 'center', x: tr(okulAd()) }, { t: 'h1', x: tr(p.ad) + ' KATILIM VE TEŞEKKÜR BELGESİ' }, { t: 'p', x: ' ' }, { t: 'center', x: n }, { t: 'p', x: yil + ' eğitim-öğretim yılında okulumuzda yürütülen ' + p.ad + ' çalışmalarına verdiğiniz değerli katkılar için teşekkür ederiz.' }, imza((r.sorumlu || '……………') + '\nProje Sorumlusu', mudurImza())]; }) }; }
    return { ad: ad, bl: bl, yatay: tip === 'plan' };
  }
  function projeUI(w) {
    var s = pj();
    w.appendChild(el('div', { class: 'oe-hero' }, [el('h2', { text: '2026-2027 Okullarda Uygulanan Projeler' }), el('p', { text: 'Okulunuzda uygulanan projeleri işaretleyin, sorumlu ve not yazın. Listede olmayan projeyi + ile ekleyin. Her proje için görevlendirme, plan, izleme, tutanak, rapor, üst yazı, veli formu ve projeye özgü formlar hazırlanır.' }),
      el('ol', { class: 'oe-adim' }, [el('li', { text: 'Uygulanan projeleri işaretleyip sorumluyu yazın.' }), el('li', { text: 'Proje ve belge türünü seçin.' }), el('li', { text: 'Word / PDF alın.' })])]));
    var cikti = el('div', {}), secim = el('div', { class: 'oe-form' });
    var y = gecikmeli(function () { ciz2(); });
    w.appendChild(bolum('Proje takip listesi (' + s.rows.length + ' proje)', true, el('div', {}, [satirEditor(s.rows, [['uyg', 'Uygulandı', 'chk'], ['ad', 'Proje', 'txt'], ['sorumlu', 'Sorumlu', 'txt'], ['not', 'Not', 'txt']], function () { return { ad: 'Yeni proje', uyg: true, sorumlu: '', not: '' }; }, function () { y(true); }), el('div', { id: 'oePjOzet' })]), 'pjliste'));
    var ozetC = el('div', {});
    w.appendChild(bolum('Takip listesi çıktısı', false, ozetC, 'pjozet'));
    w.appendChild(el('h3', { text: 'Proje belgeleri' })); w.appendChild(secim); w.appendChild(cikti);
    function ciz2() {
      var uyg = s.rows.filter(function (r) { return r.uyg; }).length;
      belgeGoster(ozetC, { ad: '2026-2027 Okulda Uygulanan Projeler', bl: ust('Okulda Uygulanan Projeler Takip Çizelgesi', egitimYili()).concat([{ t: 'table', head: ['S.No', 'Proje', 'Uygulanıyor', 'Sorumlu', 'Not'], rows: s.rows.map(function (r, i) { return [String(i + 1), r.ad, r.uyg ? '✓ Evet' : '— Hayır', r.sorumlu || '', r.not || '']; }) }, { t: 'p', x: 'Toplam ' + s.rows.length + ' projeden ' + uyg + ' tanesi okulumuzda uygulanmaktadır.' }, imza(myImza(), mudurImza())]), excel: function () { return [{ ad: 'Projeler', aoa: [['S.No', 'Proje', 'Uygulanıyor', 'Sorumlu', 'Not']].concat(s.rows.map(function (r, i) { return [i + 1, r.ad, r.uyg ? 'Evet' : 'Hayır', r.sorumlu, r.not]; })) }]; } });
      secim.innerHTML = '';
      var adlar = s.rows.map(function (r) { return r.ad; }); if (adlar.indexOf(s.sec) < 0) s.sec = adlar[0];
      var p = pjBilgi(s.sec);
      var tipler = PJ_BELGE.slice().concat(p.ekstra.map(function (e, i) { return ['ek' + i, e.ad + ' (projeye özgü)']; }));
      if (!tipler.some(function (t) { return t[0] === s.belge; })) s.belge = 'gor';
      secim.appendChild(lab('Proje', selBox(adlar, s.sec, function (v) { s.sec = v; save(); ciz2(); })));
      secim.appendChild(lab('Belge', selBox(tipler, s.belge, function (v) { s.belge = v; save(); ciz2(); })));
      if (s.belge === 'izl') secim.appendChild(lab('Ay', selBox(SE_AY, s.izAy, function (v) { s.izAy = v; save(); ciz2(); })));
      if (s.belge === 'rap' || s.belge === 'ust') secim.appendChild(lab('Dönem', selBox(['1. dönem', 'Yıl sonu'], s.donem, function (v) { s.donem = v; save(); ciz2(); })));
      if (s.belge === 'gor' || s.belge === 'plan' || s.belge === 'tut') secim.appendChild(lab('Ekip üyeleri (sorumlu listeden gelir)', metinListesi(s.ekip, 'Üye', function () { belgeGoster(cikti, pjBelgeYap()); }), true));
      if (s.belge === 'bel') { var ta = el('textarea', { rows: '4', placeholder: 'Her satıra bir ad' }); ta.value = s.belgeAd; ta.addEventListener('input', function () { s.belgeAd = ta.value; save(); belgeGoster(cikti, pjBelgeYap()); }); secim.appendChild(lab('Belge verilecek kişiler', ta, true)); }
      if (p.not) secim.appendChild(el('p', { class: 'oe-muted wide', text: p.not }));
      belgeGoster(cikti, pjBelgeYap());
    }
    ciz2();
  }

  /* =====================================================================
     4) TYMM DERS ÖLÇEKLERİ (Öğretmen Yardımcısı)
     Kaynak: uygulamada yüklü TYMM öğrenme çıktıları (TYMMK) ve meslek dersleri (MESLEK20).
     Ölçek metinleri özgün olarak üretilir; ders kitabı sayfası kopyalanmaz.
     ===================================================================== */
  var OLCEK_TUR = [['kl', 'Kontrol listesi'], ['dpa', 'Dereceli puanlama anahtarı (analitik)'], ['bpa', 'Bütüncül puanlama anahtarı']];
  function olcekKaynak() {
    var a = [];
    var gor = {};
    function ekle(x) { var k = x.alan ? 'meslek' : 'tymm', id = k + '|' + x.d + '|' + x.s + '|' + (x.alan || '') + '|' + ((x.un && x.un[0] && x.un[0].a) || '') + '|' + ((x.un && x.un.length) || 0); if (gor[id] || !(x.un && x.un.length)) return; gor[id] = 1; a.push({ d: x.d, s: String(x.s), un: x.un, k: k, alan: x.alan || '' }); }
    try { if (typeof TYMMK !== 'undefined' && TYMMK && TYMMK.liste) TYMMK.liste.forEach(ekle); } catch (e) {}
    try { if (window.MESLEK20 && MESLEK20.liste) MESLEK20.liste.forEach(function (x) { ekle({ d: x.d, s: x.s, un: x.un, alan: x.alan || 'Diğer' }); }); } catch (e) {}
    return a;
  }
  var SINIF_SIRA = ['1', '2', '3', '4', '5', '6', '7', '8', 'Ortaokul seçmeli', 'Hazırlık', '9', '10', '11', '12', 'Lise seçmeli'];
  function olcekSayim() {
    var out = {};
    ['tymm', 'meslek'].forEach(function (k) {
      var a = olcekKaynak().filter(function (x) { return x.k === k; }), ders = {}, dersAlan = {}, sin = {}, alan = {}, tema = 0, cikti = 0;
      a.forEach(function (x) { ders[x.d] = 1; dersAlan[x.d + '|' + (x.alan || '') + '|' + x.s] = 1; sin[x.s] = 1; if (x.alan) alan[x.alan] = 1; tema += x.un.length; x.un.forEach(function (u) { cikti += (u.o || []).length; }); });
      out[k] = { kayit: a.length, ders: Object.keys(ders).length, dersSinif: Object.keys(dersAlan).length, alan: Object.keys(alan).length, sinif: Object.keys(sin), tema: tema, cikti: cikti, olcek: tema * OLCEK_TUR.length };
    });
    return out;
  }
  function ifade(t) {
    t = String(t || '').trim().replace(/\.$/, '');
    if (/bilme$/.test(t)) return t.replace(/bilme$/, 'biliyor');
    return t;
  }
  function ol() { D.ol = D.ol || {}; var o = D.ol; o.tur = o.tur || 'dpa'; o.elle = o.elle || ''; o.sube = o.sube || '__hepsi'; return o; }
  function ogrenciler() {
    var o = ol(), L = [];
    try { if (window.EA_LISTE) L = (EA_LISTE.oku().ogrenci || []).map(function (x) { return { no: x.no || '', ad: x.ad || [x.adi, x.soy].filter(Boolean).join(' '), sinif: x.sinif || '' }; }).filter(function (x) { return x.ad; }); } catch (e) {}
    var elle = String(o.elle || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) { var m = x.match(/^(\d+)[\s.\-)]+(.+)$/); return m ? { no: m[1], ad: m[2], sinif: 'Elle' } : { no: '', ad: x, sinif: 'Elle' }; });
    return L.concat(elle);
  }
  function olcekBloklari(kayit, un, tur, ogr, sinifAd) {
    var p = prof();
    var bas = [{ t: 'center', x: tr(okulAd()) }, { t: 'h1', x: tr(OLCEK_TUR.filter(function (x) { return x[0] === tur; })[0][1].replace(/ \(analitik\)/, '')) },
      { t: 'kv', rows: [['Ders', kayit.d], ['Sınıf / şube', sinifAd || (kayit.s + '. sınıf')], ['Tema / ünite', un.a], ['Öğrenci', (ogr.no ? ogr.no + ' · ' : '') + (ogr.ad || '……………………')], ['Tarih', '…/…/20…']] }];
    var cik = (un.o || []).map(function (o) { return { kod: o[0], t: o[1] }; });
    var bl;
    if (tur === 'kl') {
      var rows = cik.map(function (c, i) { return [String(i + 1), c.kod + ' ' + ifade(c.t), '☐', '☐', '']; });
      var sur = ['Çalışmaya istekle katılıyor.', 'Verilen görevi zamanında tamamlıyor.', 'Arkadaşlarıyla iş birliği yapıyor.'];
      sur.forEach(function (x, i) { rows.push([String(cik.length + i + 1), 'Süreç: ' + x, '☐', '☐', '']); });
      bl = bas.concat([{ t: 'p', x: 'Her ölçütü öğrencinin bu tema boyunca gösterdiği performansa göre işaretleyiniz.' }, { t: 'table', head: ['S.No', 'Ölçüt (gözlenebilir davranış)', 'Evet', 'Hayır', 'Açıklama'], rows: rows }, { t: 'kv', rows: [['"Evet" sayısı', '…… / ' + rows.length], ['Öğretmen görüşü', '']] }]);
    } else if (tur === 'dpa') {
      var r2 = cik.map(function (c) { return [c.kod + ' ' + c.t, 'Bağımsız, doğru ve gerekçeli; yeni durumlara aktarır', 'Büyük ölçüde doğru; küçük eksikleri var', 'Kısmen; destekle yapabiliyor', 'Henüz gösteremiyor; yoğun destek gerekiyor', '']; });
      bl = bas.concat([{ t: 'p', x: 'Her öğrenme çıktısı için öğrencinin düzeyini işaretleyip puanı yazınız (4 = Çok iyi, 3 = İyi, 2 = Geliştirilmeli, 1 = Başlangıç).' }, { t: 'table', head: ['Öğrenme çıktısı', '4 – Çok iyi', '3 – İyi', '2 – Geliştirilmeli', '1 – Başlangıç', 'Puan'], rows: r2 }, { t: 'kv', rows: [['Toplam puan', '…… / ' + (cik.length * 4)], ['100\'lük karşılık', '(toplam ÷ ' + (cik.length * 4) + ') × 100 = ……'], ['Öğretmen görüşü', '']] }]);
    } else {
      var n = cik.length;
      var dz = [['4 – Üst düzey', 'Temadaki ' + n + ' öğrenme çıktısının tamamını bağımsız ve tutarlı biçimde gösterir; düşüncesini gerekçelendirir, öğrendiklerini farklı durumlara aktarır, ürünü özenli ve eksiksizdir.'], ['3 – Yeterli', 'Öğrenme çıktılarının büyük bölümünü doğru gösterir; zaman zaman küçük eksikler olur, kısa bir yönlendirmeyle tamamlar.'], ['2 – Gelişmekte', 'Öğrenme çıktılarının bir kısmını öğretmen veya akran desteğiyle gösterir; ürününde belirgin eksikler vardır.'], ['1 – Başlangıç', 'Öğrenme çıktılarını henüz gösteremez; temel adımlarda sürekli destek gerekir.']];
      bl = bas.concat([{ t: 'p', x: 'Öğrencinin tema boyunca gösterdiği genel performansa en uygun tek düzeyi işaretleyiniz.' }, { t: 'table', head: ['Düzey', 'Tanım', '✓'], rows: dz.map(function (d) { return [d[0], d[1], '☐']; }) }, { t: 'h2', x: 'DEĞERLENDİRMEDE DİKKATE ALINAN ÖĞRENME ÇIKTILARI' }, { t: 'ul', items: cik.map(function (c) { return c.kod + ' ' + c.t; }) }, { t: 'kv', rows: [['Öğretmen görüşü', '']] }]);
    }
    bl.push({ t: 'note', x: 'Ölçek, uygulamada kayıtlı TYMM öğrenme çıktılarından otomatik hazırlanmıştır; düzey tanımları özgün genel tanımlardır. Öğrenci bilgisi yalnızca bu cihazda kalır.' });
    bl.push(imza((p.ad || '……………………') + '\nDers Öğretmeni'));
    return bl;
  }
  function olcekUI(w) {
    var o = ol(), K = olcekKaynak();
    var say = olcekSayim();
    w.appendChild(el('div', { class: 'oe-hero' }, [el('h2', { text: 'TYMM Ders Ölçekleri (süreç değerlendirme)' }), el('p', { text: 'Sınıfı ve dersi seçin, ölçek hazır. Sınıf listeniz kendiliğinden gelir; her öğrenci için ayrı ölçek oluşur ve tek tıkla hepsi yazdırılır. Ölçütler uygulamadaki TYMM öğrenme çıktılarından üretilir; ders kitabı ölçekleri kopyalanmaz.' }),
      el('p', { class: 'oe-muted', text: 'Genel dersler (TYMM): ' + say.tymm.ders + ' ders, ' + say.tymm.kayit + ' ders-sınıf, ' + say.tymm.tema + ' tema → ' + say.tymm.olcek + ' ölçek. Meslek dersleri: ' + say.meslek.alan + ' alan, ' + say.meslek.ders + ' ders, ' + say.meslek.tema + ' ünite → ' + say.meslek.olcek + ' ölçek. (Her tema/ünite için 3 tür.)' }),
      el('ol', { class: 'oe-adim' }, [el('li', { text: 'Sınıf, ders, tema ve ölçek türünü seçin.' }), el('li', { text: 'Şubeyi seçin (liste Ortak Liste\'den gelir; yoksa aşağıya ad yapıştırın).' }), el('li', { text: '"Tüm öğrencilerin ölçeklerini yazdır" düğmesine basın.' })])]));
    if (!K.length) { w.appendChild(el('p', { class: 'oe-durum err', text: 'Öğrenme çıktısı verisi bu sayfada bulunamadı.' })); return; }
    var form = el('div', { class: 'oe-form' }), cikti = el('div', {}), ta;
    var yen = gecikmeli(function () { ciz(); });
    o.grup = o.grup || 'tymm';
    function ciz() {
      form.innerHTML = '';
      var KG = K.filter(function (x) { return x.k === o.grup; }); if (!KG.length) { o.grup = 'tymm'; KG = K.filter(function (x) { return x.k === 'tymm'; }); }
      var siniflar = SINIF_SIRA.filter(function (s) { return KG.some(function (x) { return x.s === s; }); });
      KG.forEach(function (x) { if (siniflar.indexOf(x.s) < 0) siniflar.push(x.s); });
      if (siniflar.indexOf(o.sinif) < 0) o.sinif = siniflar.indexOf('9') >= 0 ? '9' : siniflar[0];
      var alanlar = [];
      if (o.grup === 'meslek') { KG.filter(function (x) { return x.s === o.sinif; }).forEach(function (x) { if (alanlar.indexOf(x.alan) < 0) alanlar.push(x.alan); }); alanlar.sort(function (a, b) { return a.localeCompare(b, 'tr'); }); if (alanlar.indexOf(o.alan) < 0) o.alan = alanlar[0]; }
      var dersler = KG.filter(function (x) { return x.s === o.sinif && (o.grup !== 'meslek' || x.alan === o.alan); });
      ta = el('textarea', { rows: '4', placeholder: 'Her satıra bir öğrenci: "12 Ayşe Yılmaz" (yalnızca bu cihazda saklanır)' }); ta.value = o.elle;
      ta.addEventListener('input', function () { o.elle = ta.value; save(); yen(true); });
      form.appendChild(lab('Ders grubu', selBox([['tymm', 'Genel dersler (TYMM öğretim programları)'], ['meslek', 'Meslek dersleri (alan seçerek)']], o.grup, function (v) { o.grup = v; o.tema = 0; save(); ciz(); })));
      if (!dersler.some(function (x) { return x.d === o.ders; })) o.ders = dersler[0] && dersler[0].d;
      var kayit = dersler.filter(function (x) { return x.d === o.ders; })[0];
      var temalar = kayit ? kayit.un : [];
      if (!(o.tema >= 0 && o.tema < temalar.length)) o.tema = 0;
      var ogr = ogrenciler(), subeler = []; ogr.forEach(function (x) { if (subeler.indexOf(x.sinif || '—') < 0) subeler.push(x.sinif || '—'); });
      form.appendChild(lab('Sınıf', selBox(siniflar.map(function (s) { return [s, /^\d+$/.test(s) ? s + '. sınıf' : s]; }), o.sinif, function (v) { o.sinif = v; o.tema = 0; save(); ciz(); })));
      if (o.grup === 'meslek') form.appendChild(lab('Alan (' + alanlar.length + ')', selBox(alanlar, o.alan, function (v) { o.alan = v; o.tema = 0; save(); ciz(); })));
      var dSel = selBox(dersler.map(function (x) { return x.d; }), o.ders, function (v) { o.ders = v; o.tema = 0; save(); ciz(); }); dSel.removeAttribute('data-eaders');
      form.appendChild(lab('Ders (' + dersler.length + ')', dSel));
      form.appendChild(lab('Tema / ünite (' + temalar.length + ')', selBox(temalar.map(function (u, i) { return [String(i), u.a]; }), String(o.tema), function (v) { o.tema = +v; save(); ciz(); })));
      form.appendChild(lab('Ölçek türü', selBox(OLCEK_TUR, o.tur, function (v) { o.tur = v; save(); ciz(); })));
      form.appendChild(lab('Şube (öğrenci listesi)', selBox([['__hepsi', 'Tüm liste (' + ogr.length + ')'], ['__bos', 'Boş ölçek (ad yazılmadan)']].concat(subeler.map(function (s) { return [s, s + ' (' + ogr.filter(function (x) { return (x.sinif || '—') === s; }).length + ')']; })), o.sube, function (v) { o.sube = v; save(); ciz(); })));
      form.appendChild(lab('Listede olmayan öğrenciler / elle liste', ta, true));
      if (!kayit || !temalar.length) { cikti.innerHTML = ''; return; }
      var un = temalar[o.tema];
      var secOgr = o.sube === '__bos' ? [{ ad: '', no: '' }] : (o.sube === '__hepsi' ? ogr : ogr.filter(function (x) { return (x.sinif || '—') === o.sube; }));
      var bosUyari = !secOgr.length;
      if (bosUyari) secOgr = [{ ad: '', no: '' }];
      var sayfalar = secOgr.map(function (x) { return olcekBloklari(kayit, un, o.tur, x, x.sinif && x.sinif !== 'Elle' ? x.sinif : ''); });
      var ad = kayit.d + ' ' + kayit.s + ' ' + un.a + ' ' + OLCEK_TUR.filter(function (x) { return x[0] === o.tur; })[0][1];
      cikti.innerHTML = '';
      if (bosUyari) cikti.appendChild(el('p', { class: 'oe-durum err', text: 'Sınıf listesi boş. Ortak listeye öğrenci ekleyin (Excel/Word içe aktarma) veya yukarıdaki kutuya ad yapıştırın. Şimdilik boş ölçek gösteriliyor.' }));
      var ic = sayfalar.map(function (s) { return '<div class="oe-sayfa">' + html(s) + '</div>'; }).join('<div class="oe-pb"></div>');
      cikti.appendChild(el('div', { class: 'oe-bar' }, [btn('🖨 Tüm öğrencilerin ölçeklerini yazdır (' + sayfalar.length + ')', function () { yazdir(ic, o.tur === 'dpa', ad); }, 'oe-buyuk')]));
      var c2 = el('div', {}); cikti.appendChild(c2);
      belgeGoster(c2, { ad: ad, sayfalar: sayfalar, yatay: o.tur === 'dpa' });
    }
    w.appendChild(form); w.appendChild(cikti); ciz();
  }

  /* =====================================================================
     STİL ve MENÜ BAĞLANTILARI
     ===================================================================== */
  var css = el('style', { id: 'oe-ekler-css' });
  css.textContent = [
    '.oe-wrap{max-width:1150px;margin:auto;color:#2b241e}',
    '.oe-hero{background:#fffaf3;border:1px solid #f0d2c0;border-radius:16px;padding:14px 16px;margin:6px 0 14px}.oe-hero h2{margin:0 0 6px}.oe-hero p{margin:4px 0}',
    '.oe-adim{margin:6px 0 0 18px;padding:0}.oe-adim li{margin:2px 0}',
    '.oe-muted{color:#6b5f55;font-size:14px}.oe-durum{background:#eef7ee;border:1px solid #b9dcb9;border-radius:10px;padding:8px 10px;margin:8px 0}.oe-durum.err{background:#fff1ee;border-color:#f3b8a8}.oe-gizli{display:none!important}',
    '.oe-wrap button,.oe-wrap select,.oe-wrap [role=tab],.oe-tik,.oe-wrap input[type=checkbox],.oe-wrap label{cursor:pointer}.oe-wrap input[type=text],.oe-wrap textarea{cursor:text}',
    '.oe-btn{min-height:40px;border-radius:10px;padding:6px 12px}.oe-buyuk{font-size:17px;min-height:48px}',
    '.oe-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}',
    '.oe-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0}.oe-form .wide,.oe-lab.wide{grid-column:1/-1}',
    '.oe-lab{display:flex;flex-direction:column;gap:4px;font-size:14px}.oe-lab input,.oe-lab select,.oe-lab textarea{min-height:40px;font:inherit;padding:6px 8px;border:1px solid #dcc9b6;border-radius:8px;background:#fff}',
    '.oe-step{display:inline-flex;align-items:center;gap:4px}.oe-stv{min-width:34px;text-align:center}.oe-step select{min-height:40px}',
    '.oe-sec{border:1px solid #ecd9c6;border-radius:12px;margin:10px 0;background:#fff}.oe-wrap button.oe-sec-h{width:100%;display:flex;justify-content:space-between;align-items:center;background:#fff6ec;color:#2b241e;border:0;border-radius:12px;padding:10px 12px;font-weight:700;min-height:44px;text-align:left;box-shadow:none}.oe-sec-b{padding:10px}.oe-pm{font-size:20px;font-weight:700;width:28px;text-align:center}',
    '.oe-sekmeler{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}.oe-wrap button.oe-sekme{border:1px solid #e3c9b2;background:#fff;color:#2b241e;border-radius:999px;padding:8px 14px;min-height:40px;box-shadow:none;width:auto}.oe-wrap button.oe-sekme.on{background:#c2410c;color:#fff;border-color:#c2410c}',
    '.oe-iki{display:grid;grid-template-columns:300px 1fr;gap:14px;align-items:start}.oe-belgeler{display:flex;flex-direction:column;gap:4px;position:sticky;top:6px;max-height:80vh;overflow:auto}.oe-wrap button.oe-bl-btn{text-align:left;border:1px solid #ecd9c6;background:#fff;color:#2b241e;border-radius:10px;padding:8px 10px;min-height:40px;line-height:1.3;font-weight:600;box-shadow:none;display:block;width:100%;height:auto;white-space:normal;overflow:visible;flex:0 0 auto}.oe-wrap button.oe-bl-btn.on{background:#fde7d8;border-color:#c2410c;font-weight:800}',
    '.oe-iki2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}',
    '.oe-tw{overflow:auto;max-width:100%}.oe-tab{border-collapse:collapse;width:100%;font-size:14px}.oe-tab th,.oe-tab td{border:1px solid #ecd9c6;padding:4px;vertical-align:middle}.oe-tab th{background:#fff6ec}.oe-tab input[type=text]{width:100%;min-width:90px;min-height:36px;border:1px solid #e3d3c3;border-radius:6px;padding:4px 6px}.oe-tab select{min-height:36px;max-width:240px}',
    '.oe-sat{display:flex;gap:6px;margin:4px 0}.oe-sat input{flex:1;min-height:38px;border:1px solid #dcc9b6;border-radius:8px;padding:4px 8px}.oe-sil{min-width:40px}',
    '.oe-devam td,.oe-devam th{text-align:center;padding:2px;min-width:26px;font-size:12px}.oe-devam td.ad{text-align:left;min-width:150px;white-space:nowrap}.oe-devam th small{display:block;font-weight:400;color:#7a6c60}.oe-devam .hs{background:#efe9e2;color:#9b8f84}.oe-devam .rt{background:#fde3d6}.oe-devam .k-D{color:#2d7d46;font-weight:700}.oe-devam .k-R{background:#e5f0ff;font-weight:700}.oe-devam .k-I{background:#fff4cc;font-weight:700}.oe-devam .k-MZ{background:#f1e5ff;font-weight:700}.oe-devam .k-X{background:#ffd9d2;color:#a02a14;font-weight:700}.oe-devam .k-HS,.oe-devam .k-RT{background:#efe9e2;color:#aaa}.oe-devam .tp{background:#fffaf3;font-weight:600}',
    '.oe-tema{min-width:150px}',
    '.oe-doc{background:#fff;border:1px solid #e8d8c8;border-radius:12px;padding:18px;font-family:"Times New Roman",serif;color:#000;overflow:auto}.oe-doc h1{font-size:16px;text-align:center;margin:10px 0}.oe-doc h2{font-size:14px;margin:12px 0 4px}.oe-doc .c{text-align:center;margin:0}.oe-doc .b{font-weight:700}.oe-doc table{border-collapse:collapse;width:100%;margin:6px 0}.oe-doc .grid td,.oe-doc .grid th,.oe-doc .kv td,.oe-doc .kv th{border:1px solid #000;padding:3px 5px;text-align:left;vertical-align:top}.oe-doc .grid th{background:#ddd}.oe-doc .grid.small{font-size:11px}.oe-doc .kv th{width:32%;background:#f3f3f3}.oe-doc .note{font-style:italic;border-left:4px solid #000;padding-left:8px;font-size:12px}.oe-doc .sign{display:grid;grid-template-columns:repeat(3,1fr);gap:22px 12px;margin:18px 0;text-align:center;white-space:pre-line}.oe-doc .sign .line{display:block;border-bottom:1px dotted #000;height:32px;margin-bottom:4px}.oe-doc .onay{text-align:center;margin-top:22px}.oe-doc .tag{display:none}',
    '.oe-pb{border-top:2px dashed #e0c9b3;margin:18px 0}',
    '#oePrint{display:none}',
    '@media print{body.oe-printing>*:not(#oePrint){display:none!important}body.oe-printing #oePrint{display:block!important;border:0;padding:0;border-radius:0;overflow:visible}#oePrint .oe-pb{border:0;margin:0;page-break-after:always;break-after:page}#oePrint .grid.small{font-size:9.5px}#oePrint .grid.small td,#oePrint .grid.small th{padding:1px 4px}#oePrint h1{margin:4px 0}#oePrint .kv td,#oePrint .kv th{padding:2px 5px}#oePrint .sign{margin:8px 0;gap:10px}#oePrint .sign .line{height:22px}#oePrint p{margin:4px 0}#oePrint .note{margin:4px 0}#oePrint .sayi{width:100%}}',
    '@media (max-width:800px){.oe-iki{grid-template-columns:1fr}.oe-belgeler{position:static;max-height:none}.oe-doc{padding:10px}.oe-tab td[data-l]{min-width:120px}}'
  ].join('\n');
  document.head.appendChild(css);

  var MODUL = {
    oe_hizmetli: { baslik: 'Hizmetli ve Destek Personeli (devam, puantaj, çizelgeler)', ui: hizmetliUI, kat: 'Hizmetli ve Destek Personeli', app: ['myp'] },
    oe_sosyal: { baslik: 'Sosyal Etkinlikler Eylem Planı ve Kurul Evrakları (20 belge)', ui: sosyalUI, kat: 'Sosyal Etkinlik ve Kulüp', app: ['myp', 'oy'] },
    oe_proje: { baslik: '2026-2027 Okulda Uygulanan Projeler ve Proje Evrakları', ui: projeUI, kat: 'Projeler', app: ['myp', 'oy'] },
    oe_olcek: { baslik: 'TYMM Ders Ölçekleri (öğrenci başına, tek tıkla yazdır)', ui: olcekUI, kat: 'Ölçme ve Değerlendirme', app: ['oy'] }
  };
  var acikModul = null;
  function modulAc(id) {
    var m = MODUL[id]; if (!m) return;
    acikModul = id;
    try { if (typeof land === 'function') land(false); } catch (e) {}
    if (APP === 'oy') { try { cur = OY.get(id) || null; } catch (e) {} try { if (typeof cats === 'function') cats(); } catch (e) {} }
    var root = document.getElementById('work'); if (!root) return;
    root.innerHTML = '';
    var w = el('div', { class: 'oe-wrap' }); root.appendChild(w);
    durumEl = el('div', { class: 'oe-durum oe-gizli', role: 'status' });
    m.ui(w); w.insertBefore(durumEl, w.children[1] || null);
    try { root.scrollTop = 0; } catch (e) {}
  }
  seYenidenCizTam = function () { modulAc('oe_sosyal'); };
  if (APP === 'oy' && window.OY && Array.isArray(OY.T)) {
    Object.keys(MODUL).forEach(function (id) { var m = MODUL[id]; if (m.app.indexOf('oy') < 0) return; if (!OY.get(id)) OY.T.push({ id: id, kat: m.kat, baslik: m.baslik, kaynak: 'Okul ek modülü · kayıtlar yalnızca bu cihazda', alan: [], oeModul: true }); });
    if (typeof window.sel === 'function' && !window.sel.__oeEkler) {
      var eskiSel = window.sel;
      var yeni = function (k) { if (MODUL[k] && MODUL[k].app.indexOf('oy') >= 0) return modulAc(k); return eskiSel.apply(this, arguments); };
      yeni.__oeEkler = true; for (var pk in eskiSel) { try { yeni[pk] = eskiSel[pk]; } catch (e) {} }
      window.sel = yeni; try { sel = yeni; } catch (e) {}
    }
    try { if (typeof cats === 'function') cats(); } catch (e) {}
  }
  if (APP === 'myp' && typeof NAV !== 'undefined' && Array.isArray(NAV)) {
    function grupaEkle(grup, id, ad) {
      var g = NAV.filter(function (x) { return x[0] === grup; })[0];
      if (!g) { g = [grup, []]; NAV.push(g); }
      if (!g[1].some(function (m) { return m[0] === id; })) g[1].push([id, ad]);
    }
    grupaEkle('Eğitim-öğretim', 'oe_sosyal', 'Sosyal etkinlikler eylem planı');
    grupaEkle('Eğitim-öğretim', 'oe_proje', 'Okulda uygulanan projeler');
    grupaEkle('İdari ve mali', 'oe_hizmetli', 'Hizmetli ve destek personeli');
    if (typeof V === 'object' && V) { ['oe_sosyal', 'oe_proje', 'oe_hizmetli'].forEach(function (id) { V[id] = function () { modulAc(id); }; }); }
    try { if (typeof nav === 'function') nav(); } catch (e) {}
  }
  window.OE_EKLER = { version: '1.0.0', app: APP, ac: modulAc, olcekSayim: olcekSayim, _veri: function () { return D; }, _modul: MODUL };
})();
