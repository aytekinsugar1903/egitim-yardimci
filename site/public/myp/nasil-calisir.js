/* Evrak Asistanı · «Nasıl çalışır?» yardım kutusu
   ÖY 1.12.10 / MYP 1.12.11 / RH 1.1.8 / SRH 1.1.7
   Mevcut fonksiyonlara, lisans ve depolamaya dokunmaz. Yayıncı: Eyüp ŞEKER. */
(function () {
  'use strict';
  if (window.__nasilCalisir) return;
  window.__nasilCalisir = 1;

  function appAd() {
    try {
      if (window.OY_PAKET) return window.OY_PAKET.tur === 'sinif' ? 'srh' : 'rh';
      if (typeof NAV !== 'undefined' && typeof V !== 'undefined') return 'myp';
    } catch (e) {}
    return 'oy';
  }
  var APP = appAd();

  /* ---------- stil (açık, koyu, yüksek karşıtlık) ---------- */
  var CSS = ''
    + '.nasil-kutu{margin:0 0 12px;padding:0;border:2px solid #000;border-radius:12px;background:#fff6e4;box-shadow:0 6px 16px rgba(80,40,10,.08);color:#1a1208}'
    + '.nasil-kutu>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:800;font-size:16px;padding:10px 12px;user-select:none;-webkit-user-select:none}'
    + '.nasil-kutu>summary::-webkit-details-marker{display:none}'
    + '.nasil-kutu>summary::before{content:"+";display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border:2px solid currentColor;border-radius:6px;font-weight:800;line-height:1;flex:none}'
    + '.nasil-kutu[open]>summary::before{content:"−"}'
    + '.nasil-kutu .nasil-govde{padding:0 12px 12px;font-weight:400}'
    + '.nasil-kutu ol{margin:0;padding-left:1.3em;line-height:1.55}'
    + '.nasil-kutu ol li{margin:4px 0}'
    + '.nasil-kutu .nasil-ad{font-weight:700}'
    + 'html[data-tema=koyu] .nasil-kutu{background:var(--ea-card,#2a2418);color:var(--ea-fg,#f3e6c8);border-color:#c4b59a;box-shadow:none}'
    + 'html[data-tema=yk] .nasil-kutu{background:#000;color:#ffff00;border-color:#ffff00;box-shadow:none}'
    + 'html[data-tema=eokul] .nasil-kutu{background:var(--ea-card,#f4f8ff);color:var(--ea-fg,#0b1a33);border-color:#003a8c}'
    + '@media (max-width:800px){.nasil-kutu>summary{min-height:44px;font-size:16px}}'
    + '@media print{.nasil-kutu{display:none!important}}';

  /* ---------- özel adımlar (gerçek düğme / alan adları) ---------- */
  var STEPS = {};

  function S(id, arr) { STEPS[id] = arr; }

  /* ortak başlık ekranları */
  S('profil', [
    'Üstteki «Profilim» düğmesine tıkla.',
    '«Adınız», «Branşınız», «Okul», «İl» ve «İlçe» alanlarını doldur.',
    'Varsa «Okul müdürü», «Sınıf/Şube» ve «Zümre başkanı»nı yaz.',
    '«+ Üye ekle» ile zümre üyesi ekleyebilir, yanındaki «−» ile silebilirsin.',
    '«Kaydet» düğmesine tıkla. Bilgiler yalnızca bu cihazda saklanır.'
  ]);
  S('gizlilik', [
    'Üstteki «Gizlilik» düğmesine tıkla.',
    'Açılan metni oku: hesap açmadan kullanım, isteğe bağlı eşitleme ve KVKK notları burada.',
    'Belgeye dönmek için soldaki (telefonda «☰ Şablonlar ve bölümler» içindeki) bir bölüme tıkla.'
  ]);
  S('hesap', [
    'Üstteki «☁ Hesap» düğmesine tıkla.',
    'İsteğe bağlı bulut eşitleme için e-posta ve şifre ile giriş veya kayıt alanlarını doldur.',
    'Eşitlemeyi kullanmak istemezsen bu paneli kapatıp uygulamayı hesapsız kullanmaya devam edebilirsin.',
    'Lisans veya hesap durumun bu ekranda görünür; anahtarını buradaki alana yapıştırırsan «Etkinleştir» (varsa) ile kaydedilir.'
  ]);
  S('home', [
    'İlk iş: üstteki «Profilim» düğmesine tıkla, bilgilerini girip «Kaydet»e bas.',
    'Telefonda üstteki «☰ Şablonlar ve bölümler» düğmesine tıkla; bilgisayarda sol listeden bir şablon seç.',
    'Açılan formda tarih ve gerekli alanları doldur.',
    'Alttaki «Word (.docx) indir», «PDF olarak kaydet» veya «Yazdır» düğmesine tıkla.'
  ]);

  /* ÖY özel araçlar */
  S('yplan', [
    'Soldan «Ünitelendirilmiş Yıllık Plan (2026-2027)»e tıkla.',
    'Ders ve sınıf seçicilerinden dersini ve sınıfını seç.',
    'Ünite / öğrenme çıktılarını işaretle veya plandaki alanları doldur.',
    'Gerekirse önceki program (4., 8., 12. sınıf) uyarısını oku; resmî PDF’den aktarma varsa o düğmeyi kullan.',
    '«Word (.docx) indir» veya «Yazdır» ile çıktı al.'
  ]);
  S('mevzuat', [
    'Soldan «Mevzuat Hızlı Başvuru (çevrimdışı)»e tıkla.',
    'Arama kutusuna konu yaz (ör. yazılı sınav, nöbet, BEP).',
    'Listeden ilgili maddeye tıkla ve metni oku.',
    'Bu bölüm çevrimdışıdır; metinleri uygulamadan önce resmî kaynağıyla karşılaştır.'
  ]);
  S('yazi', [
    'Soldan «Resmî Yazı ve Dilekçe Şablonları»na tıkla.',
    'Kategoriden (Öğretmen Dilekçeleri, Genel Yazışmalar, Öğrenci İşleri vb.) uygun şablonu seç.',
    'Açılan alanları doldur; üst bilgilerin profilinden geldiğini kontrol et.',
    '«Word (.docx) indir» veya «Yazdır» düğmesine tıkla.'
  ]);
  S('ev_tum', [
    'Soldan «Tüm Evraklar (kategori / ay / bu ay)»a tıkla.',
    'Kategori veya ay süzgeçlerinden bakmak istediğin evrakları seç.',
    'Bir evrak satırına tıklayarak o şablonu aç.',
    'Üstteki «← Geri» ile evrak listesine dönebilirsin.'
  ]);
  S('ev_hatir', [
    'Soldan «Hatırlatıcılar»a tıkla.',
    'Bu ay veya yaklaşan işlerin listesini incele.',
    'Bir maddeye tıklayarak ilgili şablonu veya evrakı aç.',
    'Bitirdiğin işleri listeden takip et; üstteki «← Geri» ile dönebilirsin.'
  ]);
  S('belge_benzer', [
    'Soldan «PDF’den benzerini oluştur» (veya belge) bölümüne tıkla.',
    '«Belge seçin» ile PDF, Word veya görüntü seç; metin bu cihazda çıkarılır.',
    'İşaretlenen ad, numara ve iletişim bilgilerini kontrol et. Yanlış işaretlenen kelimeye dokunarak aç, kaçanı seçip «Seçimi gizle»ye bas.',
    'Gerekirse «Metni elle düzenle» ile düzelt.',
    'Öneri almak için ilgili doldur/öner düğmesine bas (internet gerekir). Çıktıyı kontrol etmeden kullanma.'
  ]);
  S('sv_perf', [
    'Soldan «Performans görevi + dereceli puanlama anahtarı (uygulamalı dersler)»e tıkla.',
    'Ders, sınıf ve görev bilgisini doldur.',
    'Ölçüt / puan satırlarını düzenle.',
    '«Word (.docx) indir» veya yazdırma düğmesine tıkla.',
    'Üretilen metin öneridir; kullanmadan önce kontrol et.'
  ]);

  /* Yazılı / Sınav çıktıları — ortak */
  var SINAV = [
    'Soldan «Yazılı / Sınav» altındaki istediğin çıktıya tıkla (üstteki sekmelerden de değiştirebilirsin).',
    'Ders, sınıf, sınav no ve tarih alanlarını doldur.',
    'Soruları ve puan dağılımını kontrol et; gerekirse ilgili «Doldur/Öner» düğmesini kullan (internet gerekir, taslak öneridir).',
    'Üstteki sekmelerden kâğıt, cevap anahtarı veya analiz gibi diğer çıktıya geçebilirsin.',
    '«Word (.docx) indir» düğmesine tıkla veya yazdır.'
  ];
  ['kagitA','kagitB','cevap','analiz','yoklama','tutanak','degerlendirme'].forEach(function (k) { S('sv_' + k, SINAV); });

  /* MYP */
  S('dash', [
    'Soldan «Gösterge paneli»ne tıkla.',
    'Özet kartlara bak: yaklaşan işler ve eksik bilgiler burada görünür.',
    'Bir karta veya «Okul profili» düğmesine tıklayarak ilgili bölüme geç.',
    'Ayrıntılı iş için soldaki diğer bölümleri (ör. «Görevler», «Yıllık takvim») aç.'
  ]);
  S('myp_profil', [
    'Soldan «Okul profili»ne tıkla.',
    'Okul adı, il, ilçe ve diğer okul bilgilerini doldur.',
    '«Kaydet» düğmesine tıkla.',
    'Tüm bilgileri silmek istersen «Bilgilerimi sıfırla»yı kullan (geri alınamaz, dikkat et).'
  ]);
  S('takvim', [
    'Soldan «Yıllık takvim»e tıkla.',
    'MEB çalışma takvimini incele.',
    'Kendi notun için «+ Takvime ekle» düğmesine tıkla, tarihi yaz.',
    'Eklediğin maddeyi «Sil» ile kaldırabilir, resmî tarihi «Asıl tarihe dön» ile geri alabilirsin.',
    '«Yazdır» veya «Takvime ekle» ile çıktı/kayıt al.'
  ]);
  S('gorev', [
    'Soldan «Görevler»e tıkla.',
    'Görev metnini ve tarihini yaz.',
    '«+ Görev ekle» (veya «Görev ekle») düğmesine tıkla.',
    'Satırdaki «−» ile biten veya yanlış görevi çıkar.'
  ]);
  S('myler', [
    'Soldan «Müdür yardımcıları»na tıkla.',
    'Adı yazıp «+ Müdür yardımcısı ekle» düğmesine tıkla.',
    'Listede kendin varsa «Ben buyum» düğmesine tıkla.',
    'Yanlış satırı «−» ile çıkar.'
  ]);
  S('check', [
    'Soldan «Kontrol listeleri»ne tıkla.',
    'İlgili dönemin maddelerini tek tek işaretle.',
    'Yeni yıla geçerken «Bu yılın işaretlerini temizle» düğmesine tıkla.'
  ]);
  S('matris', [
    'Soldan «Öğretmen evrak takibi»ne tıkla.',
    'Öğretmen ve evrak durumunu tabloda işaretle (✓ / ✗).',
    '«Listeleri kaydet» düğmesine tıkla.',
    'Gerekirse «Hatırlatma metnini kopyala» ile yazıyı al.'
  ]);
  S('nobet', [
    'Soldan «Nöbet planlayıcı»ya tıkla.',
    'Öğretmenleri ve nöbet günlerini tabloya işle.',
    'Otomatik yerleşim için «Dağıt» düğmesine tıkla.',
    'Sonucu kontrol edip «Kaydet»e bas.'
  ]);
  S('ek20nobet', [
    'Soldan «Nöbet Programı (adil)»e tıkla.',
    'Açılan programda «Öğretmenler ve mazeretler» bölümünden öğretmen ekle.',
    '«Nöbet yerleri» ve «Ayarlar ve kurallar»ı doldur.',
    'Çizelgeyi oluştur, «Adil nöbet (adalet puanı)»nı kontrol et.',
    '«Okul çizelgesi çıktısı»ndan yazdır veya evrak al.',
    'Üstteki «⇦ Ortak listedeki öğretmenleri MYP kadrosuna al» veya «⇨ Çizelgeyi MYP nöbet evraklarına aktar» düğmelerini gerekirse kullan.'
  ]);
  S('ek20sor', [
    'Soldan «Sorumluluk Sınavı Programı»na tıkla.',
    '«Sorumlu öğrenci ve dersleri» listesini doldur.',
    '«Sınav günleri» ve «Oturum saatleri (her gün)» bölümlerini ayarla.',
    '«Ayarlar ve kurallar»ı kontrol et.',
    'Oluşan «Sınav programı»nı önizle, sonra evrak/yazdır.'
  ]);
  S('ek20ders', [
    'Soldan «Ders Programı (otomatik)»e tıkla.',
    'Öğretmen, ders ve şube bilgilerini gir.',
    '«Mazeretler (gelemediği gün / saat)» varsa işaretle.',
    '«Ayarlar» ve «Ders günleri»ni kontrol et, programı oluştur.',
    '«Yerleşemeyen dersler ve nedenleri» listesini oku, düzelt, evrak veya Excel al.'
  ]);
  S('ek20ekd', [
    'Soldan «Ek Ders Puantajı»na tıkla.',
    '«1. Ay ve kaynaklar» bölümünden ayı ve ders programını seç.',
    '«2. Kurallar (düzenlenebilir)»i kontrol et.',
    '«3. Takvim» ve «4. Öğretmenler»i gözden geçir.',
    '«5. Puantaj» sonuçlarını kontrol et; «Hesapla», «⬇ Excel (.xlsx)» veya «Yazdır» düğmesini kullan.'
  ]);
  S('notgir', [
    'Soldan «Not Girişi (e-Okul)»e tıkla.',
    'Yönergedeki adımları izle; notların e-Okul’a işlenmesine yardımcı olan bu bölümde ilgili düğmeleri kullan.',
    'Dosya seçmen istenirse dosyayı bu cihazdan seç (okuma burada yapılır).',
    'İşlem tamamlanınca sonucu kontrol et; hata olursa «Okunamadı» uyarısını oku.'
  ]);
  S('ek20yedek', [
    'Soldan «Yedeği dışa aktar / içe al»a tıkla.',
    'Yedek almak için dışa aktar düğmesine tıkla; dosyayı güvenli bir yere kaydet.',
    'Geri yüklemek için dosya seç ve içe al düğmesine tıkla.',
    'Ayrıca üstteki «Yedekle» ve «Geri yükle» düğmeleri de tüm panel yedeği içindir.'
  ]);
  S('ek20sef', [
    'Soldan «Şeflik ve PBÖ evrakları»na tıkla.',
    '«Şeflik (MTAL) ve PBÖ evrakları» listesinden ihtiyacın olan evrakı seç.',
    'Açılan alanları doldur.',
    '«Word (.docx) indir» veya yazdırma düğmesine tıkla.'
  ]);
  S('uret', [
    'Soldan «Evrak üretici»ye tıkla.',
    'Listeden bir evrak şablonu seç.',
    'Form alanlarını doldur; satır eklemek için «+», silmek için «−» kullan.',
    '«Word (.docx) indir» veya «Yazdır / PDF» düğmesine tıkla.',
    'Listeye «← Geri» ile dönebilirsin.'
  ]);
  S('belge', [
    'Soldan «PDF’den benzerini oluştur»a tıkla.',
    'Belge seç; metin bu cihazda okunur.',
    'Gizlenen kişisel bilgileri kontrol et, sonra öneri al (internet gerekir).',
    'Taslağı kontrol etmeden resmi evrak olarak kullanma.'
  ]);
  S('ogrenci', [
    'Soldan «Öğrenci listesi»ne tıkla.',
    'Sınıf adı yazıp «+ Sınıfı ekle» düğmesine tıkla.',
    'Öğrenciyi «+ Öğrenci ekle» ile ekle (ad ve varsa numara).',
    'Kulüp için «+ Kulüp ekle» kullan.',
    'Yanlış satırı «−» veya «Bu sınıfı sil» / «Tüm listeyi sil» ile çıkar (dikkat: silme geri alınmaz).'
  ]);
  S('ogretmen', [
    'Soldan «Öğretmen listesi»ne tıkla.',
    'Öğretmen adı, branş ve durumunu yaz.',
    'Ekle düğmesine tıkla.',
    'Listeyi evrak takibi ve nöbet bölümleri de kullanır; bilgileri güncel tut.'
  ]);
  S('tum', [
    'Soldan «Tüm Evraklar»a tıkla.',
    'Kategori veya ay süzgeciyle evraklara bak.',
    'Bir evrakı seçerek aç, düzenle veya çıktı al.'
  ]);
  S('hatir', [
    'Soldan «Hatırlatıcılar»a tıkla.',
    'Yaklaşan veya bekleyen işleri incele.',
    'İlgili maddeye tıklayarak o evrak veya göreve geç.'
  ]);
  S('pgorev', [
    'Soldan «Proje Görevlendirme»ye tıkla.',
    'Proje ve görevli öğretmen / öğrenci satırlarını «+» ile ekle, «−» ile çıkar.',
    '«Excel (CSV) indir» veya «Yazdır / PDF» ile çıktı al.',
    '«Yedekle (JSON)» ile kopya al, «Geri yükle» ile geri getir.'
  ]);
  S('sok', [
    'Soldan «Şube kurulu takibi»ne tıkla.',
    'Şubeyi seçip «Aç» veya «Kaydet» düğmesini kullan.',
    'Yanlışlık olursa «Vazgeç» veya «Geri al» ile düzelt.'
  ]);
  S('olcme_kutuphane', [
    'Soldan «Sınıf İçi Ölçme ve Değerlendirme Kütüphanesi»ne tıkla.',
    'Ders ve sınıfı seç, listeden bir aracı veya formu aç.',
    'Alanları doldur, çıktıyı «Word (.docx) indir» veya yazdır ile al.'
  ]);

  /* MYP basit CRUD / liste bölümleri */
  var CRUD = function (ad, ek) {
    return [
      'Soldan «' + ad + '» bölümüne tıkla.',
      'Üstteki form alanlarını doldur.',
      '«+ Ekle» veya benzeri ekle düğmesine tıkla.',
      'Tablodaki bir satırı düzenle veya sil düğmesiyle çıkar.',
      'Gerekirse üstteki «Yedekle» ile tüm paneli yedekle.'
    ];
  };
  S('gelen', CRUD('Gelen evrak / süreli yazı'));
  S('sinav', CRUD('Sınav planlayıcı'));
  S('kurul', CRUD('Kurullar ve komisyonlar'));
  S('sosyal', CRUD('Sosyal etkinlik ve gezi'));
  S('proje', CRUD('Projeler'));
  S('bgh', CRUD('Belirli gün ve haftalar'));
  S('dis', CRUD('Disiplin'));
  S('mali', CRUD('Mali işler'));
  S('tas', CRUD('Taşınır'));
  S('isg', CRUD('İSG ve sivil savunma'));
  S('oab', CRUD('Okul-Aile Birliği'));
  S('kantin', CRUD('Kantin denetimi'));
  S('servis', CRUD('Taşıma ve servis'));
  S('saglik', CRUD('Okul sağlığı'));
  S('rehber', CRUD('Rehberlik işleri'));
  S('staj', CRUD('İşletmede mesleki eğitim'));
  S('beceri', CRUD('Beceri eğitimi dosyası'));
  S('sgorev', CRUD('Sınav görev yazışması'));
  S('yazi_myp', [
    'Soldan ilgili yazı / mevzuat bölümüne tıkla.',
    'Konuyu seç veya ara.',
    'Metni oku; evrak üreteceksen «Evrak üretici»ye geç.'
  ]);
  S('mevzuat_myp', STEPS.yazi_myp);

  /* RH / SRH özgün ekranlar */
  S('rhb_hedef', [
    'Soldan «Yıllık Hedef ve Etkinlik Bankası»na tıkla.',
    'Eğitim yılını kontrol et; genel hedef metnini oku.',
    'Ay ay etkinlik önerilerinden uygun olanı seç.',
    'Yıllık plana ekleme düğmesi varsa ona tıkla (öneridir, resmî materyalle karşılaştır).'
  ]);
  S('rhb_erehberlik', [
    'Soldan «e-Rehberlik’e Giriş Hazırlığı (kopyala-yapıştır)»e tıkla.',
    'Yıllık plan satırlarını incele.',
    'İhtiyacın olan alanı kopyala düğmesiyle al.',
    'e-Rehberlik sayfasına kendin yapıştır. Bu araç hiçbir sisteme bağlanmaz.'
  ]);
  S('rhb_rapor', [
    'Soldan «Sınıf Rapor Dosyası (rehberlik servisine)»ne tıkla.',
    'Sınıfı seç, yıl sonu / aylık sayıları doldur.',
    'Risk haritası dağılımını kontrol et (öğrenci adı yazılmaz).',
    'Dosyayı kaydet veya çıktı al; rehberlik servisine bu dosyayı iletebilirsin.'
  ]);
  S('rhb_yedek', [
    'Soldan «Şifreli Yedek ve Sınıf Devri»ne tıkla.',
    'Yedek için bir parola yaz (AES-GCM, cihazda şifrelenir; ağa çıkılmaz).',
    'Yedek dosyasını indir.',
    'Devralırken dosyayı seç, aynı parolayı yaz ve çöz / içe al.'
  ]);
  S('rhb_icmal', [
    'Soldan «Okul Rehberlik İcmali (sınıf raporlarını birleştir)»e tıkla.',
    'Sınıf rapor dosyalarını ekle (birleştirilir; öğrenci adı beklenmez).',
    'Oluşan icmali kontrol et.',
    '«Word (.docx) indir», PDF/yazdır veya Excel çıktısını al.'
  ]);
  S('rhb_dt_plan', [
    'Soldan «Danışmanlık Tedbiri Uygulama Planı (1.6.5.3)»e tıkla.',
    'Çocuk ve aile görüşmesi alanlarını, tarih ve faaliyetleri doldur.',
    'Hedef, görev alacak kişi ve ölçme / ara değerlendirme takvimini yaz.',
    '«Word (.docx) indir» veya «Yazdır» ile çıktı al.'
  ]);
  S('rhb_dt_surec', [
    'Soldan «Danışmanlık Tedbiri Süreç Raporu Formu (1.6.5.4)»e tıkla.',
    'Gerçekleşen çocuk ve aile görüşmelerini yaz.',
    'Değerlendirme alanlarını doldur.',
    '«Word (.docx) indir» veya «Yazdır» ile çıktı al.'
  ]);
  S('oy_siniflar', [
    'Soldan «Sınıf Listelerim (e-Okul / Not Girişi Asistanı)»ne tıkla.',
    'Sınıfı seç veya e-Okul / Not Girişi listesinden aktar (ilgili düğme görünüyorsa).',
    'Öğrenci listesini kontrol et, eksik varsa ekle.',
    'Bu liste sosyometri, risk haritası ve kayıtlar bölümlerinde kullanılır.'
  ]);
  S('oy_kayitlar', [
    'Soldan «Rehberlik Kayıtlarım»a tıkla.',
    'Görüşme veya kayıt türünü seç, öğrenciyi listeden bul.',
    'Kaydet düğmesine tıkla.',
    'Kayıtlar yalnızca bu cihazda (veya açtıysan hesabında) durur.'
  ]);
  S('rhb_sosyometri', [
    'Soldan «Sosyometri ve “Kimdir Bu?” Uygulaması»na tıkla.',
    'Sınıfı seç, yönergeye göre tercihleri veya “Kimdir Bu?” cevaplarını gir.',
    'Hesapla / sonuç düğmesine tıkla; sosyogramı incele.',
    'Çıktı al; sonuçları paylaşırken öğrenci mahremiyetine dikkat et.'
  ]);
  S('rhb_risk', [
    'Soldan «Sınıf Risk Haritası»na tıkla.',
    'Sınıfı seç, dağılım veya risk alanlarını doldur (gerekmedikçe tam ad yazma).',
    'Haritayı kaydet.',
    'Yıl sonu / icmal raporuna aktarılacaksa ilgili çıktı düğmesini kullan.'
  ]);

  /* ---------- yardımcılar ---------- */
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function screenId() {
    var w = q('#work');
    var h = w ? q('h2,h1,h3', w) : null;
    var ht = h ? norm(h.textContent) : '';
    if (/Gizlilik/i.test(ht)) return 'gizlilik';
    if (ht === 'Profilim') return 'profil';
    if (ht === 'Hoş geldiniz') return 'home';
    if (/Hesap|Bulut eşitleme|Giriş yap/i.test(ht)) return 'hesap';
    if (APP === 'myp') {
      if (typeof cur === 'string' && cur) {
        if (cur === 'profil') return 'myp_profil';
        if (cur === 'yazi') return 'yazi_myp';
        if (cur === 'mevzuat') return 'mevzuat_myp';
        return cur;
      }
      return ht || 'dash';
    }
    try {
      if (window.cur && cur.id) return cur.id;
    } catch (e) {}
    return ht || 'home';
  }

  function baslikFor(id) {
    try {
      if (window.cur && cur.baslik && (cur.id === id || APP !== 'myp')) return cur.baslik;
    } catch (e) {}
    var h = q('#work h2, #work h1, #work h3');
    return h ? norm(h.textContent) : '';
  }

  function gorunenDugmeler(w) {
    var skip = /nasıl çalışır|geri|✕|×|^−$|^\+$|^·$|^✓$|^✗$/i;
    return qa('button, [role=button], a.btn, input[type=button], input[type=submit]', w).map(function (b) {
      if (b.closest && b.closest('.nasil-kutu, .ea-dp, #doc, dialog')) return '';
      if (b.disabled || b.getAttribute('aria-disabled') === 'true') return '';
      var t = norm(b.textContent || b.value || b.getAttribute('aria-label') || '');
      if (!t || t.length > 70 || skip.test(t)) return '';
      return t;
    }).filter(Boolean).filter(function (t, i, a) { return a.indexOf(t) === i; });
  }
  function gorunenAlanlar(w) {
    return qa('label', w).map(function (lb) {
      if (lb.closest && lb.closest('.nasil-kutu, #doc')) return '';
      var t = norm(lb.childNodes[0] && lb.childNodes[0].nodeType === 3 ? lb.childNodes[0].textContent : lb.textContent);
      if (lb.querySelector('input,select,textarea') && lb.childNodes.length) {
        var first = '';
        lb.childNodes.forEach(function (n) {
          if (!first && n.nodeType === 3 && norm(n.textContent)) first = norm(n.textContent);
        });
        if (first) t = first;
      }
      if (!t || t.length > 80) return '';
      return t.replace(/[:*]\s*$/, '');
    }).filter(Boolean).filter(function (t, i, a) { return a.indexOf(t) === i; }).slice(0, 5);
  }

  function adim(s) { return s; }

  function buildFromDom(w, id) {
    var bas = baslikFor(id);
    var alan = gorunenAlanlar(w);
    var dug = gorunenDugmeler(w);
    var out = [];
    if (APP === 'myp') {
      out.push('Soldaki menüden «' + (bas || 'bu bölüm') + '»e tıkla.');
    } else {
      out.push('Soldan' + (window.innerWidth <= 800 ? ' (telefonda önce «☰ Şablonlar ve bölümler»e tıklayıp) ' : ' ') + '«' + (bas || 'bu şablon') + '»e tıkla.');
    }
    if (alan.length) {
      var parca = alan.slice(0, 4).map(function (x) { return '«' + x + '»'; }).join(', ');
      out.push(parca + (alan.length === 1 ? ' alanını doldur.' : ' alanlarını doldur.'));
    } else {
      out.push('Açılan ekrandaki bilgileri kontrol et ve gerekli yerleri doldur.');
    }
    var tercih = dug.filter(function (x) {
      return /indir|yazdır|kaydet|ekle|hesapla|dağıt|kopyala|oluştur|aç /i.test(x);
    });
    var kullan = (tercih.length ? tercih : dug).slice(0, 3);
    if (kullan.length === 1) out.push('«' + kullan[0] + '» düğmesine tıkla.');
    else if (kullan.length > 1) out.push(kullan.map(function (x) { return '«' + x + '»'; }).join(' veya ') + ' düğmesine tıkla.');
    else out.push('İşin bitince üstteki «Yedekle» veya ilgili kaydet/çıktı düğmesini kullan.');
    if (out.length < 3) out.push('Gerekirse üstteki «Profilim» veya «Okul profili»nden bilgilerini tamamla.');
    if (dug.indexOf('Word (.docx) indir') >= 0 && out.join(' ').indexOf('Word') < 0) {
      out.push('«Word (.docx) indir», «PDF olarak kaydet» veya «Yazdır» ile çıktı al.');
    }
    return out.slice(0, 7);
  }

  function stepsFor(id, w) {
    if (STEPS[id] && STEPS[id].length >= 3) return STEPS[id];
    /* sv_* genel */
    if (/^sv_/.test(id) && STEPS.sv_perf) return SINAV;
    return buildFromDom(w, id);
  }

  function makeBox(id, steps) {
    var d = document.createElement('details');
    d.className = 'nasil-kutu noprint';
    d.setAttribute('data-nasil', id);
    var sm = document.createElement('summary');
    sm.className = 'nasil-baslik';
    sm.textContent = 'Nasıl çalışır?';
    var gov = document.createElement('div');
    gov.className = 'nasil-govde';
    var ol = document.createElement('ol');
    steps.slice(0, 7).forEach(function (s) {
      var li = document.createElement('li');
      li.textContent = s;
      ol.appendChild(li);
    });
    gov.appendChild(ol);
    d.appendChild(sm);
    d.appendChild(gov);
    return d;
  }

  var busy = false;
  function ensure() {
    if (busy) return;
    var w = q('#work');
    if (!w) return;
    var meaningful = qa('h1,h2,h3,.form,table,.bar,iframe,p,section', w).filter(function (n) {
      return !n.closest('.nasil-kutu');
    });
    if (!meaningful.length && !norm(w.textContent).replace('Nasıl çalışır?', '')) return;
    var id = screenId();
    var ex = null;
    for (var i = 0; i < w.children.length; i++) {
      if (w.children[i].classList && w.children[i].classList.contains('nasil-kutu')) { ex = w.children[i]; break; }
    }
    if (ex && ex.getAttribute('data-nasil') === id) {
      if (w.firstElementChild !== ex) {
        busy = true;
        try { w.insertBefore(ex, w.firstElementChild); } finally { busy = false; }
      }
      return;
    }
    busy = true;
    try {
      if (ex) ex.remove();
      var steps = stepsFor(id, w);
      if (!steps || steps.length < 3) return;
      w.insertBefore(makeBox(id, steps), w.firstElementChild);
    } finally { busy = false; }
  }

  function kur() {
    if (!q('#nasil-calisir-css')) {
      var st = document.createElement('style');
      st.id = 'nasil-calisir-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var w = q('#work');
    if (w && !w.__nasilObs && typeof MutationObserver !== 'undefined') {
      w.__nasilObs = new MutationObserver(function () { ensure(); });
      w.__nasilObs.observe(w, { childList: true, subtree: false });
    }
    ensure();
    setTimeout(ensure, 80);
    setTimeout(ensure, 400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(kur, 0); });
  else setTimeout(kur, 0);
})();
