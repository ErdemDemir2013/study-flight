// macOS uygulamasını Windows üzerinde paketler (Apple Silicon ve Intel için ayrı zip).
// Resmi Electron macOS paketi indirilir; zip içinden zip'e kopyalanırken sembolik bağlar ve
// çalıştırma izinleri olduğu gibi korunur (Windows diskinde sembolik bağ oluşturmak gerekmez).
// Uygulama dosyaları Contents/Resources/app altına eklenir, ad, kimlik ve ikon değiştirilir.
const fs = require('fs');
const path = require('path');
const yauzl = require('yauzl');
const yazl = require('yazl');

const KOK = path.join(__dirname, '..');
const paket = require(path.join(KOK, 'package.json'));
const ELECTRON_SURUM = require('electron/package.json').version;
const UYGULAMA_ADI = 'Çalışma Uçuşu';
const PAKET_KIMLIGI = paket.build.appId;
const CIKTI = path.join(KOK, 'dist');
const MIMARILER = [
  { arch: 'arm64', ad: 'AppleSilicon' },
  { arch: 'x64', ad: 'Intel' }
];

const S_IFMT = 0o170000, S_IFLNK = 0o120000;

function zipAc(dosya) {
  return new Promise((coz, red) => yauzl.open(dosya, { lazyEntries: true, decodeStrings: true }, (h, z) => h ? red(h) : coz(z)));
}
function girisOku(zip, giris) {
  return new Promise((coz, red) => zip.openReadStream(giris, (h, akis) => {
    if (h) return red(h);
    const parcalar = [];
    akis.on('data', (p) => parcalar.push(p));
    akis.on('end', () => coz(Buffer.concat(parcalar)));
    akis.on('error', red);
  }));
}

function plistDuzenle(metin) {
  const ayarla = (anahtar, deger) => {
    const kalip = new RegExp('(<key>' + anahtar + '</key>\\s*<string>)[^<]*(</string>)');
    if (kalip.test(metin)) metin = metin.replace(kalip, '$1' + deger + '$2');
    else metin = metin.replace(/<dict>/, '<dict>\n\t<key>' + anahtar + '</key>\n\t<string>' + deger + '</string>');
  };
  // Kaldırılan default_app.asar için kalan bütünlük kaydı silinir (uygulama klasör olarak eklenir)
  metin = metin.replace(/\s*<key>ElectronAsarIntegrity<\/key>\s*<dict>\s*<key>[^<]*<\/key>\s*<dict>[\s\S]*?<\/dict>\s*<\/dict>/, '');
  ayarla('CFBundleName', UYGULAMA_ADI);
  ayarla('CFBundleDisplayName', UYGULAMA_ADI);
  ayarla('CFBundleIdentifier', PAKET_KIMLIGI);
  ayarla('CFBundleShortVersionString', paket.version);
  ayarla('CFBundleVersion', paket.version);
  ayarla('CFBundleIconFile', 'electron.icns');
  ayarla('NSHumanReadableCopyright', UYGULAMA_ADI);
  ayarla('LSApplicationCategoryType', 'public.app-category.productivity');
  return metin;
}

// Uygulama içeriği: main.js, package.json ve web klasörü
function uygulamaDosyalari() {
  const liste = [];
  const ekle = (yerel, zipYolu) => liste.push({ yerel, zipYolu });
  ekle(path.join(KOK, 'main.js'), 'main.js');
  const pj = { name: paket.name, productName: paket.productName, version: paket.version, main: 'main.js', description: paket.description };
  liste.push({ veri: Buffer.from(JSON.stringify(pj, null, 2)), zipYolu: 'package.json' });
  // Alt klasörler (harita/...) dahil bütün web dosyaları
  const klasorEkle = (yerel, zipYolu) => {
    for (const g of fs.readdirSync(yerel, { withFileTypes: true })) {
      if (g.isDirectory()) klasorEkle(path.join(yerel, g.name), zipYolu + '/' + g.name);
      else ekle(path.join(yerel, g.name), zipYolu + '/' + g.name);
    }
  };
  klasorEkle(path.join(KOK, 'web'), 'web');
  return liste;
}

const ILK_ACILIS = `#!/bin/bash
# Çalışma Uçuşu - ilk açılış hazırlığı
# Uygulama Apple tarafından imzalanmadığı için macOS onu "hasarlı" sanabilir.
# Bu betik indirme karantinasını kaldırır ve uygulamayı bu Mac için yerel olarak imzalar.
cd "$(dirname "$0")"
APP="${UYGULAMA_ADI}.app"
if [ -d "/Applications/$APP" ]; then APP="/Applications/$APP"; fi
if [ ! -d "$APP" ]; then echo "Uygulama bulunamadı: $APP"; read -n1 -p "Kapatmak için bir tuşa bas"; exit 1; fi
echo "Hazırlanıyor: $APP"
xattr -cr "$APP"
codesign --force --deep --sign - "$APP" && echo "Hazır. Uygulamayı açıyorum..."
open "$APP"
`;

