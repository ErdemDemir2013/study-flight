// Çalışma Uçuşu masaüstü uygulaması (Windows ve macOS).
// Web sayfaları "app://ucus/" adresinden sunulur: dosyadan (file://) açmanın getirdiği
// harita betiği kısıtlamaları olmaz, sayfalar arası geçiş (index.html <-> ucus-harita.html) aynen çalışır.
const { app, BrowserWindow, Menu, protocol, net, shell } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const WEB_KLASORU = path.join(__dirname, 'web');
const BASLANGIC = 'app://ucus/index.html';

// Cesium ion anahtarı ion panelinde yalnızca canlı sitenin adresiyle sınırlı.
// Uygulama içinden giden ion isteklerine bu adres kaynak olarak eklenir; böylece aynı anahtar
// masaüstünde de çalışır. Siteyi başka adrese taşırsan bu satırı da güncelle.
const SITE_KAYNAGI = 'https://erdemdemir2013.github.io';
const SITE_SAYFASI = SITE_KAYNAGI + '/study-flight/ucus-harita.html';
const ION_ADRESLERI = ['https://api.cesium.com/*', 'https://*.ion.cesium.com/*', 'https://assets.cesium.com/*'];

function ionKaynaginiAyarla(oturum) {
  oturum.webRequest.onBeforeSendHeaders({ urls: ION_ADRESLERI }, (ayrinti, cevapla) => {
    const basliklar = { ...ayrinti.requestHeaders, Origin: SITE_KAYNAGI, Referer: SITE_SAYFASI };
    cevapla({ requestHeaders: basliklar });
  });
  // Sunucu izni site adresine verdiği için tarayıcı tarafında uygulamanın kendi adresine de izin ver
  oturum.webRequest.onHeadersReceived({ urls: ION_ADRESLERI }, (ayrinti, cevapla) => {
    const basliklar = {};
    for (const [ad, deger] of Object.entries(ayrinti.responseHeaders || {})) {
      if (!/^access-control-allow-(origin|credentials)$/i.test(ad)) basliklar[ad] = deger;
    }
    basliklar['Access-Control-Allow-Origin'] = ['app://ucus'];
    cevapla({ responseHeaders: basliklar });
  });
}

// Tarayıcı kimliğinde (User-Agent) uygulama adı Türkçe karakterlerle ("ÇalışmaUçuşu") yer alır.
// Bazı sunucular (uydu görüntüsü veren Bing) ASCII dışı karakter içeren bu başlığı 400 ile reddeder,
// bu yüzden ad ASCII karşılığıyla değiştirilir.
app.userAgentFallback = app.userAgentFallback
  .replace(/\S*Uçuşu\/[\d.]+/g, 'CalismaUcusu/' + app.getVersion())
  .replace(/[^\x20-\x7E]/g, '');

protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true }
}]);

// Aynı anda tek pencere: ikinci kez açılırsa var olan pencere öne gelir
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let pencere = null;

  app.on('second-instance', () => {
    if (!pencere) return;
    if (pencere.isMinimized()) pencere.restore();
    pencere.focus();
  });

  function pencereAc() {
    pencere = new BrowserWindow({
      width: 1280,
      height: 820,
      minWidth: 380,
      minHeight: 560,
      title: 'Çalışma Uçuşu',
      backgroundColor: '#0B1530',
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        // Anons ("din-dun") ve motor sesi, sayfaya tıklanmamış olsa da çalabilsin
        autoplayPolicy: 'no-user-gesture-required',
        backgroundThrottling: false // pencere arkadayken de zamanlayıcı ve bitiş anonsu aksamasın
      }
    });

    pencere.once('ready-to-show', () => pencere.show());

    // Dış bağlantılar (harita telif bağlantıları vb.) varsayılan tarayıcıda açılır
    pencere.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:/i.test(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    pencere.webContents.on('will-navigate', (olay, url) => {
      if (!url.startsWith('app://ucus/')) { olay.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
    });

    // Sayfanın "Tam ekran" düğmesiyle girilen tam ekrandan Esc ile çıkılabilsin
    let htmlTamEkran = false;
    pencere.on('enter-html-full-screen', () => { htmlTamEkran = true; });
    pencere.on('leave-html-full-screen', () => { htmlTamEkran = false; });
    pencere.webContents.on('before-input-event', (olay, girdi) => {
      if (girdi.type === 'keyDown' && girdi.key === 'Escape' && htmlTamEkran) {
        pencere.webContents.executeJavaScript('document.fullscreenElement && document.exitFullscreen()').catch(() => {});
      }
    });

    pencere.on('closed', () => { pencere = null; });
    pencere.loadURL(BASLANGIC);
  }

  function menuKur() {
    if (process.platform !== 'darwin') { Menu.setApplicationMenu(null); return; }
    // macOS: standart uygulama menüsü (Çıkış, kopyala/yapıştır, tam ekran kısayolları çalışsın)
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { role: 'appMenu' },
      { role: 'editMenu' },
      { label: 'Görünüm', submenu: [{ role: 'reload', label: 'Yenile' }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Tam ekran' }] },
      { role: 'windowMenu' }
    ]));
  }

  app.whenReady().then(() => {
    const { session } = require('electron');
    ionKaynaginiAyarla(session.defaultSession);
    // app://ucus/<dosya> -> uygulamanın içindeki web klasörü (dışarı çıkış engellenir)
    protocol.handle('app', (istek) => {
      const { pathname } = new URL(istek.url);
      const dosya = path.normalize(path.join(WEB_KLASORU, decodeURIComponent(pathname)));
      if (!dosya.startsWith(WEB_KLASORU)) return new Response('Bulunamadı', { status: 404 });
      return net.fetch(pathToFileURL(dosya).toString());
    });
    menuKur();
    pencereAc();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) pencereAc(); });
  });

  app.on('window-all-closed', () => app.quit());
}
