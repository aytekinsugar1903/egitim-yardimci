/* Cam sol menü. Gerçek site sayfaları, uydurma öğe yok. */
(function () {
  'use strict';
  var KEY = 'ea-cam-menu';
  var LOGO =
    '<svg viewBox="0 0 32 32" aria-hidden="true">' +
    '<rect x="5" y="9" width="22" height="17" rx="5" fill="#0b1a33" stroke="#22d3ee" stroke-width="2"/>' +
    '<circle cx="12" cy="17" r="2.4" fill="#22d3ee"/>' +
    '<circle cx="20" cy="17" r="2.4" fill="#22d3ee"/>' +
    '<path d="M12 22h8M16 9V5" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="16" cy="4" r="2" fill="#60a5fa"/></svg>';

  function ico(d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }
  var I = {
    home: ico('<path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>'),
    price: '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="17.5" text-anchor="middle" font-size="16" font-weight="700" font-family="system-ui,Segoe UI,sans-serif" fill="currentColor">₺</text></svg>',
    down: ico('<path d="M12 4v12m0 0 5-5m-5 5-5-5M5 20h14"/>'),
    help: ico('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.7.4-1.4 1-1.4 2v.5"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/>'),
    life: ico('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6m0 6v6M3 12h6m6 0h6"/>'),
    mail: ico('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'),
    users: ico('<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.2"/><path d="M16 19a4.5 4.5 0 0 0 5-4.2"/>'),
    book: ico('<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21.5z"/><path d="M5 5.5v16"/>'),
    file: ico('<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>'),
    heart: ico('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10z"/>'),
    panel: ico('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>'),
    school: ico('<path d="m4 10 8-6 8 6v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M9 20v-6h6v6"/>'),
    bag: ico('<path d="M8 7V6a4 4 0 0 1 8 0v1"/><rect x="4" y="7" width="16" height="13" rx="2"/>'),
    form: ico('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    evrak: ico('<path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
    shield: ico('<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>'),
    stamp: ico('<circle cx="12" cy="10" r="5"/><path d="M6 20h12M8 16h8"/>'),
    calc: ico('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 13h2m3 0h3M8 17h2m3 0h3"/>'),
    family: ico('<circle cx="8" cy="8" r="2.4"/><circle cx="16" cy="8.5" r="2"/><path d="M3.5 19a4.5 4.5 0 0 1 9 0M13 19a4 4 0 0 1 7.5-2"/>'),
    sun: ico('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: ico('<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>'),
    search: ico('<circle cx="11" cy="11" r="6"/><path d="m20 20-3.5-3.5"/>'),
    x: ico('<path d="M6 6l12 12M18 6 6 18"/>'),
    chev: ico('<path d="m8 5 7 7-7 7"/>'),
    chevDown: ico('<path d="m6 9 6 6 6-6"/>'),
    menu: ico('<path d="M5 7h14M5 12h14M5 17h14"/>')
  };

  var MENU = [
    {
      bolum: 'Ürünler',
      grup: true,
      ad: 'Öğretmenler',
      ico: 'users',
      ogeler: [
        { href: '/ogretmenler/', ad: 'Öğretmenler', renk: '#155e75' },
        { href: '/ogretmen-yardimcisi/', ad: 'Öğretmen Yardımcısı', renk: '#0e7490' },
        { href: '/not-girisi/', ad: 'Not Girişi', renk: '#1d4ed8' },
        { href: '/rehberlik/', ad: 'Rehberlik', renk: '#c2410c' }
      ]
    },
    {
      bolum: 'Ürünler',
      grup: true,
      ad: 'Okul idaresi',
      ico: 'school',
      ogeler: [
        { href: '/mudur-yardimcisi/', ad: 'Müdür Yardımcısı', renk: '#0f766e' },
        { href: '/eokul/', ad: 'Okul Pro', renk: '#7c3aed' },
        { href: '/mudur-paketi/', ad: 'Müdür Paketi', renk: '#b45309' },
        { href: '/form-toplayici/', ad: 'Form Toplayıcı', renk: '#0369a1' },
        { href: '/muhasebe/', ad: 'Muhasebe', renk: '#15803d' },
        { href: '/veli/', ad: 'Veli', renk: '#be185d' }
      ]
    },
    {
      bolum: 'Ürünler',
      grup: true,
      ad: 'Kamu kurumları',
      ico: 'bag',
      ogeler: [
        { href: '/evrak/', ad: 'EBYS', renk: '#1d4ed8' },
        { href: '/dys/', ad: 'DYS', renk: '#0e7490' },
        { href: '/belgenet/', ad: 'Belgenet', renk: '#9333ea' }
      ]
    }
  ];

  var ALT = [
    { href: '/', ad: 'Ana sayfa', ico: 'home' },
    { href: '/fiyatlar/', ad: 'Fiyatlar', ico: 'price' },
    { href: '/indir/', ad: 'İndir', ico: 'down' },
    { href: '/sss/', ad: 'SSS', ico: 'help' },
    { href: '/destek/', ad: 'Destek', ico: 'life' },
    { href: '/iletisim/', ad: 'İletişim', ico: 'mail' }
  ];

  function yol() {
    var p = location.pathname || '/';
    if (p.length > 1 && p.endsWith('/')) p = p;
    else if (p.length > 1 && !p.endsWith('/') && !p.split('/').pop().includes('.')) p += '/';
    return p === '' ? '/' : p;
  }
  function aktifMi(href) {
    var p = yol();
    if (href === '/') return p === '/' || p === '/index.html';
    return p === href || p.indexOf(href) === 0;
  }
  function masa() { return window.matchMedia('(min-width: 801px)').matches; }

  function okuMasa() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === 'kapali') return false;
      if (v === 'acik') return true;
    } catch (e) {}
    return true;
  }
  function yazMasa(acik) {
    try { localStorage.setItem(KEY, acik ? 'acik' : 'kapali'); } catch (e) {}
  }

  function ipucu(ad) {
    return '<span class="cam-ipucu">' + ad + '</span>';
  }
  function satir(o, alt) {
    var a = aktifMi(o.href) ? ' is-aktif' : '';
    var cur = aktifMi(o.href) ? ' aria-current="page"' : '';
    var sol = o.renk
      ? '<span class="cam-nokta" style="background:' + o.renk + '"></span>'
      : '<span class="cam-ico">' + (I[o.ico] || I.file) + '</span>';
    return '<a class="cam-satir' + a + (alt ? ' cam-ic' : '') + '" href="' + o.href + '"' + cur + '>' +
      sol + '<span class="cam-etiket">' + o.ad + '</span>' + ipucu(o.ad) + '</a>';
  }

  function grup(g) {
    var icAçık = g.ogeler.some(function (o) { return aktifMi(o.href); }) || (g.href ? aktifMi(g.href) : false);
    var btnAktif = g.href && aktifMi(g.href) && !g.ogeler.some(function (o) { return aktifMi(o.href); });
    var html = '<div class="cam-grup' + (icAçık ? ' is-acik' : '') + '" data-ad="' + g.ad + '">';
    html += '<button type="button" aria-expanded="' + (icAçık ? 'true' : 'false') + '"' +
      (btnAktif ? ' class="is-aktif"' : '') + '>' +
      '<span class="cam-ico">' + (I[g.ico] || I.file) + '</span>' +
      '<span class="cam-etiket">' + g.ad + '</span>' +
      '<span class="cam-ok">' + I.chevDown + '</span>' + ipucu(g.ad) +
      '</button><div class="cam-alt-liste">';
    if (g.href) {
      html += satir({ href: g.href, ad: g.ad + ' — genel', ico: g.ico }, true);
    }
    g.ogeler.forEach(function (o) { html += satir(o, true); });
    html += '</div></div>';
    return html;
  }

  function menuHTML() {
    var h = '';
    var sonBolum = '';
    MENU.forEach(function (b) {
      if (b.bolum && b.bolum !== sonBolum && !b.grup) {
        h += '<div class="cam-ayirici"></div><span class="cam-bolum">' + b.bolum + '</span>';
        sonBolum = b.bolum;
      } else if (b.grup && b.bolum !== sonBolum) {
        h += '<div class="cam-ayirici"></div><span class="cam-bolum">' + b.bolum + '</span>';
        sonBolum = b.bolum;
      }
      if (b.grup) h += grup(b);
      else b.ogeler.forEach(function (o) { h += satir(o); });
    });
    return h;
  }

  function kur() {
    if (document.querySelector('.cam-menu')) return;
    var acik = okuMasa();
    var root = document.documentElement;
    if (masa()) root.classList.add(acik ? 'cam-masa-acik' : 'cam-masa-kapali');

    var ortu = document.createElement('div');
    ortu.className = 'cam-ortu';
    ortu.hidden = true;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'cam-fab';
    fab.setAttribute('aria-label', 'Menüyü aç');
    fab.innerHTML = I.menu;

    var aside = document.createElement('aside');
    aside.className = 'cam-menu';
    aside.setAttribute('aria-label', 'Site menüsü');
    aside.innerHTML =
      '<div class="cam-ust">' +
        '<a class="cam-logo" href="/">' +
          '<span class="cam-logo-yuvarlak">' + LOGO + '</span>' +
          '<span class="cam-logo-yazi"><b>Evrak Asistanı</b><small>otonomevrak.com</small></span>' +
          ipucu('Ana sayfa') +
        '</a>' +
        '<button type="button" class="cam-toggle cam-masa-toggle" aria-label="Menüyü daralt" aria-expanded="' + (acik ? 'true' : 'false') + '">' + I.chev + '</button>' +
        '<button type="button" class="cam-toggle cam-cekmece-kapa" aria-label="Menüyü kapat">' + I.x + '</button>' +
      '</div>' +
      '<label class="cam-ara"><span class="cam-ico" aria-hidden="true">' + I.search + '</span>' +
        '<input type="search" placeholder="Menüde ara" aria-label="Menüde ara" autocomplete="off">' +
        '<button type="button" class="cam-ara-temiz" aria-label="Aramayı temizle">' + I.x + '</button>' +
      '</label>' +
      '<div class="cam-nav" role="navigation">' + menuHTML() + '</div>' +
      '<div class="cam-alt"><div class="cam-alt-ayir"></div>' +
        ALT.map(function (o) { return satir(o); }).join('') +
        '<button type="button" class="cam-satir cam-tema" aria-pressed="false">' +
          '<span class="cam-ico cam-tema-ico">' + I.moon + '</span>' +
          '<span class="cam-etiket cam-tema-yazi">Koyu renk</span>' + ipucu('Koyu renk') +
        '</button>' +
      '</div>';

    document.body.appendChild(ortu);
    document.body.appendChild(fab);
    document.body.appendChild(aside);

    var toggle = aside.querySelector('.cam-masa-toggle');
    var kapa = aside.querySelector('.cam-cekmece-kapa');
    var ara = aside.querySelector('.cam-ara input');
    var temiz = aside.querySelector('.cam-ara-temiz');
    var temaBtn = aside.querySelector('.cam-tema');

    function setMasa(v) {
      yazMasa(v);
      root.classList.toggle('cam-masa-acik', v);
      root.classList.toggle('cam-masa-kapali', !v);
      toggle.setAttribute('aria-expanded', v ? 'true' : 'false');
      toggle.setAttribute('aria-label', v ? 'Menüyü daralt' : 'Menüyü genişlet');
    }
    function setCekmece(v) {
      root.classList.toggle('cam-cekmece-acik', v);
      fab.setAttribute('aria-expanded', v ? 'true' : 'false');
      fab.setAttribute('aria-label', v ? 'Menüyü kapat' : 'Menüyü aç');
      ortu.hidden = !v;
      if (v) {
        var f = aside.querySelector('.cam-cekmece-kapa');
        if (f) f.focus();
      }
    }

    toggle.addEventListener('click', function () { setMasa(!root.classList.contains('cam-masa-acik')); });
    fab.addEventListener('click', function () { setCekmece(true); });
    kapa.addEventListener('click', function () { setCekmece(false); });
    ortu.addEventListener('click', function () { setCekmece(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('cam-cekmece-acik')) setCekmece(false);
    });

    aside.querySelectorAll('.cam-grup > button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (root.classList.contains('cam-masa-kapali') && masa()) {
          setMasa(true);
          return;
        }
        var g = b.parentElement;
        var ac = !g.classList.contains('is-acik');
        g.classList.toggle('is-acik', ac);
        b.setAttribute('aria-expanded', ac ? 'true' : 'false');
      });
    });

    function filtrele() {
      var q = (ara.value || '').trim().toLowerCase();
      temiz.classList.toggle('goster', q.length > 0);
      aside.querySelectorAll('.cam-nav .cam-satir, .cam-grup, .cam-bolum, .cam-ayirici').forEach(function (el) {
        el.style.display = '';
      });
      if (!q) return;
      aside.querySelectorAll('.cam-grup').forEach(function (g) {
        var bas = (g.getAttribute('data-ad') || '').toLowerCase();
        var ic = Array.prototype.some.call(g.querySelectorAll('.cam-satir'), function (s) {
          return (s.textContent || '').toLowerCase().indexOf(q) !== -1;
        });
        var ok = bas.indexOf(q) !== -1 || ic;
        g.style.display = ok ? '' : 'none';
        if (ok) g.classList.add('is-acik');
      });
      aside.querySelectorAll('.cam-nav > .cam-satir').forEach(function (s) {
        var t = (s.textContent || '').toLowerCase();
        s.style.display = t.indexOf(q) !== -1 ? '' : 'none';
      });
      aside.querySelectorAll('.cam-grup .cam-satir').forEach(function (s) {
        if (s.closest('.cam-grup').style.display === 'none') return;
        var t = (s.textContent || '').toLowerCase();
        s.style.display = t.indexOf(q) !== -1 ? '' : 'none';
      });
    }
    ara.addEventListener('input', filtrele);
    temiz.addEventListener('click', function () { ara.value = ''; filtrele(); ara.focus(); });

    function temaSenk() {
      var koyu = root.getAttribute('data-tema') === 'koyu';
      temaBtn.setAttribute('aria-pressed', koyu ? 'true' : 'false');
      temaBtn.querySelector('.cam-tema-ico').innerHTML = koyu ? I.sun : I.moon;
      temaBtn.querySelector('.cam-tema-yazi').textContent = koyu ? 'Açık renk' : 'Koyu renk';
      var tip = temaBtn.querySelector('.cam-ipucu');
      if (tip) tip.textContent = koyu ? 'Açık renk' : 'Koyu renk';
    }
    temaBtn.addEventListener('click', function () {
      var gercek = document.querySelector('button.ea-tema');
      if (gercek) { gercek.click(); }
      else {
        var n = root.getAttribute('data-tema') === 'koyu' ? '' : 'koyu';
        if (n) root.setAttribute('data-tema', 'koyu'); else root.removeAttribute('data-tema');
        try { localStorage.setItem('ea-tema', n); } catch (e) {}
        document.dispatchEvent(new Event('ea-tema'));
      }
      setTimeout(temaSenk, 0);
    });
    document.addEventListener('ea-tema', temaSenk);
    temaSenk();

    window.addEventListener('resize', function () {
      if (masa()) {
        setCekmece(false);
        if (!root.classList.contains('cam-masa-acik') && !root.classList.contains('cam-masa-kapali')) {
          setMasa(okuMasa());
        }
      } else {
        root.classList.remove('cam-masa-acik', 'cam-masa-kapali');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
  else kur();
})();
