<div align="center">

<img src="assets/banner.png" width="100%" alt="Döner Metre — Fiyatları yemeğe çevir" />

[![Sürüm](https://img.shields.io/badge/sürüm-1.7.0-51754b?style=for-the-badge)](https://github.com/t8n4/doner-metre/releases/latest)
[![Tarayıcı](https://img.shields.io/badge/Manifest-V3-444?style=for-the-badge)](#-kurulum)
[![Dil](https://img.shields.io/badge/dil-TR%20%2F%20EN-ba8d54?style=for-the-badge)](#english)
[![İndir](https://img.shields.io/badge/İNDİR-ZIP-268450?style=for-the-badge&logo=github)](https://github.com/t8n4/doner-metre/releases/latest/download/DonerMetre-v1.7.0.zip)

**Bir oyun, bir kulaklık, hatta bir koltuk... Kaç döner eder?**

İnternetteki fiyatları sevdiğin yemeklerin karşılığına çeviren ücretsiz tarayıcı eklentisi.

[📦 İndir](https://github.com/t8n4/doner-metre/releases/latest/download/DonerMetre-v1.7.0.zip) · [Kurulum](#-kurulum) · [Özellikler](#-özellikler) · [English](#english)

</div>

---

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
<summary><b>Özel yemek yönetimi</b></summary>
<br />
<img src="assets/custom-foods.png" width="100%" alt="Yemek adı, fiyat ve kişisel görsel ekleme" />
</details>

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

## 📦 Kurulum

### Chromium tabanlı tarayıcılar

1. **[En güncel ZIP dosyasını indir](https://github.com/t8n4/doner-metre/releases/latest/download/DonerMetre-v1.7.0.zip)** ve arşivi bir klasöre çıkart.
2. Tarayıcında uzantılar sayfasını aç:

   | Tarayıcı | Adres |
   | --- | --- |
   | Chrome | `chrome://extensions` |
   | Brave | `brave://extensions` |
   | Edge | `edge://extensions` |
   | Opera | `opera://extensions` |
   | Vivaldi | `vivaldi://extensions` |

3. **Geliştirici modu** seçeneğini etkinleştir.
4. **Paketlenmemiş öğe yükle / Load unpacked** butonuna bas.
5. Arşivden çıkan **Chromium** klasörünü seç (içinde `manifest.json` olmalı).
6. Eklentiyi araç çubuğuna sabitle; yemekleri seç, kendi fiyatlarını gir ve mevcut sayfayı bir kez yenile.

> Bu sürüm henüz resmî tarayıcı mağazalarında yayınlanmadı. Geliştirici modu ile yerel olarak kurulur; otomatik mağaza güncellemesi yoktur. Yeni bir sürümde ilgili klasördeki dosyaları güncelle ve uzantıyı yeniden yükle.

### Firefox (geliştirici testi)

1. ZIP içindeki **Firefox** klasörünü çıkart.
2. `about:debugging#/runtime/this-firefox` adresini aç.
3. **Load Temporary Add-on** ile `Firefox/manifest.json` dosyasını seç.

Firefox'un standart sürümünde kalıcı kurulum için Mozilla imzası gerekir. Bu paket imzasızdır; geçici kurulum tarayıcı yeniden başladığında kaldırılır. Safari paketi sunulmuyor.

## ⚙️ Nasıl hesaplanıyor?

```text
TL karşılığı = görünen fiyat × TL döviz kuru
Yemek eşdeğeri = TL karşılığı / (birim fiyat × seçilen miktar)
```

Örneğin 100 g et döner 350 TL ve oyun 1.050 TL ise, sonuç 3 et dönerdir. 200 g seçilirse bir porsiyon 700 TL olduğundan sonuç 1,5 olur.

Kur kaynakları referans niteliğindedir, gerçek zamanlı işlem fiyatı değildir. Fiyatlar da başlangıçta tahmini olduğu için kendi bölgenin fiyatlarını girmen önerilir.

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

**Install:** [download the ZIP](https://github.com/t8n4/doner-metre/releases/latest/download/DonerMetre-v1.7.0.zip), extract it, open your browser's extensions page, enable Developer mode and load the **Chromium** folder. For Firefox, use the temporary add-on instructions above; the build is unsigned.

Tested on Brave; the Chromium variant is designed for compatible Chromium-based browsers. Conversion results are estimates.

<div align="center">

**Fiyatları dönere çevirenlere afiyet olsun! 🌯**

[⬇️ Download](https://github.com/t8n4/doner-metre/releases/latest/download/DonerMetre-v1.7.0.zip) · [🐛 Report a bug](https://github.com/t8n4/doner-metre/issues) · [📋 Changelog](CHANGELOG.md)

</div>
