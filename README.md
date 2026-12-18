# RegSpawn Dernek + AŞ — 3B Organizasyon Şeması

Kadro tablolarından üretilen etkileşimli gök haritası. Berkehan merkezdeki yıldızdır. Şefler ve koltuklar gezegen, botlar uydudur. Dernek ve AŞ iki ayrı halkadır. Hiyerarşi yörüngeyle anlatılır; ekranda ilişki çizgisi yoktur.

**Bu bir model:** Dernek ve AŞ henüz kurulmadı. Yasal organlar insandır; botlar operasyonel koltuktadır.

Sayfa sayaçları çalışma anında `data.json`'dan hesaplar. v3.2 kadrosu 49 bot (41 aktif, 8 pasif) ve 4 boş koltuktur. Pasif botlar soluktur. Boş koltuklar hayalet halkadır: Teftiş Kolu, QC botu, QR botu, AML Uyumluluk.

Gece Nöbeti, Operasyon ve Not ve İletişim için gezegen ikonu kodla çizilir (SVG). Başka düğümde ikon yoktur. Raster ikon dosyası yoktur.

## v3.3 Yenilikleri

- **Canlı Gök Haritası Arama & Filtre + Kamera Odaklama (`Fly-To`):** `/` kısayoluyla odaklanan hızlı arama kutusu (düğüm adı, şef, görev, savunma hattı) ve tek tık filtre çipleri (`Tümü`, `Dernek Halkası`, `AŞ Halkası`, `Aktif (41)`, `Pasif (8)`, `Boş Koltuk (4)`). Eşleşmeyen gövdeler zarifçe solarken seçilen düğüme yumuşak yörünge geçişiyle (`Fly-To`) odaklanılır ve ayrıntı paneli açılır.
- **"What-If" Boş Koltuk & Pasif Bot Etki Simülasyonu:** Sahneye hiçbir ilişki çizgisi eklemeden 4 boş koltuğu ve 8 pasif botu sanal olarak aktifleştirip **Savunma Hattı Kapsama Skoru (%)**, **Dernek / AŞ Operasyonel Denge** ve **Raporlama Zinciri Etki Özeti** metriklerini canlı hesaplar. **Gerçek Kadroya Dön (Sıfırla)** düğmesiyle anında gerçek `49 / 41 / 8 / 4` kadrosuna dönülür.
- **Tam `TR | EN` Çift Dil Paketi:** Varsayılan dil `tr`'dir; üst bardaki `TR | EN` düğmesi veya `?lang=en` parametresiyle tüm arayüz, filtreler, simülasyon çekmecesi, savunma hatları, ayrıntı paneli ve alt onay cümlesi İngilizceye geçer (`try/catch` korumalı `localStorage`).
- **Katı CSP, SRI & Güvenli DOM:** LF-normalize SHA-256 özetli sıkı `Content-Security-Policy`, tüm yerel betiklerde SHA-384 SRI doğrulaması, sıfır `innerHTML`/`eval` ve GitHub Pages için `.nojekyll` desteği.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `index.html` | Sayfa kabuğu, katı CSP ve SRI bildirimleri. Veriyi `data.json`'dan okur. |
| `galaxy.js` | three.js sahnesi, canlı arama/filtre, `Fly-To` kamera geçişi ve What-If simülasyonu. |
| `icons.js` | Üç gezegen ikonunun güvenli DOM (`createElementNS`) SVG kaynağı. |
| `i18n.js` | `TR | EN` çift dil sözlüğü ve korumalı `localStorage` yardımcısı. |
| `data.json` | Kadro tablolarından türetilmiş düğümler ve metin. Çizilmeyen bağlantılar burada durabilir. |
| `structure.json` | Katman, hat ve takma adlar. |
| `build-data.js` | Kadro tabloları ile Hatlar arası raporlama tablosunu okur. |
| `check-data.js` | 49 / 41 / 8 / 4, kimlik sızıntısı yok, ikon kümesi, CSP SHA-256, SRI SHA-384 ve güvenli DOM kontrolü. |
| `runtime_test.py` | Tarayıcıda sayaç, çizgi yok, ikon, arama/filtre, `Fly-To`, What-If ve `TR ↔ EN` testi. |
| `.nojekyll` | GitHub Pages üzerinde statik dosyaların doğrudan sunulmasını sağlar. |
| `fonts/inter/` | Inter, SIL Open Font License. |
| `vendor/three/` | three.js r170, MIT. CDN yok. |

## Okuma

- Altın toz Dernek halkası, mavi toz AŞ halkasıdır.
- İç yörüngeler daha yukarıdaki savunma hattıdır. Berkehan merkezdedir.
- Soluk gövde pasif bottur. Kesik halka boş koltuktur.
- Hatlar arası raporlama yalnızca ayrıntı panelinde metindir.
- Ekranın altında şu cümle durur: Hiçbir onay adımı atlanamaz; Validatör ve Berkehan onayı dahil.

## Yeniden üretme

Ham canvas metnini depoya koymayın. Kimlik sütunu okunmaz.

```bash
node build-data.js sema-temiz.txt structure.json data.json
node check-data.js
python3 runtime_test.py
```

## Yerelde açma

```bash
python3 -m http.server 8000
```

Ardından http://localhost:8000/

GitHub Pages adresi: `https://deswear.github.io/orbital-governance-3d/`

## Ekran görüntüleri

![Genel görünüm](docs/ekran-genel.png)

![Düğüm paneli](docs/ekran-panel.png)
