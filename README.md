# ✈️ Çalışma Uçuşu

Çalışma süreni bir uçuşa dönüştüren, uçuş temalı bir odak zamanlayıcısı.
Bir rota seç, kalkışa geç ve iniş yapana kadar odaklan.

🔗 **Canlı site:** https://erdemdemir2013.github.io/study-flight/

---

## Nasıl çalışır?

1. **Uçuşunu seç.** Ana sayfadaki haritada bir havalimanına tıkla. Yandaki kutuda yazan uçuş süresi, o çalışma seansının süresidir. Sonra **Check-in'e geç**.
2. **Kalkış yap.** Uçuş ekranında harita üzerinde rotan çizilir, uçak varış noktasına doğru ilerler.
3. **Odaklan.** Zamanlayıcı geri sayarken uçuş aşamaları değişir: *Kalkış → Seyir → Alçalma → İniş*.
4. **İniş yap.** Süre bittiğinde uçuşun tamamlanır.

## Özellikler

- 🗺️ **Gerçek harita:** CesiumJS ile çizilen rota ve üzerinde hareket eden uçak
- 🛫 **Gerçek rotalar:** Haritadaki 135 havalimanından istediğinden kalk; oradan gerçekte uçulmayan yerler gri görünür
- ⏱️ **Kısa uçuşlar:** 25–40 dakikalık gerçek kısa rotalar (ör. Bodø → Svolvær, Helsinki → Tallinn)
- ✏️ **Özel süre:** Seçtiğin herhangi bir uçuşu 5 dakika ile 15 saat arası istediğin sürede tamamla
- 🔁 **Yön değiştirme:** Kalkış ve varışı tek düğmeyle yer değiştir
- ⏸️ **Kontroller:** Duraklat / devam et, erken bitir, süreyi düzenle
- 🔊 **Kabin sesi:** Arka planda sakin bir uğultu
- 🌓 **Görünüm:** Uydu görünümü (varsayılan), koyu / açık tema, haritayı gizleyen sade mod, tam ekran
- 📱 **Duyarlı tasarım:** Telefonda dikey, geniş ekranda yatay düzen
- 🎧 **Dikkat dağıtıcı ögeler yok:** Sade ve minimalist tasarım
## Süreler hakkında

Rota sürelerinin bir kısmı uçuş verilerinden alınmıştır. Başında **`~`** işareti olan süreler, mesafeye göre hesaplanmış tahmini sürelerdir.

Havalimanları arasındaki uçuşlar ve süreleri [airline-route-data](https://github.com/Jonty/airline-route-data) verisinden (Eylül 2026) alınmıştır.

## Dosyalar

| Dosya | Açıklama |
|---|---|
| `index.html` | Ana sayfa, haritadan uçuş seçimi ve özel süre |
| `ucus-harita.html` | Uçuş ekranı: harita, zamanlayıcı ve kontroller |
| `rotalar.js` | Rota listesi (kalkış, varış, koordinat, süre) |
| `harita-ayar.js` | Haritaların ortak ayarları (Cesium ion anahtarı) |
| `harita-ciz.js` | Koyu haritayı çizen kod (renkler ve yazı biçimleri) |
| `harita-veri.js`, `harita/` | Koyu haritanın verisi ve arazi dokusu ([Natural Earth](https://www.naturalearthdata.com/), kamu malı) |
| `harita/uydu/` | Uydu görünümünün karoları ([NASA Blue Marble](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/), rengi ayarlanmış) |

## Yerelde çalıştırma

Harita tarayıcı güvenliği nedeniyle dosyayı doğrudan açınca (`file://`) yüklenmez. Bir yerel sunucu üzerinden aç:

- VS Code'da **Live Server** eklentisiyle `index.html` dosyasını aç, ya da
- klasörde `python -m http.server` çalıştırıp `http://localhost:8000` adresine git.

> Harita için bir [Cesium ion](https://ion.cesium.com/) erişim anahtarı gerekir. Anahtarı `harita-ayar.js` içindeki ilgili satıra ekle ve ion panelinden sadece kendi alan adınla sınırla.

## Kullanılan teknolojiler

- HTML, CSS, JavaScript (derleme adımı yok)
- [CesiumJS](https://cesium.com/platform/cesiumjs/)
- GitHub Pages
- [Claude](https://claude.ai) (geliştirme sürecinde yardımcı olarak)
