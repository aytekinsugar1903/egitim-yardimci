/* Cam sol menü — uygulama sürümü (ÖY / MYP / RH / SRH). Evrak Asistanı / Eyüp ŞEKER.
   YALNIZCA gezinme katmanı: uygulamanın kendi sol şeridi (<aside>: #cats veya #nav) olduğu gibi cam panelin içine taşınır;
   böylece şablon/bölüm listesi, arama, özel başlıklar ve tüm işleyiciler aynen çalışır. Veri, lisans, yedek, evrak üretimi,
   tema ve PWA kurulumuna dokunmaz. Üst çubuktaki düğmelere (Profilim, Hesap, Gizlilik, Yedek, Ara…) menüden de erişilir. */
(function () {
  'use strict';
  var KEY = 'ea-cam-uyg';
  function ico(d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var I = {
    user: ico('<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
    cloud: ico('<path d="M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 8.6 4.7 4.7 0 0 1 17.5 18z"/>'),
    shield: ico('<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>'),
    down: ico('<path d="M12 4v12m0 0 5-5m-5 5-5-5M5 20h14"/>'),
    up: ico('<path d="M12 20V8m0 0-5 5m5-5 5 5M5 4h14"/>'),
    search: ico('<circle cx="11" cy="11" r="6"/><path d="m20 20-3.5-3.5"/>'),
    back: ico('<path d="M19 12H5m0 0 6-6m-6 6 6 6"/>'),
    list: ico('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
    x: ico('<path d="M6 6l12 12M18 6 6 18"/>'),
    chev: ico('<path d="m8 5 7 7-7 7"/>'),
    menu: ico('<path d="M5 7h14M5 12h14M5 17h14"/>')
  };
  var LOGO =
    '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="9" width="22" height="17" rx="5" fill="#0b1a33" stroke="#22d3ee" stroke-width="2"/>' +
    '<circle cx="12" cy="17" r="2.4" fill="#22d3ee"/><circle cx="20" cy="17" r="2.4" fill="#22d3ee"/>' +
    '<path d="M12 22h8M16 9V5" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="4" r="2" fill="#60a5fa"/></svg>';

  /* Üst çubuktaki gerçek düğmeler: [id, etiket, simge]. Yoksa satır görünmez; varsa tıklama gerçek düğmeye gider. */
  var HEDEF = [
    ['eaGeri', null, 'back'],
    ['bProfil', 'Profilim', 'user'],
    ['bHesap', 'Hesap', 'cloud'],
    ['bGizlilik', 'Gizlilik', 'shield'],
    ['bGiz', 'Gizlilik', 'shield'],
    ['ek20YdAc', 'Yedek', 'down'],
    ['bYedek', 'Yedekle', 'down'],
    ['bGeri', 'Geri yükle', 'up'],
    ['gsBtn', 'Genel arama', 'search']
  ];

  function masa() { return window.matchMedia('(min-width: 801px)').matches; }
  function okuMasa() {
    try { var v = localStorage.getItem(KEY); if (v === 'kapali') return false; if (v === 'acik') return true; } catch (e) {}
    return true;
  }
  function yazMasa(a) { try { localStorage.setItem(KEY, a ? 'acik' : 'kapali'); } catch (e) {} }
  function tr(s) { return String(s || '').toLocaleLowerCase('tr-TR'); }
  function temiz(s) { return String(s || '').replace(/\s+/g, ' ').replace(/^[^\p{L}\p{N}]+/u, '').trim(); }

  function kur() {
    if (document.querySelector('.cam-menu')) return;
    var aside = document.getElementById('nav') || document.querySelector('main > aside');
    if (!aside || !document.body) return;
    var kip = aside.id === 'nav' ? 'grp' : 'cat';
    var root = document.documentElement;
    var h1 = document.querySelector('header h1');
    var baslik = '', surum = '';
    if (h1) {
      for (var k = 0; k < h1.childNodes.length; k++) { var n = h1.childNodes[k]; if (n.nodeType === 3 && n.textContent.trim()) { baslik = n.textContent.trim(); break; } }
      if (!baslik) { var c = h1.cloneNode(true), sm0 = c.querySelector('small'); if (sm0) sm0.remove(); baslik = (c.textContent || '').trim(); }
      var sm = h1.querySelector('small'); surum = sm ? sm.textContent.replace(/\s+/g, '') : '';
    }
    baslik = baslik || document.title.split('–')[0].trim();
    var acik = okuMasa();
    root.classList.add('cam-uyg');
    if (masa()) root.classList.add(acik ? 'cam-masa-acik' : 'cam-masa-kapali');

    var ortu = document.createElement('div'); ortu.className = 'cam-ortu'; ortu.hidden = true;
    var fab = document.createElement('button'); fab.type = 'button'; fab.className = 'cam-fab';
    fab.setAttribute('aria-label', 'Menüyü aç'); fab.setAttribute('aria-expanded', 'false'); fab.innerHTML = I.menu;
    var menu = document.createElement('div'); menu.className = 'cam-menu'; menu.setAttribute('aria-label', 'Uygulama menüsü');
    menu.innerHTML =
      '<div class="cam-ust"><span class="cam-logo"><span class="cam-logo-yuvarlak">' + LOGO + '</span>' +
      '<span class="cam-logo-yazi"><b></b><small></small></span></span>' +
      '<button type="button" class="cam-toggle cam-masa-toggle" aria-label="Menüyü daralt" aria-expanded="' + (acik ? 'true' : 'false') + '">' + I.chev + '</button>' +
      '<button type="button" class="cam-toggle cam-cekmece-kapa" aria-label="Menüyü kapat">' + I.x + '</button></div>' +
      (kip === 'grp'
        ? '<label class="cam-ara"><span class="cam-ico" aria-hidden="true">' + I.search + '</span><input type="search" placeholder="Menüde ara" aria-label="Menüde ara" autocomplete="off"><button type="button" class="cam-ara-temiz" aria-label="Aramayı temizle">' + I.x + '</button></label>'
        : '') +
      '<div class="cam-nav" role="navigation"></div>' +
      '<div class="cam-alt"><div class="cam-alt-ayir"></div><div class="cam-alt-liste-uyg"></div></div>';
    menu.querySelector('.cam-logo-yazi b').textContent = baslik;
    menu.querySelector('.cam-logo-yazi small').textContent = surum;
    document.body.appendChild(ortu); document.body.appendChild(fab); document.body.appendChild(menu);
    menu.querySelector('.cam-nav').appendChild(aside); /* eski şerit: aynı düğümler, aynı işleyiciler */

    var toggle = menu.querySelector('.cam-masa-toggle');
    var kapa = menu.querySelector('.cam-cekmece-kapa');
    var altKutu = menu.querySelector('.cam-alt-liste-uyg');

    function setMasa(v) {
      yazMasa(v);
      root.classList.toggle('cam-masa-acik', v); root.classList.toggle('cam-masa-kapali', !v);
      toggle.setAttribute('aria-expanded', v ? 'true' : 'false');
      toggle.setAttribute('aria-label', v ? 'Menüyü daralt' : 'Menüyü genişlet');
    }
    function setCekmece(v) {
      root.classList.toggle('cam-cekmece-acik', v);
      fab.setAttribute('aria-expanded', v ? 'true' : 'false');
      fab.setAttribute('aria-label', v ? 'Menüyü kapat' : 'Menüyü aç');
      ortu.hidden = !v;
      if (v) kapa.focus();
    }
    toggle.addEventListener('click', function () { setMasa(!root.classList.contains('cam-masa-acik')); });
    fab.addEventListener('click', function () { setCekmece(true); });
    kapa.addEventListener('click', function () { setCekmece(false); });
    ortu.addEventListener('click', function () { setCekmece(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('cam-cekmece-acik')) setCekmece(false);
    });

    /* Telefonda bir şablon/bölüm seçilince çekmece kapanır (başlık aç/kapa düğmeleri kapatmaz). */
    aside.addEventListener('click', function (e) {
      if (masa()) return;
      var b = e.target.closest && e.target.closest('button');
      if (b && b.matches('li > button[data-id], button[data-m]')) setTimeout(function () { setCekmece(false); }, 60);
    });

    /* Alt satırlar: üst çubuktaki gerçek düğmeleri tetikler */
    function satir(ad, ikon, hedef, ek) {
      return '<button type="button" class="cam-satir" data-hedef="' + hedef + '">' +
        '<span class="cam-ico">' + I[ikon] + '</span><span class="cam-etiket"></span>' + (ek || '') +
        '<span class="cam-ipucu"></span></button>';
    }
    function altYenile() {
      var html = '<button type="button" class="cam-satir cam-sadece-kapali" data-bolum="1"><span class="cam-ico">' + I.list + '</span><span class="cam-etiket">Bölümler</span><span class="cam-ipucu">Bölümler</span></button>';
      var kullanilan = {};
      HEDEF.forEach(function (h) {
        var el = document.getElementById(h[0]);
        if (!el) return;
        var grup = h[0] === 'bGiz' || h[0] === 'bGizlilik' ? 'giz' : h[0];
        if (kullanilan[grup]) return; kullanilan[grup] = 1;
        var ad = h[1];
        if (!ad) ad = temiz(el.textContent) || 'Geri';
        html += satir(ad, h[2], h[0]);
      });
      if (altKutu.getAttribute('data-sig') === html) { etiketle(); return; }
      altKutu.setAttribute('data-sig', html);
      altKutu.innerHTML = html;
      etiketle();
    }
    function etiketle() {
      altKutu.querySelectorAll('.cam-satir[data-hedef]').forEach(function (b) {
        var el = document.getElementById(b.getAttribute('data-hedef'));
        var ad = '';
        HEDEF.forEach(function (h) { if (h[0] === b.getAttribute('data-hedef')) ad = h[1]; });
        if (!ad && el) ad = temiz(el.textContent) || 'Geri';
        b.querySelector('.cam-etiket').textContent = ad;
        b.querySelector('.cam-ipucu').textContent = ad;
        var d = el && b.getAttribute('data-hedef') === 'bHesap' ? temiz(el.textContent) : '';
        b.title = d || ad;
      });
    }
    altKutu.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-bolum')) { setMasa(true); return; }
      var el = document.getElementById(b.getAttribute('data-hedef'));
      if (!el) return;
      if (!masa()) setCekmece(false);
      el.click();
    });
    altYenile();
    var hdr = document.querySelector('header');
    if (hdr && window.MutationObserver) {
      var t = null;
      new MutationObserver(function () { clearTimeout(t); t = setTimeout(altYenile, 80); }).observe(hdr, { childList: true, subtree: true, characterData: true });
    }
    window.addEventListener('load', altYenile);

    /* MYP: yan listede arama yoktu; menüdeki arama gerçek bölüm düğmelerini süzer. ÖY/RH/SRH: kendi #q kutusu zaten süzer. */
    if (kip === 'grp') {
      var ara = menu.querySelector('.cam-ara input');
      var temizBtn = menu.querySelector('.cam-ara-temiz');
      var filtrele = function () {
        var q = tr(ara.value.trim());
        temizBtn.classList.toggle('goster', q.length > 0);
        aside.classList.toggle('cam-filtre', !!q);
        aside.querySelectorAll('.grp').forEach(function (g) {
          var var_ = false;
          g.querySelectorAll('li').forEach(function (li) {
            var ok = !q || tr(li.textContent).indexOf(q) !== -1;
            li.style.display = ok ? '' : 'none';
            if (ok) var_ = true;
          });
          g.style.display = var_ ? '' : 'none';
        });
      };
      ara.addEventListener('input', filtrele);
      temizBtn.addEventListener('click', function () { ara.value = ''; filtrele(); ara.focus(); });
      if (window.MutationObserver) {
        new MutationObserver(function () { if (ara.value.trim()) filtrele(); }).observe(aside, { childList: true });
      }
    }

    /* PWA kurulum bandı (#pwaKur) kalır; yalnız menü düğmesi/çekmecesi bandın üstüne kayar */
    function pwaOlc() {
      var p = document.getElementById('pwaKur');
      var h = p && p.getClientRects().length > 0 ? Math.ceil(p.getBoundingClientRect().height) + 12 : 0;
      root.style.setProperty('--cam-pwa', h + 'px');
    }
    pwaOlc();
    if (window.MutationObserver) new MutationObserver(pwaOlc).observe(document.body, { childList: true });
    window.addEventListener('resize', pwaOlc);
    setInterval(pwaOlc, 1500);

    window.addEventListener('resize', function () {
      if (masa()) {
        setCekmece(false);
        if (!root.classList.contains('cam-masa-acik') && !root.classList.contains('cam-masa-kapali')) setMasa(okuMasa());
      } else {
        root.classList.remove('cam-masa-acik', 'cam-masa-kapali');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
  else kur();
})();
