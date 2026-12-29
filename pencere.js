// Pencere görünüşü: uçağın yolcu penceresinden dışarısı.
// Arkada 3B dünya, önünde pencere delikleri açılmış kabin duvarı durur. İlk açılışta kurulur;
// kapalıyken çizim durur. Yalnızca harita/uydu karolarını kullanır (Cesium ion kotası harcamaz).
const pencereGorunusu = (() => {
  const EN_BOY = 0.7;       // pencerenin genişliği / yüksekliği
  const CERCEVE = 0.09;     // çerçeve kalınlığı / pencere genişliği
  const ALCAK = 40000, SEYIR = 60000; // bakış yüksekliği (m). Gerçeğinden fazla: karolar yakından bulanık kalır
  const UFUK = 0.32;        // ufuk çizgisinin yeri: pencerenin üstünden oran (gökyüzü ve pus da buna göre çizilir)
  const GORUS = 28;         // dikey görüş açısı (derece)
  const DUNYA = 6371000;

  // kutu: #pencere, konum(t): Cartographic, yon(t): uçuş yönü (radyan), ilerleme(): 0-1, alan(): boş alanın üstü ve altı
  function kur({ kutu, katmanlar, konum, yon, ilerleme, alan }) {
    const cam = kutu.querySelector('.cam'), duvar = kutu.querySelector('.duvar');
    const arac = new Cesium.CesiumWidget(cam, {
      baseLayer: false, scene3DOnly: true, skyBox: false, skyAtmosphere: false,
      contextOptions: { webgl: { alpha: true } }, // gökyüzü saydam kalır, arkasındaki CSS geçişi görünür
      creditContainer: kutu.querySelector('.telif')
    });
    const sahne = arac.scene;
    katmanlar.forEach((k) => sahne.imageryLayers.add(k));
    sahne.globe.baseColor = Cesium.Color.fromCssColorString('#0E2A3C');
    sahne.backgroundColor = Cesium.Color.TRANSPARENT;
    sahne.globe.showGroundAtmosphere = false;
    cam.style.setProperty('--ufuk', UFUK * 100 + '%');
    sahne.screenSpaceCameraController.enableInputs = false;

    // Kalkışta yükselir, inişte alçalır; arada seyir yüksekliğinde kalır
    const yukseklik = (t) => {
      const k = Math.min(1, t / 0.12, (1 - t) / 0.12);
      return ALCAK + (SEYIR - ALCAK) * k * k * (3 - 2 * k);
    };
    sahne.preUpdate.addEventListener(() => {
      const t = ilerleme(), c = konum(t), y = yukseklik(t);
      // Yükseldikçe ufuk alçalır; bakış açısı ufku pencerede hep aynı yerde tutar
      const alcalma = Math.acos(DUNYA / (DUNYA + y)), pay = Math.atan((1 - 2 * UFUK) * Math.tan(sahne.camera.frustum.fovy / 2));
      sahne.camera.setView({
        destination: Cesium.Cartesian3.fromRadians(c.longitude, c.latitude, y),
        orientation: { heading: yon(t) + Math.PI / 2, pitch: -alcalma - pay, roll: 0 } // sağ taraftaki koltuk
      });
    });

    // Duvar ekrana göre çizilir: geniş ekranda yan yana üç pencere, dar ekranda tek pencere
    function yerlestir() {
      const w = kutu.clientWidth, h = kutu.clientHeight;
      if (!w || !h) return;
      const { ust, alt } = alan();
      const boy = Math.max(Math.min((alt - ust) * 0.86, w * 0.78 / EN_BOY), 90), en = boy * EN_BOY;
      const y = (ust + alt - boy) / 2, aralik = Math.max(en * 1.6, Math.min(w / 3, en * 1.9));
      const adet = w >= aralik * 2 + en * 1.3 ? 3 : 1;
      const sol = Array.from({ length: adet }, (_, i) => w / 2 - en / 2 + (i - (adet - 1) / 2) * aralik);
      const c = en * CERCEVE, r = en * 0.44;
      const dikdortgen = (x, pay, sinif) => `<rect class="${sinif}" x="${x - pay}" y="${y - pay}" width="${en + 2 * pay}" height="${boy + 2 * pay}" rx="${r + pay}"/>`;
      const delik = (x) => `M${x + r} ${y}h${en - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${boy - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - en}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - boy}a${r} ${r} 0 0 1 ${r} ${-r}z`;
      duvar.setAttribute('viewBox', `0 0 ${w} ${h}`);
      duvar.innerHTML = `<defs>
          <linearGradient id="duvar-renk" x1="0" y1="0" x2="0" y2="1"><stop class="duvar-1"/><stop class="duvar-2" offset="1"/></linearGradient>
          <linearGradient id="cerceve-renk" x1="0" y1="0" x2="0" y2="1"><stop class="cerceve-1"/><stop class="cerceve-2" offset="1"/></linearGradient>
          <mask id="delikler"><rect width="${w}" height="${h}" fill="#fff"/><path fill="#000" d="${sol.map(delik).join('')}"/></mask>
        </defs>
        <g mask="url(#delikler)">
          <rect width="${w}" height="${h}" fill="url(#duvar-renk)"/>
          ${sol.map((x) => dikdortgen(x, c * 2.1, 'oyuk') + dikdortgen(x, c, 'cerceve')).join('')}
        </g>
        ${sol.map((x) => dikdortgen(x, 0, 'conta')).join('')}`;
      // 3B görüntü yalnızca pencerelerin arkasındaki alanı kaplar
      Object.assign(cam.style, { left: sol[0] + 'px', top: y + 'px', width: sol[adet - 1] - sol[0] + en + 'px', height: boy + 'px' });
      arac.resize();
      // Cesium açıyı uzun kenara göre ister; dikey açı her ekranda aynı kalsın diye çevrilir
      const dikey = Cesium.Math.toRadians(GORUS), oran = cam.clientWidth / cam.clientHeight;
      sahne.camera.frustum.fov = oran > 1 ? 2 * Math.atan(oran * Math.tan(dikey / 2)) : dikey;
    }
    return { yerlestir, calistir: (acik) => { arac.useDefaultRenderLoop = acik; } };
  }
  return { kur };
})();
