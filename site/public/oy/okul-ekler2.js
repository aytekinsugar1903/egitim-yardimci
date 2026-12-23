/* Evrak Asistanı · Okul ek modülleri 2 (okul güvenliği ekleri, kantin, servis ihalesi, onur kurulu, soruşturma,
   disiplin ekleri, aylık yönetim akışı, öğrenci işleri ve personel ekleri, norm kadro, kar tatili telafisi,
   okul İSG dosyası; Öğretmen Yardımcısı için oturma planı, sınav kelebek sistemi, ders kesim raporu, egzersiz evrakları).
   Yayıncı: Eyüp ŞEKER. Metinler özgün taslaktır. Tüm kayıtlar yalnızca bu cihazda (localStorage) kalır;
   sunucuya veya yapay zekâya gönderilmez. Formlarda T.C. kimlik numarası alanı yoktur (KVKK). */
(function () {
  'use strict';
  if (window.OE_EKLER2) return;
  var APP = (typeof MD !== 'undefined' && typeof NAV !== 'undefined') ? 'myp' : 'oy';
  if (window.OY_PAKET) return; /* rehberlik paketlerinde yüklenmez */
  var KEY = 'ea_okul_ekler2_v1_' + APP;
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
     OKUL EKLER 2 · ortak form motoru
     ===================================================================== */
  function kopya(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function secenekler(a) { return typeof a[3] === 'function' ? a[3]() : a[3]; }
  function ilkDeger(o) { return o && o.length ? (Array.isArray(o[0]) ? o[0][0] : o[0]) : ''; }
  function deger(id, alanlar) {
    D.v = D.v || {}; var v = D.v[id] || (D.v[id] = {});
    alanlar.forEach(function (a) {
      if (v[a[0]] !== undefined) return;
      var d = a[4]; if (typeof d === 'function') d = d();
      if (d === undefined) d = a[2] === 'num' ? ((a[3] && a[3].min) || 0) : (a[2] === 'rows' || a[2] === 'liste') ? [] : a[2] === 'chk' ? false : a[2] === 'sel' ? ilkDeger(secenekler(a)) : '';
      v[a[0]] = kopya(d);
    });
    return v;
  }
  function tumAlan(def) { return (def.alanlar || []).concat(def.ek || []); }
  function n0(x) { var n = parseFloat(String(x == null ? '' : x).replace(',', '.')); return isNaN(n) ? 0 : n; }
  function tl(x) { return n0(x).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL'; }
  function sayiAlan(val, o, fn) {
    o = o || {}; var st = o.step || 1, mn = o.min == null ? 0 : o.min, mx = o.max == null ? 1e9 : o.max;
    var e = el('input', { type: 'number', value: val == null ? '' : val, step: String(st), min: String(mn), class: 'oe2-num', 'aria-label': o.ad || 'Sayı' });
    function set(n) { n = Math.round(Math.max(mn, Math.min(mx, n)) * 100) / 100; e.value = n; fn(n, false); }
    e.addEventListener('input', function () { var n = parseFloat(String(e.value).replace(',', '.')); if (!isNaN(n)) fn(n, true); });
    return el('span', { class: 'oe-step oe2-say' }, [btn('−', function () { set(n0(e.value) - st); }, 'sec', 'Azalt'), e, btn('+', function () { set(n0(e.value) + st); }, 'sec', 'Artır')]);
  }
  function satirlar(dizi, cols, deg) {
    var kutu = el('div', { class: 'oe-satirlar' });
    function yeni() { var r = {}; cols.forEach(function (c) { r[c[0]] = c[2] === 'num' ? ((c[3] && c[3].v) != null ? c[3].v : ((c[3] && c[3].min) || 0)) : c[2] === 'sel' ? ilkDeger(c[3]) : c[2] === 'chk' ? false : ''; }); return r; }
    function ciz() {
      kutu.innerHTML = '';
      var tb = el('table', { class: 'oe-tab' });
      tb.appendChild(el('thead', {}, [el('tr', {}, [el('th', { text: '#' })].concat(cols.map(function (c) { return el('th', { text: c[1] }); })).concat([el('th', { text: '' })]))]));
      var g = el('tbody', {});
      dizi.forEach(function (r, i) {
        var t = el('tr', {}, [el('td', { text: String(i + 1) })]);
        cols.forEach(function (c) {
          var k = c[0], x;
          if (c[2] === 'num') x = sayiAlan(r[k], c[3], function (n, h) { r[k] = n; save(); deg(h); });
          else if (c[2] === 'sel') x = selBox(c[3], r[k], function (v) { r[k] = v; save(); deg(); });
          else if (c[2] === 'chk') { x = el('input', { type: 'checkbox', checked: !!r[k], 'aria-label': c[1] }); (function (x) { x.addEventListener('change', function () { r[k] = x.checked; save(); deg(); }); })(x); }
          else x = inp(r[k], function (v) { r[k] = v; save(); deg(true); }, c[3] || '');
          t.appendChild(el('td', { 'data-l': c[1] }, [x]));
        });
        t.appendChild(el('td', {}, [btn('−', function () { dizi.splice(i, 1); save(); ciz(); deg(); }, 'sec oe-sil', 'Satırı sil')]));
        g.appendChild(t);
      });
      tb.appendChild(g); kutu.appendChild(el('div', { class: 'oe-tw' }, [tb]));
      kutu.appendChild(btn('+ Satır ekle', function () { dizi.push(yeni()); save(); ciz(); deg(); }, 'sec'));
    }
    ciz(); return kutu;
  }
  function kutuAlan(t, c, wide) { return el('div', { class: 'oe-lab' + (wide ? ' wide' : '') }, [el('span', { class: 'oe2-et', text: t }), c]); }
  function alanKontrol(a, v, deg) {
    var k = a[0], t = a[2];
    if (t === 'txt' || t === 'date') return inp(v[k], function (x) { v[k] = x; save(); deg(true); }, a[3] || (t === 'date' ? 'gg.aa.yyyy' : ''));
    if (t === 'area') { var ta = el('textarea', { rows: '3', placeholder: a[3] || '' }); ta.value = v[k] || ''; ta.addEventListener('input', function () { v[k] = ta.value; save(); deg(true); }); return ta; }
    if (t === 'sel') return selBox(secenekler(a), v[k], function (x) { v[k] = x; save(); deg(); });
    if (t === 'num') return sayiAlan(v[k], a[3], function (n, h) { v[k] = n; save(); deg(h); });
    if (t === 'chk') { var c = el('input', { type: 'checkbox', checked: !!v[k], 'aria-label': a[1] }); c.addEventListener('change', function () { v[k] = c.checked; save(); deg(); }); return c; }
    if (t === 'rows') return satirlar(v[k], a[3], deg);
    if (t === 'liste') return metinListesi(v[k], a[3] || 'Madde', deg);
    return el('span', {});
  }
  function formAlan(def) {
    return function ciz(ayar, yenile) {
      var v = deger(def.id, tumAlan(def));
      var deg = gecikmeli(yenile);
      var f = el('div', { class: 'oe-form' });
      (def.alanlar || []).forEach(function (a) { f.appendChild(kutuAlan(a[1], alanKontrol(a, v, deg), /^(area|rows|liste)$/.test(a[2]))); });
      ayar.appendChild(f);
      if (def.ek && def.ek.length) {
        var f2 = el('div', { class: 'oe-form' });
        def.ek.forEach(function (a) { f2.appendChild(kutuAlan(a[1], alanKontrol(a, v, deg), /^(area|rows|liste)$/.test(a[2]))); });
        ayar.appendChild(bolum('Ayrıntılı alanlar (isteğe bağlı)', false, f2, 'e2_' + def.id));
      }
      ayar.appendChild(el('div', { class: 'oe-bar' }, [btn('Bu belgedeki girişleri sıfırla', function () { if (!confirm('Bu belgede yazdıklarınız silinip örnek değerlere dönülsün mü?')) return; delete D.v[def.id]; save(); ayar.innerHTML = ''; ciz(ayar, yenile); yenile(); }, 'sec')]));
    };
  }
  function tabloBl(b) { var a = []; (b || []).forEach(function (x) { if (x.t === 'table') a.push(x); }); return a; }
  function liste(defs) {
    return defs.map(function (d) {
      return { id: d.id, ad: d.ad, acik: d.acik, alan: tumAlan(d).length ? formAlan(d) : null, yap: function () {
        var v = deger(d.id, tumAlan(d)); var r = d.yap(v);
        if (Array.isArray(r)) r = { bl: r };
        r.ad = r.ad || d.ad; if (d.yatay) r.yatay = true;
        if (!r.excel) { var tb = tabloBl(r.sayfalar ? [].concat.apply([], r.sayfalar) : r.bl); if (tb.length) r.excel = function () { return tb.map(function (b, i) { return { ad: b.ad || ('Tablo ' + (i + 1)), aoa: [b.head].concat(b.rows) }; }); }; }
        return r;
      } };
    });
  }
  function modulUI(baslik, aciklama, adimlar, defs, anahtar, ekNot) {
    return function (w) {
      w.appendChild(el('div', { class: 'oe-hero' }, [el('h2', { text: baslik }), el('p', { text: aciklama }),
        el('p', { class: 'b', text: 'Yapmanız gerekenler:' }),
        el('ol', { class: 'oe-adim' }, adimlar.map(function (a) { return el('li', { text: a }); })),
        el('p', { class: 'oe-muted', text: (ekNot ? ekNot + ' ' : '') + 'Kayıtlar yalnızca bu cihazda saklanır, hiçbir yere gönderilmez. Okul ve müdür adı okul profilinden gelir.' })]));
      belgeListesi(w, liste(defs), anahtar);
    };
  }
  /* ---------- belge parçaları ---------- */
  function resmi() { var p = prof(); if (window.OY && typeof OY.resmiUst === 'function') return OY.resmiUst(p).slice(); return [{ t: 'center', x: 'T.C.' }, { t: 'center', x: tr((p.ilce || '……') + ' KAYMAKAMLIĞI') }, { t: 'center', x: tr(p.okul || '…… MÜDÜRLÜĞÜ') }]; }
  function imzaSag(ad) { return { t: 'onay', x: '', tarih: '', ad: ad || (prof().mudur || '……………………'), unvan: arguments[1] == null ? 'Okul Müdürü' : arguments[1] }; }
  function yazi(o) {
    var b = resmi();
    b.push({ t: 'sayi', sayi: o.sayi || '……………', tarih: o.tarih || bugun(), konu: o.konu || '' });
    if (o.muhatap) b.push({ t: 'center', x: tr(o.muhatap) });
    var il = (o.ilgi || []).filter(Boolean);
    il.forEach(function (x, i) { b.push({ t: 'p', x: (i ? '          ' : 'İlgi : ') + (il.length > 1 ? String.fromCharCode(97 + i) + ') ' : '') + x }); });
    (o.govde || []).forEach(function (x) { if (x) b.push(typeof x === 'string' ? { t: 'p', x: x } : x); });
    b.push(imzaSag(o.imzaAd, o.imzaUnvan));
    var ek = (o.ekler || []).filter(Boolean);
    if (ek.length) { b.push({ t: 'p', x: 'Ekler:' }); b.push({ t: 'ol', items: ek }); }
    if (o.dagitim && o.dagitim.length) b.push({ t: 'p', x: 'Dağıtım: ' + o.dagitim.join(', ') });
    return b;
  }
  function tutanak(baslik, kv, govde, imzalar, yil) {
    var b = ust(baslik, yil);
    if (kv && kv.length) b.push({ t: 'kv', rows: kv.filter(function (r) { return r; }) });
    (govde || []).forEach(function (x) { if (x) b.push(typeof x === 'string' ? { t: 'p', x: x } : x); });
    if (imzalar && imzalar.length) b.push({ t: 'sign', names: imzalar });
    return b;
  }
  function tablo(head, rows, o) { o = o || {}; var r = rows && rows.length ? rows : [head.map(function () { return ''; })]; return { t: 'table', head: head, rows: r, small: !!o.small, ad: o.ad }; }
  function uyeAdlari(rows, varsayilan) { var a = (rows || []).filter(function (r) { return r.ad || r.gorev; }).map(function (r) { return (r.ad || '……………………') + '\n' + (r.gorev || ''); }); return a.length ? a : (varsayilan || ['Üye', 'Üye', 'Üye']); }
  function satirBl(rows, keys) { return (rows || []).map(function (r, i) { return [String(i + 1)].concat(keys.map(function (k) { var v = r[k]; return v === true ? '✓' : v === false ? '' : String(v == null ? '' : v); })); }); }
  function egitimYili() { var d = new Date(), y = d.getFullYear(); return d.getMonth() >= 7 ? y + '-' + (y + 1) : (y - 1) + '-' + y; }
  function ekipVar(rows) { return function () { return kopya(rows); }; }
  var UYE3 = [['ad', 'Adı soyadı'], ['gorev', 'Görevi / unvanı']];
  function uyeler(rol) { return function () { return (rol || ['Müdür yardımcısı', 'Öğretmen', 'Öğretmen']).map(function (g) { return { ad: '', gorev: g }; }); }; }
  function ogrListesi(elle, sube) {
    var L = [];
    try { if (window.EA_LISTE) L = (EA_LISTE.oku().ogrenci || []).map(function (x) { return { no: String(x.no || ''), ad: x.ad || [x.adi, x.soy].filter(Boolean).join(' '), sinif: x.sinif || '' }; }).filter(function (x) { return x.ad; }); } catch (e) {}
    String(elle || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) {
      var m = x.match(/^(\S+\/\S+|\d+\s*[\/\-]\s*[A-ZÇĞİÖŞÜa-zçğıöşü])\s+(\d+)[\s.\-)]+(.+)$/);
      if (m) { L.push({ sinif: m[1].replace(/\s+/g, '').replace('-', '/').toLocaleUpperCase('tr-TR'), no: m[2], ad: m[3] }); return; }
      var m2 = x.match(/^(\d+)[\s.\-)]+(.+)$/);
      L.push(m2 ? { no: m2[1], ad: m2[2], sinif: 'Elle' } : { no: '', ad: x, sinif: 'Elle' });
    });
    if (sube && sube !== '__hepsi') L = L.filter(function (o) { return (o.sinif || '—') === sube; });
    return L;
  }
  function subeSecenek(elle) { return function () { var s = []; ogrListesi(D.v && D.v[elle] ? D.v[elle].elle : '').forEach(function (o) { if (s.indexOf(o.sinif || '—') < 0) s.push(o.sinif || '—'); }); s.sort(function (a, b) { return a.localeCompare(b, 'tr', { numeric: true }); }); return [['__hepsi', 'Tüm liste']].concat(s.map(function (x) { return [x, x]; })); }; }
  function rastgele(tohum) { var a = (tohum >>> 0) || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function karistir(dizi, tohum) { var r = rastgele(tohum), a = dizi.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function noSira(a, b) { return (parseInt(a.no, 10) || 0) - (parseInt(b.no, 10) || 0) || String(a.ad).localeCompare(String(b.ad), 'tr'); }
  function kisaAd(o) { if (!o) return ''; var p = String(o.ad || '').trim().split(/\s+/); var s = p.length > 1 ? p.slice(0, -1).join(' ') + ' ' + p[p.length - 1].charAt(0) + '.' : p[0] || ''; return (o.no ? o.no + ' ' : '') + s; }
  function tarihEkleAy(t, ay) { var m = String(t || '').match(/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})$/); if (!m) return '—'; var d = new Date(+m[3], +m[2] - 1 + ay, +m[1]); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }

  /* =====================================================================
     MYP 1) OKUL GÜVENLİĞİ 2026 EK BELGELERİ
     ===================================================================== */
  var EH = ['Evet', 'Hayır'];
  var GUV = [
    { id: 'g_erken', ad: 'Öğrenci erken çıkış ve teslim formu', acik: 'Ders saati bitmeden okuldan ayrılan öğrencinin kime, ne zaman ve hangi gerekçeyle teslim edildiğini kayda geçirir.',
      alanlar: [['ogr', 'Öğrencinin adı soyadı', 'txt', 'Ad Soyad'], ['sinif', 'Sınıfı / numarası', 'txt', '9/A - 101'], ['tarih', 'Tarih', 'date', '', bugun], ['saat', 'Çıkış saati', 'txt', '10.40'],
        ['neden', 'Çıkış gerekçesi', 'sel', ['Sağlık durumu', 'Velinin yazılı / sözlü talebi', 'Resmî işlem (hastane, nüfus vb.)', 'Okul adına görev', 'Diğer']], ['aciklama', 'Açıklama', 'area', 'Kısa açıklama'],
        ['teslim', 'Teslim alan kişi', 'txt', 'Ad Soyad'], ['yakin', 'Öğrenciye yakınlığı', 'sel', ['Annesi', 'Babası', 'Vasisi', 'Velinin yazılı izin verdiği kişi', 'Okul personeli (sağlık kuruluşuna götüren)']],
        ['kimlik', 'Teslim alanın kimliği görülerek kayıtlı veli bilgileriyle karşılaştırıldı mı?', 'sel', EH], ['veliAr', 'Veli telefonla arandı mı?', 'sel', EH]],
      yap: function (v) { return tutanak('ÖĞRENCİ ERKEN ÇIKIŞ VE TESLİM FORMU', [['Öğrenci', v.ogr || '……………………'], ['Sınıf / no', v.sinif], ['Tarih / saat', v.tarih + ' ' + (v.saat || '')], ['Gerekçe', v.neden], ['Açıklama', v.aciklama || '—'], ['Teslim alan', (v.teslim || '……………………') + ' (' + v.yakin + ')'], ['Kimlik kontrolü', v.kimlik], ['Veli arandı', v.veliAr]],
        ['Yukarıda bilgileri yazılı öğrenci, belirtilen gün ve saatte okul yönetiminin bilgisi dahilinde teslim alan kişiye teslim edilmiştir. Öğrencinin bu saatten sonraki derslerdeki devamsızlığı e-Okul\'a işlenecektir.', { t: 'note', x: 'Velinin kayıtlı olmadığı kişilere teslim, velinin yazılı izni olmadan yapılmaz. Formda T.C. kimlik numarası yazılmaz.' }],
        ['Teslim alan\n' + (v.teslim || ''), 'Nöbetçi öğretmen / görevli', myImza()]); } },
    { id: 'g_aramaKarar', ad: 'Okulda arama kararı', acik: 'Okul güvenliğini tehlikeye atan bir duyum veya olay üzerine eşya ve alan kontrolü için alınan yönetim kararı.',
      alanlar: [['tarih', 'Karar tarihi', 'date', '', bugun], ['saat', 'Saat', 'txt', '11.00'], ['yer', 'Kontrol yapılacak yer', 'sel', ['Belirli bir sınıf', 'Öğrenci dolapları', 'Ortak kullanım alanları', 'Okul bahçesi ve çevresi', 'Okulun tamamı']], ['yerAc', 'Yer açıklaması', 'txt', 'Örn. 10/B sınıfı'],
        ['gerekce', 'Gerekçe', 'area', 'Kararı gerektiren durum (duyum, ihbar, olay)'], ['ekip', 'Kontrolü yapacak ekip', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Rehber öğretmen', 'Nöbetçi öğretmen'])],
        ['kolluk', 'Kolluk birimi', 'sel', ['Bilgilendirildi', 'Gerek görülmedi', 'Olay yerine çağrıldı']]],
      yap: function (v) { return tutanak('OKULDA ARAMA (KONTROL) KARARI', [['Karar tarihi / saati', v.tarih + ' ' + v.saat], ['Kontrol yapılacak yer', v.yer + (v.yerAc ? ' · ' + v.yerAc : '')], ['Kolluk birimi', v.kolluk]],
        [{ t: 'h2', x: 'Gerekçe' }, v.gerekce || '……………………………………………………', { t: 'h2', x: 'Kontrolü yapacak ekip' }, tablo(['S.No', 'Adı soyadı', 'Görevi'], satirBl(v.ekip, ['ad', 'gorev'])),
          'Kontrol en az iki görevli tarafından, öğrencinin onurunu zedelemeyecek biçimde ve mümkünse öğrencinin kendisi ile velisinin huzurunda yapılır. Sonuç arama tutanağı ile kayda geçirilir.',
          { t: 'note', x: 'Okul personeli kişinin üstünü aramaz; üst araması gerektiren durumlarda kolluk birimine haber verilir. Bu karar yalnızca eşya ve alan kontrolü içindir.' }, onay(v.tarih)], null); } },
    { id: 'g_aramaTut', ad: 'Arama (kontrol) tutanağı', acik: 'Arama kararı üzerine yapılan kontrolün sonucunu ve bulunan malzemeleri yazar.',
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['saat', 'Başlama-bitiş saati', 'txt', '11.10-11.35'], ['yer', 'Kontrol edilen yer', 'txt', '10/B sınıfı ve dolaplar'], ['hazir', 'Hazır bulunanlar', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Rehber öğretmen', 'Nöbetçi öğretmen'])],
        ['bulunan', 'Bulunan malzemeler', 'rows', [['ne', 'Malzeme'], ['adet', 'Adet', 'num', { min: 0, v: 1 }], ['kimde', 'Nerede / kimin eşyasında'], ['teslim', 'Kime teslim edildi']], []], ['sonuc', 'Sonuç ve yapılan işlem', 'area', 'Örn. Malzeme veliye teslim edildi, rehberlik servisine yönlendirildi.']],
      yap: function (v) { return tutanak('ARAMA (KONTROL) TUTANAĞI', [['Tarih / saat', v.tarih + ' · ' + v.saat], ['Kontrol edilen yer', v.yer]],
        ['Okul müdürlüğünün ' + v.tarih + ' tarihli kararı üzerine aşağıda adı yazılı görevliler tarafından yapılan kontrolde şu sonuçlar tespit edilmiştir.', { t: 'h2', x: 'Bulunan malzemeler' },
          tablo(['S.No', 'Malzeme', 'Adet', 'Nerede / kimin eşyasında', 'Teslim edilen'], (v.bulunan || []).length ? satirBl(v.bulunan, ['ne', 'adet', 'kimde', 'teslim']) : [['—', 'Kontrolde herhangi bir malzemeye rastlanmadı.', '', '', '']]),
          { t: 'h2', x: 'Sonuç' }, v.sonuc || '……………………………………', 'İş bu tutanak birlikte düzenlenerek imza altına alınmıştır.'], uyeAdlari(v.hazir)); } },
    { id: 'g_kamIncele', ad: 'Kamera kayıtlarını inceleme ve teslim tutanağı', acik: 'Kayıtların kim tarafından, hangi talep üzerine izlendiğini ve kopya verilip verilmediğini kayda geçirir.',
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['talep', 'Talep eden', 'txt', 'Örn. İlçe Emniyet Müdürlüğü / okul yönetimi'], ['talepYazi', 'Talep yazısının tarih ve sayısı', 'txt', ''], ['kamera', 'Kamera no / konumu', 'txt', 'K3 · Ana giriş'],
        ['aralik', 'İncelenen kayıt aralığı', 'txt', '12.12.2026 08.00-09.00'], ['islem', 'Yapılan işlem', 'sel', ['Yalnızca izlendi, kopya verilmedi', 'Dijital kopya teslim edildi', 'Kayıt bulunamadı / silinmişti']], ['ortam', 'Kopyanın verildiği ortam', 'sel', ['—', 'USB bellek', 'DVD', 'Resmî yazı ekinde güvenli aktarım']],
        ['teslimAlan', 'Teslim alan (ad, unvan)', 'txt', ''], ['hazir', 'İncelemede hazır bulunanlar', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Kamera sistemi sorumlusu'])], ['tespit', 'Tespitler', 'area', 'Kayıtta görülenlerin kısa özeti']],
      yap: function (v) { return tutanak('KAMERA KAYITLARINI İNCELEME VE TESLİM TUTANAĞI', [['Tarih', v.tarih], ['Talep eden', v.talep], ['Talep yazısı', v.talepYazi || '—'], ['Kamera', v.kamera], ['Kayıt aralığı', v.aralik], ['Yapılan işlem', v.islem], ['Ortam', v.ortam], ['Teslim alan', v.teslimAlan || '—']],
        [{ t: 'h2', x: 'Tespitler' }, v.tespit || '……………………………………', { t: 'note', x: 'Görüntüler kişisel veri niteliğindedir; yalnızca yetkili makamın yazılı talebi veya okul yönetiminin görevlendirmesiyle izlenir, kopya yalnızca yetkili makama verilir.' }],
        uyeAdlari(v.hazir).concat(v.teslimAlan ? ['Teslim alan\n' + v.teslimAlan] : [])); } },
    { id: 'g_kamKontrol', ad: 'Kamera sistemi kontrol tutanağı', acik: 'Kameraların ve kayıt cihazının çalışıp çalışmadığını dönemsel olarak kontrol eder.',
      alanlar: [['tarih', 'Kontrol tarihi', 'date', '', bugun], ['gun', 'Kayıt cihazındaki geriye dönük kayıt süresi (gün)', 'num', { min: 0, max: 365 }, 30], ['saatDogru', 'Cihaz saati doğru mu?', 'sel', EH],
        ['kameralar', 'Kameralar', 'rows', [['no', 'No'], ['konum', 'Konum'], ['calisma', 'Çalışıyor', 'sel', EH], ['net', 'Görüntü net', 'sel', EH], ['not', 'Açıklama']], function () { return ['Ana giriş', 'Bahçe kapısı', 'Koridor zemin kat', 'Kantin önü'].map(function (k, i) { return { no: 'K' + (i + 1), konum: k, calisma: 'Evet', net: 'Evet', not: '' }; }); }],
        ['kontrol', 'Kontrol edenler', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Teknik personel'])]],
      yap: function (v) { var bozuk = (v.kameralar || []).filter(function (k) { return k.calisma === 'Hayır' || k.net === 'Hayır'; }).length; return tutanak('KAMERA SİSTEMİ KONTROL TUTANAĞI', [['Kontrol tarihi', v.tarih], ['Kayıt süresi', v.gun + ' gün'], ['Cihaz saati doğru', v.saatDogru], ['Kamera sayısı', String((v.kameralar || []).length)], ['Arızalı / net olmayan', String(bozuk)]],
        [tablo(['No', 'Kod', 'Konum', 'Çalışıyor', 'Görüntü net', 'Açıklama'], satirBl(v.kameralar, ['no', 'konum', 'calisma', 'net', 'not'])), bozuk ? 'Arızalı veya görüntüsü net olmayan kameraların onarımı için gerekli işlemlerin başlatılmasına karar verilmiştir.' : 'Kontrol edilen kameraların tamamının çalıştığı görülmüştür.'], uyeAdlari(v.kontrol)); } },
    { id: 'g_kgys', ad: 'KGYS tanımlama yazısı', acik: 'Okul kameralarının Kent Güvenlik Yönetim Sistemine tanımlanması için kolluk birimine yazılan üst yazı.',
      alanlar: [['muhatap', 'Muhatap', 'txt', '', function () { return (prof().ilce || '……') + ' İlçe Emniyet Müdürlüğüne'; }], ['sayi', 'Sayı', 'txt', ''], ['ilgi', 'İlgi', 'txt', 'Varsa ilgili yazı'], ['kamSay', 'Okul dışını gören kamera sayısı', 'num', { min: 0, max: 200 }, 4],
        ['cihaz', 'Kayıt cihazı marka / model', 'txt', ''], ['irtibat', 'Okuldaki irtibat kişisi ve telefonu', 'txt', ''], ['konum', 'Kameraların gördüğü alanlar', 'area', 'Ana giriş, servis bekleme alanı, okul önü cadde']],
      yap: function (v) { return yazi({ sayi: v.sayi, konu: 'Kamera sisteminin KGYS\'ye tanımlanması', muhatap: v.muhatap, ilgi: [v.ilgi],
        govde: ['Okulumuzun giriş, servis bekleme alanı ve çevresini gören ' + v.kamSay + ' adet kameranın, öğrenci güvenliğinin artırılması amacıyla Kent Güvenlik Yönetim Sistemine (KGYS) tanımlanması planlanmaktadır.', 'Kameraların gördüğü alanlar: ' + (v.konum || '……') + '. Kayıt cihazı: ' + (v.cihaz || '……') + '.', 'Teknik bağlantının yapılabilmesi için birimlerinizce gerekli incelemenin yapılması ve tanımlama için izlenecek yolun okulumuza bildirilmesi hususunda gereğini arz ederim. İrtibat: ' + (v.irtibat || '……') + '.'] }); } },
    { id: 'g_kolluk', ad: 'Personel bilgilerinin kolluğa bildirimi', acik: 'Okulda görev yapan veya işe yeni başlayan personelin güvenlik birimine bildirilmesi için üst yazı ve liste.',
      alanlar: [['muhatap', 'Muhatap', 'txt', '', function () { return (prof().ilce || '……') + ' İlçe Emniyet Müdürlüğüne'; }], ['sayi', 'Sayı', 'txt', ''], ['ilgi', 'İlgi', 'txt', ''],
        ['personel', 'Bildirilecek personel', 'rows', [['ad', 'Adı soyadı'], ['gorev', 'Görevi'], ['statu', 'Statüsü', 'sel', ['Kadrolu', 'Sözleşmeli', 'Ücretli öğretmen', 'TYP / İUP', 'Kantin çalışanı', 'Servis şoförü / rehber', 'Diğer']], ['bas', 'Başlama tarihi']], function () { return [{ ad: '', gorev: 'Hizmetli', statu: 'TYP / İUP', bas: bugun() }]; }]],
      yap: function (v) { return yazi({ sayi: v.sayi, konu: 'Personel bilgilerinin bildirilmesi', muhatap: v.muhatap, ilgi: [v.ilgi],
        govde: ['Okulumuzda görev yapan ve aşağıda listesi bulunan personelin bilgileri, okul güvenliği kapsamında bilgilerinize sunulmuştur.', tablo(['S.No', 'Adı soyadı', 'Görevi', 'Statüsü', 'Başlama'], satirBl(v.personel, ['ad', 'gorev', 'statu', 'bas'])), 'Bilgilerinize arz ederim.', { t: 'note', x: 'Kimlik numarası gibi bilgiler bu listeye yazılmaz; gerekirse DYS/EBYS üzerinden ayrıca ve güvenli biçimde iletilir.' }] }); } },
    { id: 'g_adliSicil', ad: 'Adli sicil kontrol çizelgesi', acik: 'Okulda çalışan personelin adli sicil kaydı belgesinin alınıp alınmadığını izler.', yatay: true,
      alanlar: [['donem', 'Dönem', 'txt', '', egitimYili], ['kisiler', 'Personel', 'rows', [['ad', 'Adı soyadı'], ['gorev', 'Görevi / statüsü'], ['tarih', 'Belge tarihi'], ['kontrol', 'Kontrol eden'], ['sonuc', 'Sonuç', 'sel', ['Uygun', 'Takipte', 'Belge bekleniyor']], ['sonraki', 'Sonraki kontrol']], function () { return [{ ad: '', gorev: 'Kantin çalışanı', tarih: '', kontrol: '', sonuc: 'Belge bekleniyor', sonraki: '' }, { ad: '', gorev: 'Servis şoförü', tarih: '', kontrol: '', sonuc: 'Belge bekleniyor', sonraki: '' }]; }]],
      yap: function (v) { return tutanak('ADLİ SİCİL KONTROL ÇİZELGESİ', [['Kurum', okulAd()], ['Dönem', v.donem]], [tablo(['S.No', 'Adı soyadı', 'Görevi / statüsü', 'Belge tarihi', 'Kontrol eden', 'Sonuç', 'Sonraki kontrol'], satirBl(v.kisiler, ['ad', 'gorev', 'tarih', 'kontrol', 'sonuc', 'sonraki'])), { t: 'note', x: 'Belgenin kendisi kişisel dosyada saklanır; bu çizelgede yalnızca kontrol bilgisi tutulur.' }], [myImza(), mudurImza()]); } },
    { id: 'g_kapi', ad: 'Giriş-çıkış kapısı ve araç kontrol kaydı', acik: 'Okul bahçesine giren araçların kaydı. Ziyaretçi kayıt defterinden ayrıdır, araç ve kapı kontrolüne odaklanır.', yatay: true,
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['kapi', 'Kapı', 'txt', 'Bahçe araç kapısı'], ['kayit', 'Araç kayıtları', 'rows', [['giris', 'Giriş saati'], ['cikis', 'Çıkış saati'], ['plaka', 'Plaka'], ['firma', 'Araç / firma'], ['neden', 'Geliş nedeni'], ['surucu', 'Sürücü'], ['gorevli', 'Kontrol eden']], function () { return [{ giris: '08.10', cikis: '08.40', plaka: '', firma: 'Gıda tedarik', neden: 'Kantin malzemesi', surucu: '', gorevli: '' }]; }], ['bosSatir', 'Elle doldurmak için boş satır', 'num', { min: 0, max: 40 }, 8]],
      yap: function (v) { var r = satirBl(v.kayit, ['giris', 'cikis', 'plaka', 'firma', 'neden', 'surucu', 'gorevli']); for (var i = 0; i < v.bosSatir; i++) r.push([String(r.length + 1), '', '', '', '', '', '', '', '']); r.forEach(function (x) { x.push(''); }); return tutanak('GİRİŞ-ÇIKIŞ KAPISI VE ARAÇ KONTROL KAYDI', [['Tarih', v.tarih], ['Kapı', v.kapi]], [tablo(['No', 'Giriş', 'Çıkış', 'Plaka', 'Araç / firma', 'Geliş nedeni', 'Sürücü', 'Kontrol eden', 'İmza'], r, { small: true }), { t: 'note', x: 'Öğrencilerin giriş-çıkış saatlerinde bahçeye araç alınmaz. Acil durum araçları kayıt beklenmeden içeri alınır, kayıt sonradan yapılır.' }], [myImza()]); } },
    { id: 'g_servisTakip', ad: 'Servis şoförü ve rehber personel takip çizelgesi', acik: 'Servis araçlarında görevli şoför ve rehber personelin belgelerinin kontrolünü izler.', yatay: true,
      alanlar: [['donem', 'Dönem', 'txt', '', egitimYili], ['servis', 'Servisler', 'rows', [['guz', 'Güzergâh'], ['plaka', 'Plaka'], ['sofor', 'Şoför'], ['rehber', 'Rehber personel'], ['belge', 'Belgeler tam', 'sel', ['Evet', 'Eksik var']], ['eksik', 'Eksik belge'], ['tarih', 'Son kontrol']], function () { return [{ guz: 'Merkez - Okul', plaka: '', sofor: '', rehber: '', belge: 'Evet', eksik: '', tarih: bugun() }]; }]],
      yap: function (v) { return tutanak('SERVİS ŞOFÖRÜ VE REHBER PERSONEL TAKİP ÇİZELGESİ', [['Kurum', okulAd()], ['Dönem', v.donem]], [tablo(['S.No', 'Güzergâh', 'Plaka', 'Şoför', 'Rehber personel', 'Belgeler tam', 'Eksik belge', 'Son kontrol'], satirBl(v.servis, ['guz', 'plaka', 'sofor', 'rehber', 'belge', 'eksik', 'tarih']), { small: true }), 'Kontrol edilen belgeler: sürücü belgesi ve mesleki yeterlilik, psikoteknik değerlendirme, adli sicil kaydı, araç muayene ve sigorta belgeleri, rehber personelin görevlendirme yazısı.'], [myImza(), mudurImza()]); } },
    { id: 'g_trafik', ad: 'Servis bekleme alanı ve okul önü trafik tespit tutanağı', acik: 'Okul önündeki trafik güvenliği eksiklerini tespit eder; gerekirse belediyeye yazılacak yazıya dayanak olur.',
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['saat', 'Saat', 'txt', '08.00-08.30'], ['maddeler', 'Kontrol maddeleri', 'rows', [['m', 'Madde'], ['d', 'Durum', 'sel', ['Uygun', 'Uygun değil', 'Yok']], ['a', 'Açıklama']], function () { return ['Okul önünde yaya geçidi', 'Hız kesici / kasis', 'Okul bölgesi uyarı levhası', 'Servis yanaşma ve bekleme noktası', 'Bekleme alanının araç yolundan ayrılması', 'Kaldırım ve korkuluk', 'Aydınlatma', 'Okul geçidi görevlisi'].map(function (m) { return { m: m, d: 'Uygun', a: '' }; }); }],
        ['oneri', 'Öneriler', 'area', 'Yapılması gerekenler'], ['ekip', 'Tespit ekibi', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Okul güvenliği sorumlusu', 'Nöbetçi öğretmen'])]],
      yap: function (v) { return tutanak('SERVİS BEKLEME ALANI VE OKUL ÖNÜ TRAFİK TESPİT TUTANAĞI', [['Tarih / saat', v.tarih + ' · ' + v.saat]], [tablo(['S.No', 'Kontrol maddesi', 'Durum', 'Açıklama'], satirBl(v.maddeler, ['m', 'd', 'a'])), { t: 'h2', x: 'Öneriler' }, v.oneri || '……………………………………'], uyeAdlari(v.ekip)); } },
    { id: 'g_toplanti', ad: 'Aylık güvenlik ekibi toplantı tutanağı', acik: 'Okul güvenliği ekibinin aylık toplantısının gündemi ve kararları.',
      alanlar: [['ay', 'Ay', 'sel', ymSecenek, ymNow], ['no', 'Toplantı no', 'num', { min: 1, max: 20 }, 1], ['tarih', 'Tarih', 'date', '', bugun], ['yer', 'Yer', 'txt', 'Müdür odası'],
        ['katilan', 'Katılanlar', 'rows', UYE3, uyeler(['Okul müdürü', 'Müdür yardımcısı', 'Rehber öğretmen', 'Öğretmen', 'Okul aile birliği temsilcisi'])],
        ['gundem', 'Gündem', 'liste', 'Gündem maddesi', ['Açılış ve önceki ay kararlarının gözden geçirilmesi', 'Giriş-çıkış ve ziyaretçi kontrolleri', 'Kamera sistemi ve okul çevresi', 'Servis ve okul önü trafik', 'Dilek ve öneriler']],
        ['kararlar', 'Kararlar', 'liste', 'Karar', ['']]],
      yap: function (v) { return tutanak('OKUL GÜVENLİĞİ EKİBİ ' + tr(ymAd(v.ay)) + ' AYI TOPLANTI TUTANAĞI', [['Toplantı no', String(v.no)], ['Tarih / yer', v.tarih + ' · ' + v.yer]], [{ t: 'h2', x: 'Gündem' }, { t: 'ol', items: v.gundem.filter(Boolean).length ? v.gundem.filter(Boolean) : ['……'] }, { t: 'h2', x: 'Görüşmeler ve kararlar' }, { t: 'ol', items: v.kararlar.filter(Boolean).length ? v.kararlar.filter(Boolean) : ['……………………………………'] }], uyeAdlari(v.katilan)); } },
    { id: 'g_anket', ad: 'Okul güvenliği anketi', acik: 'Öğrenci, veli veya personele uygulanacak isimsiz güvenlik algısı anketi.',
      alanlar: [['hedef', 'Kime uygulanacak', 'sel', ['Öğrenci', 'Veli', 'Personel']], ['sorular', 'Sorular', 'liste', 'Soru', ['Okula giriş ve çıkışlarda kendimi güvende hissediyorum.', 'Okula yabancıların kontrolsüz girmesi engelleniyor.', 'Teneffüslerde nöbetçi öğretmenleri kolayca bulabiliyorum.', 'Okul önündeki trafik düzenlemeleri yeterlidir.', 'Servis araçlarında güvenlik kurallarına uyuluyor.', 'Bir sorun yaşadığımda kime başvuracağımı biliyorum.', 'Okulda zorbalığa karşı gerekli önlemler alınıyor.', 'Acil durumlarda ne yapacağımı biliyorum.']]],
      yap: function (v) { var s = v.sorular.filter(Boolean); return tutanak(tr(v.hedef) + ' OKUL GÜVENLİĞİ ANKETİ', null, ['Bu anket isimsizdir. Okulumuzun güvenliğini birlikte geliştirmek için her ifadeyi okuyup size uyan kutuyu işaretleyiniz.', tablo(['No', 'İfade', 'Kesinlikle katılıyorum', 'Katılıyorum', 'Kararsızım', 'Katılmıyorum', 'Kesinlikle katılmıyorum'], s.map(function (x, i) { return [String(i + 1), x, '☐', '☐', '☐', '☐', '☐']; }), { small: true }), { t: 'h2', x: 'Eklemek istedikleriniz' }, '……………………………………………………………………………………', '……………………………………………………………………………………'], null); } }
  ];

  /* =====================================================================
     MYP 2) KANTİN KİRALAMA VE BEDEL HESABI
     ===================================================================== */
  var KOM = uyeler(['Müdür yardımcısı (başkan)', 'Öğretmen', 'Okul aile birliği temsilcisi']);
  var KANTIN = [
    { id: 'k_bilgi', ad: 'İhaleye çıkacak kantin bilgi formu', acik: 'Kantinin özelliklerini ve ihaleye esas bilgileri tek sayfada toplar.',
      alanlar: [['alan', 'Kantin alanı (m²)', 'num', { min: 0, max: 2000 }, 30], ['konum', 'Konumu', 'txt', 'Zemin kat, ana koridor'], ['ogr', 'Öğrenci sayısı', 'num', { min: 0, max: 10000, step: 10 }, 600], ['pers', 'Personel sayısı', 'num', { min: 0, max: 1000 }, 50],
        ['ogretim', 'Öğretim şekli', 'sel', ['Tam gün', 'İkili öğretim', 'Pansiyonlu']], ['sayac', 'Elektrik ve su', 'sel', ['Ara sayaç var', 'Ara sayaç yok (pay usulü)']], ['isinma', 'Isınma', 'sel', ['Doğal gaz kalorifer', 'Kömürlü kalorifer', 'Klima / elektrikli', 'Yok']],
        ['donanim', 'Okula ait donanım', 'rows', [['ad', 'Donanım'], ['adet', 'Adet', 'num', { min: 0, v: 1 }], ['durum', 'Durumu', 'sel', ['Çalışır', 'Bakım gerekli']]], function () { return [{ ad: 'Tezgâh', adet: 1, durum: 'Çalışır' }, { ad: 'Lavabo', adet: 1, durum: 'Çalışır' }]; }], ['eskiKira', 'Önceki dönem aylık kira (TL)', 'num', { min: 0, step: 100 }, 0]],
      yap: function (v) { return tutanak('İHALEYE ÇIKACAK KANTİN BİLGİ FORMU', [['Kurum', okulAd()], ['Kantin alanı', v.alan + ' m²'], ['Konumu', v.konum], ['Öğrenci / personel sayısı', v.ogr + ' / ' + v.pers], ['Öğretim şekli', v.ogretim], ['Elektrik ve su', v.sayac], ['Isınma', v.isinma], ['Önceki dönem aylık kira', v.eskiKira ? tl(v.eskiKira) : '—']], [{ t: 'h2', x: 'Okula ait donanım' }, tablo(['S.No', 'Donanım', 'Adet', 'Durumu'], satirBl(v.donanim, ['ad', 'adet', 'durum']))], [myImza(), mudurImza()]); } },
    { id: 'k_muhammen', ad: 'Muhammen bedel tespit tutanağı', acik: 'Komisyonun emsal kiraları ve okul özelliklerini dikkate alarak aylık muhammen bedeli belirlediği tutanak.',
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['ogr', 'Öğrenci sayısı', 'num', { min: 0, step: 10 }, 600], ['emsal', 'Emsal kantin kiraları', 'rows', [['okul', 'Okul'], ['ogr', 'Öğrenci sayısı', 'num', { min: 0, step: 10, v: 500 }], ['kira', 'Aylık kira (TL)', 'num', { min: 0, step: 100, v: 0 }]], []],
        ['bedel', 'Belirlenen aylık muhammen bedel (TL)', 'num', { min: 0, step: 100 }, 0], ['gerekce', 'Gerekçe', 'area', 'Öğrenci sayısı, konum, emsal kiralar...'], ['komisyon', 'Komisyon', 'rows', UYE3, KOM]],
      yap: function (v) { var e = v.emsal || [], ort = e.length ? e.reduce(function (s, r) { return s + n0(r.kira) / Math.max(1, n0(r.ogr)); }, 0) / e.length * v.ogr : 0; return tutanak('KANTİN MUHAMMEN BEDEL TESPİT TUTANAĞI', [['Tarih', v.tarih], ['Öğrenci sayısı', String(v.ogr)], ['Emsallere göre öğrenci başı ortalama ile hesaplanan', e.length ? tl(ort) : '—'], ['Belirlenen aylık muhammen bedel', tl(v.bedel)]],
        [{ t: 'h2', x: 'Emsal kiralar' }, tablo(['S.No', 'Okul', 'Öğrenci sayısı', 'Aylık kira'], e.map(function (r, i) { return [String(i + 1), r.okul, String(r.ogr), tl(r.kira)]; })), { t: 'h2', x: 'Gerekçe' }, v.gerekce || '……………………', 'Komisyonumuzca yapılan değerlendirme sonucunda kantinin aylık muhammen bedeli yukarıda yazıldığı şekilde belirlenmiştir.', { t: 'note', x: 'Muhammen bedel, yürürlükteki kiralama mevzuatı ile il/ilçe millî eğitim müdürlüğünün yazılarına göre kontrol edilmelidir.' }], uyeAdlari(v.komisyon)); } },
    { id: 'k_ilan', ad: 'Kantin kiralama ihale duyurusu', acik: 'Okul panosunda ve internet sayfasında yayımlanacak duyuru.',
      alanlar: [['ihaleTarih', 'İhale tarihi', 'date', ''], ['saat', 'Saat', 'txt', '14.00'], ['yer', 'Yer', 'txt', 'Okul toplantı salonu'], ['bedel', 'Aylık muhammen bedel (TL)', 'num', { min: 0, step: 100 }, 0], ['teminat', 'Geçici teminat oranı (%)', 'num', { min: 0, max: 100 }, 3],
        ['sonBasvuru', 'Son başvuru tarihi', 'date', ''], ['sure', 'Kira süresi (yıl)', 'num', { min: 1, max: 10 }, 1], ['belgeler', 'İstenen belgeler', 'liste', 'Belge', ['Başvuru dilekçesi', 'Nüfus cüzdanı fotokopisi', 'İkametgâh belgesi', 'Adli sicil kaydı', 'Geçici teminat makbuzu', 'Esnaf ve sanatkâr veya ticaret sicil kaydı', 'Gıda üretim/satış yetkisini gösteren belge']]],
      yap: function (v) { return tutanak('KANTİN KİRALAMA İHALE DUYURUSU', [['Kurum', okulAd()], ['İhale tarihi / saati', (v.ihaleTarih || '…/…/20…') + ' · ' + v.saat], ['İhale yeri', v.yer], ['Aylık muhammen bedel', tl(v.bedel)], ['Geçici teminat', '%' + v.teminat + ' (' + tl(v.bedel * 12 * v.sure * v.teminat / 100) + ')'], ['Kira süresi', v.sure + ' yıl'], ['Son başvuru', v.sonBasvuru || '…/…/20…']],
        ['Okulumuz kantini yukarıda belirtilen şartlarla kiraya verilecektir. İsteklilerin aşağıdaki belgelerle son başvuru tarihine kadar okul müdürlüğüne başvurmaları gerekmektedir.', { t: 'ol', items: v.belgeler.filter(Boolean) }, 'Şartname okul müdürlüğünden mesai saatleri içinde alınabilir. Okul müdürlüğü ihaleyi yapıp yapmamakta serbesttir.'], ['', '', mudurImza()]); } },
    { id: 'k_ihale', ad: 'İhale komisyonu karar tutanağı', acik: 'Tekliflerin değerlendirildiği ve en uygun teklifin belirlendiği tutanak.',
      alanlar: [['tarih', 'İhale tarihi', 'date', '', bugun], ['bedel', 'Muhammen bedel (TL)', 'num', { min: 0, step: 100 }, 0], ['teklif', 'Teklifler', 'rows', [['ad', 'İstekli'], ['belge', 'Belgeleri tam', 'sel', EH], ['tutar', 'Aylık teklif (TL)', 'num', { min: 0, step: 100, v: 0 }]], []], ['komisyon', 'Komisyon', 'rows', UYE3, KOM]],
      yap: function (v) { var t = (v.teklif || []).filter(function (r) { return r.belge === 'Evet' && n0(r.tutar) >= n0(v.bedel); }).sort(function (a, b) { return n0(b.tutar) - n0(a.tutar); }); var k = t[0];
        return tutanak('KANTİN KİRALAMA İHALE KOMİSYONU KARAR TUTANAĞI', [['İhale tarihi', v.tarih], ['Muhammen bedel', tl(v.bedel)], ['Teklif sayısı', String((v.teklif || []).length)]],
          [tablo(['S.No', 'İstekli', 'Belgeleri tam', 'Aylık teklif'], (v.teklif || []).map(function (r, i) { return [String(i + 1), r.ad, r.belge, tl(r.tutar)]; })), k ? 'Belgeleri tam olup muhammen bedelin altında olmayan teklifler arasında en yüksek teklifi veren ' + (k.ad || '……') + ' isteklisinin aylık ' + tl(k.tutar) + ' teklifinin kabulüne, onaya sunulmasına oy birliğiyle karar verilmiştir.' : 'Muhammen bedel ve belge şartlarını karşılayan teklif bulunmadığından ihalenin yapılamadığına karar verilmiştir.'], uyeAdlari(v.komisyon)); } },
    { id: 'k_sozlesme', ad: 'Kantin kiralama sözleşmesi', acik: 'Taraflar, bedel ve temel yükümlülükleri içeren sözleşme taslağı. Maddeleri ekleyip çıkarabilirsiniz.',
      alanlar: [['kiraci', 'Kiracı adı soyadı / unvanı', 'txt', ''], ['adres', 'Kiracı adresi', 'txt', ''], ['bas', 'Başlangıç tarihi', 'date', ''], ['bit', 'Bitiş tarihi', 'date', ''], ['kira', 'Aylık kira (TL)', 'num', { min: 0, step: 100 }, 0], ['odeme', 'Ödeme günü (her ayın)', 'num', { min: 1, max: 28 }, 5],
        ['artis', 'Yıllık artış', 'sel', ['Bir önceki yılın TÜFE oranında', 'Bir önceki yılın ÜFE oranında', 'Sözleşmede yazılı oranda']], ['teminat', 'Kesin teminat (TL)', 'num', { min: 0, step: 100 }, 0],
        ['maddeler', 'Sözleşme maddeleri', 'liste', 'Madde', ['Kiracı, kantinde yalnızca okul kantinlerinde satışına izin verilen ve sağlık mevzuatına uygun ürünleri satar.', 'Ürünlerin fiyat listesi okul yönetiminin onayıyla görünür bir yere asılır.', 'Kiracı, çalıştırdığı kişilerin adli sicil kaydı ve sağlık belgelerini okul yönetimine teslim eder.', 'Elektrik, su ve ısınma bedelleri, sözleşme ekindeki hesap yöntemine göre aylık olarak ödenir.', 'Kantin ve çevresinin temizliği ile atıkların uygun biçimde toplanması kiracıya aittir.', 'Kiracı, okul yönetiminin izni olmadan kantinde tadilat yapamaz, kantini başkasına devredemez.', 'Kira bedelinin üst üste iki ay ödenmemesi hâlinde sözleşme feshedilebilir.', 'Sözleşme sonunda kantin, teslim alındığı hâliyle ve demirbaş listesine uygun olarak geri verilir.']]],
      yap: function (v) { return tutanak('KANTİN KİRALAMA SÖZLEŞMESİ', [['Kiraya veren', okulAd() + ' Müdürlüğü'], ['Kiracı', v.kiraci || '……………………'], ['Kiracı adresi', v.adres || '……'], ['Süre', (v.bas || '…/…/20…') + ' – ' + (v.bit || '…/…/20…')], ['Aylık kira', tl(v.kira) + ' (her ayın ' + v.odeme + '. gününe kadar)'], ['Yıllık artış', v.artis], ['Kesin teminat', tl(v.teminat)]],
        [{ t: 'h2', x: 'Sözleşme maddeleri' }, { t: 'ol', items: v.maddeler.filter(Boolean) }, 'Bu sözleşme iki nüsha olarak düzenlenmiş ve taraflarca okunarak imzalanmıştır. Uyuşmazlıklarda yürürlükteki mevzuat hükümleri uygulanır.'], ['Kiracı\n' + (v.kiraci || ''), '', mudurImza()]); } },
    { id: 'k_hesap', ad: 'Kira, ısınma, elektrik ve su bedeli hesabı', acik: 'Aylık kira ile ara sayaç veya pay usulüne göre elektrik, su ve ısınma bedelini hesaplar.',
      alanlar: [['ay', 'Ay', 'sel', ymSecenek, ymNow], ['kira', 'Aylık kira (TL)', 'num', { min: 0, step: 100 }, 5000], ['eIlk', 'Elektrik ilk endeks (kWh)', 'num', { min: 0, step: 10 }, 0], ['eSon', 'Elektrik son endeks (kWh)', 'num', { min: 0, step: 10 }, 350], ['eFiyat', 'Elektrik birim fiyatı, vergiler dahil (TL/kWh)', 'num', { min: 0, step: 0.1 }, 3.5],
        ['sIlk', 'Su ilk endeks (m³)', 'num', { min: 0 }, 0], ['sSon', 'Su son endeks (m³)', 'num', { min: 0 }, 6], ['sFiyat', 'Su birim fiyatı, vergiler dahil (TL/m³)', 'num', { min: 0, step: 0.5 }, 40],
        ['yakit', 'Bu ayki toplam ısınma gideri (TL)', 'num', { min: 0, step: 100 }, 30000], ['kantinM2', 'Kantin alanı (m²)', 'num', { min: 0 }, 30], ['toplamM2', 'Isıtılan toplam alan (m²)', 'num', { min: 1, step: 10 }, 3000]],
      yap: function (v) { var ek = Math.max(0, v.eSon - v.eIlk), su = Math.max(0, v.sSon - v.sIlk), E = ek * v.eFiyat, S2 = su * v.sFiyat, I = v.yakit * v.kantinM2 / Math.max(1, v.toplamM2), T = n0(v.kira) + E + S2 + I;
        var rows = [['1', 'Aylık kira', '—', tl(v.kira)], ['2', 'Elektrik', ek + ' kWh × ' + v.eFiyat + ' TL', tl(E)], ['3', 'Su', su + ' m³ × ' + v.sFiyat + ' TL', tl(S2)], ['4', 'Isınma payı', tl(v.yakit) + ' × ' + v.kantinM2 + ' / ' + v.toplamM2 + ' m²', tl(I)], ['', 'TOPLAM', '', tl(T)]];
        return tutanak('KANTİN ' + tr(ymAd(v.ay)) + ' AYI KİRA VE GİDER PAYI HESABI', [['Kurum', okulAd()], ['Dönem', ymAd(v.ay)]], [tablo(['S.No', 'Kalem', 'Hesap', 'Tutar'], rows), 'Kiracının ' + ymAd(v.ay) + ' ayı için ödemesi gereken toplam tutar ' + tl(T) + '\'dir.', { t: 'note', x: 'Isınma payı, kantin alanının ısıtılan toplam alana oranıyla hesaplanmıştır. Birim fiyatlar ilgili ayın faturasından alınmalıdır.' }], [myImza(), mudurImza()]); } }
  ];

  /* =====================================================================
     MYP 3) SERVİS İHALESİ
     ===================================================================== */
  var SKOM = uyeler(['Müdür yardımcısı (başkan)', 'Öğretmen', 'Okul aile birliği temsilcisi', 'Veli temsilcisi']);
  var GUZ = function () { return [{ guz: 'Merkez - Okul', ogr: 30, km: 8 }]; };
  var SERVIS = [
    { id: 's_duyuru', ad: 'Servis ihalesi duyurusu', acik: 'Öğrenci servis taşımacılığı ihalesinin duyurusu.',
      alanlar: [['yil', 'Eğitim-öğretim yılı', 'txt', '', egitimYili], ['guz', 'Güzergâhlar', 'rows', [['guz', 'Güzergâh'], ['ogr', 'Öğrenci sayısı', 'num', { min: 0, v: 20 }], ['km', 'Yaklaşık km', 'num', { min: 0, v: 5 }]], GUZ], ['sonBasvuru', 'Son başvuru tarihi', 'date', ''], ['ihale', 'İhale tarihi ve saati', 'txt', ''], ['yer', 'İhale yeri', 'txt', 'Okul toplantı salonu']],
      yap: function (v) { return tutanak('ÖĞRENCİ SERVİS TAŞIMACILIĞI İHALE DUYURUSU', [['Kurum', okulAd()], ['Dönem', v.yil], ['Son başvuru', v.sonBasvuru || '…/…/20…'], ['İhale', (v.ihale || '……') + ' · ' + v.yer]], ['Okulumuz öğrencilerinin aşağıdaki güzergâhlarda servis taşımacılığı işi, şartnamedeki koşullarla ihale edilecektir.', tablo(['S.No', 'Güzergâh', 'Öğrenci sayısı', 'Yaklaşık km'], satirBl(v.guz, ['guz', 'ogr', 'km'])), 'Şartname okul müdürlüğünden imza karşılığı alınabilir. İsteklilerin şartnamede istenen belgelerle süresi içinde başvurmaları gerekir.'], ['', '', mudurImza()]); } },
    { id: 's_sartname', ad: 'Servis taşımacılığı şartnamesi', acik: 'İsteklilerde ve araçlarda aranacak şartlar. Maddeleri düzenleyebilirsiniz.',
      alanlar: [['yil', 'Eğitim-öğretim yılı', 'txt', '', egitimYili], ['aracYas', 'Azami araç yaşı', 'num', { min: 1, max: 30 }, 12], ['maddeler', 'Şartname maddeleri', 'liste', 'Madde', ['Taşımacı, belediye veya ilgili kurumdan alınmış servis aracı çalışma ruhsatına sahip olmalıdır.', 'Araçlar zorunlu trafik sigortası, koltuk sigortası ve geçerli muayeneye sahip olmalıdır.', 'Şoförler gerekli sürücü belgesi, mesleki yeterlilik, psikoteknik ve adli sicil belgelerini teslim eder.', 'Her araçta öğrencilere refakat eden rehber personel bulunur.', 'Araçta takograf veya araç takip sistemi, emniyet kemerleri ve ilk yardım çantası bulunur.', 'Öğrenciler okul bahçesinde veya belirlenen güvenli bekleme alanında indirilip bindirilir.', 'Taşıma ücreti, ilçe komisyonunca belirlenen tavanı geçemez.', 'Şartlara uymayan taşımacının sözleşmesi okul yönetimince feshedilebilir.']]],
      yap: function (v) { return tutanak('ÖĞRENCİ SERVİS TAŞIMACILIĞI ŞARTNAMESİ', [['Kurum', okulAd()], ['Dönem', v.yil], ['Azami araç yaşı', v.aracYas + ' yıl']], [{ t: 'ol', items: v.maddeler.filter(Boolean) }], [myImza(), mudurImza()]); } },
    { id: 's_sozlesme', ad: 'Servis taşımacılığı sözleşmesi', acik: 'Okul, veli temsilcisi ve taşımacı arasında imzalanacak sözleşme taslağı.',
      alanlar: [['tasimaci', 'Taşımacı / firma', 'txt', ''], ['plaka', 'Araç plakası', 'txt', ''], ['guz', 'Güzergâh', 'txt', 'Merkez - Okul'], ['ucret', 'Öğrenci başı aylık ücret (TL)', 'num', { min: 0, step: 50 }, 0], ['bas', 'Başlangıç', 'date', ''], ['bit', 'Bitiş', 'date', ''],
        ['maddeler', 'Maddeler', 'liste', 'Madde', ['Taşımacı, şartnamedeki tüm koşulları sözleşme süresince korumayı kabul eder.', 'Araç ve şoför değişikliği okul yönetimine önceden yazılı bildirilir.', 'Ücret, her ayın ilk haftası içinde velilerce ödenir; okul yönetimi tahsilata aracılık etmez.', 'Kaza ve olağanüstü durumlar derhal okul yönetimine ve veliye bildirilir.', 'Sözleşmeye aykırılık hâlinde okul yönetimi sözleşmeyi feshedebilir.']]],
      yap: function (v) { return tutanak('ÖĞRENCİ SERVİS TAŞIMACILIĞI SÖZLEŞMESİ', [['Kurum', okulAd()], ['Taşımacı', v.tasimaci || '……'], ['Plaka', v.plaka || '……'], ['Güzergâh', v.guz], ['Aylık ücret (öğrenci başı)', tl(v.ucret)], ['Süre', (v.bas || '…/…/20…') + ' – ' + (v.bit || '…/…/20…')]], [{ t: 'ol', items: v.maddeler.filter(Boolean) }], ['Taşımacı\n' + (v.tasimaci || ''), 'Veli temsilcisi', mudurImza()]); } },
    { id: 's_onInceleme', ad: 'Taşımacıyı tespit komisyonu tutanağı ve ön inceleme tablosu', acik: 'Başvuruların belge ve araç şartları yönünden incelendiği tablo.', yatay: true,
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['istekli', 'İstekliler', 'rows', [['ad', 'Firma / kişi'], ['plaka', 'Plaka'], ['yas', 'Araç yaşı', 'num', { min: 0, v: 5 }], ['belge', 'Belgeler tam', 'sel', EH], ['uygun', 'Sonuç', 'sel', ['Uygun', 'Uygun değil']], ['not', 'Açıklama']], []], ['komisyon', 'Komisyon', 'rows', UYE3, SKOM]],
      yap: function (v) { var u = (v.istekli || []).filter(function (r) { return r.uygun === 'Uygun'; }).length; return tutanak('TAŞIMACIYI TESPİT KOMİSYONU ÖN İNCELEME TUTANAĞI', [['Tarih', v.tarih], ['Başvuru', String((v.istekli || []).length)], ['Uygun bulunan', String(u)]], [tablo(['S.No', 'Firma / kişi', 'Plaka', 'Araç yaşı', 'Belgeler tam', 'Sonuç', 'Açıklama'], satirBl(v.istekli, ['ad', 'plaka', 'yas', 'belge', 'uygun', 'not'])), 'Ön incelemede uygun bulunan istekliler ihaleye davet edilecektir.'], uyeAdlari(v.komisyon)); } },
    { id: 's_kabul', ad: 'Servis ihalesi kabul tutanağı', acik: 'Fiyat tekliflerinin açıldığı ve kabul edilen taşımacının belirlendiği tutanak.',
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['teklif', 'Teklifler', 'rows', [['ad', 'Firma / kişi'], ['guz', 'Güzergâh'], ['tutar', 'Öğrenci başı aylık teklif (TL)', 'num', { min: 0, step: 50, v: 0 }]], []], ['komisyon', 'Komisyon', 'rows', UYE3, SKOM]],
      yap: function (v) { var g = {}; (v.teklif || []).forEach(function (r) { var k = r.guz || '—'; if (!g[k] || n0(r.tutar) < n0(g[k].tutar)) g[k] = r; }); var kar = Object.keys(g).map(function (k) { return k + ' güzergâhı için ' + (g[k].ad || '……') + ' (' + tl(g[k].tutar) + ')'; });
        return tutanak('SERVİS İHALESİ KABUL TUTANAĞI', [['Tarih', v.tarih]], [tablo(['S.No', 'Firma / kişi', 'Güzergâh', 'Teklif'], (v.teklif || []).map(function (r, i) { return [String(i + 1), r.ad, r.guz, tl(r.tutar)]; })), kar.length ? 'Şartnameye uygun teklifler arasında en düşük teklifi verenler; ' + kar.join('; ') + ' olarak belirlenmiş ve onaya sunulmasına karar verilmiştir.' : 'Teklif bulunmamaktadır.'], uyeAdlari(v.komisyon)); } },
    { id: 's_teslim', ad: 'Şartname teslim tutanağı', acik: 'Şartnamenin istekliye imza karşılığı verildiğini gösterir.',
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['ad', 'Teslim alan firma / kişi', 'txt', ''], ['sayfa', 'Şartname sayfa sayısı', 'num', { min: 1, max: 100 }, 3]],
      yap: function (v) { return tutanak('ŞARTNAME TESLİM TUTANAĞI', [['Tarih', v.tarih], ['Teslim alan', v.ad || '……'], ['Sayfa sayısı', String(v.sayfa)]], ['Öğrenci servis taşımacılığı ihalesine ait ' + v.sayfa + ' sayfalık şartname, yukarıda adı yazılı istekliye eksiksiz olarak teslim edilmiştir.'], ['Teslim alan\n' + (v.ad || ''), '', myImza()]); } },
    { id: 's_kaldir', ad: 'Duyurunun kaldırılması tutanağı', acik: 'İhale duyurusunun asılı kaldığı süreyi ve kaldırıldığını belgeler.',
      alanlar: [['asma', 'Duyurunun asıldığı tarih', 'date', ''], ['kaldirma', 'Kaldırıldığı tarih', 'date', '', bugun], ['yerler', 'Duyurunun yayımlandığı yerler', 'liste', 'Yer', ['Okul ilan panosu', 'Okul internet sayfası']], ['ekip', 'Tutanağı düzenleyenler', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Öğretmen'])]],
      yap: function (v) { return tutanak('DUYURUNUN KALDIRILMASI TUTANAĞI', [['Asıldığı tarih', v.asma || '…/…/20…'], ['Kaldırıldığı tarih', v.kaldirma]], ['Öğrenci servis taşımacılığı ihale duyurusu aşağıdaki yerlerde belirtilen tarihler arasında yayımlanmış, süre sonunda kaldırılmıştır.', { t: 'ol', items: v.yerler.filter(Boolean) }], uyeAdlari(v.ekip)); } }
  ];

  /* =====================================================================
     MYP 4) ONUR KURULU (lise)
     ===================================================================== */
  var ONUR = [
    { id: 'o_aylik', ad: 'Onur kurulu aylık toplantı tutanağı', acik: 'Okul onur kurulunun ay içindeki toplantısının gündemi ve kararları.',
      alanlar: [['ay', 'Ay', 'sel', ymSecenek, ymNow], ['no', 'Toplantı no', 'num', { min: 1, max: 20 }, 1], ['tarih', 'Tarih', 'date', '', bugun], ['uyeler', 'Kurul üyeleri', 'rows', [['ad', 'Adı soyadı'], ['gorev', 'Sınıfı / görevi']], function () { return [{ ad: '', gorev: 'Rehber öğretmen (danışman)' }, { ad: '', gorev: 'Öğrenci temsilcisi' }, { ad: '', gorev: 'Öğrenci temsilcisi' }]; }],
        ['gundem', 'Gündem', 'liste', 'Gündem maddesi', ['Açılış ve yoklama', 'Önceki toplantı kararlarının izlenmesi', 'Sınıf onur kurullarından gelen konular', 'Örnek davranışların ödüllendirilmesine ilişkin öneriler', 'Dilek ve temenniler']], ['gorusme', 'Görüşmeler', 'area', 'Kısa özet'], ['kararlar', 'Kararlar', 'liste', 'Karar', ['']]],
      yap: function (v) { return tutanak('OKUL ONUR KURULU ' + tr(ymAd(v.ay)) + ' AYI TOPLANTI TUTANAĞI', [['Toplantı no', String(v.no)], ['Tarih', v.tarih]], [{ t: 'h2', x: 'Gündem' }, { t: 'ol', items: v.gundem.filter(Boolean) }, { t: 'h2', x: 'Görüşmeler' }, v.gorusme || '……………………………………', { t: 'h2', x: 'Kararlar' }, { t: 'ol', items: v.kararlar.filter(Boolean).length ? v.kararlar.filter(Boolean) : ['……'] }], uyeAdlari(v.uyeler)); } },
    { id: 'o_genel', ad: 'Onur genel kurulu tutanağı', acik: 'Sınıf temsilcilerinden oluşan onur genel kurulunun toplantısı ve okul onur kurulu seçimi.',
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['katilan', 'Katılan sınıf temsilcileri', 'rows', [['ad', 'Adı soyadı'], ['gorev', 'Sınıfı']], function () { return [{ ad: '', gorev: '9/A' }, { ad: '', gorev: '10/A' }]; }],
        ['secilen', 'Okul onur kuruluna seçilenler', 'rows', [['ad', 'Adı soyadı'], ['gorev', 'Sınıfı'], ['oy', 'Aldığı oy', 'num', { min: 0, v: 0 }]], []], ['gundem', 'Gündem', 'liste', 'Gündem maddesi', ['Açılış', 'Divan oluşturulması', 'Onur kurulunun görevleri hakkında bilgilendirme', 'Okul onur kurulu üyelerinin seçimi', 'Kapanış']]],
      yap: function (v) { return tutanak('ONUR GENEL KURULU TOPLANTI TUTANAĞI', [['Tarih', v.tarih], ['Katılan temsilci', String((v.katilan || []).length)]], [{ t: 'h2', x: 'Gündem' }, { t: 'ol', items: v.gundem.filter(Boolean) }, { t: 'h2', x: 'Katılanlar' }, tablo(['S.No', 'Adı soyadı', 'Sınıfı'], satirBl(v.katilan, ['ad', 'gorev'])), { t: 'h2', x: 'Seçim sonucu' }, tablo(['S.No', 'Adı soyadı', 'Sınıfı', 'Oy'], satirBl((v.secilen || []).slice().sort(function (a, b) { return n0(b.oy) - n0(a.oy); }), ['ad', 'gorev', 'oy']))], ['Divan başkanı', 'Divan üyesi', 'Rehber öğretmen']); } }
  ];

  /* =====================================================================
     MYP 5) MUHAKKİK / SORUŞTURMA EVRAKLARI
     ===================================================================== */
  var CEZA = ['Uyarma', 'Kınama', 'Aylıktan kesme', 'Kademe ilerlemesinin durdurulması', 'Devlet memurluğundan çıkarma', 'Ceza verilmesine yer olmadığı'];
  var MUH_ORTAK = [['onay', 'Soruşturma onayının tarih ve sayısı', 'txt', ''], ['konu', 'Soruşturma konusu', 'txt', 'Örn. Göreve geç gelme iddiası'], ['muhakkik', 'Muhakkik adı soyadı', 'txt', ''], ['muhUnvan', 'Muhakkik unvanı', 'txt', 'Müdür yardımcısı'], ['hakkinda', 'Hakkında soruşturma yapılan', 'txt', ''], ['hakUnvan', 'Unvanı', 'txt', 'Öğretmen']];
  var MUHAKKIK = [
    { id: 'm_dizi', ad: 'Soruşturma dosyası dizi pusulası', acik: 'Dosyadaki belgelerin sırasını ve sayfa sayılarını gösteren liste.',
      alanlar: MUH_ORTAK.slice(0, 2).concat([['belgeler', 'Dosyadaki belgeler', 'rows', [['ad', 'Belgenin adı'], ['tarih', 'Tarihi'], ['sayfa', 'Sayfa', 'num', { min: 1, v: 1 }]], function () { return ['Soruşturma onayı', 'Şikâyet / ihbar dilekçesi', 'Tanık ifade tutanakları', 'Savunma isteme yazısı', 'Savunma', 'Deliller', 'Soruşturma raporu', 'Özet form'].map(function (a) { return { ad: a, tarih: '', sayfa: 1 }; }); }]]),
      yap: function (v) { var s = 0, rows = (v.belgeler || []).map(function (r, i) { var bas = s + 1; s += n0(r.sayfa) || 1; return [String(i + 1), r.ad, r.tarih, String(r.sayfa), bas + '-' + s]; }); return tutanak('SORUŞTURMA DOSYASI DİZİ PUSULASI', [['Onay', v.onay || '……'], ['Konu', v.konu]], [tablo(['Sıra', 'Belgenin adı', 'Tarihi', 'Sayfa', 'Sayfa no'], rows), 'Toplam ' + s + ' sayfadır.'], ['', '', 'Muhakkik']); } },
    { id: 'm_kapak', ad: 'Soruşturma raporu kapağı', acik: 'Rapor dosyasının kapak sayfası.',
      alanlar: MUH_ORTAK.concat([['tarih', 'Rapor tarihi', 'date', '', bugun]]),
      yap: function (v) { return [{ t: 'center', x: 'GİZLİDİR' }].concat(resmi()).concat([{ t: 'h1', x: 'SORUŞTURMA RAPORU' }, { t: 'kv', rows: [['Soruşturma onayı', v.onay || '……'], ['Konu', v.konu], ['Hakkında soruşturma yapılan', (v.hakkinda || '……') + ' · ' + v.hakUnvan], ['Muhakkik', (v.muhakkik || '……') + ' · ' + v.muhUnvan], ['Rapor tarihi', v.tarih]] }, { t: 'note', x: 'Bu dosya gizlidir; yetkili olmayan kişilerce açılamaz ve çoğaltılamaz.' }]); } },
    { id: 'm_rapor', ad: 'İnceleme ve soruşturma raporu', acik: 'Soruşturmanın konusu, delilleri, değerlendirmesi ve teklifini içeren rapor.',
      alanlar: MUH_ORTAK.concat([['tarih', 'Rapor tarihi', 'date', '', bugun], ['deliller', 'Deliller', 'liste', 'Delil', ['Şikâyet dilekçesi', 'Tanık ifadeleri', 'Savunma']], ['ifadeler', 'İfade özetleri', 'rows', [['ad', 'İfade veren'], ['ozet', 'Özet']], []], ['degerlendirme', 'Değerlendirme', 'area', 'Delillerin tartışılması'], ['sonuc', 'Teklif edilen', 'sel', CEZA], ['dayanak', 'Dayanak madde', 'txt', '657 sayılı Kanun m.125/…']]),
      yap: function (v) { return [{ t: 'center', x: 'GİZLİDİR' }].concat(ust('SORUŞTURMA RAPORU')).concat([{ t: 'kv', rows: [['Onay', v.onay || '……'], ['Muhakkik', (v.muhakkik || '……') + ' · ' + v.muhUnvan], ['Hakkında soruşturma yapılan', (v.hakkinda || '……') + ' · ' + v.hakUnvan], ['Konu', v.konu]] },
        { t: 'h2', x: '1. Soruşturmanın konusu' }, { t: 'p', x: v.konu + ' iddiası.' }, { t: 'h2', x: '2. Deliller' }, { t: 'ol', items: v.deliller.filter(Boolean) }, { t: 'h2', x: '3. İfadeler' }, tablo(['S.No', 'İfade veren', 'Özet'], satirBl(v.ifadeler, ['ad', 'ozet'])),
        { t: 'h2', x: '4. Değerlendirme' }, { t: 'p', x: v.degerlendirme || '……………………………………' }, { t: 'h2', x: '5. Sonuç ve teklif' }, { t: 'p', x: 'Toplanan deliller ve yapılan değerlendirme sonucunda ' + (v.hakkinda || '……') + ' hakkında ' + (v.sonuc === 'Ceza verilmesine yer olmadığı' ? 'ceza verilmesine yer olmadığı' : v.dayanak + ' uyarınca "' + v.sonuc + '" cezası verilmesi') + ' kanaatine varılmıştır. Takdirlerinize arz ederim.' }, imzaSag(v.muhakkik || '……', 'Muhakkik · ' + v.muhUnvan)]); } },
    { id: 'm_ozet', ad: 'Soruşturma özet formu', acik: 'Raporun sonucunu tek sayfada özetleyen form.',
      alanlar: MUH_ORTAK.concat([['olayTarih', 'Fiilin işlendiği tarih', 'date', ''], ['ogrenme', 'Fiilin öğrenildiği tarih', 'date', ''], ['savunma', 'Savunma alındı mı?', 'sel', EH], ['sonuc', 'Teklif edilen', 'sel', CEZA], ['dayanak', 'Dayanak madde', 'txt', '']]),
      yap: function (v) { return tutanak('SORUŞTURMA ÖZET FORMU', [['Hakkında soruşturma yapılan', (v.hakkinda || '……') + ' · ' + v.hakUnvan], ['Görev yeri', okulAd()], ['Soruşturma onayı', v.onay || '……'], ['İsnat edilen fiil', v.konu], ['Fiilin işlendiği tarih', v.olayTarih || '……'], ['Öğrenildiği tarih', v.ogrenme || '……'], ['Savunma alındı', v.savunma], ['Teklif edilen', v.sonuc], ['Dayanak', v.dayanak || '……'], ['Muhakkik', (v.muhakkik || '……') + ' · ' + v.muhUnvan]], [{ t: 'note', x: 'Disiplin cezası verme yetkisi, fiilin öğrenildiği tarihten itibaren uyarma, kınama, aylıktan kesme ve kademe durdurma için bir ay, memurluktan çıkarma için altı ay içinde kullanılmazsa zaman aşımına uğrar (657 sayılı Kanun m.127). Süreleri kontrol ediniz.' }], ['', '', 'Muhakkik']); } }
  ];

  /* =====================================================================
     MYP 6) DİSİPLİN EK TUTANAKLARI
     ===================================================================== */
  function ifadeDoc(id, ad, rol) {
    return { id: id, ad: ad, acik: rol + ' öğrencinin olayla ilgili sözlü ifadesini soru-cevap biçiminde kayda geçirir.',
      alanlar: [['ogr', 'Öğrencinin adı soyadı', 'txt', ''], ['sinif', 'Sınıfı / numarası', 'txt', ''], ['tarih', 'Tarih', 'date', '', bugun], ['saat', 'Saat', 'txt', ''], ['olay', 'Olayın kısa tanımı', 'area', 'Hangi olay hakkında ifade alındığı'], ['veli', 'Velisi hazır bulundu mu?', 'sel', ['Evet', 'Hayır (bilgilendirildi)']],
        ['sc', 'Sorular ve cevaplar', 'rows', [['s', 'Soru'], ['c', 'Cevap']], function () { return [{ s: 'Olay sırasında neredeydiniz?', c: '' }, { s: 'Olayı anlatır mısınız?', c: '' }, { s: 'Eklemek istediğiniz bir şey var mı?', c: '' }]; }], ['alan', 'İfadeyi alanlar', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Rehber öğretmen'])]],
      yap: function (v) { var b = []; (v.sc || []).forEach(function (r, i) { b.push({ t: 'p', x: 'Soru ' + (i + 1) + ': ' + (r.s || '') }); b.push({ t: 'p', x: 'Cevap: ' + (r.c || '……………………………………') }); });
        return tutanak(tr(ad), [['Öğrenci', v.ogr || '……'], ['Sınıf / no', v.sinif], ['Tarih / saat', v.tarih + ' ' + v.saat], ['Sıfatı', rol], ['Veli', v.veli]], [{ t: 'h2', x: 'Olay' }, v.olay || '……………………', { t: 'h2', x: 'İfade' }].concat(b).concat(['Yukarıdaki ifade öğrenciye okunmuş, söylediklerinin aynen yazıldığını beyan etmesi üzerine birlikte imzalanmıştır.']), ['İfade veren öğrenci\n' + (v.ogr || '')].concat(v.veli === 'Evet' ? ['Veli'] : []).concat(uyeAdlari(v.alan))); } };
  }
  var DISIPLIN = [
    ifadeDoc('d_tanik', 'Tanık öğrenci ifade tutanağı', 'Tanık'),
    ifadeDoc('d_magdur', 'Mağdur öğrenci ifade tutanağı', 'Mağdur'),
    ifadeDoc('d_suclanan', 'Hakkında işlem yapılan öğrencinin ifade tutanağı', 'Hakkında işlem yapılan'),
    { id: 'd_sozlu', ad: 'Öğrenci sözlü uyarı tutanağı', acik: 'Olumsuz davranış nedeniyle öğrenciye yapılan sözlü uyarıyı kayda geçirir.',
      alanlar: [['ogr', 'Öğrencinin adı soyadı', 'txt', ''], ['sinif', 'Sınıfı / numarası', 'txt', ''], ['tarih', 'Tarih', 'date', '', bugun], ['davranis', 'Davranış', 'area', 'Uyarıya konu olan davranış'], ['uyaran', 'Uyarıyı yapan', 'txt', '', function () { return prof().my || ''; }], ['veliBilgi', 'Veli bilgilendirildi mi?', 'sel', EH]],
      yap: function (v) { return tutanak('ÖĞRENCİ SÖZLÜ UYARI TUTANAĞI', [['Öğrenci', v.ogr || '……'], ['Sınıf / no', v.sinif], ['Tarih', v.tarih], ['Veli bilgilendirildi', v.veliBilgi]], [{ t: 'h2', x: 'Davranış' }, v.davranis || '……………………', 'Öğrenci yukarıdaki davranışı nedeniyle sözlü olarak uyarılmış; davranışın tekrarlanması hâlinde mevzuattaki işlemlerin uygulanacağı kendisine açıklanmıştır.'], ['Öğrenci\n' + (v.ogr || ''), 'Uyarıyı yapan\n' + (v.uyaran || ''), 'Rehber öğretmen']); } },
    { id: 'd_sikayet', ad: 'Lise disiplin şikâyet dilekçesi', acik: 'Veli, öğrenci veya personelin disiplin kuruluna iletilmek üzere okul müdürlüğüne verdiği şikâyet dilekçesi.',
      alanlar: [['ad', 'Şikâyet eden', 'txt', ''], ['sifat', 'Sıfatı', 'sel', ['Veli', 'Öğrenci', 'Öğretmen', 'Personel']], ['hakkinda', 'Şikâyet edilen öğrenci ve sınıfı', 'txt', ''], ['olayTarih', 'Olay tarihi', 'date', ''], ['olay', 'Olay', 'area', 'Ne oldu, nerede, kimler gördü'], ['tanik', 'Tanıklar', 'txt', ''], ['iletisim', 'İletişim (telefon)', 'txt', '']],
      yap: function (v) { return [{ t: 'center', x: tr(okulAd() + ' MÜDÜRLÜĞÜNE') }, { t: 'p', x: (v.olayTarih || '…/…/20…') + ' tarihinde okulumuzda ' + (v.hakkinda || '……') + ' tarafından gerçekleştirilen ve aşağıda açıkladığım olay hakkında gerekli disiplin işlemlerinin başlatılması için bilgilerinize arz ederim.' }, { t: 'h2', x: 'Olay' }, { t: 'p', x: v.olay || '……………………………………' }, { t: 'kv', rows: [['Tanıklar', v.tanik || '—'], ['Şikâyet eden', (v.ad || '……') + ' (' + v.sifat + ')'], ['İletişim', v.iletisim || '……'], ['Tarih', bugun()]] }, imzaSag(v.ad || '……', v.sifat)]; } },
    { id: 'd_uzatma', ad: 'Disiplin soruşturması süre uzatma dilekçesi', acik: 'Soruşturmayı yürüten öğretmenin ek süre talebi.',
      alanlar: [['yurutucu', 'Soruşturmayı yürüten', 'txt', ''], ['ogr', 'Hakkında soruşturma yapılan öğrenci', 'txt', ''], ['gorevTarih', 'Görevlendirme tarihi', 'date', ''], ['gun', 'İstenen ek süre (iş günü)', 'num', { min: 1, max: 30 }, 5], ['gerekce', 'Gerekçe', 'area', 'Örn. Tanıkların raporlu olması']],
      yap: function (v) { return [{ t: 'center', x: tr(okulAd() + ' MÜDÜRLÜĞÜNE') }, { t: 'p', x: (v.gorevTarih || '…/…/20…') + ' tarihli görevlendirme ile yürütmekte olduğum ' + (v.ogr || '……') + ' hakkındaki disiplin soruşturması, aşağıdaki gerekçe nedeniyle verilen süre içinde tamamlanamamaktadır.' }, { t: 'p', x: 'Gerekçe: ' + (v.gerekce || '……') }, { t: 'p', x: 'Soruşturmanın tamamlanabilmesi için ' + v.gun + ' iş günü ek süre verilmesini arz ederim.' }, imzaSag(v.yurutucu || '……', 'Soruşturmacı öğretmen'), onay()]; } }
  ];

  /* =====================================================================
     MYP 7) AYLIK YÖNETİM AKIŞI
     ===================================================================== */
  var AYLIK_VARS = {
    'Eylül': ['Öğretmenler kurulu ve zümre toplantılarının yapılması', 'Ders dağıtımı, ders programı ve nöbet çizelgesinin onaylanması', 'Sınıf rehber öğretmenlerinin görevlendirilmesi', 'Uyum haftası ve veli toplantısı', 'Ücretsiz ders kitaplarının dağıtımı ve tutanakları', 'Okul aile birliği genel kurulu hazırlığı', 'Servis sözleşmelerinin ve belgelerinin kontrolü', 'Acil durum ekiplerinin güncellenmesi'],
    'Ekim': ['Okul aile birliği genel kurulu', 'Sosyal etkinlik kulüplerinin kurulması ve danışman görevlendirmeleri', 'Egzersiz ve kurs açılış oluruları', 'Birinci sınav takviminin duyurulması', '29 Ekim Cumhuriyet Bayramı hazırlıkları', 'Yıllık planların teslim kontrolü', 'Deprem ve yangın tatbikatı'],
    'Kasım': ['Birinci yazılı sınavların yapılması ve not girişlerinin takibi', '10 Kasım anma programı', '24 Kasım Öğretmenler Günü programı', 'Devamsızlık takibi ve veli bildirimleri', 'Taşınır sayımı hazırlığı', 'Okul güvenliği aylık toplantısı'],
    'Aralık': ['Birinci dönem ikinci sınav takvimi', 'Yıl sonu taşınır sayımı ve kayıtların kapatılması', 'Kış dönemi ısınma ve bakım kontrolleri', 'İSG kurul toplantısı', 'Ek ders ve nöbet ücretlerinin kontrolü'],
    'Ocak': ['Birinci dönem not ve devamsızlıkların kesinleştirilmesi', 'Karne ve belge dağıtımı', 'Birinci dönem sonu öğretmenler kurulu', 'Sınıf ve şube öğretmenler kurulları', 'Ders kesim raporlarının toplanması', 'Yarıyıl tatili bakım ve onarım planı'],
    'Şubat': ['İkinci dönem başı öğretmenler kurulu', 'İkinci dönem ders programı ve nöbet çizelgesi', 'Veli toplantısı', 'Kulüp ve egzersiz çalışmalarının ikinci dönem planı', 'Okul güvenliği aylık toplantısı'],
    'Mart': ['İkinci dönem birinci sınav takvimi', '12 Mart İstiklal Marşı\'nın kabulü ve 18 Mart programları', 'Yangın / deprem tatbikatı', 'Yazılı sınav not girişlerinin takibi'],
    'Nisan': ['23 Nisan programı', 'Sorumluluk sınavı ve mezuniyet işlemlerine hazırlık', 'Kantin ve servis sözleşme sürelerinin kontrolü', 'İSG kurul toplantısı'],
    'Mayıs': ['19 Mayıs programı', 'İkinci sınavlar ve proje değerlendirmeleri', 'Yıl sonu sergi ve etkinlikleri', 'Ders kitabı ihtiyaç ve iade işlemleri', 'Gelecek yıl şube ve norm planlaması'],
    'Haziran': ['Yıl sonu öğretmenler kurulu', 'Not ve devamsızlıkların kesinleştirilmesi, karne dağıtımı', 'Sene sonu evrak teslimi (yıllık plan, ders kesim, kulüp raporları)', 'Ders yılı sonu sınavları ve mezuniyet işlemleri', 'Taşınır ve arşiv düzenlemesi'],
    'Yaz (Temmuz-Ağustos)': ['Bakım, onarım ve temizlik işleri', 'Gelecek yılın ders dağıtım taslağı', 'Kayıt ve nakil işlemleri', 'Kantin ve servis ihaleleri', 'Ağustos sonu mesleki çalışma programının hazırlanması', 'Okul açılış hazırlıkları ve güvenlik kontrolleri']
  };
  var AYLAR2 = Object.keys(AYLIK_VARS);
  var AYLIK = [{ id: 'a_akis', ad: 'Aylık yönetim akışı (iş listesi)', acik: 'Seçtiğiniz ayın ya da tüm yılın idari iş listesi. Maddeleri ekleyip çıkarabilir, yapılanları işaretleyebilirsiniz.',
    alanlar: [['ay', 'Görüntülenecek ay', 'sel', [['__hepsi', 'Tüm yıl (Eylül-Yaz)']].concat(AYLAR2.map(function (a) { return [a, a]; })), function () { var m = new Date().getMonth(); var i = [4, 5, 6, 7, 8, 9, 10, 10, 0, 1, 2, 3][m]; return AYLAR2[i]; }]],
    ek: AYLAR2.map(function (a, i) { return ['m' + i, a + ' işleri', 'rows', [['is', 'İş'], ['sor', 'Sorumlu'], ['ok', 'Yapıldı', 'chk']], function () { return AYLIK_VARS[a].map(function (x) { return { is: x, sor: '', ok: false }; }); }]; }),
    yap: function (v) { var sec = v.ay === '__hepsi' ? AYLAR2 : [v.ay]; var b = ust('AYLIK YÖNETİM AKIŞI', egitimYili()); sec.forEach(function (a) { var i = AYLAR2.indexOf(a); var r = v['m' + i] || []; var ok = r.filter(function (x) { return x.ok; }).length; b.push({ t: 'h2', x: a + ' (' + ok + '/' + r.length + ' tamamlandı)' }); b.push(tablo(['S.No', 'İş', 'Sorumlu', 'Durum'], r.map(function (x, j) { return [String(j + 1), x.is, x.sor, x.ok ? '✓ Yapıldı' : '☐']; }))); }); b.push({ t: 'note', x: 'Liste genel bir yol haritasıdır; tarihler her yıl MEB çalışma takvimi ve il/ilçe yazılarına göre kontrol edilmelidir.' }); b.push(imza(myImza(), mudurImza())); return b; } }];

  /* =====================================================================
     MYP 8) ÖĞRENCİ İŞLERİ EKLERİ
     ===================================================================== */
  var OGR_ORTAK = [['ogr', 'Öğrencinin adı soyadı', 'txt', ''], ['sinif', 'Sınıfı', 'txt', '9/A'], ['no', 'Okul numarası', 'txt', '']];
  function veliDilekce(govde, v, ekKv) { return [{ t: 'center', x: tr(okulAd() + ' MÜDÜRLÜĞÜNE') }].concat(govde.map(function (x) { return typeof x === 'string' ? { t: 'p', x: x } : x; })).concat([{ t: 'kv', rows: [['Öğrenci', v.ogr || '……'], ['Sınıf / no', v.sinif + ' / ' + (v.no || '……')]].concat(ekKv || []).concat([['Veli adı soyadı', v.veli || '……'], ['Telefon', v.tel || '……'], ['Tarih', bugun()]]) }, imzaSag(v.veli || '……', 'Veli')]); }
  var VELI = [['veli', 'Veli adı soyadı', 'txt', ''], ['tel', 'Veli telefonu', 'txt', '']];
  var OGRENCI = [
    { id: 'oi_secmeli', ad: 'Seçmeli ders veli dilekçesi', acik: 'Velinin öğrencisi için seçtiği seçmeli dersleri bildirdiği dilekçe.',
      alanlar: OGR_ORTAK.concat(VELI).concat([['dersler', 'Seçilen dersler', 'rows', [['d', 'Ders'], ['s', 'Haftalık saat', 'num', { min: 1, max: 10, v: 2 }]], function () { return [{ d: '', s: 2 }]; }]]),
      yap: function (v) { return veliDilekce([egitimYili() + ' eğitim-öğretim yılında velisi bulunduğum öğrencinin aşağıdaki seçmeli dersleri almasını istiyorum. Gereğini arz ederim.', tablo(['S.No', 'Ders', 'Haftalık saat'], satirBl(v.dersler, ['d', 's']))], v); } },
    { id: 'oi_sube', ad: 'Ortaokul şube değişikliği dilekçesi', acik: 'Velinin öğrencisinin şubesinin değiştirilmesi talebi.',
      alanlar: OGR_ORTAK.concat(VELI).concat([['yeni', 'İstenen şube', 'txt', '6/B'], ['gerekce', 'Gerekçe', 'area', '']]),
      yap: function (v) { return veliDilekce(['Velisi bulunduğum ve okulunuz ' + v.sinif + ' şubesinde öğrenim gören öğrencinin, aşağıdaki gerekçe ile ' + v.yeni + ' şubesine alınmasını arz ederim.', 'Gerekçe: ' + (v.gerekce || '……')], v, [['İstenen şube', v.yeni]]); } },
    { id: 'oi_nakil', ad: 'Nakil giden öğrenci not formu', acik: 'Nakil giden öğrencinin ayrıldığı tarihe kadar aldığı puanları gösterir.', yatay: true,
      alanlar: OGR_ORTAK.concat([['gidilen', 'Nakil gittiği okul', 'txt', ''], ['tarih', 'Nakil tarihi', 'date', '', bugun], ['devamsiz', 'Devamsızlık (özürlü / özürsüz gün)', 'txt', '0 / 0'],
        ['dersler', 'Dersler ve puanlar', 'rows', [['d', 'Ders'], ['y1', '1. sınav'], ['y2', '2. sınav'], ['p1', 'Performans 1'], ['p2', 'Performans 2'], ['pr', 'Proje']], function () { return ['Türk Dili ve Edebiyatı', 'Matematik', 'Fizik'].map(function (d) { return { d: d, y1: '', y2: '', p1: '', p2: '', pr: '' }; }); }]]),
      yap: function (v) { return tutanak('NAKİL GİDEN ÖĞRENCİ NOT FORMU', [['Öğrenci', (v.ogr || '……') + ' · ' + v.sinif + ' · ' + (v.no || '')], ['Nakil gittiği okul', v.gidilen || '……'], ['Nakil tarihi', v.tarih], ['Devamsızlık', v.devamsiz]], [tablo(['S.No', 'Ders', '1. sınav', '2. sınav', 'Performans 1', 'Performans 2', 'Proje'], satirBl(v.dersler, ['d', 'y1', 'y2', 'p1', 'p2', 'pr'])), 'Yukarıdaki puanlar öğrencinin okulumuzdan ayrıldığı tarihe kadar aldığı puanlardır.'], [myImza(), mudurImza()]); } },
    { id: 'oi_eokul', ad: 'e-Okul not girişi talep çizelgesi', acik: 'Süresi geçen not girişleri için öğretmenlerin talep ettiği açılışları listeler.', yatay: true,
      alanlar: [['donem', 'Dönem', 'sel', ['1. dönem', '2. dönem']], ['talepler', 'Talepler', 'rows', [['ogretmen', 'Öğretmen'], ['ders', 'Ders'], ['sube', 'Şube'], ['tur', 'Not türü', 'sel', ['1. sınav', '2. sınav', 'Performans', 'Proje', 'Davranış']], ['gerekce', 'Gerekçe']], function () { return [{ ogretmen: '', ders: '', sube: '', tur: '1. sınav', gerekce: 'Raporlu olduğu için süresinde girilemedi' }]; }]],
      yap: function (v) { return tutanak('E-OKUL NOT GİRİŞİ TALEP ÇİZELGESİ', [['Dönem', egitimYili() + ' · ' + v.donem], ['Talep sayısı', String((v.talepler || []).length)]], [tablo(['S.No', 'Öğretmen', 'Ders', 'Şube', 'Not türü', 'Gerekçe', 'İmza'], satirBl(v.talepler, ['ogretmen', 'ders', 'sube', 'tur', 'gerekce']).map(function (r) { return r.concat(['']); }))], [myImza(), mudurImza()]); } },
    { id: 'oi_diploma', ad: 'Diploma kayıp dilekçesi ve kayıt örneği', acik: 'Diplomasını kaybeden mezunun dilekçesi ile okulun düzenleyeceği diploma kayıt örneği (iki sayfa).',
      alanlar: [['ad', 'Mezunun adı soyadı', 'txt', ''], ['yil', 'Mezuniyet yılı', 'txt', ''], ['alan', 'Alanı / dalı', 'txt', ''], ['dipNo', 'Diploma no', 'txt', ''], ['dipTarih', 'Diploma tarihi', 'date', ''], ['tel', 'Telefon', 'txt', ''], ['neden', 'Kayıp şekli', 'sel', ['Kayboldu', 'Yıprandı / kullanılamaz hâle geldi', 'Çalındı']]],
      yap: function (v) { return { sayfalar: [[{ t: 'center', x: tr(okulAd() + ' MÜDÜRLÜĞÜNE') }, { t: 'p', x: 'Okulunuzdan ' + (v.yil || '……') + ' yılında ' + (v.alan || '……') + ' alanından mezun oldum. Diplomam ' + v.neden.toLocaleLowerCase('tr-TR') + '. Diploma kayıt örneğinin tarafıma verilmesini arz ederim.' }, { t: 'kv', rows: [['Adı soyadı', v.ad || '……'], ['Telefon', v.tel || '……'], ['Tarih', bugun()]] }, imzaSag(v.ad || '……', 'Mezun')],
        tutanak('DİPLOMA KAYIT ÖRNEĞİ', [['Adı soyadı', v.ad || '……'], ['Mezuniyet yılı', v.yil || '……'], ['Alanı / dalı', v.alan || '……'], ['Diploma no / tarihi', (v.dipNo || '……') + ' / ' + (v.dipTarih || '……')]], ['Yukarıda bilgileri yazılı kişinin okulumuzdan mezun olduğu, okul kayıtlarımızla doğrulanmıştır. Bu belge kaybolan diplomanın yerine geçmek üzere, kişinin isteği üzerine düzenlenmiştir.'], ['', '', mudurImza()])] }; } },
    { id: 'oi_tasdik', ad: 'Tasdikname taslağı', acik: 'Okuldan ayrılan öğrencinin öğrenim durumunu gösteren tasdikname için kontrol taslağı. Resmî tasdikname e-Okul üzerinden alınır.',
      alanlar: OGR_ORTAK.concat([['giris', 'Okula giriş tarihi', 'date', ''], ['ayrilis', 'Ayrılış tarihi', 'date', '', bugun], ['dersler', 'Dersler', 'rows', [['d', 'Ders'], ['s', 'Haftalık saat', 'num', { min: 1, max: 20, v: 2 }], ['p', 'Yılsonu puanı']], function () { return [{ d: 'Türk Dili ve Edebiyatı', s: 5, p: '' }]; }]]),
      yap: function (v) { return tutanak('TASDİKNAME (KONTROL TASLAĞI)', [['Öğrenci', v.ogr || '……'], ['Sınıf / no', v.sinif + ' / ' + (v.no || '')], ['Giriş / ayrılış', (v.giris || '……') + ' / ' + v.ayrilis]], [tablo(['S.No', 'Ders', 'Haftalık saat', 'Yılsonu puanı'], satirBl(v.dersler, ['d', 's', 'p'])), { t: 'note', x: 'Bu taslak kontrol amaçlıdır. Resmî tasdikname e-Okul sisteminden düzenlenip onaylanır.' }], [myImza(), mudurImza()]); } },
    { id: 'oi_devamsiz', ad: 'Sürekli devamsız öğrenci tutanağı', acik: 'Uzun süre okula gelmeyen öğrenci için yapılan bildirimleri ve sonucu kayda geçirir.',
      alanlar: OGR_ORTAK.concat([['ilk', 'Devamsızlığın başladığı tarih', 'date', ''], ['gun', 'Devamsız gün sayısı', 'num', { min: 1, max: 200 }, 10], ['bildirim', 'Yapılan bildirimler', 'rows', [['tarih', 'Tarih'], ['yol', 'Yol', 'sel', ['Telefon', 'e-Okul mesajı', 'Yazılı bildirim / mektup', 'Ev ziyareti']], ['sonuc', 'Sonuç']], function () { return [{ tarih: '', yol: 'Telefon', sonuc: '' }]; }], ['karar', 'Karar / yapılacak işlem', 'area', ''], ['ekip', 'Tutanağı düzenleyenler', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Sınıf rehber öğretmeni', 'Rehber öğretmen'])]]),
      yap: function (v) { return tutanak('SÜREKLİ DEVAMSIZ ÖĞRENCİ TUTANAĞI', [['Öğrenci', (v.ogr || '……') + ' · ' + v.sinif + ' · ' + (v.no || '')], ['Devamsızlık başlangıcı', v.ilk || '……'], ['Devamsız gün', String(v.gun)]], [{ t: 'h2', x: 'Yapılan bildirimler' }, tablo(['S.No', 'Tarih', 'Yol', 'Sonuç'], satirBl(v.bildirim, ['tarih', 'yol', 'sonuc'])), { t: 'h2', x: 'Karar' }, v.karar || '……………………', 'Öğrencinin devam durumu izlenmeye devam edilecek; zorunlu öğrenim çağındaki öğrenciler için mevzuattaki bildirimler yapılacaktır.'], uyeAdlari(v.ekip)); } },
    { id: 'oi_baskan', ad: 'Sınıf başkanı seçim tutanağı', acik: 'Oyları girin; başkan ve yardımcı kendiliğinden belirlenir.',
      alanlar: [['sinif', 'Sınıf / şube', 'txt', '9/A'], ['tarih', 'Tarih', 'date', '', bugun], ['rehber', 'Sınıf rehber öğretmeni', 'txt', ''], ['mevcut', 'Sınıf mevcudu', 'num', { min: 1, max: 60 }, 30], ['adaylar', 'Adaylar', 'rows', [['ad', 'Aday'], ['oy', 'Oy', 'num', { min: 0, v: 0 }]], function () { return [{ ad: '', oy: 0 }, { ad: '', oy: 0 }]; }]],
      yap: function (v) { var a = (v.adaylar || []).slice().sort(function (x, y) { return n0(y.oy) - n0(x.oy); }), top = a.reduce(function (s, x) { return s + n0(x.oy); }, 0); return tutanak('SINIF BAŞKANI SEÇİM TUTANAĞI', [['Sınıf / şube', v.sinif], ['Tarih', v.tarih], ['Mevcut / kullanılan oy', v.mevcut + ' / ' + top]], [tablo(['Sıra', 'Aday', 'Oy'], satirBl(a, ['ad', 'oy'])), 'Gizli oy, açık sayım ile yapılan seçimde ' + ((a[0] && a[0].ad) || '……') + ' sınıf başkanı, ' + ((a[1] && a[1].ad) || '……') + ' başkan yardımcısı seçilmiştir.'], ['Sınıf rehber öğretmeni\n' + (v.rehber || ''), 'Sayım görevlisi öğrenci', 'Sayım görevlisi öğrenci']); } }
  ];

  /* =====================================================================
     MYP 9) PERSONEL EK BELGELERİ
     ===================================================================== */
  var PERSONEL = [
    { id: 'p_mal', ad: 'Mal bildirim formu (beyan taslağı)', acik: 'Mal bildirimini hazırlarken kullanılacak beyan taslağı. Resmî bildirim e-Devlet mal bildirimi hizmetinden yapılır.',
      alanlar: [['ad', 'Adı soyadı', 'txt', ''], ['unvan', 'Unvanı', 'txt', 'Öğretmen'], ['neden', 'Bildirim nedeni', 'sel', ['Göreve başlama', 'Sonu 0 ve 5 ile biten yıllar (dönemsel)', 'Mal varlığında önemli değişiklik', 'Görevden ayrılma']],
        ['tasinmaz', 'Taşınmazlar', 'rows', [['tur', 'Türü'], ['yer', 'Yeri'], ['pay', 'Hisse'], ['edinme', 'Edinme tarihi / şekli']], []], ['tasit', 'Taşıtlar', 'rows', [['tur', 'Türü'], ['model', 'Marka / model yılı'], ['edinme', 'Edinme tarihi']], []],
        ['para', 'Para, mevduat ve menkul kıymetler', 'rows', [['tur', 'Türü'], ['tutar', 'Tutarı']], []], ['borc', 'Borçlar', 'rows', [['kime', 'Alacaklı'], ['tutar', 'Tutarı']], []], ['es', 'Eş ve velayetteki çocukların mal varlığı aynı forma eklendi mi?', 'sel', EH]],
      yap: function (v) { function s(b, h, r, k) { return [{ t: 'h2', x: b }, tablo(['S.No'].concat(h), r.length ? satirBl(r, k) : [['—', 'Yoktur'].concat(h.slice(1).map(function () { return ''; }))])]; }
        return tutanak('MAL BİLDİRİMİ BEYAN TASLAĞI', [['Adı soyadı', v.ad || '……'], ['Unvanı / kurumu', v.unvan + ' · ' + okulAd()], ['Bildirim nedeni', v.neden], ['Eş ve çocuklar dahil', v.es]], [].concat(s('Taşınmazlar', ['Türü', 'Yeri', 'Hisse', 'Edinme'], v.tasinmaz, ['tur', 'yer', 'pay', 'edinme'])).concat(s('Taşıtlar', ['Türü', 'Marka / model', 'Edinme'], v.tasit, ['tur', 'model', 'edinme'])).concat(s('Para ve menkul kıymetler', ['Türü', 'Tutarı'], v.para, ['tur', 'tutar'])).concat(s('Borçlar', ['Alacaklı', 'Tutarı'], v.borc, ['kime', 'tutar'])).concat([{ t: 'note', x: 'Bu sayfa hazırlık taslağıdır, kimlik numarası içermez. Resmî bildirim e-Devlet üzerinden yapılır; taslak kişide kalır, okulda saklanmaz.' }]), ['', '', 'Beyan eden\n' + (v.ad || '')]); } },
    { id: 'p_gelmeme', ad: 'Göreve gelmeme tespit tutanağı', acik: 'Personelin izinsiz ve mazeretsiz göreve gelmediğinin tespiti.',
      alanlar: [['ad', 'Personelin adı soyadı', 'txt', ''], ['unvan', 'Unvanı', 'txt', 'Öğretmen'], ['tarih', 'Tarih', 'date', '', bugun], ['saat', 'Tespit saati', 'txt', '09.00'], ['ders', 'Boş geçen ders / görev', 'txt', '1-4. dersler'], ['haber', 'Okula haber verdi mi?', 'sel', ['Hayır', 'Evet, ancak mazeret belgelenmedi']], ['ulasildi', 'Kendisine ulaşılmaya çalışıldı mı?', 'sel', ['Evet, ulaşılamadı', 'Evet, ulaşıldı', 'Hayır']], ['tespit', 'Tespit edenler', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Nöbetçi öğretmen', 'Öğretmen'])]],
      yap: function (v) { return tutanak('GÖREVE GELMEME TESPİT TUTANAĞI', [['Personel', (v.ad || '……') + ' · ' + v.unvan], ['Tarih / saat', v.tarih + ' · ' + v.saat], ['Boş geçen görev', v.ders], ['Haber verme', v.haber], ['Ulaşılma', v.ulasildi]], ['Yukarıda adı yazılı personelin belirtilen tarihte izinsiz ve mazeretini bildirmeden göreve gelmediği tarafımızca tespit edilmiştir. İş bu tutanak birlikte düzenlenerek imza altına alınmıştır.'], uyeAdlari(v.tespit)); } },
    { id: 'p_devir', ad: 'Okul müdürü görev devir teslim tutanağı', acik: 'Müdürlük görevinin devrinde teslim edilen her şeyi madde madde listeler.',
      alanlar: [['devreden', 'Devreden', 'txt', ''], ['devralan', 'Devralan', 'txt', ''], ['tarih', 'Tarih', 'date', '', bugun], ['neden', 'Devir nedeni', 'sel', ['Atama / yer değiştirme', 'Görevlendirme', 'İzin / rapor süresince vekâlet', 'Emeklilik']],
        ['kalemler', 'Teslim edilenler', 'rows', [['ne', 'Teslim edilen'], ['durum', 'Durum', 'sel', ['Teslim edildi', 'Eksik', 'Yok']], ['not', 'Açıklama']], function () { return ['Resmî mühür ve kaşeler', 'Kasa ve oda anahtarları', 'MEBBİS / e-Okul / DYS yetki devri', 'Taşınır kayıt ve sayım belgeleri', 'Okul aile birliği defter ve belgeleri', 'Banka hesapları ve imza yetkisi', 'Arşiv ve gizli evrak', 'Süreli yazılar ve devam eden işler listesi', 'Personel özlük dosyaları', 'Sözleşmeler (kantin, servis, temizlik)'].map(function (x) { return { ne: x, durum: 'Teslim edildi', not: '' }; }); }]],
      yap: function (v) { return tutanak('OKUL MÜDÜRÜ GÖREV DEVİR TESLİM TUTANAĞI', [['Kurum', okulAd()], ['Devreden', v.devreden || '……'], ['Devralan', v.devralan || '……'], ['Tarih', v.tarih], ['Neden', v.neden]], [tablo(['S.No', 'Teslim edilen', 'Durum', 'Açıklama'], satirBl(v.kalemler, ['ne', 'durum', 'not'])), 'Yukarıda belirtilen belge, malzeme ve yetkiler eksiksiz olarak teslim edilmiş ve teslim alınmıştır.'], ['Devreden\n' + (v.devreden || ''), 'Devralan\n' + (v.devralan || ''), 'Tanık']); } },
    { id: 'p_nobet', ad: 'Nöbet muafiyeti dilekçesi', acik: 'Öğretmenin nöbet görevinden muaf tutulma talebi.',
      alanlar: [['ad', 'Adı soyadı', 'txt', ''], ['brans', 'Branşı', 'txt', ''], ['gerekce', 'Gerekçe', 'sel', ['Gebelik', 'Sağlık raporu', 'Engellilik durumu', 'Bakmakla yükümlü olduğu engelli yakını', 'Diğer']], ['aciklama', 'Açıklama', 'area', ''], ['donem', 'Talep edilen dönem', 'txt', '', egitimYili], ['ekler', 'Ekler', 'liste', 'Ek', ['Sağlık raporu / ilgili belge']]],
      yap: function (v) { return [{ t: 'center', x: tr(okulAd() + ' MÜDÜRLÜĞÜNE') }, { t: 'p', x: 'Okulunuzda ' + (v.brans || '……') + ' öğretmeni olarak görev yapmaktayım. ' + v.gerekce + ' nedeniyle ' + v.donem + ' döneminde nöbet görevinden muaf tutulmamı arz ederim.' }, v.aciklama ? { t: 'p', x: v.aciklama } : null, { t: 'kv', rows: [['Adı soyadı', v.ad || '……'], ['Tarih', bugun()]] }, imzaSag(v.ad || '……', 'Öğretmen'), { t: 'p', x: 'Ekler:' }, { t: 'ol', items: v.ekler.filter(Boolean).length ? v.ekler.filter(Boolean) : ['—'] }].filter(Boolean); } },
    { id: 'p_terfi', ad: 'Derece ve kademe terfi onay formu', acik: 'Terfi zamanı gelen personelin derece/kademe ilerlemesi için onay listesi.', yatay: true,
      alanlar: [['tarih', 'Onay tarihi', 'date', '', bugun], ['kisiler', 'Personel', 'rows', [['ad', 'Adı soyadı'], ['unvan', 'Unvanı'], ['eski', 'Mevcut derece/kademe'], ['yeni', 'Yeni derece/kademe'], ['tarih', 'Terfi tarihi'], ['tur', 'Tür', 'sel', ['Kademe', 'Derece', 'Öğrenim değişikliği']]], function () { return [{ ad: '', unvan: 'Öğretmen', eski: '1/3', yeni: '1/4', tarih: '', tur: 'Kademe' }]; }]],
      yap: function (v) { return tutanak('DERECE VE KADEME TERFİ ONAY FORMU', [['Kurum', okulAd()], ['Personel sayısı', String((v.kisiler || []).length)]], [tablo(['S.No', 'Adı soyadı', 'Unvanı', 'Mevcut', 'Yeni', 'Terfi tarihi', 'Tür'], satirBl(v.kisiler, ['ad', 'unvan', 'eski', 'yeni', 'tarih', 'tur'])), 'Yukarıda bilgileri yazılı personelin, 657 sayılı Devlet Memurları Kanunu hükümleri gereğince belirtilen tarihlerden geçerli olmak üzere terfilerinin yapılmasını olurlarınıza arz ederim.', imzaSag(prof().my || '……', 'Müdür Yardımcısı'), onay(v.tarih)], null); } }
  ];

  /* =====================================================================
     MYP 10) NORM KADRO HESABI
     ===================================================================== */
  function normGenel(h) { h = n0(h); if (h < 6) return 0; if (h < 31) return 1; if (h < 42) return 2; return Math.floor(h / 21) + (h % 21 >= 15 ? 1 : 0); }
  function normAtolye(h) { h = n0(h); if (h < 15) return 0; if (h < 41) return 1; if (h < 81) return 2; if (h < 121) return 3; if (h < 161) return 4; if (h < 201) return 5; return Math.floor(h / 40) + (h % 40 >= 20 ? 1 : 0); }
  function normMY(kademe, ogr) { ogr = n0(ogr); if (kademe === 'İlkokul') { if (ogr < 100) return 0; if (ogr < 601) return 1; if (ogr < 1201) return 2; if (ogr < 1801) return 3; if (ogr < 2401) return 4; return 5; } if (ogr < 501) return 1; if (ogr < 1001) return 2; if (ogr < 1501) return 3; if (ogr < 2001) return 4; return 5; }
  var NORM = [{ id: 'n_norm', ad: 'Öğretmen ve yönetici norm hesabı', acik: 'Alan bazında haftalık ders yükünü girin; öğretmen normu, müdür yardımcısı normu ve ihtiyaç/fazla durumu hesaplanır. Bu bir kontrol hesabıdır; kesin norm MEBBİS norm modülünde belirlenir.', yatay: true,
    alanlar: [['kademe', 'Okul kademesi', 'sel', ['Ortaöğretim (lise)', 'Ortaokul', 'İlkokul']], ['ogr', 'Toplam öğrenci sayısı (ana sınıfı dahil)', 'num', { min: 0, step: 10 }, 600],
      ['alanlar', 'Alanlar', 'rows', [['ad', 'Alan'], ['tur', 'Tür', 'sel', ['Genel bilgi / meslek dersi', 'Atölye / laboratuvar']], ['yuk', 'Haftalık ders yükü (saat)', 'num', { min: 0, v: 0 }], ['mevcut', 'Mevcut öğretmen', 'num', { min: 0, v: 0 }]], function () { return [{ ad: 'Türk Dili ve Edebiyatı', tur: 'Genel bilgi / meslek dersi', yuk: 60, mevcut: 3 }, { ad: 'Matematik', tur: 'Genel bilgi / meslek dersi', yuk: 72, mevcut: 3 }, { ad: 'Elektrik-Elektronik Tek. (atölye)', tur: 'Atölye / laboratuvar', yuk: 130, mevcut: 3 }]; }]],
    ek: [['ilave', 'İlave müdür yardımcısı gerekçeleri', 'rows', [['ad', 'Gerekçe'], ['var', 'Var', 'chk']], function () { return ['Yatılı veya pansiyonlu', 'Döner sermaye işletmesi', 'Tam gün tam yıl / açık öğretim yüz yüze eğitim', 'İşletmelerde meslekî eğitime en az 100 öğrenci', 'En az 500 sigortalı öğrencisi olan MTE kurumu', 'Eğitim kampüsü içinde'].map(function (x) { return { ad: x, var: false }; }); }], ['myMevcut', 'Mevcut müdür yardımcısı', 'num', { min: 0, max: 10 }, 2],
      ['dersler', 'Ders yükünü dersten hesapla (isteğe bağlı): her satırın yükü alan yüküne eklenir', 'rows', [['alan', 'Alan (yukarıdaki adla aynı)'], ['ders', 'Ders'], ['saat', 'Haftalık saat', 'num', { min: 0, v: 2 }], ['sube', 'Şube', 'num', { min: 0, v: 1 }], ['grup', 'Grup', 'num', { min: 1, max: 5, v: 1 }]], []]],
    yap: function (v) {
      var ekYuk = {}; (v.dersler || []).forEach(function (d) { var k = String(d.alan || '').trim(); ekYuk[k] = (ekYuk[k] || 0) + n0(d.saat) * n0(d.sube) * Math.max(1, n0(d.grup)); });
      var topN = 0, topM = 0;
      var rows = (v.alanlar || []).map(function (a, i) { var y = n0(a.yuk) + (ekYuk[String(a.ad || '').trim()] || 0); var nn = /Atölye/.test(a.tur) ? normAtolye(y) : normGenel(y); var f = n0(a.mevcut) - nn; topN += nn; topM += n0(a.mevcut); return [String(i + 1), a.ad, /Atölye/.test(a.tur) ? 'Atölye/lab.' : 'Genel', String(y), String(nn), String(a.mevcut), f > 0 ? f + ' fazla' : f < 0 ? (-f) + ' ihtiyaç' : 'Denk']; });
      var ilave = (v.ilave || []).filter(function (x) { return x.var; }).length, my = normMY(v.kademe, v.ogr) + ilave, sinir = n0(v.ogr) >= 1500 ? 7 : 6; if (my > sinir) my = sinir;
      return tutanak('NORM KADRO KONTROL HESABI', [['Kurum', okulAd()], ['Kademe / öğrenci', v.kademe + ' · ' + v.ogr], ['Müdür yardımcısı normu', my + ' (öğrenci sayısına göre ' + normMY(v.kademe, v.ogr) + ', ilave ' + ilave + ', üst sınır ' + sinir + ') · mevcut ' + v.myMevcut], ['Öğretmen normu toplamı / mevcut', topN + ' / ' + topM]],
        [tablo(['S.No', 'Alan', 'Tür', 'Haftalık yük', 'Norm', 'Mevcut', 'Durum'], rows), { t: 'note', x: 'Genel bilgi ve meslek dersleri: 6-30 saat 1, 31-41 saat 2, sonrası her 21 saate 1 ve artan en az 15 saate 1 norm. Atölye ve laboratuvar: 15-40 saat 1, 41-80 saat 2, 81-120 saat 3, 121-160 saat 4, 161-200 saat 5, sonrası her 40 saate 1 ve artan en az 20 saate 1 norm. Müdür ve müdür yardımcılarının okuttuğu dersler ilgili alanın yükünden düşülmelidir. Kesin norm MEBBİS norm modülünde il/ilçe onayıyla belirlenir.' }], [myImza(), mudurImza()]); } }];

  /* =====================================================================
     İKİ UYGULAMA) KAR TATİLİ TELAFİ EĞİTİMİ
     ===================================================================== */
  var KAR_GUN = function () { return [{ t: '', g: 'Cumartesi', saat: '09.00-12.10', ders: '' }]; };
  var KAR = [
    { id: 'kt_program', ad: 'Telafi programı ve üst yazı', acik: 'Kar tatili nedeniyle işlenemeyen derslerin telafi programı ve ilçe millî eğitim müdürlüğüne üst yazı.',
      alanlar: [['sayi', 'Sayı', 'txt', ''], ['muhatap', 'Muhatap', 'txt', '', function () { return (prof().ilce || '……') + ' İlçe Millî Eğitim Müdürlüğüne'; }], ['ilgi', 'İlgi', 'txt', 'Valilik / Kaymakamlık eğitime ara verme kararı'], ['kayip', 'Eğitime ara verilen günler', 'liste', 'Tarih', ['']], ['saat', 'Telafi edilecek toplam ders saati', 'num', { min: 1, max: 200 }, 6],
        ['gunler', 'Telafi günleri', 'rows', [['t', 'Tarih'], ['g', 'Gün', 'sel', ['Cumartesi', 'Pazar', 'Hafta içi ders sonrası', 'Yarıyıl tatili']], ['saat', 'Saat aralığı'], ['ders', 'Dersler / sınıflar']], KAR_GUN]],
      yap: function (v) { return yazi({ sayi: v.sayi, konu: 'Kar tatili telafi eğitim programı', muhatap: v.muhatap, ilgi: [v.ilgi], govde: ['İlgi karar gereğince ' + (v.kayip.filter(Boolean).join(', ') || '……') + ' tarihlerinde eğitime ara verilmiş olup bu günlerde işlenemeyen toplam ' + v.saat + ' ders saatinin aşağıdaki program ile telafi edilmesi planlanmıştır.', tablo(['S.No', 'Tarih', 'Gün', 'Saat', 'Dersler / sınıflar'], satirBl(v.gunler, ['t', 'g', 'saat', 'ders'])), 'Telafi eğitimi süresince öğrenci servis ve nöbet hizmetleri planlanmış, velilere yazılı bilgi verilecektir. Bilgilerinize ve gereğini arz ederim.'], ekler: ['Telafi eğitimi programı', 'Görevlendirme listesi'] }); } },
    { id: 'kt_gorev', ad: 'Telafi eğitimi görevlendirme oluru', acik: 'Telafi derslerine girecek öğretmenlerin görevlendirilmesi.', yatay: true,
      alanlar: [['tarih', 'Olur tarihi', 'date', '', bugun], ['liste', 'Görevlendirilen öğretmenler', 'rows', [['ad', 'Öğretmen'], ['brans', 'Branş'], ['sinif', 'Sınıf / şube'], ['t', 'Tarih'], ['s', 'Ders saati', 'num', { min: 1, max: 10, v: 2 }]], function () { return [{ ad: '', brans: '', sinif: '', t: '', s: 2 }]; }]],
      yap: function (v) { var top = (v.liste || []).reduce(function (s, r) { return s + n0(r.s); }, 0); return tutanak('KAR TATİLİ TELAFİ EĞİTİMİ GÖREVLENDİRME OLURU', [['Kurum', okulAd()], ['Toplam ders saati', String(top)]], ['Eğitime ara verilen günlerde işlenemeyen derslerin telafisi için aşağıda adı yazılı öğretmenlerin belirtilen gün ve saatlerde görevlendirilmesini olurlarınıza arz ederim.', tablo(['S.No', 'Öğretmen', 'Branş', 'Sınıf / şube', 'Tarih', 'Ders saati', 'Tebliğ imza'], satirBl(v.liste, ['ad', 'brans', 'sinif', 't', 's']).map(function (r) { return r.concat(['']); })), imzaSag(prof().my || '……', 'Müdür Yardımcısı'), onay(v.tarih)], null); } },
    { id: 'kt_veli', ad: 'Telafi eğitimi veli bilgilendirme yazısı', acik: 'Velilere telafi günlerini, saatlerini ve servis durumunu bildiren yazı.',
      alanlar: [['gunler', 'Telafi günleri ve saatleri', 'liste', 'Gün / saat', ['Cumartesi 09.00-12.10']], ['servis', 'Servis hizmeti', 'sel', ['Servis hizmeti verilecektir', 'Servis hizmeti verilmeyecektir', 'Servis saatleri ayrıca bildirilecektir']], ['not', 'Ek açıklama', 'area', 'Örn. Öğrencilerin okul kıyafeti ile gelmeleri gerekmektedir.']],
      yap: function (v) { return [{ t: 'center', x: tr(okulAd()) }, { t: 'h1', x: 'SAYIN VELİMİZ' }, { t: 'p', x: 'Kar yağışı nedeniyle eğitime ara verilen günlerde işlenemeyen dersler, öğrencilerimizin öğrenme kaybı yaşamaması için aşağıdaki gün ve saatlerde telafi edilecektir.' }, { t: 'ul', items: v.gunler.filter(Boolean) }, { t: 'p', x: v.servis + '.' }, v.not ? { t: 'p', x: v.not } : null, { t: 'p', x: 'Öğrencilerimizin telafi derslerine katılımı için desteğinizi rica ederiz.' }, imzaSag()].filter(Boolean); } },
    { id: 'kt_yoklama', ad: 'Telafi eğitimi yoklama çizelgesi', acik: 'Öğrenci listesinden şube seçin; telafi günleri sütun olarak gelir.', yatay: true,
      alanlar: [['sube', 'Şube', 'sel', subeSecenek('kt_yoklama'), '__hepsi'], ['ders', 'Ders', 'txt', ''], ['ogretmen', 'Öğretmen', 'txt', '', function () { return prof().ad || ''; }], ['gunler', 'Telafi günleri (sütun)', 'liste', 'Tarih', ['', '']], ['bos', 'Liste yoksa boş satır sayısı', 'num', { min: 0, max: 60 }, 30], ['elle', 'Listede olmayan öğrenciler (her satıra "9/A 101 Ad Soyad")', 'area', '']],
      yap: function (v) { var g = v.gunler.length ? v.gunler.map(function (x, i) { return x || ((i + 1) + '. gün'); }) : ['1. gün']; var L = ogrListesi(v.elle, v.sube).sort(noSira); var rows = L.map(function (o, i) { return [String(i + 1), o.no, o.ad].concat(g.map(function () { return ''; })); }); if (!rows.length) for (var i = 0; i < v.bos; i++) rows.push([String(i + 1), '', ''].concat(g.map(function () { return ''; })));
        return tutanak('KAR TATİLİ TELAFİ EĞİTİMİ YOKLAMA ÇİZELGESİ', [['Şube', v.sube === '__hepsi' ? 'Tüm liste' : v.sube], ['Ders / öğretmen', (v.ders || '……') + ' · ' + (v.ogretmen || '……')]], [tablo(['S.No', 'No', 'Adı soyadı'].concat(g), rows, { small: true }), { t: 'note', x: 'Gelen öğrenci için ✓, gelmeyen için X yazınız.' }], ['Öğretmen\n' + (v.ogretmen || ''), '', myImza()]); } },
    { id: 'kt_sonuc', ad: 'Telafi eğitimi sonuç raporu', acik: 'Planlanan ve yapılan telafi saatlerini, katılımı ve değerlendirmeyi özetler.',
      alanlar: [['subeler', 'Şubeler', 'rows', [['sube', 'Şube'], ['plan', 'Planlanan saat', 'num', { min: 0, v: 6 }], ['yap', 'Yapılan saat', 'num', { min: 0, v: 6 }], ['mevcut', 'Mevcut', 'num', { min: 0, v: 30 }], ['katilan', 'Ortalama katılan', 'num', { min: 0, v: 25 }]], function () { return [{ sube: '9/A', plan: 6, yap: 6, mevcut: 30, katilan: 26 }]; }], ['degerlendirme', 'Değerlendirme', 'area', 'Telafi sürecinde yaşananlar ve öneriler']],
      yap: function (v) { var P = 0, Y = 0, M = 0, K = 0; var rows = (v.subeler || []).map(function (r, i) { P += n0(r.plan); Y += n0(r.yap); M += n0(r.mevcut); K += n0(r.katilan); return [String(i + 1), r.sube, String(r.plan), String(r.yap), String(r.mevcut), String(r.katilan), (n0(r.mevcut) ? Math.round(n0(r.katilan) / n0(r.mevcut) * 100) : 0) + '%']; });
        return tutanak('KAR TATİLİ TELAFİ EĞİTİMİ SONUÇ RAPORU', [['Kurum', okulAd()], ['Planlanan / yapılan saat', P + ' / ' + Y], ['Genel katılım', (M ? Math.round(K / M * 100) : 0) + '%']], [tablo(['S.No', 'Şube', 'Planlanan', 'Yapılan', 'Mevcut', 'Katılan', 'Katılım'], rows), { t: 'h2', x: 'Değerlendirme' }, v.degerlendirme || '……………………………………'], [APP === 'oy' ? 'Öğretmen\n' + (prof().ad || '') : myImza(), mudurImza()]); } }
  ];

  /* =====================================================================
     OY) SINIF OTURMA PLANI · SINAV KELEBEK SİSTEMİ · DERS KESİM · EGZERSİZ
     ===================================================================== */
  function oturmaTablo(grid, sutun, kisi, baslik) {
    var head = []; for (var c = 0; c < sutun; c++) head.push((c + 1) + '. sıra dizisi');
    var rows = grid.map(function (r) { return r.map(function (masa) { return masa.map(function (o) { return o ? kisaAd(o) + (o.sinif && o.sinif !== 'Elle' && baslik ? ' (' + o.sinif + ')' : '') : '—'; }).join('\n'); }); });
    return { t: 'table', head: head, rows: rows, small: kisi > 1 };
  }
  var OTURMA = [{ id: 'ot_plan', ad: 'Sınıf oturma planı', acik: 'Şubeyi ve sınıf düzenini seçin. "Karıştırma no" değiştikçe yeni bir yerleşim üretilir.',
    alanlar: [['sube', 'Şube', 'sel', subeSecenek('ot_plan'), '__hepsi'], ['sira', 'Sıra (ön-arka) sayısı', 'num', { min: 1, max: 12 }, 5], ['sutun', 'Sıra dizisi (sütun) sayısı', 'num', { min: 1, max: 6 }, 3], ['kisi', 'Bir sırada oturan', 'num', { min: 1, max: 3 }, 2],
      ['duzen', 'Yerleşim', 'sel', [['no', 'Numara sırasına göre'], ['ad', 'Ada göre (alfabetik)'], ['kar', 'Karışık']]], ['tohum', 'Karıştırma no', 'num', { min: 1, max: 999 }, 1], ['onde', 'Öne oturtulacaklar (her satıra bir numara veya ad)', 'area', 'Görme / işitme gibi nedenlerle öne alınacak öğrenciler'], ['elle', 'Listede olmayan öğrenciler (her satıra "9/A 101 Ad Soyad" veya "101 Ad Soyad")', 'area', '']],
    yap: function (v) {
      var L = ogrListesi(v.elle, v.sube);
      if (v.duzen === 'no') L.sort(noSira); else if (v.duzen === 'ad') L.sort(function (a, b) { return String(a.ad).localeCompare(String(b.ad), 'tr'); }); else L = karistir(L.sort(noSira), v.tohum);
      var on = String(v.onde || '').split('\n').map(function (x) { return x.trim().toLocaleLowerCase('tr-TR'); }).filter(Boolean);
      var oncelik = L.filter(function (o) { return on.some(function (k) { return k === String(o.no) || String(o.ad).toLocaleLowerCase('tr-TR').indexOf(k) >= 0; }); });
      L = oncelik.concat(L.filter(function (o) { return oncelik.indexOf(o) < 0; }));
      var kap = v.sira * v.sutun * v.kisi, grid = [], k = 0;
      for (var r = 0; r < v.sira; r++) { var row = []; for (var c = 0; c < v.sutun; c++) { var m = []; for (var s = 0; s < v.kisi; s++) m.push(L[k++] || null); row.push(m); } grid.push(row); }
      var artan = L.slice(kap);
      var b = ust('SINIF OTURMA PLANI').concat([{ t: 'kv', rows: [['Şube', v.sube === '__hepsi' ? 'Tüm liste' : v.sube], ['Öğrenci / kapasite', L.length + ' / ' + kap], ['Yerleşim', { no: 'Numara sırası', ad: 'Alfabetik', kar: 'Karışık (no ' + v.tohum + ')' }[v.duzen]], ['Düzenleyen', prof().ad || '……']] }, { t: 'center', x: '[ TAHTA · ÖĞRETMEN MASASI ]' }, oturmaTablo(grid, v.sutun, v.kisi, false)]);
      if (artan.length) b.push({ t: 'note', x: 'Kapasite yetmediği için yerleştirilemeyen ' + artan.length + ' öğrenci: ' + artan.map(kisaAd).join(', ') + '. Sıra sayısını artırın.' });
      if (!L.length) b.push({ t: 'note', x: 'Öğrenci listesi boş. Ortak listeyi yükleyin veya öğrencileri elle yazın.' });
      b.push(imza('Sınıf rehber öğretmeni\n' + (prof().ad || ''), mudurImza()));
      return b; } }];

  function kelebekDagit(L, salonlar) {
    var gr = {}; L.forEach(function (o) { var k = o.sinif || '—'; (gr[k] = gr[k] || []).push(o); });
    var out = [];
    salonlar.forEach(function (sl) {
      var grid = [];
      for (var r = 0; r < sl.sira; r++) { var row = []; for (var c = 0; c < sl.sutun; c++) { var m = []; for (var s = 0; s < sl.kisi; s++) {
        var yasak = {}; if (s > 0 && m[s - 1]) yasak[m[s - 1].sinif] = 1; if (s === 0 && c > 0) { var sol = row[c - 1][sl.kisi - 1]; if (sol) yasak[sol.sinif] = 1; } if (r > 0) { var on = grid[r - 1][c][s]; if (on) yasak[on.sinif] = 1; }
        var adaylar = Object.keys(gr).filter(function (k) { return gr[k].length; }); if (!adaylar.length) { m.push(null); continue; }
        var uygun = adaylar.filter(function (k) { return !yasak[k]; }); var havuz = uygun.length ? uygun : adaylar;
        havuz.sort(function (a, b) { return gr[b].length - gr[a].length || a.localeCompare(b, 'tr', { numeric: true }); });
        m.push(gr[havuz[0]].shift());
      } row.push(m); } grid.push(row); }
      out.push({ sl: sl, grid: grid });
    });
    var artan = []; Object.keys(gr).forEach(function (k) { artan = artan.concat(gr[k]); });
    return { salonlar: out, artan: artan };
  }
  var KELEBEK = [{ id: 'kb_plan', ad: 'Sınav kelebek oturma planı', acik: 'Seçilen şubelerin öğrencileri salonlara, yan ve ön sırada aynı şubeden öğrenci olmayacak şekilde dağıtılır. Her salon ayrı sayfada çıkar; ayrıca kapı listesi ve öğrenci yer listesi oluşur.', yatay: true,
    alanlar: [['sinav', 'Sınav adı', 'txt', '1. dönem 2. ortak yazılı'], ['tarih', 'Tarih / saat', 'txt', '', function () { return bugun() + ' 3. ders'; }], ['subeler', 'Sınava girecek şubeler (boş bırakılırsa tüm liste)', 'liste', 'Şube', function () { var s = subeSecenek('kb_plan')().slice(1).map(function (x) { return x[0]; }); return s.length ? s : ['']; }],
      ['salonlar', 'Salonlar', 'rows', [['ad', 'Salon'], ['sira', 'Sıra (ön-arka)', 'num', { min: 1, max: 12, v: 5 }], ['sutun', 'Sütun', 'num', { min: 1, max: 6, v: 3 }], ['kisi', 'Sırada kişi', 'num', { min: 1, max: 3, v: 2 }], ['gozetmen', 'Gözetmen']], function () { return [{ ad: 'Salon 1', sira: 5, sutun: 3, kisi: 2, gozetmen: '' }, { ad: 'Salon 2', sira: 5, sutun: 3, kisi: 2, gozetmen: '' }]; }],
      ['karistir', 'Şube içinde sıralama', 'sel', [['no', 'Numara sırası'], ['kar', 'Karışık']]], ['tohum', 'Karıştırma no', 'num', { min: 1, max: 999 }, 1], ['elle', 'Listede olmayan öğrenciler (her satıra "9/A 101 Ad Soyad")', 'area', '']],
    yap: function (v) {
      var sec = v.subeler.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
      var L = ogrListesi(v.elle).filter(function (o) { return !sec.length || sec.indexOf(o.sinif || '—') >= 0; });
      L.sort(noSira); if (v.karistir === 'kar') L = karistir(L, v.tohum);
      var sl = (v.salonlar || []).map(function (s, i) { return { ad: s.ad || ('Salon ' + (i + 1)), sira: Math.max(1, n0(s.sira)), sutun: Math.max(1, n0(s.sutun)), kisi: Math.max(1, n0(s.kisi)), gozetmen: s.gozetmen || '' }; });
      var R = kelebekDagit(L, sl), sayfalar = [], yer = [];
      R.salonlar.forEach(function (x) {
        var n = 0; x.grid.forEach(function (r, ri) { r.forEach(function (m, ci) { m.forEach(function (o, si) { if (o) { n++; yer.push({ o: o, salon: x.sl.ad, yer: (ri + 1) + '. sıra, ' + (ci + 1) + '. dizi' + (x.sl.kisi > 1 ? ', ' + (si === 0 ? 'sol' : si === x.sl.kisi - 1 ? 'sağ' : 'orta') : '') }); } }); }); });
        sayfalar.push(ust('SINAV OTURMA PLANI · ' + tr(x.sl.ad)).concat([{ t: 'kv', rows: [['Sınav', v.sinav || '……'], ['Tarih / saat', v.tarih], ['Salon / öğrenci', x.sl.ad + ' · ' + n + ' öğrenci'], ['Gözetmen', x.sl.gozetmen || '……']] }, { t: 'center', x: '[ TAHTA · GÖZETMEN MASASI ]' }, oturmaTablo(x.grid, x.sl.sutun, x.sl.kisi, true), imza('Gözetmen\n' + (x.sl.gozetmen || ''), mudurImza())]));
      });
      var kapi = ust('SALON KAPI LİSTESİ').concat([{ t: 'kv', rows: [['Sınav', v.sinav || '……'], ['Tarih / saat', v.tarih]] }]);
      R.salonlar.forEach(function (x) { kapi.push({ t: 'h2', x: x.sl.ad }); kapi.push(tablo(['S.No', 'No', 'Adı soyadı', 'Şube', 'Yeri'], yer.filter(function (y) { return y.salon === x.sl.ad; }).map(function (y, i) { return [String(i + 1), y.o.no, y.o.ad, y.o.sinif, y.yer]; }), { small: true, ad: x.sl.ad })); });
      sayfalar.push(kapi);
      var sb = ust('ŞUBE BAZINDA ÖĞRENCİ YER LİSTESİ').concat([{ t: 'kv', rows: [['Sınav', v.sinav || '……'], ['Toplam öğrenci', String(L.length)], ['Yerleşemeyen', String(R.artan.length)]] }]);
      var subeler = []; yer.forEach(function (y) { if (subeler.indexOf(y.o.sinif) < 0) subeler.push(y.o.sinif); }); subeler.sort(function (a, b) { return String(a).localeCompare(String(b), 'tr', { numeric: true }); });
      subeler.forEach(function (s) { sb.push({ t: 'h2', x: s }); sb.push(tablo(['S.No', 'No', 'Adı soyadı', 'Salon', 'Yeri'], yer.filter(function (y) { return y.o.sinif === s; }).sort(function (a, b) { return noSira(a.o, b.o); }).map(function (y, i) { return [String(i + 1), y.o.no, y.o.ad, y.salon, y.yer]; }), { small: true, ad: s })); });
      if (R.artan.length) sb.push({ t: 'note', x: 'Salon kapasitesi yetmediği için yerleştirilemeyen ' + R.artan.length + ' öğrenci var: ' + R.artan.map(kisaAd).join(', ') + '. Salon veya sıra ekleyin.' });
      if (!L.length) sb.push({ t: 'note', x: 'Öğrenci listesi boş. Ortak listeyi yükleyin veya öğrencileri elle yazın.' });
      sayfalar.push(sb);
      return { sayfalar: sayfalar, excel: function () { return [{ ad: 'Yer listesi', aoa: [['Şube', 'No', 'Adı soyadı', 'Salon', 'Yeri']].concat(yer.map(function (y) { return [y.o.sinif, y.o.no, y.o.ad, y.salon, y.yer]; })) }]; } };
    } }];

  var KESIM = [{ id: 'dk_rapor', ad: 'Ders kesim raporu', acik: 'Dönem sonunda yıllık planın şubelere göre ne kadar uygulandığını ve işlenemeyen konuları gösterir.',
    alanlar: [['ders', 'Ders', 'txt', '', function () { return prof().brans || ''; }], ['donem', 'Dönem', 'sel', ['1. dönem', '2. dönem', 'Ders yılı sonu']], ['subeler', 'Şubeler', 'rows', [['sube', 'Şube'], ['plan', 'Planlanan saat', 'num', { min: 0, v: 72 }], ['islenen', 'İşlenen saat', 'num', { min: 0, v: 70 }]], function () { return [{ sube: prof().sinif || '9/A', plan: 72, islenen: 70 }]; }],
      ['konular', 'İşlenemeyen konular', 'rows', [['konu', 'Konu / öğrenme çıktısı'], ['neden', 'Nedeni'], ['telafi', 'Telafi planı']], []], ['not', 'Genel değerlendirme', 'area', '']],
    yap: function (v) { var P = 0, I = 0; var rows = (v.subeler || []).map(function (r, i) { var p = n0(r.plan), s = n0(r.islenen); P += p; I += s; return [String(i + 1), r.sube, String(p), String(s), String(Math.max(0, p - s)), (p ? Math.round(s / p * 100) : 0) + '%']; });
      return tutanak('DERS KESİM RAPORU', [['Ders', v.ders || '……'], ['Dönem', egitimYili() + ' · ' + v.donem], ['Öğretmen', prof().ad || '……'], ['Genel uygulanma', (P ? Math.round(I / P * 100) : 0) + '%']],
        [tablo(['S.No', 'Şube', 'Planlanan', 'İşlenen', 'İşlenemeyen', 'Oran'], rows), { t: 'h2', x: 'İşlenemeyen konular' }, tablo(['S.No', 'Konu', 'Nedeni', 'Telafi planı'], (v.konular || []).length ? satirBl(v.konular, ['konu', 'neden', 'telafi']) : [['—', 'Yıllık plandaki tüm konular işlenmiştir.', '', '']]), { t: 'h2', x: 'Genel değerlendirme' }, v.not || '……………………………………'], ['Ders öğretmeni\n' + (prof().ad || ''), '', mudurImza()]); } }];

  var EGZ_ALAN = [['alan', 'Egzersiz alanı', 'txt', 'Satranç'], ['ogretmen', 'Sorumlu öğretmen', 'txt', '', function () { return prof().ad || ''; }]];
  var EGZERSIZ = [
    { id: 'eg_kota', ad: 'Egzersiz kota talep formu', acik: 'Açılması istenen egzersiz grubu için öğrenci ve saat kotası talebi.',
      alanlar: EGZ_ALAN.concat([['grup', 'Grup sayısı', 'num', { min: 1, max: 10 }, 1], ['ogr', 'Gruptaki öğrenci sayısı', 'num', { min: 1, max: 60 }, 15], ['saat', 'Haftalık saat (grup başı)', 'num', { min: 1, max: 10 }, 2], ['donem', 'Dönem', 'sel', ['1. dönem', '2. dönem', 'Ders yılı boyunca']], ['gunSaat', 'Çalışma günü ve saati', 'txt', 'Salı 15.30-17.00'], ['yer', 'Çalışma yeri', 'txt', 'Kütüphane'], ['amac', 'Amaç', 'area', '']]),
      yap: function (v) { return tutanak('EGZERSİZ KOTA TALEP FORMU', [['Kurum', okulAd()], ['Egzersiz alanı', v.alan], ['Sorumlu öğretmen', v.ogretmen || '……'], ['Grup / öğrenci', v.grup + ' grup · grup başı ' + v.ogr + ' öğrenci'], ['Haftalık saat', v.saat + ' saat (toplam ' + v.grup * v.saat + ')'], ['Dönem', egitimYili() + ' · ' + v.donem], ['Gün / saat / yer', v.gunSaat + ' · ' + v.yer]], [{ t: 'h2', x: 'Amaç' }, v.amac || '……………………', 'Yukarıda bilgileri yazılı egzersiz çalışması için kota verilmesini arz ederim.'], ['Sorumlu öğretmen\n' + (v.ogretmen || ''), '', mudurImza()]); } },
    { id: 'eg_liste', ad: 'Egzersiz grup ve öğrenci listesi', acik: 'Öğrenci listesinden şube seçin veya öğrencileri elle yazın.',
      alanlar: EGZ_ALAN.concat([['grupAd', 'Grup adı', 'txt', '1. grup'], ['sube', 'Şube', 'sel', subeSecenek('eg_liste'), '__hepsi'], ['secim', 'Yalnızca şu numaralar (boşsa şubenin tamamı; virgülle ayırın)', 'txt', ''], ['elle', 'Listede olmayan öğrenciler (her satıra "9/A 101 Ad Soyad")', 'area', '']]),
      yap: function (v) { var nos = String(v.secim || '').split(/[,;\s]+/).filter(Boolean); var L = ogrListesi(v.elle, v.sube).filter(function (o) { return !nos.length || nos.indexOf(String(o.no)) >= 0; }).sort(noSira);
        return tutanak('EGZERSİZ GRUP VE ÖĞRENCİ LİSTESİ', [['Egzersiz alanı', v.alan], ['Grup', v.grupAd], ['Sorumlu öğretmen', v.ogretmen || '……'], ['Öğrenci sayısı', String(L.length)]], [tablo(['S.No', 'No', 'Adı soyadı', 'Sınıfı', 'Veli izni'], L.length ? L.map(function (o, i) { return [String(i + 1), o.no, o.ad, o.sinif, '☐']; }) : [['', '', '', '', '']])], ['Sorumlu öğretmen\n' + (v.ogretmen || ''), '', mudurImza()]); } },
    { id: 'eg_izin', ad: 'Egzersiz veli izin dilekçesi', acik: 'Her öğrenci için ayrı sayfa veya ad yazılmadan tek boş dilekçe.',
      alanlar: EGZ_ALAN.concat([['gunSaat', 'Çalışma günü ve saati', 'txt', 'Salı 15.30-17.00'], ['yer', 'Çalışma yeri', 'txt', 'Kütüphane'], ['sube', 'Şube', 'sel', function () { return [['__bos', 'Boş dilekçe (ad yazılmadan)']].concat(subeSecenek('eg_izin')()); }, '__bos'], ['elle', 'Listede olmayan öğrenciler (her satıra "9/A 101 Ad Soyad")', 'area', '']]),
      yap: function (v) { var L = v.sube === '__bos' ? [{}] : ogrListesi(v.elle, v.sube).sort(noSira); if (!L.length) L = [{}];
        return { sayfalar: L.map(function (o) { return [{ t: 'center', x: tr(okulAd() + ' MÜDÜRLÜĞÜNE') }, { t: 'p', x: 'Velisi bulunduğum ' + (o.sinif || '……') + ' sınıfından ' + (o.no || '……') + ' numaralı ' + (o.ad || '……………………') + ' adlı öğrencinin, ' + egitimYili() + ' eğitim-öğretim yılında okulumuzda yürütülecek ' + v.alan + ' egzersiz çalışmasına (' + v.gunSaat + ', ' + v.yer + ') katılmasına izin veriyorum.' }, { t: 'p', x: 'Çalışma saatleri dışında öğrencinin okuldan ayrılmasının ve eve dönüşünün sorumluluğunun tarafıma ait olduğunu biliyorum.' }, { t: 'kv', rows: [['Veli adı soyadı', ''], ['Telefon', ''], ['Tarih', '…/…/20…']] }, imzaSag('……………………', 'Veli')]; }) }; } },
    { id: 'eg_bitis', ad: 'Egzersiz bitiş raporu', acik: 'Dönem veya yıl sonunda egzersiz çalışmasının sonuçlarını raporlar.',
      alanlar: EGZ_ALAN.concat([['donem', 'Dönem', 'sel', ['1. dönem', '2. dönem', 'Ders yılı sonu']], ['planSaat', 'Planlanan saat', 'num', { min: 0 }, 36], ['yapSaat', 'Yapılan saat', 'num', { min: 0 }, 34], ['ogr', 'Kayıtlı öğrenci', 'num', { min: 0 }, 15], ['devam', 'Düzenli katılan öğrenci', 'num', { min: 0 }, 13],
        ['faaliyet', 'Yapılan çalışmalar', 'liste', 'Çalışma', ['']], ['basari', 'Yarışma ve başarılar', 'rows', [['ad', 'Etkinlik / yarışma'], ['derece', 'Derece / sonuç']], []], ['oneri', 'Sorunlar ve öneriler', 'area', '']]),
      yap: function (v) { return tutanak('EGZERSİZ ÇALIŞMASI BİTİŞ RAPORU', [['Egzersiz alanı', v.alan], ['Sorumlu öğretmen', v.ogretmen || '……'], ['Dönem', egitimYili() + ' · ' + v.donem], ['Planlanan / yapılan saat', v.planSaat + ' / ' + v.yapSaat], ['Kayıtlı / düzenli katılan', v.ogr + ' / ' + v.devam + ' (' + (v.ogr ? Math.round(v.devam / v.ogr * 100) : 0) + '%)']],
        [{ t: 'h2', x: 'Yapılan çalışmalar' }, { t: 'ol', items: v.faaliyet.filter(Boolean).length ? v.faaliyet.filter(Boolean) : ['……'] }, { t: 'h2', x: 'Yarışma ve başarılar' }, tablo(['S.No', 'Etkinlik / yarışma', 'Derece / sonuç'], satirBl(v.basari, ['ad', 'derece'])), { t: 'h2', x: 'Sorunlar ve öneriler' }, v.oneri || '……………………'], ['Sorumlu öğretmen\n' + (v.ogretmen || ''), '', mudurImza()]); } }
  ];

  /* =====================================================================
     MYP) OKUL İSG DOSYASI
     ===================================================================== */
  var TEHLIKE = ['Az tehlikeli', 'Tehlikeli', 'Çok tehlikeli'];
  function yenileYil(t) { return t === 'Çok tehlikeli' ? 2 : t === 'Tehlikeli' ? 4 : 6; }
  function egitimYil(t) { return t === 'Çok tehlikeli' ? 1 : t === 'Tehlikeli' ? 2 : 3; }
  function isgTehlike() { return (D.v && D.v.i_kapak && D.v.i_kapak.tehlike) || 'Az tehlikeli'; }
  var MEVCUT_ISG = ['İSG kurulu toplantı tutanağı (İdari ve mali › İSG ve sivil savunma)', 'İSG eğitim katılım listesi (İdari ve mali › İSG ve sivil savunma)', 'Sivil savunma servisleri listesi (İdari ve mali › İSG ve sivil savunma)', 'Tatbikat raporu (İdari ve mali › İSG ve sivil savunma)', 'Atölye iş güvenliği talimatı ve risk değerlendirme formu (Evrak üretici, şeflik belgeleri)'];
  var ISG = [
    { id: 'i_kapak', ad: 'Kapak ve içindekiler', acik: 'İSG dosyasının kapağı ve dosyada bulunması gereken belgelerin listesi. Tehlike sınıfı seçimi diğer belgelerdeki yenileme sürelerini belirler.',
      alanlar: [['tehlike', 'İşyeri tehlike sınıfı', 'sel', TEHLIKE], ['yil', 'Eğitim-öğretim yılı', 'txt', '', egitimYili], ['sorumlu', 'Dosya sorumlusu (işveren vekili)', 'txt', '', function () { return prof().my || ''; }], ['personel', 'Çalışan sayısı', 'num', { min: 1, step: 1 }, 50], ['ogr', 'Öğrenci sayısı', 'num', { min: 0, step: 10 }, 600]],
      yap: function (v) { var ic = ISG.slice(1).map(function (d) { return d.ad; }); return { sayfalar: [resmi().concat([{ t: 'p', x: ' ' }, { t: 'h1', x: 'İŞ SAĞLIĞI VE GÜVENLİĞİ DOSYASI' }, { t: 'center', x: v.yil + ' EĞİTİM-ÖĞRETİM YILI' }, { t: 'p', x: ' ' }, { t: 'kv', rows: [['Kurum', okulAd()], ['Tehlike sınıfı', v.tehlike], ['Çalışan / öğrenci sayısı', v.personel + ' / ' + v.ogr], ['İşveren', prof().mudur || '……'], ['İşveren vekili / dosya sorumlusu', v.sorumlu || '……'], ['Risk değerlendirmesi ve acil durum planı yenileme süresi', yenileYil(v.tehlike) + ' yıl'], ['Temel İSG eğitimi tekrar süresi', egitimYil(v.tehlike) + ' yıl']] }]),
        ust('İSG DOSYASI İÇİNDEKİLER').concat([{ t: 'h2', x: 'Bu dosyada hazırlanan belgeler' }, { t: 'ol', items: ic }, { t: 'h2', x: 'Uygulamada ayrıca bulunan ve dosyaya eklenecek belgeler' }, { t: 'ol', items: MEVCUT_ISG }, { t: 'note', x: 'Belgeler 6331 sayılı İş Sağlığı ve Güvenliği Kanunu ve bağlı yönetmeliklere göre hazırlanacak taslaklardır; iş güvenliği uzmanı ve işyeri hekiminin görüşüyle tamamlanmalıdır.' }])] }; } },
    { id: 'i_vekil', ad: 'İşveren vekili görevlendirme oluru', acik: 'Okul müdürünün İSG iş ve işlemleri için bir müdür yardımcısını işveren vekili olarak görevlendirmesi.',
      alanlar: [['ad', 'Görevlendirilen', 'txt', '', function () { return prof().my || ''; }], ['unvan', 'Unvanı', 'txt', 'Müdür yardımcısı'], ['tarih', 'Tarih', 'date', '', bugun]],
      yap: function (v) { return tutanak('İŞVEREN VEKİLİ GÖREVLENDİRME OLURU', [['Kurum', okulAd()], ['Görevlendirilen', (v.ad || '……') + ' · ' + v.unvan]], ['Okulumuzda iş sağlığı ve güvenliği hizmetlerinin yürütülmesi, risklerin önlenmesi, çalışanların bilgilendirilmesi ve eğitimlerinin izlenmesi ile ilgili iş ve işlemleri işveren adına yürütmek üzere ' + (v.unvan || '').toLocaleLowerCase('tr-TR') + ' ' + (v.ad || '……') + '\'in işveren vekili olarak görevlendirilmesini olurlarınıza arz ederim.', 'Görevlendirmenin işverenin sorumluluklarını ortadan kaldırmadığı, görev ve sorumlulukların ilgiliye imza karşılığı tebliğ edileceği bilinmektedir.', imzaSag(v.ad || '……', 'İşveren Vekili adayı · ' + v.unvan), onay(v.tarih), { t: 'p', x: 'Tebliğ edildi: …/…/20…' }, imzaSag(v.ad || '……', 'İşveren Vekili')], null); } },
    { id: 'i_gorev', ad: 'İSG görev ve sorumluluk dağılımı', acik: 'İSG ile ilgili görevlilerin ve sorumluluklarının listesi; tebliğ imzası alınır.', yatay: true,
      alanlar: [['liste', 'Görevliler', 'rows', [['gorev', 'Görev'], ['ad', 'Adı soyadı'], ['sor', 'Temel sorumluluk']], function () { return [['İşveren (okul müdürü)', 'Çalışanların sağlık ve güvenliğini sağlamak, gerekli kaynakları ayırmak'], ['İşveren vekili', 'İSG iş ve işlemlerini işveren adına yürütmek, dosyayı güncel tutmak'], ['Çalışan temsilcisi', 'Çalışanların İSG önerilerini iletmek, kurul toplantılarına katılmak'], ['Söndürme ekibi başkanı', 'Yangın anında ilk müdahaleyi yönetmek'], ['Kurtarma ekibi başkanı', 'Mahsur kalanların kurtarılmasını koordine etmek'], ['Koruma ekibi başkanı', 'Önemli evrak ve malzemenin korunmasını sağlamak'], ['İlk yardım ekibi başkanı', 'Yaralılara ilk yardım ve sağlık kuruluşuna sevk'], ['İş güvenliği uzmanı (ilçe / OSGB)', 'Risk değerlendirmesi ve rehberlik'], ['İşyeri hekimi (ilçe / OSGB)', 'Sağlık gözetimi ve ilk yardım rehberliği']].map(function (x) { return { gorev: x[0], ad: '', sor: x[1] }; }); }]],
      yap: function (v) { return tutanak('İSG GÖREV VE SORUMLULUK DAĞILIMI', [['Kurum', okulAd()], ['Dönem', egitimYili()]], [tablo(['S.No', 'Görev', 'Adı soyadı', 'Temel sorumluluk', 'Tebliğ imza'], satirBl(v.liste, ['gorev', 'ad', 'sor']).map(function (r) { return r.concat(['']); }))], [myImza(), mudurImza()]); } },
    { id: 'i_temsilci', ad: 'Çalışan temsilcisi seçim tutanağı', acik: 'Çalışan sayısına göre gereken temsilci sayısı hesaplanır; oylar girilince seçilenler belirlenir.',
      alanlar: [['tarih', 'Tarih', 'date', '', bugun], ['personel', 'Çalışan sayısı', 'num', { min: 2, step: 1 }, 50], ['adaylar', 'Adaylar', 'rows', [['ad', 'Aday'], ['gorev', 'Görevi'], ['oy', 'Oy', 'num', { min: 0, v: 0 }]], function () { return [{ ad: '', gorev: 'Öğretmen', oy: 0 }, { ad: '', gorev: 'Öğretmen', oy: 0 }]; }], ['kurul', 'Seçim kurulu', 'rows', UYE3, uyeler(['Müdür yardımcısı', 'Öğretmen', 'Öğretmen'])]],
      yap: function (v) { var p = n0(v.personel), n = p <= 50 ? 1 : p <= 100 ? 2 : p <= 500 ? 3 : p <= 1000 ? 4 : p <= 2000 ? 5 : 6; var a = (v.adaylar || []).slice().sort(function (x, y) { return n0(y.oy) - n0(x.oy); }); var sec = a.slice(0, n), yedek = a.slice(n, n * 2);
        return tutanak('ÇALIŞAN TEMSİLCİSİ SEÇİM TUTANAĞI', [['Kurum', okulAd()], ['Tarih', v.tarih], ['Çalışan sayısı', String(p)], ['Gereken temsilci sayısı', String(n)]], [tablo(['Sıra', 'Aday', 'Görevi', 'Oy'], satirBl(a, ['ad', 'gorev', 'oy'])), 'Yapılan seçim sonucunda asil çalışan temsilcisi: ' + (sec.map(function (x) { return x.ad || '……'; }).join(', ') || '……') + '; yedek: ' + (yedek.map(function (x) { return x.ad || '……'; }).join(', ') || '—') + '.', { t: 'note', x: 'Temsilci sayısı: 2-50 çalışan 1, 51-100 çalışan 2, 101-500 çalışan 3, 501-1000 çalışan 4, 1001-2000 çalışan 5, 2001 ve üzeri 6 (6331 sayılı Kanun m.20).' }], uyeAdlari(v.kurul)); } },
    { id: 'i_risk', ad: 'Okul geneli risk değerlendirmesi', acik: 'Olasılık × şiddet (5×5) yöntemiyle okul genelindeki tehlikeleri puanlar. Atölye formu ayrıca Evrak üreticide vardır.', yatay: true,
      alanlar: [['tarih', 'Değerlendirme tarihi', 'date', '', bugun], ['ekip', 'Risk değerlendirme ekibi', 'rows', UYE3, uyeler(['Okul müdürü (işveren)', 'İşveren vekili', 'Çalışan temsilcisi', 'Destek elemanı', 'İş güvenliği uzmanı'])],
        ['riskler', 'Tehlikeler', 'rows', [['yer', 'Bölüm'], ['tehlike', 'Tehlike'], ['risk', 'Risk'], ['o', 'Olasılık', 'num', { min: 1, max: 5, v: 2 }], ['s', 'Şiddet', 'num', { min: 1, max: 5, v: 3 }], ['onlem', 'Önlem'], ['sor', 'Sorumlu'], ['termin', 'Termin']], function () { return [['Merdivenler', 'Kaygan veya ıslak zemin', 'Düşme, yaralanma', 3, 3, 'Kaydırmaz bant, ıslak zemin uyarı levhası'], ['Elektrik panoları', 'Kilitsiz pano', 'Elektrik çarpması', 2, 5, 'Panoların kilitlenmesi, uyarı levhası'], ['Koridorlar', 'Kaçış yolunda eşya', 'Tahliyenin gecikmesi', 2, 4, 'Kaçış yollarının boş tutulması'], ['Bahçe', 'Sabitlenmemiş kale ve basket potaları', 'Devrilme, ezilme', 2, 5, 'Sabitleme ve periyodik kontrol'], ['Kazan dairesi', 'Yetkisiz giriş', 'Yanık, zehirlenme', 1, 5, 'Kapının kilitli tutulması, yetkili kişi listesi'], ['Laboratuvar', 'Kimyasalların uygunsuz depolanması', 'Zehirlenme, yangın', 2, 4, 'Kilitli dolap, etiketleme, güvenlik bilgi formları'], ['Sınıflar', 'Sabitlenmemiş dolap ve raflar', 'Deprem sırasında devrilme', 3, 4, 'Duvara sabitleme'], ['Kantin', 'Ocak ve tüp kullanımı', 'Yangın, yanık', 2, 4, 'Gaz alarm cihazı, yangın söndürücü'], ['Spor salonu', 'Uygunsuz zemin ve malzeme', 'Spor yaralanması', 3, 2, 'Zemin ve malzeme kontrolü'], ['Okul girişi', 'Servis ve araç trafiği', 'Trafik kazası', 2, 5, 'Araç girişinin öğrenci saatlerinde kapatılması']].map(function (x) { return { yer: x[0], tehlike: x[1], risk: x[2], o: x[3], s: x[4], onlem: x[5], sor: '', termin: '' }; }); }]],
      yap: function (v) { function sev(p) { return p >= 15 ? 'Yüksek' : p >= 8 ? 'Orta' : p >= 4 ? 'Düşük' : 'Önemsiz'; } var rows = (v.riskler || []).map(function (r, i) { var p = n0(r.o) * n0(r.s); return [String(i + 1), r.yer, r.tehlike, r.risk, String(r.o), String(r.s), String(p), sev(p), r.onlem, r.sor, r.termin]; }); var y = rows.filter(function (r) { return r[7] === 'Yüksek'; }).length;
        return tutanak('OKUL GENELİ RİSK DEĞERLENDİRMESİ', [['Kurum', okulAd()], ['Tarih / tehlike sınıfı', v.tarih + ' · ' + isgTehlike()], ['Geçerlilik', tarihEkleAy(v.tarih, yenileYil(isgTehlike()) * 12) + ' tarihine kadar (veya önemli değişiklikte hemen)'], ['Yüksek risk sayısı', String(y)]], [tablo(['No', 'Bölüm', 'Tehlike', 'Risk', 'O', 'Ş', 'Puan', 'Seviye', 'Önlem', 'Sorumlu', 'Termin'], rows, { small: true }), { t: 'note', x: 'Puan = Olasılık × Şiddet. 15-25 yüksek (iş durdurulabilir, hemen önlem), 8-14 orta (kısa sürede önlem), 4-7 düşük (planlı önlem), 1-3 önemsiz.' }], uyeAdlari(v.ekip)); } },
    { id: 'i_acil', ad: 'Acil durum planı', acik: 'Okulun acil durumlarda izleyeceği yol: bina bilgileri, acil durum türleri ve yapılacaklar, toplanma alanı.',
      alanlar: [['tarih', 'Hazırlama tarihi', 'date', '', bugun], ['bina', 'Bina sayısı ve kat bilgisi', 'txt', '1 bina, zemin + 3 kat'], ['toplanma', 'Toplanma alanı', 'txt', 'Okul bahçesi, spor sahası'], ['cikis', 'Acil çıkış sayısı', 'num', { min: 1, max: 30 }, 3],
        ['durumlar', 'Acil durumlar ve yapılacaklar', 'rows', [['d', 'Acil durum'], ['y', 'Yapılacaklar']], function () { return [['Yangın', 'Alarm verilir, 112 aranır, söndürme ekibi ilk müdahaleyi yapar, sınıflar öğretmenleriyle birlikte toplanma alanına çıkar.'], ['Deprem', 'Sarsıntı sırasında çök-kapan-tutun uygulanır, sarsıntı bitince merdivenler kullanılarak toplanma alanına çıkılır, yoklama alınır.'], ['Sel / su baskını', 'Elektrik kesilir, alt katlar boşaltılır, öğrenciler üst katlarda veya güvenli alanda toplanır.'], ['Gaz kaçağı', 'Elektrik düğmelerine dokunulmaz, ana vana kapatılır, pencereler açılır, bina boşaltılır, 112 aranır.'], ['Bomba ihbarı / şüpheli paket', 'Pakete dokunulmaz, alan boşaltılır, kolluk birimine haber verilir.'], ['İş kazası / yaralanma', 'İlk yardım ekibi müdahale eder, gerekirse 112 aranır, olay İSG kayıt formuna işlenir.'], ['Salgın hastalık', 'Belirti gösteren kişi ayrı odaya alınır, sağlık kuruluşu ve veli bilgilendirilir, ortam havalandırılır ve temizlenir.']].map(function (x) { return { d: x[0], y: x[1] }; }); }]],
      yap: function (v) { return tutanak('ACİL DURUM PLANI', [['Kurum', okulAd()], ['Bina', v.bina], ['Acil çıkış', String(v.cikis)], ['Toplanma alanı', v.toplanma], ['Hazırlama tarihi', v.tarih], ['Yenileme', tarihEkleAy(v.tarih, yenileYil(isgTehlike()) * 12) + ' (' + isgTehlike() + ')']], [{ t: 'h2', x: 'Amaç' }, 'Bu plan, okulda meydana gelebilecek acil durumlarda öğrencilerin ve çalışanların can güvenliğini sağlamak, zararı en aza indirmek ve görevlilerin ne yapacağını önceden belirlemek için hazırlanmıştır.', { t: 'h2', x: 'Acil durumlar ve yapılacaklar' }, tablo(['S.No', 'Acil durum', 'Yapılacaklar'], satirBl(v.durumlar, ['d', 'y'])), { t: 'h2', x: 'Genel kurallar' }, { t: 'ul', items: ['Kaçış yolları ve acil çıkışlar her zaman açık tutulur.', 'Kat krokileri ve tahliye yönleri her katta görünür yerde asılıdır.', 'Tahliyede asansör kullanılmaz; öğrenciler derste bulunan öğretmenle birlikte çıkar.', 'Toplanma alanında sınıf yoklaması alınır, eksik kişi kurtarma ekibine bildirilir.', 'Plan, yılda en az bir kez yapılan tatbikatla denenir ve sonuçlara göre güncellenir.'] }, { t: 'note', x: 'Ekip listeleri "Acil durum ekipleri ve iletişim listesi" belgesinde, tatbikat raporu İSG ve sivil savunma bölümündedir.' }], [myImza(), mudurImza()]); } },
    { id: 'i_ekip', ad: 'Acil durum ekipleri ve iletişim listesi', acik: 'Söndürme, kurtarma, koruma ve ilk yardım ekipleri ile acil telefonlar.',
      alanlar: [['ekipler', 'Ekip üyeleri', 'rows', [['ekip', 'Ekip', 'sel', ['Söndürme', 'Kurtarma', 'Koruma', 'İlk yardım', 'Haberleşme']], ['ad', 'Adı soyadı'], ['rol', 'Rolü', 'sel', ['Ekip başkanı', 'Üye']], ['tel', 'Dahili / telefon']], function () { return ['Söndürme', 'Kurtarma', 'Koruma', 'İlk yardım'].map(function (e) { return { ekip: e, ad: '', rol: 'Ekip başkanı', tel: '' }; }); }],
        ['telefon', 'Acil telefonlar', 'rows', [['kurum', 'Kurum'], ['tel', 'Telefon']], function () { return [{ kurum: 'Acil çağrı (ambulans, itfaiye, polis)', tel: '112' }, { kurum: 'Doğal gaz acil', tel: '187' }, { kurum: 'Elektrik arıza', tel: '186' }, { kurum: 'Su arıza', tel: '185' }, { kurum: 'İlçe millî eğitim müdürlüğü', tel: '' }]; }]],
      yap: function (v) { var ekipler = ['Söndürme', 'Kurtarma', 'Koruma', 'İlk yardım', 'Haberleşme']; var b = ust('ACİL DURUM EKİPLERİ VE İLETİŞİM LİSTESİ'); ekipler.forEach(function (e) { var r = (v.ekipler || []).filter(function (x) { return x.ekip === e; }); if (!r.length) return; b.push({ t: 'h2', x: e + ' ekibi' }); b.push(tablo(['S.No', 'Adı soyadı', 'Rolü', 'Telefon'], satirBl(r, ['ad', 'rol', 'tel']), { ad: e })); }); b.push({ t: 'h2', x: 'Acil telefonlar' }); b.push(tablo(['S.No', 'Kurum', 'Telefon'], satirBl(v.telefon, ['kurum', 'tel']), { ad: 'Telefonlar' })); b.push({ t: 'note', x: 'Ekiplerdeki destek elemanlarının eğitim ve tatbikat katılımı İSG eğitim katılım listesi ile belgelenir.' }); b.push(imza(myImza(), mudurImza())); return b; } },
    { id: 'i_plan', ad: 'İSG yıllık çalışma planı', acik: 'Yıl boyunca yapılacak İSG faaliyetleri, sorumluları ve ayları.', yatay: true,
      alanlar: [['yil', 'Eğitim-öğretim yılı', 'txt', '', egitimYili], ['faal', 'Faaliyetler', 'rows', [['f', 'Faaliyet'], ['sor', 'Sorumlu'], ['ay', 'Ay(lar)'], ['durum', 'Durum', 'sel', ['Planlandı', 'Yapıldı', 'Ertelendi']]], function () { return [['Acil durum ekiplerinin güncellenmesi', 'İşveren vekili', 'Eylül'], ['Risk değerlendirmesinin gözden geçirilmesi', 'Risk değerlendirme ekibi', 'Ekim'], ['Yangın söndürücülerin kontrolü', 'İşveren vekili', 'Ekim, Nisan'], ['Deprem ve yangın tatbikatı', 'Sivil savunma sorumlusu', 'Kasım, Mart'], ['Çalışanlara İSG bilgilendirmesi', 'İşveren vekili', 'Eylül, Şubat'], ['İSG kurulu toplantısı (gerekiyorsa)', 'Okul müdürü', 'Aralık, Nisan'], ['Elektrik tesisatı ve topraklama ölçümü', 'Yetkili firma', 'Yılda bir'], ['Kazan dairesi ve baca kontrolü', 'Yetkili firma', 'Eylül'], ['Ramak kala ve kaza kayıtlarının değerlendirilmesi', 'İşveren vekili', 'Ocak, Haziran'], ['Yıl sonu İSG değerlendirmesi', 'İşveren vekili', 'Haziran']].map(function (x) { return { f: x[0], sor: x[1], ay: x[2], durum: 'Planlandı' }; }); }]],
      yap: function (v) { return tutanak('İSG YILLIK ÇALIŞMA PLANI', [['Kurum', okulAd()], ['Dönem', v.yil]], [tablo(['S.No', 'Faaliyet', 'Sorumlu', 'Ay(lar)', 'Durum'], satirBl(v.faal, ['f', 'sor', 'ay', 'durum']))], [myImza(), mudurImza()]); } },
    { id: 'i_kontrol', ad: 'İSG kontrol listesi', acik: 'Okul genelinde dönemsel İSG denetimi için kontrol listesi.',
      alanlar: [['tarih', 'Kontrol tarihi', 'date', '', bugun], ['maddeler', 'Kontrol maddeleri', 'rows', [['m', 'Madde'], ['d', 'Durum', 'sel', ['Uygun', 'Uygun değil', 'Kapsam dışı']], ['a', 'Açıklama']], function () { return ['Acil çıkışlar açık ve işaretli', 'Kaçış yolları ve koridorlar boş', 'Yangın söndürücüler yerinde ve dolum tarihi geçerli', 'Yangın alarm butonları çalışıyor', 'Acil aydınlatma çalışıyor', 'Elektrik panoları kilitli ve uyarı levhalı', 'Açıkta kablo ve priz arızası yok', 'Merdiven korkulukları sağlam', 'Dolap ve raflar duvara sabitli', 'İlk yardım dolabı eksiksiz', 'Kat krokileri ve tahliye planları asılı', 'Kimyasallar etiketli ve kilitli dolapta', 'Kazan dairesi kilitli, uyarı levhalı', 'Bahçedeki spor malzemeleri sabitli', 'Tuvalet ve lavabolarda kaygan zemin önlemi var', 'Çatı ve cephede düşme tehlikesi olan parça yok'].map(function (m) { return { m: m, d: 'Uygun', a: '' }; }); }], ['ekip', 'Kontrol edenler', 'rows', UYE3, uyeler(['İşveren vekili', 'Çalışan temsilcisi'])]],
      yap: function (v) { var u = (v.maddeler || []).filter(function (x) { return x.d === 'Uygun değil'; }).length; return tutanak('İSG KONTROL LİSTESİ', [['Kurum', okulAd()], ['Tarih', v.tarih], ['Uygun olmayan madde', String(u)]], [tablo(['S.No', 'Kontrol maddesi', 'Durum', 'Açıklama'], satirBl(v.maddeler, ['m', 'd', 'a'])), u ? 'Uygun olmayan maddeler için düzeltici işlemler başlatılacak ve risk değerlendirmesine işlenecektir.' : 'Kontrol edilen maddelerin tamamı uygun bulunmuştur.'], uyeAdlari(v.ekip)); } },
    { id: 'i_bakim', ad: 'Periyodik bakım ve kontrol takip çizelgesi', acik: 'Ekipmanların son kontrol tarihini ve periyodunu girin; sonraki kontrol tarihi hesaplanır.', yatay: true,
      alanlar: [['liste', 'Ekipmanlar', 'rows', [['ad', 'Ekipman / tesisat'], ['son', 'Son kontrol (gg.aa.yyyy)'], ['per', 'Periyot', 'sel', [['3', '3 ay'], ['6', '6 ay'], ['12', '1 yıl'], ['24', '2 yıl']]], ['firma', 'Yapan kişi / firma'], ['sonuc', 'Sonuç', 'sel', ['Uygun', 'Uygun değil', 'Bekliyor']]], function () { return [['Yangın söndürme cihazları', '6'], ['Yangın algılama ve alarm sistemi', '12'], ['Elektrik iç tesisatı ve topraklama', '12'], ['Paratoner (yıldırımdan korunma)', '12'], ['Kalorifer kazanı ve basınçlı kaplar', '12'], ['Asansör', '12'], ['Jeneratör', '6'], ['Acil aydınlatma', '6'], ['Baca temizliği', '12'], ['Su deposu temizliği', '6']].map(function (x) { return { ad: x[0], son: '', per: x[1], firma: '', sonuc: 'Bekliyor' }; }); }]],
      yap: function (v) { return tutanak('PERİYODİK BAKIM VE KONTROL TAKİP ÇİZELGESİ', [['Kurum', okulAd()], ['Düzenleme tarihi', bugun()]], [tablo(['S.No', 'Ekipman / tesisat', 'Son kontrol', 'Periyot', 'Sonraki kontrol', 'Yapan', 'Sonuç'], (v.liste || []).map(function (r, i) { return [String(i + 1), r.ad, r.son || '—', ({ 3: '3 ay', 6: '6 ay', 12: '1 yıl', 24: '2 yıl' })[r.per] || r.per, tarihEkleAy(r.son, n0(r.per)), r.firma, r.sonuc]; })), { t: 'note', x: 'Periyotlar genel bilgi amaçlıdır; ekipmanın kendi mevzuatı ve üretici talimatı esas alınır. Kontrol raporları dosyaya eklenir.' }], [myImza(), mudurImza()]); } },
    { id: 'i_kaza', ad: 'İş kazası / ramak kala bildirim formu', acik: 'Tek bir olayın ayrıntılı kaydı. İş kazası SGK\'ya en geç 3 iş günü içinde bildirilir.',
      alanlar: [['tur', 'Olay türü', 'sel', ['Ramak kala', 'İş kazası', 'Meslek hastalığı şüphesi']], ['tarih', 'Tarih', 'date', '', bugun], ['saat', 'Saat', 'txt', ''], ['yer', 'Yer', 'txt', ''], ['kisi', 'Etkilenen kişi', 'txt', ''], ['gorev', 'Görevi', 'txt', ''], ['olay', 'Olayın anlatımı', 'area', ''], ['sonuc', 'Sonuç', 'sel', ['Yaralanma yok', 'Hafif yaralanma, ilk yardım', 'Sağlık kuruluşuna sevk', 'İş göremezlik raporu']], ['neden', 'Kök neden', 'area', ''], ['onlem', 'Alınacak önlemler', 'rows', [['o', 'Önlem'], ['sor', 'Sorumlu'], ['t', 'Termin']], function () { return [{ o: '', sor: '', t: '' }]; }], ['sgk', 'SGK bildirimi', 'sel', ['Gerekmiyor (ramak kala)', 'Yapıldı', 'Yapılacak']]],
      yap: function (v) { return tutanak(tr(v.tur) + ' BİLDİRİM FORMU', [['Kurum', okulAd()], ['Tarih / saat / yer', v.tarih + ' · ' + v.saat + ' · ' + v.yer], ['Etkilenen kişi', (v.kisi || '—') + (v.gorev ? ' · ' + v.gorev : '')], ['Sonuç', v.sonuc], ['SGK bildirimi', v.sgk]], [{ t: 'h2', x: 'Olayın anlatımı' }, v.olay || '……………………', { t: 'h2', x: 'Kök neden' }, v.neden || '……………………', { t: 'h2', x: 'Alınacak önlemler' }, tablo(['S.No', 'Önlem', 'Sorumlu', 'Termin'], satirBl(v.onlem, ['o', 'sor', 't'])), { t: 'note', x: 'İş kazası, kazadan sonraki 3 iş günü içinde SGK\'ya bildirilir (5510 sayılı Kanun m.13). Ramak kala olaylar da kayda alınarak risk değerlendirmesinde kullanılır.' }], ['Bildiren', 'Çalışan temsilcisi', myImza()]); } },
    { id: 'i_kazaKayit', ad: 'İş kazası ve ramak kala kayıt çizelgesi', acik: 'Yıl içindeki tüm olayların özet listesi.', yatay: true,
      alanlar: [['yil', 'Dönem', 'txt', '', egitimYili], ['kayit', 'Olaylar', 'rows', [['t', 'Tarih'], ['tur', 'Tür', 'sel', ['Ramak kala', 'İş kazası', 'Meslek hastalığı şüphesi']], ['yer', 'Yer'], ['ozet', 'Özet'], ['onlem', 'Alınan önlem'], ['sgk', 'SGK bildirimi']], []]],
      yap: function (v) { var k = v.kayit || []; return tutanak('İŞ KAZASI VE RAMAK KALA KAYIT ÇİZELGESİ', [['Kurum', okulAd()], ['Dönem', v.yil], ['İş kazası / ramak kala', k.filter(function (x) { return x.tur === 'İş kazası'; }).length + ' / ' + k.filter(function (x) { return x.tur === 'Ramak kala'; }).length]], [tablo(['S.No', 'Tarih', 'Tür', 'Yer', 'Özet', 'Alınan önlem', 'SGK'], k.length ? satirBl(k, ['t', 'tur', 'yer', 'ozet', 'onlem', 'sgk']) : [['—', '', '', '', 'Kayıtlı olay yok.', '', '']], { small: true })], [myImza(), mudurImza()]); } },
    { id: 'i_personel', ad: 'Çalışan İSG eğitim ve sağlık takip çizelgesi', acik: 'Çalışanların temel İSG eğitimi ve sağlık gözetimi tarihlerini izler; yenileme tarihi tehlike sınıfına göre hesaplanır.', yatay: true,
      alanlar: [['kisiler', 'Çalışanlar', 'rows', [['ad', 'Adı soyadı'], ['gorev', 'Görevi'], ['egitim', 'Temel İSG eğitimi (gg.aa.yyyy)'], ['saglik', 'Sağlık gözetimi tarihi'], ['not', 'Açıklama']], function () { return [{ ad: '', gorev: 'Öğretmen', egitim: '', saglik: '', not: '' }, { ad: '', gorev: 'Hizmetli', egitim: '', saglik: '', not: '' }]; }]],
      yap: function (v) { var y = egitimYil(isgTehlike()); return tutanak('ÇALIŞAN İSG EĞİTİM VE SAĞLIK TAKİP ÇİZELGESİ', [['Kurum', okulAd()], ['Tehlike sınıfı / eğitim tekrarı', isgTehlike() + ' · ' + y + ' yılda bir']], [tablo(['S.No', 'Adı soyadı', 'Görevi', 'Temel eğitim', 'Yenileme', 'Sağlık gözetimi', 'Açıklama'], (v.kisiler || []).map(function (r, i) { return [String(i + 1), r.ad, r.gorev, r.egitim || '—', tarihEkleAy(r.egitim, y * 12), r.saglik || '—', r.not]; })), { t: 'note', x: 'Eğitime katılım imzaları "İSG eğitim katılım listesi" belgesiyle alınır. Sağlık bilgileri bu çizelgeye yazılmaz, yalnızca tarih tutulur.' }], [myImza(), mudurImza()]); } }
  ];

  /* =====================================================================
     STİL ve MENÜ BAĞLANTILARI
     ===================================================================== */
  var css = el('style', { id: 'oe-ekler2-css' });
  css.textContent = [
    '.oe-wrap .oe2-say input.oe2-num{width:96px;min-height:38px;text-align:center;border:1px solid #dcc9b6;border-radius:8px;padding:4px 6px;font:inherit;cursor:text}',
    '.oe-tab .oe2-say input.oe2-num{width:72px}.oe-tab .oe2-say .oe-btn{min-height:34px;min-width:34px;padding:2px 8px}',
    '.oe-wrap .oe-lab .oe2-et{font-weight:600}.oe-wrap .oe-lab input[type=checkbox]{width:22px;height:22px;min-height:0}',
    '.oe-wrap input[type=number]{cursor:text}.oe-wrap .oe-tab td{min-width:60px}',
    '.oe-wrap .oe-hero .b{font-weight:700;margin:8px 0 0}'
  ].join('\n');
  document.head.appendChild(css);

  var MODUL = {
    e2_guvenlik: { baslik: 'Okul Güvenliği Ek Belgeleri (2026)', ui: modulUI('Okul güvenliği ek belgeleri', 'Erken çıkış, arama, kamera, kolluk bildirimi, adli sicil, kapı ve servis kontrolleri, aylık toplantı ve anket belgeleri. Ziyaretçi kayıt çizelgesi mevcut bölümde olduğu için burada tekrar edilmedi.', ['Soldan belgeyi seçin.', 'Alanları doldurun; satırları + ile ekleyip − ile silin.', 'Önizlemeyi kontrol edip Word, PDF veya Excel olarak alın.'], GUV, 'guv'), app: ['myp'], grup: 'İdari ve mali', menu: 'Okul güvenliği ek belgeleri' },
    e2_kantin: { baslik: 'Kantin Kiralama ve Bedel Hesabı', ui: modulUI('Kantin kiralama ve bedel hesabı', 'Kantin bilgi formu, muhammen bedel, ihale duyurusu ve kararı, sözleşme taslağı ile aylık kira, elektrik, su ve ısınma hesabı.', ['Önce kantin bilgi formunu doldurun.', 'İhale sürecindeki belgeleri sırayla hazırlayın.', 'Her ay "Kira, ısınma, elektrik ve su bedeli hesabı" ile kiracının ödeyeceği tutarı çıkarın.'], KANTIN, 'kantin', 'Bedel ve süreler yürürlükteki kiralama mevzuatına göre kontrol edilmelidir.'), app: ['myp'], grup: 'İdari ve mali', menu: 'Kantin kiralama ve bedel hesabı' },
    e2_servis: { baslik: 'Servis İhalesi Evrakları', ui: modulUI('Servis ihalesi evrakları', 'Duyurudan kabul tutanağına kadar öğrenci servis taşımacılığı ihalesi belgeleri.', ['Duyuru ve şartnameyi hazırlayıp yayımlayın.', 'Başvuruları ön inceleme tablosuna girin.', 'Teklifleri kabul tutanağına girip sözleşmeyi hazırlayın.'], SERVIS, 'servis'), app: ['myp'], grup: 'İdari ve mali', menu: 'Servis ihalesi evrakları' },
    e2_personel: { baslik: 'Personel Ek Belgeleri', ui: modulUI('Personel ek belgeleri', 'Mal bildirimi taslağı, göreve gelmeme tutanağı, müdür devir teslim tutanağı, nöbet muafiyeti dilekçesi, derece ve kademe terfi onayı.', ['Belgeyi seçin.', 'Kişi bilgilerini yazın. T.C. kimlik numarası istenmez.', 'Word veya PDF olarak alıp imzaya sunun.'], PERSONEL, 'personel'), app: ['myp'], grup: 'İdari ve mali', menu: 'Personel ek belgeleri' },
    e2_muhakkik: { baslik: 'Muhakkik / Soruşturma Evrakları', ui: modulUI('Muhakkik / soruşturma evrakları', 'Personel soruşturmasında dizi pusulası, rapor kapağı, soruşturma raporu ve özet form.', ['Ortak bilgileri (onay, konu, muhakkik) bir belgede doldurun, diğerlerinde aynı bilgileri yazın.', 'Delilleri ve ifade özetlerini ekleyin.', 'Dosyayı dizi pusulasındaki sırayla düzenleyin.'], MUHAKKIK, 'muhakkik', 'Soruşturma belgeleri gizlidir; paylaşmadan önce dikkat edin.'), app: ['myp'], grup: 'İdari ve mali', menu: 'Muhakkik / soruşturma evrakları' },
    e2_norm: { baslik: 'Norm Kadro Hesabı', ui: modulUI('Norm kadro hesabı', 'Alan bazında öğretmen normu ve öğrenci sayısına göre müdür yardımcısı normu kontrol hesabı.', ['Kademe ve öğrenci sayısını girin.', 'Her alanın haftalık ders yükünü ve mevcut öğretmen sayısını girin (isterseniz ayrıntılı alanlarda dersten hesaplayın).', 'Sonucu MEBBİS norm modülündeki sayıyla karşılaştırın.'], NORM, 'norm'), app: ['myp'], grup: 'İdari ve mali', menu: 'Norm kadro hesabı' },
    e2_isg: { baslik: 'Okul İSG Dosyası', ui: modulUI('Okul İSG dosyası', 'İşveren vekili görevlendirmesi, görev dağılımı, çalışan temsilcisi, risk değerlendirmesi, acil durum planı ve ekipleri, yıllık plan, kontrol listesi, periyodik bakım, iş kazası/ramak kala ve eğitim takibi.', ['Önce "Kapak ve içindekiler"de tehlike sınıfını seçin; yenileme süreleri buna göre hesaplanır.', 'Belgeleri sırayla doldurup çıktı alın ve dosyaya koyun.', 'İSG kurulu tutanağı, eğitim katılım listesi, sivil savunma listesi ve tatbikat raporunu "İSG ve sivil savunma" bölümünden alıp dosyaya ekleyin.'], ISG, 'isg', 'Belgeler iş güvenliği uzmanı ve işyeri hekiminin görüşüyle tamamlanmalıdır.'), app: ['myp'], grup: 'İdari ve mali', menu: 'Okul İSG dosyası' },
    e2_disiplin: { baslik: 'Disiplin Ek Tutanakları', ui: modulUI('Disiplin ek tutanakları', 'Tanık, mağdur ve hakkında işlem yapılan öğrencinin ifade tutanakları, sözlü uyarı tutanağı, şikâyet ve süre uzatma dilekçeleri. Olay tutanağı, savunma, karar ve tebliğ "Disiplin" bölümündedir.', ['İfade alırken soru ve cevapları satır satır yazın.', 'Tutanağı öğrenciye okuyup imzalatın.', 'Belgeleri Disiplin bölümündeki dosyaya ekleyin.'], DISIPLIN, 'disiplin'), app: ['myp'], grup: 'Eğitim-öğretim', menu: 'Disiplin ek tutanakları' },
    e2_onur: { baslik: 'Onur Kurulu Evrakları (lise)', ui: modulUI('Onur kurulu evrakları (lise)', 'Okul onur kurulunun aylık toplantı tutanakları ve onur genel kurulu tutanağı.', ['Yıl başında onur genel kurulunu yapıp tutanağı hazırlayın.', 'Her ay toplantı tutanağını doldurun.'], ONUR, 'onur'), app: ['myp'], grup: 'Eğitim-öğretim', menu: 'Onur kurulu evrakları' },
    e2_ogrenci: { baslik: 'Öğrenci İşleri Ek Belgeleri', ui: modulUI('Öğrenci işleri ek belgeleri', 'Seçmeli ders ve şube değişikliği dilekçeleri, nakil not formu, e-Okul not girişi talepleri, diploma kayıp, tasdikname taslağı, sürekli devamsızlık ve sınıf başkanı seçim tutanakları.', ['Belgeyi seçin ve öğrenci bilgilerini yazın.', 'Çıktıyı alıp imzaya sunun.'], OGRENCI, 'ogrenci'), app: ['myp'], grup: 'Eğitim-öğretim', menu: 'Öğrenci işleri ek belgeleri' },
    e2_kar: { baslik: 'Kar Tatili Telafi Eğitimi Evrakları', ui: modulUI('Kar tatili telafi eğitimi evrakları', 'Eğitime ara verilen günlerin telafisi için program ve üst yazı, görevlendirme, veli yazısı, yoklama ve sonuç raporu. Öğrenme eksiklerine yönelik "Telafi Eğitimi Planı" ayrı bir belgedir.', ['Telafi programını ve üst yazıyı hazırlayın.', 'Öğretmen görevlendirmesini ve veli yazısını çıkarın.', 'Telafi günlerinde yoklama alın, sonunda sonuç raporunu doldurun.'], KAR, 'kar'), app: ['myp', 'oy'], grup: 'Eğitim-öğretim', menu: 'Kar tatili telafi eğitimi', kat: 'Plan' },
    e2_aylik: { baslik: 'Aylık Yönetim Akışı', ui: modulUI('Aylık yönetim akışı', 'Eylülden yaz dönemine kadar ay ay idari iş listesi.', ['Görüntülemek istediğiniz ayı seçin.', '"Ayrıntılı alanlar"ı + ile açıp maddeleri düzenleyin, yapılanları işaretleyin.', 'Listeyi yazdırıp panoya asabilirsiniz.'], AYLIK, 'aylik'), app: ['myp'], grup: 'Genel', menu: 'Aylık yönetim akışı' },
    e2_oturma: { baslik: 'Sınıf Oturma Planı', ui: modulUI('Sınıf oturma planı', 'Ortak öğrenci listesinden şubeyi seçin, sıra düzenini ayarlayın; plan kendiliğinden oluşur.', ['Şubeyi ve sıra düzenini seçin.', 'Öne alınacak öğrencileri yazın.', 'Karışık yerleşimde "Karıştırma no"yu değiştirerek farklı planlar deneyin, beğendiğinizi yazdırın.'], OTURMA, 'oturma'), app: ['oy'], kat: 'Öğrenci' },
    e2_kelebek: { baslik: 'Sınav Kelebek Oturma Sistemi', ui: modulUI('Sınav kelebek oturma sistemi', 'Birden çok şubenin öğrencilerini salonlara, yanında ve önünde aynı şubeden öğrenci olmayacak şekilde dağıtır.', ['Sınava girecek şubeleri yazın (boşsa tüm liste).', 'Salonları ve sıra düzenlerini girin.', 'Salon planlarını, kapı listesini ve şube yer listesini yazdırın.'], KELEBEK, 'kelebek'), app: ['oy'], kat: 'Yazılı / Sınav' },
    e2_kesim: { baslik: 'Ders Kesim Raporu', ui: modulUI('Ders kesim raporu', 'Dönem sonunda yıllık planın uygulanma durumunu şube şube gösterir.', ['Şubeleri ve planlanan/işlenen saatleri girin.', 'İşlenemeyen konu varsa nedenini ve telafi planını yazın.', 'Raporu imzalayıp idareye teslim edin.'], KESIM, 'kesim'), app: ['oy'], kat: 'Raporlar' },
    e2_egzersiz: { baslik: 'Egzersiz Evrakları (kota, liste, veli izni, bitiş raporu)', ui: modulUI('Egzersiz evrakları', 'Egzersiz kota talebi, grup ve öğrenci listesi, veli izin dilekçesi ve bitiş raporu. Çalışma planı ve olur mevcut şablonlardadır.', ['Kota talep formunu hazırlayıp idareye verin.', 'Grup listesini çıkarın ve her öğrenci için veli izni alın.', 'Dönem sonunda bitiş raporunu doldurun.'], EGZERSIZ, 'egzersiz'), app: ['oy'], kat: 'Kurs ve Egzersiz' }
  };
  function modulAc(id) {
    var m = MODUL[id]; if (!m) return;
    try { if (typeof land === 'function') land(false); } catch (e) {}
    if (APP === 'oy') { try { cur = OY.get(id) || null; } catch (e) {} try { if (typeof cats === 'function') cats(); } catch (e) {} }
    var root = document.getElementById('work'); if (!root) return;
    root.innerHTML = '';
    var w = el('div', { class: 'oe-wrap' }); root.appendChild(w);
    durumEl = el('div', { class: 'oe-durum oe-gizli', role: 'status' });
    m.ui(w); w.insertBefore(durumEl, w.children[1] || null);
    try { root.scrollTop = 0; } catch (e) {}
  }
  if (APP === 'oy' && window.OY && Array.isArray(OY.T)) {
    Object.keys(MODUL).forEach(function (id) { var m = MODUL[id]; if (m.app.indexOf('oy') < 0) return; if (!OY.get(id)) OY.T.push({ id: id, kat: m.kat, baslik: m.baslik, kaynak: 'Okul ek modülü · kayıtlar yalnızca bu cihazda', alan: [], oeModul: true }); });
    if (typeof window.sel === 'function' && !window.sel.__oeEkler2) {
      var eskiSel = window.sel;
      var yeni = function (k) { if (MODUL[k] && MODUL[k].app.indexOf('oy') >= 0) return modulAc(k); return eskiSel.apply(this, arguments); };
      for (var pk in eskiSel) { try { yeni[pk] = eskiSel[pk]; } catch (e) {} }
      yeni.__oeEkler2 = true;
      window.sel = yeni; try { sel = yeni; } catch (e) {}
    }
    try { if (typeof cats === 'function') cats(); } catch (e) {}
  }
  if (APP === 'myp' && typeof NAV !== 'undefined' && Array.isArray(NAV)) {
    var grupaEkle = function (grup, id, ad) {
      var g = NAV.filter(function (x) { return x[0] === grup; })[0];
      if (!g) { g = [grup, []]; NAV.push(g); }
      if (!g[1].some(function (m) { return m[0] === id; })) g[1].push([id, ad]);
    };
    Object.keys(MODUL).forEach(function (id) { var m = MODUL[id]; if (m.app.indexOf('myp') < 0) return; grupaEkle(m.grup, id, m.menu); if (typeof V === 'object' && V) V[id] = function () { modulAc(id); }; });
    try { if (typeof nav === 'function') nav(); } catch (e) {}
  }
  window.OE_EKLER2 = { version: '1.0.0', app: APP, ac: modulAc, _veri: function () { return D; }, _modul: MODUL, _norm: { genel: normGenel, atolye: normAtolye, my: normMY }, _kelebek: kelebekDagit };
})();
