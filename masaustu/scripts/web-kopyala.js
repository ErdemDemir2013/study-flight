// Web uygulamasının güncel dosyalarını (calisma_ucusu klasörü) masaüstü paketine kopyalar.
const fs = require('fs');
const path = require('path');

const KAYNAK = path.join(__dirname, '..', '..');
const HEDEF = path.join(__dirname, '..', 'web');
const DOSYALAR = ['index.html', 'ucus-harita.html', 'favicon.ico', 'rotalar.js', 'harita-ayar.js', 'harita-veri.js', 'harita-ciz.js', 'pencere.js', 'anons.js'];

fs.rmSync(HEDEF, { recursive: true, force: true });
fs.mkdirSync(HEDEF, { recursive: true });
for (const ad of DOSYALAR) {
  fs.copyFileSync(path.join(KAYNAK, ad), path.join(HEDEF, ad));
  console.log('kopyalandı:', ad);
}
// fs.cpSync kullanılmaz: Windows'ta yolda Türkçe karakter (ör. "İ") varsa Node 22'de EIO hatası verir
function klasorKopyala(kaynak, hedef) {
  fs.mkdirSync(hedef, { recursive: true });
  for (const g of fs.readdirSync(kaynak, { withFileTypes: true })) {
    const k = path.join(kaynak, g.name), h = path.join(hedef, g.name);
    if (g.isDirectory()) klasorKopyala(k, h); else fs.copyFileSync(k, h);
  }
}
klasorKopyala(path.join(KAYNAK, 'harita'), path.join(HEDEF, 'harita'));
console.log('kopyalandı: harita/');
