# Akıllı Bütçe | Gelir ve Gider Takip Uygulaması

[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-f7df1e?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Live Demo](https://img.shields.io/badge/Canlı%20Demo-Netlify-00ad9f?logo=netlify&logoColor=white)](https://akilli-butce.netlify.app/)

**Akıllı Bütçe**, kişisel gelir ve giderlerinizi kaydetmenizi, aylık bütçe limitleri belirlemenizi ve harcama alışkanlıklarınızı grafiklerle analiz etmenizi sağlayan Türkçe bir web uygulamasıdır.

**[🚀 Uygulamayı Aç](https://akilli-butce.netlify.app/)** · **[💻 Kaynak Kodu](https://github.com/ErdemKaragul/akilli-butce)**

## Özellikler

- **Finansal gösterge paneli:** Seçilen ayın toplam gelirini, toplam giderini, bakiyesini ve tasarruf oranını görüntüleme.
- **Gelir ve gider yönetimi:** İşlem ekleme, düzenleme ve silme.
- **İşlem listeleri:** Açıklamaya göre arama, işlem türü/kategorisine göre filtreleme ve tarihe göre sıralama.
- **Kategori yönetimi:** Gelir ve gider kategorilerini ekleme, düzenleme ve kullanımda olmayan kategorileri silme.
- **Aylık bütçeler:** Harcama kategorilerine aylık limit tanımlama, limitleri güncelleme ve kaldırma; %80 kullanım ve limit aşımı durumlarını izleme.
- **Aylık karşılaştırma:** İki ayın gelir, gider, bakiye ve tasarruf oranlarını karşılaştırma; değişim yüzdelerini inceleme.
- **Raporlar ve grafikler:** Gelir-gider grafikleri, kategori bazlı dağılımlar ve önceki aya göre finansal değişimler.
- **Ay seçimi:** Gösterge paneli, bütçeler ve raporlarda ilgili dönemin verilerini inceleme.
- **Tarayıcıda veri saklama:** İşlemler, bütçeler ve kategoriler sayfa yenilense bile `localStorage` içinde saklanır.

## Teknolojiler

| Teknoloji | Kullanım amacı |
| --- | --- |
| React 19 | Bileşen tabanlı kullanıcı arayüzü ve durum yönetimi |
| JavaScript (ES6+) | Finansal hesaplamalar ve uygulama mantığı |
| Vite 8 | Geliştirme sunucusu ve üretim derlemesi |
| CSS | Arayüz tasarımı ve duyarlı yerleşim |
| SVG | Grafik ve arayüz görselleri |
| Web Storage API (`localStorage`) | Tarayıcı tarafında kalıcı veri saklama |
| Netlify | Web uygulamasının yayınlanması |

## Yerel ortamda çalıştırma

Bilgisayarınızda Node.js ve npm kurulu olmalıdır.

```bash
git clone https://github.com/ErdemKaragul/akilli-butce.git
cd akilli-butce
npm install
npm run dev
```

Terminalde gösterilen yerel adresi (genellikle `http://localhost:5173`) tarayıcıda açın.

**Diğer komutlar**

```bash
npm run build    # Üretim derlemesi oluşturur
npm run preview  # Derlenmiş uygulamayı yerelde önizler
npm run lint     # ESLint kontrolünü çalıştırır
```

> Windows PowerShell'de `npm.ps1` çalıştırma kısıtlaması varsa komutlarda `npm` yerine `npm.cmd` kullanabilirsiniz (ör. `npm.cmd run dev`).

## Proje yapısı

```text
akilli-butce/
├── public/                   # Statik dosyalar
├── src/
│   ├── components/
│   │   ├── budgets/          # Aylık bütçeler
│   │   ├── categories/       # Kategori yönetimi
│   │   ├── comparison/       # Aylar arası karşılaştırma
│   │   ├── dashboard/        # Özet kartları ve grafikler
│   │   ├── layout/           # Sayfa düzeni ve gezinme
│   │   ├── reports/          # Finansal raporlar
│   │   └── transactions/     # İşlemler ve formlar
│   ├── data/                 # Başlangıç kategorileri ve arayüz verileri
│   ├── utils/                # Finansal hesaplama fonksiyonları
│   ├── App.jsx
│   └── App.css
├── index.html
├── package.json
└── vite.config.js
```

## Veri saklama ve gizlilik

Uygulamanın bu sürümü kullanıcı hesabı veya sunucu tabanlı veritabanı kullanmaz. Veriler **yalnızca kullanılan tarayıcının `localStorage` alanında** tutulur.

- Farklı tarayıcılar veya cihazlar arasında otomatik senkronizasyon yapılmaz.
- Tarayıcı verilerinin temizlenmesi kayıtların silinmesine neden olabilir.
- Bu uygulama kişisel finans takibi için geliştirilmiş bir portföy projesidir; banka hesabı veya ödeme sistemine bağlanmaz.

## Kullanım

1. **Yeni İşlem** üzerinden gelir veya gider kaydı ekleyin.
2. Kayıtları **İşlemler**, **Gelirler** ve **Giderler** sayfalarından inceleyin.
3. **Bütçeler** sayfasında kategorilere aylık harcama limitleri belirleyin.
4. **Genel Bakış**, **Karşılaştırma** ve **Raporlar** ekranlarında finansal durumunuzu analiz edin.

## Yapay Zekâ Kullanımı

Projenin geliştirilmesi sırasında ChatGPT ve GitHub Copilot kullanılmıştır.

### ChatGPT

- Proje fikrinin, uygulama mimarisinin ve ekranların planlanması.
- Geliştirme aşamalarının belirlenmesi ve GitHub Copilot için istemlerin hazırlanması.
- Hataların değerlendirilmesi, çözüm önerileri ve test senaryolarının hazırlanması.
- Proje dokümantasyonunun hazırlanması.

### GitHub Copilot

- React bileşenlerinin ve JavaScript hesaplama fonksiyonlarının geliştirilmesi.
- CSS tasarımı, mobil uyumluluk ve LocalStorage entegrasyonu.
- Hata ayıklama, kod düzenleme, build ve ESLint kontrolleri.

Yapay zekâ tarafından üretilen kodlar geliştirme sürecinde değerlendirilmiş, uygulamanın özellikleri kullanıcı tarafından tarayıcıda test edilmiştir. Örneğin, aylık filtreleme sorunu tespit edilerek Copilot yardımıyla düzeltilmiş ve farklı aylara ait verilerle yeniden test edilmiştir.

## Geliştirici

**Erdem Karagül** · [GitHub profili](https://github.com/ErdemKaragul)

---

*React ve modern web geliştirme becerilerini uygulamalı olarak geliştirmek amacıyla hazırlanmıştır.*
