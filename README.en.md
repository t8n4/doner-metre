<div align="center">

[🇹🇷 Türkçe](README.md) · **🇬🇧 English**

<img src="assets/banner.png" width="100%" alt="Döner Metre — See prices in kebabs" />

[![Release](https://img.shields.io/github/v/release/t8n4/doner-metre?style=for-the-badge&color=51754b)](https://github.com/t8n4/doner-metre/releases/latest)
[![Browser](https://img.shields.io/badge/Manifest-V3-444?style=for-the-badge)](#installation)
[![Language](https://img.shields.io/badge/Language-TR%20%2F%20EN-ba8d54?style=for-the-badge)](README.md)
[![Download](https://img.shields.io/badge/ZIP-Download-268450?style=for-the-badge&logo=github)](https://github.com/t8n4/doner-metre/releases/download/v1.7.2/DonerMetre-v1.7.2.zip)

**A game, a pair of headphones, even a sofa... How many kebabs is that?**

A free, ad-free, lightweight browser extension that compares online prices with the cost of your favourite foods.

<sub>Turkish and English · Local calculations · Three display modes</sub>

[📦 Download](https://github.com/t8n4/doner-metre/releases/download/v1.7.2/DonerMetre-v1.7.2.zip) · [Installation](#installation) · [Features](#features) · [Türkçe](README.md)

</div>

---

> [!TIP]
> **Installing for the first time?** Do not drag the ZIP into your browser. Extract it, then load the **Chromium folder** as an unpacked extension. [Jump to the illustrated installation guide.](#installation)

> This README describes the complete **v1.7.2** release. For earlier releases, see the [CHANGELOG](CHANGELOG.md).

## Contents

[About](#about) · [Features](#features) · [Installation](#installation) · [Troubleshooting](#troubleshooting) · [Calculation](#calculation) · [Development](#development) · [Privacy](#privacy) · [Contributors](#contributors) · [Türkçe](README.md)

## About

I came up with Döner Metre when I looked at a price and wondered: “How many döner kebabs could I buy for that?” My goal was to make that comparison fast, playful and adjustable. Because each website displays prices differently, I focused on protecting page layouts, processing data on the device and avoiding unnecessary browser overhead.

Döner Metre is not a shopping or payment service. It is a browser tool I developed to make everyday prices easier to understand in familiar units. Add your own foods to make those comparisons personal.

## 🌯 What it does

Compare TRY and supported foreign-currency prices with the cost of your selected foods. All calculations happen locally, and you can adjust the prices and serving sizes whenever you want.

<img src="assets/demo.png" alt="Example store prices compared with four dishes" width="100%" />

> Images illustrate the extension working on a representative shopping page. They are not advertisements for any store.

| 🍽️ Dish | Adjustable serving size |
| :--- | :--- |
| Chicken döner | 50–250 g, in 25 g steps |
| Beef döner | 50–250 g, in 25 g steps |
| İskender | 0.5–2.5 portions |
| Cağ kebab | 1–15 skewers |

Select all four built-in foods and up to 12 custom foods at the same time.

## 🆕 Current release v1.7.2 — Consistent interface and three display modes

Calculator/Card, Custom Foods and Döner Basket now share the same clean interface. Light and dark themes use readable typography, thin dividers and responsive layouts. Manual conversion, PNG share cards, custom food management and adding items to the basket retain their existing functionality.

| Display mode | What it shows |
| :--- | :--- |
| **Normal** (default) | Keeps the original price and shows the food equivalent below it when space permits. |
| **On hover** | Keeps the original price and reveals the food equivalent only when you hover over it. |
| **Döner Mode** | Replaces suitable, safely displayable prices with food equivalents. Hover to see the original amount. |

<div align="center"><img src="assets/display-modes.png" width="360" alt="Normal, On hover and Döner Mode choices (Turkish interface)" /></div>

Display settings update on open pages without a reload. When space is limited, or on protected areas such as payment and balance fields, the original price takes priority.

## 🧺 Döner Basket and shopping comparison

The redesigned basket lets you edit items and compare prices in different currencies in one total.

| Feature | How to use it |
| :--- | :--- |
| 🧺 **Döner Basket** | Open Basket from the extension menu. Enter unit prices, currencies and quantities; see the total in TRY and its food equivalents. |
| 🖱️ **Quick add to basket** | Select a price, right-click and choose **Add selected price to Döner Basket**. You can also add an item from the calculator. |
| 🌯 **Döner Mode** | Pick it in display settings. It replaces suitable prices with food equivalents while protecting payment, basket and balance areas. |

<img src="assets/basket.png" width="100%" alt="Basket totals for items in multiple currencies" />

<details>
<summary><b>Döner Mode: before and after</b></summary>
<br />
<img src="assets/doner-mode.png" width="100%" alt="Original price display and optional Döner Mode" />
</details>

> The basket is only a comparison list; it does not send orders to a merchant. Döner Mode does not alter a store's real price. The original amount remains available on hover, and unsafe or narrow layouts retain the original price.

## 🧩 Custom foods, calculator and sharing

Custom food management uses the same clean light and dark design as Calculator/Card. Use the Active checkbox to enable or disable a food directly and the TR/EN selector to change the page language.

| Feature | How to use it |
| :--- | :--- |
| 🍕 **Custom foods** | Select Custom food in the extension and add a name, TRY price, emoji or local image. |
| 🖱️ **Right-click conversion** | Select price text or a number, right-click and choose conversion with Döner Metre. |
| 🎛️ **Per-site preferences** | In the site-specific menu, enable/disable the extension, follow the global display mode or use hover-only, and choose a badge size. |
| 🖼️ **Share card** | Enter a price and optional product name in the calculator, then download a PNG or copy the image. |

<img src="assets/manual.png" width="100%" alt="Manual conversion and share card" />

<details>
<summary><b>📸 Example share card</b></summary>
<br />
<div align="center">
<img src="assets/share-card.png" width="480" alt="Example share card generated by Döner Metre" />
</div>
</details>

<details>
<summary><b>Custom food management</b></summary>
<br />
<img src="assets/custom-foods.png" width="100%" alt="Adding local food names, prices and images" />
</details>

<a name="features"></a>

## ✨ Features

<table>
<tr><td width="50%">

**🧮 Live conversion**

Change prices and serving sizes and see the new results without refreshing open pages.

</td><td>

**🎯 Layout-friendly overlays**

Conversion labels are displayed separately. Hover to see results when there is not enough space.

</td></tr>
<tr><td>

**💱 Three exchange-rate sources**

Frankfurter, FloatRates and Currency API. Set a refresh interval or enter rates manually.

</td><td>

**🔒 Local calculations**

No account, advertisements or analytics are required. Page contents stay on your device.

</td></tr>
<tr><td>

**🏷️ Discount comparison**

Where old and new prices can be matched, hover to compare both food equivalents.

</td><td>

**🌍 Two languages**

Turkish and English interfaces and support for multiple currencies.

</td></tr>
</table>

<details>
<summary><b>📱 Settings panel</b></summary>
<br />
<img src="assets/settings.png" width="320" alt="Döner Metre settings panel" />
</details>

<details>
<summary><b>🏷️ Discount comparison</b></summary>
<br />
<img src="assets/comparison.png" width="100%" alt="Comparison of original and discounted prices in food equivalents" />
</details>

<a name="installation"></a>

## 📦 Installation

<div align="center">

[![Latest release](https://img.shields.io/badge/GitHub-Releases-238636?style=for-the-badge&logo=github)](https://github.com/t8n4/doner-metre/releases/latest)
[![v1.7.2 ZIP](https://img.shields.io/badge/v1.7.2-ZIP_File-BA8D54?style=for-the-badge)](https://github.com/t8n4/doner-metre/releases/download/v1.7.2/DonerMetre-v1.7.2.zip)

<img src="assets/install-guide-en.svg" width="100%" alt="Download ZIP, extract, enable developer mode and load the Chromium folder" />

</div>

> [!IMPORTANT]
> This package is not distributed through official extension stores. The ZIP is **not a directly installable extension file**. Dragging the ZIP into your browser or selecting the archive can produce “Could not unzip extension for install.” Extract it first, then load the correct folder.

### 1. Download and extract the ZIP

1. Open [Releases](https://github.com/t8n4/doner-metre/releases/latest). In **Assets**, download `DonerMetre-v1.7.2.zip`, not GitHub's automatically generated `Source code (zip)`.
2. In Windows, open Downloads, right-click the ZIP, choose **Extract All…**, then **Extract**. On macOS, double-click the archive to extract it.
3. Extract to a folder you can keep permanently, such as Documents/DonerMetre. The extracted structure looks like this:

```text
DonerMetre-v1.7.2/
├── Chromium/           ← Chrome, Brave, Edge, Opera, Vivaldi
│   ├── manifest.json   ← Must be inside the selected folder
│   ├── popup.html
│   ├── content.js
│   └── ...
└── Firefox/            ← Firefox
    ├── manifest.json
    └── ...
```

### 2. Chromium-based browsers

1. Open your browser's extensions page by entering one of these addresses:

   | Browser | Extensions page |
   | :--- | :--- |
   | Chrome | `chrome://extensions` |
   | Brave | `brave://extensions` |
   | Edge | `edge://extensions` |
   | Opera | `opera://extensions` |
   | Vivaldi | `vivaldi://extensions` |

2. Enable **Developer mode**. The switch's location varies by browser.
3. Click **Load unpacked**.
4. Open the folder extracted in step 1 and select the **Chromium folder itself**, which contains `manifest.json`. Do not select the archive or its parent folder.
5. Click **Select Folder**. Döner Metre and its version should appear on the extensions page.
6. Pin the extension using the puzzle-piece menu, open it, choose foods, enter local prices and refresh any open store pages once.

### 3. Firefox (temporary developer installation)

The separate Firefox build is unsigned and targets Firefox 140 and later:

1. Extract the downloaded ZIP.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on**.
4. Choose the extracted `Firefox/manifest.json` file.
5. Open the extension, set your prices and refresh the store page.

Standard Firefox releases require Mozilla signing for permanent installation. This developer build is removed when the browser restarts. No Safari package is provided.

### 4. Getting started

| Goal | What to do |
| :--- | :--- |
| Compare prices with food | Open the extension, select foods and enter local prices. |
| Keep the original price | Pick **Normal**, the default. |
| Reveal only on hover | Pick **On hover**. |
| Display food equivalents instead of prices | Pick **Döner Mode**. |
| Convert an undetected price | Select the text, right-click and convert with Döner Metre. |
| Compare several products | Open Döner Basket or add selected prices using the context menu. |

### Updating to a new release

Store updates are not automatic. In Chromium, keep the existing installed folder and do not uninstall the extension:

1. Download [the latest release](https://github.com/t8n4/doner-metre/releases/latest) and extract it to a **separate folder**.
2. Copy the files from the new `Chromium` folder into the existing installed Chromium folder, replacing the requested files. Keep the path unchanged.
3. In the extensions manager, click **Reload** for Döner Metre.
4. Refresh any open websites. Local settings should remain when the extension ID remains unchanged.

For Firefox, load the new manifest as a temporary add-on.

## Troubleshooting

| Problem | Solution |
| :--- | :--- |
| `Could not unzip extension for install` | Don't drag the ZIP into the browser. Extract it, then use **Load unpacked** and select the `Chromium` folder. |
| `Manifest file is missing or unreadable` | You may have selected the parent folder. Select the directory directly containing `manifest.json`. |
| The extension is not visible | Ensure it is enabled in the extensions manager and pin it using the puzzle-piece menu. |
| No equivalent appears below prices | Refresh the page, check that the extension has site access, select at least one food and use Normal mode. Hover on tight layouts. |
| Price detection is incorrect | Some sites use different price markup. Select the price and use the context menu or manual calculator. |
| Exchange rates are not updating | Check automatic refresh settings, request a manual refresh or enter a rate manually. |
| The extension disappears after restarting Firefox | This is expected for unsigned temporary installs. Repeat the Firefox steps. |

If the problem persists, submit an [issue](https://github.com/t8n4/doner-metre/issues) with your browser and extension versions, the affected page URL and a screenshot if possible. Hide personal details before sharing.

<a name="calculation"></a>

## ⚙️ Calculation

```text
TRY amount = displayed price × TRY exchange rate
Food equivalent = TRY amount / (unit food price × selected quantity)
```

For example, if 100 g of beef döner costs 350 TRY and a game costs 1,050 TRY, the game is worth three of those servings. Choosing 200 g makes each serving cost 700 TRY, so the result is 1.5.

Exchange rates are indicative, not real-time execution prices. The built-in food prices are estimates: enter the prices in your own area for more meaningful results.

<a name="development"></a>

## 🛠️ Development

```text
chromium/        Manifest V3 (Chromium)
firefox/         Firefox variant
tests/           Calculation tests
assets/          README images
downloads/       Installation archives
scripts/         Release packaging script
```

Run calculation tests with Node.js; no dependency installation is required:

```bash
node tests/test-price.cjs
node tests/test-food.cjs
node tests/test-portions.cjs
node tests/test-custom.cjs
node tests/test-site.cjs
node tests/test-actions.cjs
node tests/test-basket.cjs
```

Use Python 3 and `python scripts/package.py` to build an installation ZIP from source.

Different sites display prices in different ways. The extension may not detect prices inside images, browser-internal pages or some specialised dynamic components. Report problems through [Issues](https://github.com/t8n4/doner-metre/issues).

<a name="privacy"></a>

## 🛡️ Privacy

Page contents are processed in the browser. Preferences and exchange-rate cache are stored locally. Rate requests go only to fixed public data endpoints. See the [privacy policy](PRIVACY.md).

## Contributors

| Contributor | Contributions |
| :--- | :--- |
| [t8n4](https://github.com/t8n4) | Project idea, product management, design decisions and user feedback. |
| [ChatGPT](https://chatgpt.com/) | AI-assisted development, interface design, testing and documentation. |

I used ChatGPT to help with coding, design, testing and documentation while developing this project.

---

<div align="center">

**Bon appétit to everyone measuring prices in kebabs! 🌯**

[⬇️ Download](https://github.com/t8n4/doner-metre/releases/latest) · [🐛 Report a bug](https://github.com/t8n4/doner-metre/issues) · [📋 Changelog](CHANGELOG.md) · [🇹🇷 Türkçe](README.md)

</div>