const OKU_BENI = `Çalışma Uçuşu ${paket.version} - macOS

1) Zip dosyasını aç (çift tıkla).
2) "${UYGULAMA_ADI}.app" dosyasını Uygulamalar (Applications) klasörüne sürükle (isteğe bağlı).
3) İlk açılışta "İlk açılış.command" dosyasına SAĞ TIKLA > Aç > Aç.
   Bu, uygulamayı bu Mac'te açılabilir hale getirir; sonra uygulama kendiliğinden açılır.
   Sonraki açılışlarda uygulamayı doğrudan çift tıklayarak açabilirsin.

Betik yerine Terminal ile yapmak istersen:
   xattr -cr "/Applications/${UYGULAMA_ADI}.app"
   codesign --force --deep --sign - "/Applications/${UYGULAMA_ADI}.app"

Not: Harita ve yazı tipleri internetten yüklenir; uygulama internet bağlantısı ister.
Apple Silicon (M1/M2/M3/M4...) Mac için "AppleSilicon", Intel işlemcili Mac için "Intel" zip'ini kullan.
`;

async function paketle({ arch, ad }) {
  const { downloadArtifact } = await import('@electron/get');
  console.log(`Electron ${ELECTRON_SURUM} darwin-${arch} indiriliyor (önbellekte varsa kullanılır)...`);
  const kaynakZip = await downloadArtifact({ version: ELECTRON_SURUM, artifactName: 'electron', platform: 'darwin', arch });

  const hedefYol = path.join(CIKTI, `Calisma-Ucusu-1.3-macOS-${ad}.zip`);
  const cikis = new yazl.ZipFile();
  const yaz = fs.createWriteStream(hedefYol);
  const bitti = new Promise((coz, red) => { yaz.on('close', coz); yaz.on('error', red); });
  cikis.outputStream.pipe(yaz);

  const APP = UYGULAMA_ADI + '.app/';
  const zip = await zipAc(kaynakZip);
  let sayac = 0;
  await new Promise((coz, red) => {
    zip.on('error', red);
    zip.on('end', coz);
    zip.on('entry', async (giris) => {
      try {
        let ad = giris.fileName;
        const mod = (giris.externalFileAttributes >>> 16) & 0xFFFF;
        const tarih = giris.getLastModDate();
        let yeni;
        if (ad.startsWith('Electron.app/')) yeni = APP + ad.slice('Electron.app/'.length);
        else yeni = 'Lisanslar/' + ad; // LICENSE, LICENSES.chromium.html, version

        if (yeni === APP + 'Contents/Resources/default_app.asar') { zip.readEntry(); return; }
        if (/\/$/.test(ad)) {
          cikis.addEmptyDirectory(yeni, { mtime: tarih, mode: mod || 0o40755 });
          zip.readEntry(); return;
        }
        let veri = await girisOku(zip, giris);
        if (yeni === APP + 'Contents/Info.plist') veri = Buffer.from(plistDuzenle(veri.toString('utf8')), 'utf8');
        if (yeni === APP + 'Contents/Resources/electron.icns') veri = fs.readFileSync(path.join(KOK, 'build', 'icon.icns'));
        const secenek = { mtime: tarih, compress: (mod & S_IFMT) !== S_IFLNK };
        if (mod) secenek.mode = mod;
        cikis.addBuffer(veri, yeni, secenek);
        sayac++;
        zip.readEntry();
      } catch (h) { red(h); }
    });
    zip.readEntry();
  });

  const simdi = new Date();
  for (const d of uygulamaDosyalari()) {
    const veri = d.veri || fs.readFileSync(d.yerel);
    cikis.addBuffer(veri, APP + 'Contents/Resources/app/' + d.zipYolu, { mtime: simdi, mode: 0o100644 });
  }
  cikis.addBuffer(Buffer.from(ILK_ACILIS, 'utf8'), 'İlk açılış.command', { mtime: simdi, mode: 0o100755 });
  cikis.addBuffer(Buffer.from(OKU_BENI, 'utf8'), 'README.txt', { mtime: simdi, mode: 0o100644 });
  cikis.end();
  await bitti;
  console.log(`hazır: ${path.basename(hedefYol)} (${sayac} Electron dosyası, ${(fs.statSync(hedefYol).size / 1048576).toFixed(1)} MB)`);
}

(async () => {
  fs.mkdirSync(CIKTI, { recursive: true });
  for (const m of MIMARILER) await paketle(m);
})().catch((h) => { console.error(h); process.exit(1); });
