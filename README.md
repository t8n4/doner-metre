<div align="center">

<img src="assets/banner.png" width="100%" alt="Döner Metre — Fiyatları yemeğe çevir" />

[![Sürüm](https://img.shields.io/github/v/release/t8n4/doner-metre?style=for-the-badge&color=51754b&label=s%C3%BCr%C3%BCm)](https://github.com/t8n4/doner-metre/releases/latest)
[![Tarayıcı](https://img.shields.io/badge/Manifest-V3-444?style=for-the-badge)](#kurulum)
[![Dil](https://img.shields.io/badge/Dil-TR%20%2F%20EN-ba8d54?style=for-the-badge)](#english)
[![İndir](https://img.shields.io/badge/ZIP-%C4%B0ndir-268450?style=for-the-badge&logo=github)](https://github.com/t8n4/doner-metre/releases/download/v1.7.0/DonerMetre-v1.7.0.zip)

**Bir oyun, bir kulaklık, hatta bir koltuk... Kaç döner eder?**

İnternetteki fiyatları sevdiğin yemeklerin karşılığına çeviren ücretsiz, reklamsız ve hafif tarayıcı eklentisi.

<sub>Türkçe ve İngilizce · Yerel hesaplama · İsteğe bağlı yemek modu</sub>

[📦 İndir](https://github.com/t8n4/doner-metre/releases/download/v1.7.0/DonerMetre-v1.7.0.zip) · [Kurulum](#kurulum) · [Özellikler](#ozellikler) · [English](#english)

</div>

---

> [!TIP]
> **İlk defa mı kuruyorsun?** ZIP dosyasını tarayıcıya sürükleme! Önce dosyaları bir klasöre ayıkla, sonra **Chromium** klasörünü paketlenmemiş uzantı olarak yükle. [Resimli kurulum rehberine atla.](#kurulum)

## İçindekiler

[Proje hakkında](#proje-hakkında) · [Özellikler](#ozellikler) · [Kurulum](#kurulum) · [Sorun giderme](#sorun-giderme) · [Hesaplama](#hesaplama) · [Geliştirme](#gelistirme) · [Gizlilik](#gizlilik) · [English](#english)

## Proje hakkında

Bir ürünün fiyatına bakarken “Bu paraya kaç döner yenir?” diye düşündüğümde aklıma Döner Metre fikri geldi. Amacım bu hesabı hızlı, eğlenceli ve kişiselleştirilebilir hale getirmekti. Her sitenin fiyat yapısı farklı olduğu için tasarımda özellikle sayfa düzenini korumaya, hesaplamayı cihazda yapmaya ve tarayıcıyı gereksiz yere yormamaya önem verdim.

Döner Metre bir alışveriş veya ödeme uygulaması değil; fiyatları günlük hayatta bildiğimiz birimlerle anlamlandırmak için geliştirdiğim bir tarayıcı aracıdır. İstersen kendi yemeklerini ekleyerek tamamen kişisel bir ölçüye dönüştürebilirsin.

## 🌯 Neler yapıyor?

Bir web sayfasındaki TL veya desteklenen döviz fiyatını seçtiğin yemeklerin birim fiyatıyla karşılaştır. Hesaplama cihazında yapılır; fiyatları ve miktarları istediğin zaman kendine göre düzenleyebilirsin.

<img src="assets/demo.png" alt="Örnek mağaza fiyatlarının dört yemek türüyle karşılaştırılması" width="100%" />

> Görseller, eklentinin temsili bir mağaza sayfasında çalışan halini gösterir. Herhangi bir mağazanın reklamı değildir.

| 🍽️ Yemek | Ayarlanabilen miktar |
| :--- | :--- |
| Tavuk döner | 50–250 g, 25 g aralıklarla |
| Et döner | 50–250 g, 25 g aralıklarla |
| İskender | 0,5–2,5 porsiyon |
| Cağ kebabı | 1–15 şiş |

Dört hazır yemeğin tamamını ve en fazla 12 özel yemeği aynı anda seçebilirsin.

## 🆕 1.7.0 — Döner Sepeti ve Döner Modu

| Özellik | Nasıl kullanılır? |
| :--- | :--- |
| 🧺 **Döner Sepeti** | Eklenti menüsünden Sepet bağlantısını aç. Farklı ürünlerin birim fiyatını, para birimini ve adedini gir; toplam TL ve yemek karşılıklarını gör. |
| 🖱️ **Hızlı sepete ekleme** | Bir fiyat metnini seçip sağ tıkla ve **Seçili fiyatı Döner Sepetine ekle** komutunu kullan. Manuel hesaplayıcıdan da sepete ekleyebilirsin. |
| 🌯 **Döner Modu** | Eklenti panelinden isteğe bağlı olarak aç. Güvenli şekilde değiştirilebilen fiyatlar yemek karşılığıyla görünür. Varsayılan kapalıdır; ödeme, sepet ve bakiye alanları korunur. |

<img src="assets/basket.png" width="100%" alt="Çoklu para birimindeki ürünlerin toplam yemek karşılığı" />

<details>
<summary><b>Döner Modu: önce ve sonra</b></summary>
<br />
<img src="assets/doner-mode.png" width="100%" alt="Varsayılan fiyat görünümü ve isteğe bağlı Döner Modu" />
</details>

> Döner Sepeti yalnızca karşılaştırma listesi; bir mağazaya sipariş iletmez. Döner Modu da mağazanın gerçek fiyatını değiştirmez. Gerçek tutar güvende kalır; fiyatın üzerine gelerek görebilirsin. Dar veya uygun olmayan alanlarda ve yalnızca üzerine gelme modundaki sitelerde orijinal fiyat korunur.

## 🆕 1.6.0 ile neler yeni?

| Özellik | Nasıl kullanılır? |
| :--- | :--- |
| 🍕 **Özel yemek** | Eklenti panelinden **Özel yemek** düğmesine bas; isim, TL fiyatı, emoji ya da kendi görselini ekle. |
| 🖱️ **Sağ tık dönüşümü** | Sayfadaki fiyatı veya sayı metnini seç, sağ tıkla ve **Seçili fiyatı Döner Metre ile dönüştür** komutunu seç. |
| 🎛️ **Siteye özel ayarlar** | Her sitede **Bu siteye özel** menüsünden aç/kapat, otomatik/üzerine gel gösterimini ve boyutu belirle. |
| 🖼️ **Paylaşım kartı** | Hesaplayıcıya fiyatı ve isteğe bağlı ürün adını yaz; PNG indir veya görseli panoya kopyala. |

<img src="assets/manual.png" width="100%" alt="Manuel hesaplama ve paylaşım kartı" />

<details>
<summary><b>📸 Örnek paylaşım kartı</b></summary>
<br />
<div align="center">
<img src="assets/share-card.png" width="480" alt="Döner Metre tarafından hazırlanan örnek paylaşım kartı" />
</div>
</details>

<details>
<summary><b>Özel yemek yönetimi</b></summary>
<br />
<img src="assets/custom-foods.png" width="100%" alt="Yemek adı, fiyat ve kişisel görsel ekleme" />
</details>

<a name="ozellikler"></a>

## ✨ Özellikler

<table>
<tr><td width="50%">

**🧮 Anlık karşılık**

Fiyat ve porsiyon ayarlarını değiştirdiğinde açık sayfalarda sonuçlar yeniden yüklemeden güncellenir.

</td><td>

**🎯 Daha temiz web sayfaları**

Göstergeler ayrı bir katmandadır. Alan dar olduğunda fiyatın üzerine gel ve sonucu gör.

</td></tr>
<tr><td>

**💱 Üç kur kaynağı**

Frankfurter, FloatRates ve Currency API. Otomatik yenileme aralığını ayarla veya kurları elle gir.

</td><td>

**🔒 Yerel hesaplama**

Eklenti hesabı, reklam veya analitik gerektirmez. Sayfa içerikleri cihazında kalır.

</td></tr>
<tr><td>

**🏷️ İndirim karşılaştırması**

Eşleştirilebilen eski ve yeni fiyatlar üzerine gelindiğinde karşılaştırılabilir.

</td><td>

**🌍 İki dil**

Türkçe ve İngilizce arayüz, farklı para birimlerinin desteği.

</td></tr>
</table>

<details>
<summary><b>📱 Ayarlar panelini görüntüle</b></summary>
<br />
<img src="assets/settings.png" width="320" alt="Döner Metre ayarlar paneli" />
</details>

<details>
<summary><b>🏷️ İndirim karşılaştırmasını görüntüle</b></summary>
<br />
<img src="assets/comparison.png" width="100%" alt="Eski ve güncel fiyatı yemek eşdeğeri olarak karşılaştırma" />
</details>

<a name="kurulum"></a>

## 📦 Kurulum

<div align="center">

[![Güncel sürüm](https://img.shields.io/badge/GitHub-Releases-238636?style=for-the-badge&logo=github)](https://github.com/t8n4/doner-metre/releases/latest)
[![v1.7.0 ZIP](https://img.shields.io/badge/v1.7.0-ZIP_Dosyası-BA8D54?style=for-the-badge)](https://github.com/t8n4/doner-metre/releases/download/v1.7.0/DonerMetre-v1.7.0.zip)

<img src="assets/install-guide.svg" width="100%" alt="Kurulum sırası: ZIP indir, dosyaları ayıkla, geliştirici modunu aç ve Chromium klasörünü yükle" />

</div>

> [!IMPORTANT]
> Bu paket henüz resmî eklenti mağazalarından kurulmaz. ZIP **doğrudan kurulabilir bir uzantı dosyası değildir**. ZIP'i sürüklemek veya ZIP dosyasını seçmek “Could not unzip extension for install” (Uzantı yüklenemedi) hatasına neden olabilir. Arşivin içindeki doğru klasörü çıkartarak kurmalısın.

### 1. ZIP dosyasını indir ve çıkart

1. [Releases](https://github.com/t8n4/doner-metre/releases/latest) sayfasını aç, **Assets** bölümündeki `DonerMetre-v1.7.0.zip` dosyasını indir. GitHub'ın otomatik oluşturduğu `Source code (zip)` dosyası yerine bu kurulum paketini seç.
2. Windows'ta İndirilenler klasörüne git. ZIP dosyasına sağ tıkla → **Tümünü ayıkla… / Extract All…** → **Ayıkla**. macOS'ta arşivi çift tıklayarak açabilirsin.
3. Eklentinin dosyalarını sürekli tutabileceğin bir konuma (ör. Belgeler → DonerMetre) çıkart. Ayıklanan klasörün yapısı şu şekildedir:

```text
DonerMetre-v1.7.0/
├── Chromium/           ← Chrome, Brave, Edge, Opera, Vivaldi
│   ├── manifest.json   ← Doğru klasörün içinde olmalı
│   ├── popup.html
│   ├── content.js
│   └── ...
└── Firefox/            ← Firefox
    ├── manifest.json
    └── ...
```

### 2. Chromium tabanlı tarayıcılar

1. Kullandığın tarayıcının uzantılar sayfasını adres çubuğuna yaz:

   | Tarayıcı | Uzantılar sayfası |
   | :--- | :--- |
   | Chrome | `chrome://extensions` |
   | Brave | `brave://extensions` |
   | Edge | `edge://extensions` |
   | Opera | `opera://extensions` |
   | Vivaldi | `vivaldi://extensions` |

2. Açılan sayfada **Geliştirici modu / Developer mode** anahtarını etkinleştir. Tarayıcıya göre anahtarın yeri değişebilir.
3. **Paketlenmemiş öğe yükle / Load unpacked** düğmesine tıkla.
4. Birinci adımda ayıkladığın klasörü aç ve içindeki **Chromium** klasörünü seç. Dosyayı değil, doğrudan `manifest.json` içeren klasörü seçmelisin.
5. **Klasör seç** düğmesine bas. Uzantılar sayfasında **Döner Metre** ve sürüm numarası görünüyorsa kurulum tamamdır.
6. Araç çubuğundaki uzantılar (yapboz) menüsünden Döner Metre'yi sabitle. Simgeye tıklayıp yemekleri seç, yerel fiyatları gir ve açık bir mağaza sayfasını bir kez yenile.

### 3. Firefox (geçici geliştirici kurulumu)

Firefox için ayrıca hazırlanmış paket, imzasız bir geliştirici sürümüdür (Firefox 140 ve üzeri hedeflenir):

1. İndirdiğin ZIP'i ayıkla.
2. Firefox'ta `about:debugging#/runtime/this-firefox` adresini aç.
3. **Load Temporary Add-on / Geçici eklenti yükle** düğmesine tıkla.
4. Ayıklanan **Firefox** klasöründeki `manifest.json` dosyasını seç.
5. Eklentiyi simgesinden aç, fiyatlarını ayarla ve mağaza sayfasını yenile.

Firefox'un standart sürümünde kalıcı kurulum için Mozilla imzası gerekir. Bu paket imzasızdır; geçici kurulum tarayıcı yeniden başlatıldığında kalkar. Safari paketi sunulmuyor.

### 4. İlk kullanım

| Yapmak istediğin | Ne yapmalısın? |
| :--- | :--- |
| Fiyatları yemek karşılığıyla görmek | Eklentiyi aç, yemekleri işaretle ve yerel fiyatları gir. |
| Normal fiyatı korumak | Varsayılan ayar böyle; Döner Modu kapalı kalsın. |
| Fiyat yerine yemek karşılığını görmek | İsteğe bağlı **Döner Modu**'nu aç. |
| Bir fiyat algılanmıyorsa | Metni seçip sağ tıkla → Döner Metre ile dönüştür. |
| Birden fazla ürünü karşılaştırmak | Döner Sepeti'ni aç ya da seçili fiyatı sağ tıkla sepete aktar. |

### Yeni sürüme güncelleme

Otomatik mağaza güncellemesi yoktur. Chromium'da ayarlarını korumak için eski uzantıyı kaldırmadan aynı klasörde güncelle:

1. [Son sürümü](https://github.com/t8n4/doner-metre/releases/latest) indirip **ayrı bir klasöre** ayıkla.
2. Yeni `Chromium` klasörünün içeriğini mevcut yüklü Chromium klasörüne kopyala. İstenen dosyaların üzerine yazılmasını onayla. Var olan klasörün yolunu değiştirme.
3. Uzantılar sayfasından Döner Metre'nin **Yeniden yükle / Reload** düğmesine bas.
4. Açık web sitelerini yenile. Tarayıcıdaki yerel ayarların aynı uzantı kimliğinde korunması beklenir.

Firefox için yeni arşivdeki manifest ile geçici eklentiyi tekrar yükle.

## Sorun giderme

| Sorun | Çözüm |
| :--- | :--- |
| `Could not unzip extension for install` | ZIP'i tarayıcıya bırakma. Sağ tıklayıp ayıkla, sonra **Load unpacked** üzerinden `Chromium` klasörünü seç. |
| `Manifest file is missing or unreadable` | Bir üst klasör seçilmiş olabilir. Seçtiğin klasörün doğrudan içinde `manifest.json` olmalı. |
| Eklenti görünmüyor | Uzantılar sayfasında etkin olduğunu kontrol et ve yapboz menüsünden sabitle. |
| Fiyatların altında karşılık görünmüyor | Sayfayı yenile; eklentinin ve site erişiminin açık, en az bir yemeğin seçili olduğunu kontrol et. Dar alanlarda fiyatın üzerine gel. |
| Fiyat yanlış algılandı | Sitenin kullandığı fiyat biçimi farklı olabilir. Fiyatı seçip sağ tık menüsünü veya manuel hesaplayıcıyı kullan. |
| Döviz dönüşümü güncellenmiyor | Kur ayarından otomatik yenilemeyi kontrol et; manuel yenilemeyi veya elle kur girmeyi dene. |
| Firefox'u kapatınca eklenti kayboldu | Bu, imzasız geçici kurulumun beklenen davranışıdır. Firefox adımlarını tekrarla. |

Sorunun devam etmesi durumunda [GitHub Issues](https://github.com/t8n4/doner-metre/issues) üzerinden tarayıcı adı/sürümü, eklenti sürümü, sorunlu sayfanın adresi ve mümkünse ekran görüntüsüyle bildirebilirsin. Hesap bilgilerini veya kişisel ekran içeriklerini paylaşmadan önce gizle.

<a name="hesaplama"></a>

## ⚙️ Nasıl hesaplanıyor?

```text
TL karşılığı = görünen fiyat × TL döviz kuru
Yemek eşdeğeri = TL karşılığı / (birim fiyat × seçilen miktar)
```

Örneğin 100 g et döner 350 TL ve oyun 1.050 TL ise, sonuç 3 et dönerdir. 200 g seçilirse bir porsiyon 700 TL olduğundan sonuç 1,5 olur.

Kur kaynakları referans niteliğindedir, gerçek zamanlı işlem fiyatı değildir. Fiyatlar da başlangıçta tahmini olduğu için kendi bölgenin fiyatlarını girmen önerilir.

<a name="gelistirme"></a>

## 🛠️ Geliştirme

```text
chromium/        Manifest V3 (Chromium)
firefox/         Firefox varyantı
tests/           Hesaplama testleri
assets/          README görselleri
downloads/       Kurulum arşivi
scripts/         Sürüm arşivi oluşturucu
```

Node.js ile hesaplama testlerini çalıştırabilirsin. Bağımlılık kurulumu gerekmiyor:

```bash
node tests/test-price.cjs
node tests/test-food.cjs
node tests/test-portions.cjs
node tests/test-custom.cjs
node tests/test-site.cjs
node tests/test-actions.cjs
node tests/test-basket.cjs
```

Kurulum ZIP dosyasını kaynak koddan oluşturmak için (Python 3): `python scripts/package.py`.

Farklı siteler farklı biçimlerde fiyat gösterir. Eklenti görsel içindeki fiyatları, tarayıcının dahili sayfalarını veya bazı özel dinamik bileşenleri okuyamayabilir. Bir hata görürsen [Issues](https://github.com/t8n4/doner-metre/issues) bölümünde site adresi, tarayıcı sürümü ve mümkünse ekran görüntüsüyle bildirebilirsin.

<a name="gizlilik"></a>

## 🛡️ Gizlilik

Sayfa içeriği tarayıcıda işlenir. Tercihler ve kur önbelleği yerel olarak saklanır. Kur sorguları yalnızca sabit, herkese açık veri uç noktalarına yapılır. Ayrıntılar: [Gizlilik politikası](PRIVACY.md).

---

## English

**Döner Metre** is a free browser extension that compares online prices with the cost of chicken döner, beef döner, İskender or cağ kebab.

- Customize local food prices, weights, portions and skewer counts.
- Select all four built-in dishes and add up to 12 custom foods with an emoji or a local image.
- Right-click selected prices to open the calculator.
- Per-site enable/disable, hover/auto mode, and badge size.
- Generate a shareable local PNG card or copy the image.
- Basket: total selected items across currencies, stored locally.
- Optional Döner mode: replaces displayable safe price labels with food equivalents; default remains original prices plus conversion.
- Automatic or manual exchange rates with three public data sources.
- Live settings updates, Turkish and English interface.
- Price overlay designed not to alter the website layout; hover when space is tight.
- No account, ads or analytics; page contents are processed locally.

### Installation (English)

> [!IMPORTANT]
> Do not drag the ZIP file into your browser. Extract it first. This is an unpacked developer build, not a browser-store package.

1. Go to [Releases](https://github.com/t8n4/doner-metre/releases/latest) and download the `DonerMetre-v1.7.0.zip` asset (not GitHub's automatically generated source archive).
2. Extract the ZIP to a permanent folder. It contains `Chromium/` and `Firefox/`, each with a `manifest.json`.
3. In Chrome, Brave or Edge, open `chrome://extensions`, `brave://extensions` or `edge://extensions`. Opera and Vivaldi have their own extensions pages listed above.
4. Enable **Developer mode**, select **Load unpacked**, then choose the extracted **Chromium folder itself**. Do not select the ZIP or its parent folder.
5. Pin Döner Metre, customize food prices and refresh any open store pages.

Firefox: open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, then select the extracted `Firefox/manifest.json`. The unsigned extension is removed when Firefox restarts.

**Updating:** Download and extract the new asset to a separate folder; copy the updated Chromium files into your existing installed folder, then click **Reload** in the extensions manager and refresh active pages. Keep the existing folder location to preserve the extension ID and local settings.

If the browser reports that it could not unzip the extension or cannot find its manifest, check again that you extracted the archive and selected the folder directly containing `manifest.json`.

Tested on Brave; the Chromium variant is designed for compatible Chromium-based browsers. Conversion results are estimates.

<div align="center">

**Fiyatları dönere çevirenlere afiyet olsun! 🌯**

[⬇️ Download](https://github.com/t8n4/doner-metre/releases/download/v1.7.0/DonerMetre-v1.7.0.zip) · [🐛 Report a bug](https://github.com/t8n4/doner-metre/issues) · [📋 Changelog](CHANGELOG.md)

</div>
