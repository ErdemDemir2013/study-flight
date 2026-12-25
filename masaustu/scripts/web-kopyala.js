// Web uygulamasının güncel dosyalarını (calisma_ucusu klasörü) masaüstü paketine kopyalar.
const fs = require('fs');
const path = require('path');

const KAYNAK = path.join(__dirname, '..', '..');
const HEDEF = path.join(__dirname, '..', 'web');
const DOSYALAR = ['index.html', 'ucus-harita.html', 'favicon.ico', 'rotalar.js', 'harita-ayar.js', 'harita-veri.js', 'harita-ciz.js', 'anons.js'];

fs.rmSync(HEDEF, { recursive: true, force: true });
fs.mkdirSync(HEDEF, { recursive: true });
for (const ad of DOSYALAR) {
  fs.copyFileSync(path.join(KAYNAK, ad), path.join(HEDEF, ad));
  console.log('kopyalandı:', ad);
}
fs.cpSync(path.join(KAYNAK, 'harita'), path.join(HEDEF, 'harita'), { recursive: true });
console.log('kopyalandı: harita/');
