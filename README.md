# ✈️ Çalışma Uçuşu

Çalışma süreni bir uçuşa dönüştüren, uçuş temalı bir odak zamanlayıcısı.
Bir rota seç, kalkışa geç ve iniş yapana kadar odaklan.

🔗 **Canlı site:** https://erdemdemir2013.github.io/study-flight/

---

## Nasıl çalışır?

1. **Uçuşunu seç.** Ana sayfada İstanbul'dan kalkan gerçek rotalar listelenir. Her uçuşun yanında yazan süre, o çalışma seansının süresidir.
2. **Kalkış yap.** Uçuş ekranında harita üzerinde rotan çizilir, uçak varış noktasına doğru ilerler.
3. **Odaklan.** Zamanlayıcı geri sayarken uçuş aşamaları değişir: *Kalkış → Seyir → Alçalma → İniş*.
4. **İniş yap.** Süre bittiğinde uçuşun tamamlanır.

## Özellikler

- 🗺️ **Gerçek harita:** CesiumJS ile çizilen rota ve üzerinde hareket eden uçak
- 🛫 **Gerçek rotalar:** İstanbul'dan kalkan ve 3 saate kadar süren uçuşlar
- ⏱️ **Kısa uçuşlar:** 25–40 dakikalık gerçek kısa rotalar (ör. Bodø → Svolvær, Helsinki → Tallinn)
- ✏️ **Özel süre:** 5–180 dakika arası istediğin süreyi seç, İstanbul → Antalya o sürede uçulsun
- ⏸️ **Kontroller:** Duraklat / devam et, erken bitir, süreyi düzenle
- 🔊 **Kabin sesi:** Arka planda sakin bir uğultu
- 🌓 **Görünüm:** Koyu / açık tema, sade mod, tam ekran, haritayı gizleme
- 📱 **Duyarlı tasarım:** Telefonda dikey, geniş ekranda yatay düzen
- 🎧 **Dikkat dağıtıcı ögeler yok:** Sade ve minimalist tasarım
## Süreler hakkında

Rota sürelerinin bir kısmı uçuş verilerinden alınmıştır. Başında **`~`** işareti olan süreler, mesafeye göre hesaplanmış tahmini sürelerdir.

## Dosyalar

| Dosya | Açıklama |
|---|---|
| `index.html` | Ana sayfa, uçuş listesi ve özel süre seçimi |
| `ucus-harita.html` | Uçuş ekranı: harita, zamanlayıcı ve kontroller |
| `rotalar.js` | Rota listesi (kalkış, varış, koordinat, süre) |

## Yerelde çalıştırma

Harita tarayıcı güvenliği nedeniyle dosyayı doğrudan açınca (`file://`) yüklenmez. Bir yerel sunucu üzerinden aç:

- VS Code'da **Live Server** eklentisiyle `index.html` dosyasını aç, ya da
- klasörde `python -m http.server` çalıştırıp `http://localhost:8000` adresine git.

> Harita için bir [Cesium ion](https://ion.cesium.com/) erişim anahtarı gerekir. Anahtarı `ucus-harita.html` içindeki ilgili satıra ekle ve ion panelinden sadece kendi alan adınla sınırla.

## Kullanılan teknolojiler

- HTML, CSS, JavaScript (derleme adımı yok)
- [CesiumJS](https://cesium.com/platform/cesiumjs/)
- GitHub Pages
- [Claude](https://claude.ai) (geliştirme sürecinde yardımcı olarak)
