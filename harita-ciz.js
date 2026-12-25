// Koyu harita: kıyılar, sınırlar ve yer adları harita-veri.js'ten, arazi dokusu harita/ klasöründen çizilir.
// Şehir ve yol yoktur. İki ekran da bu dosyayı kullanır.
const koyuHarita = (() => {
  const RENK = { deniz: '#152A60', kara: '#2B534C', nehir: '#1D3A78', sinir: 'rgba(150, 125, 140, .38)' };
  const KARO = 512;
  const DOKU_PAYI = 4 / 30; // doku parçaları ek yeri görünmesin diye her yandan 4 piksel (derece olarak) taşar
  let veri = null; // ilk karoda çözülür

  function coz(metin) {
    const p = []; let i = 0, x = 0, y = 0;
    const oku = () => { let s = 0, k = 0, b; do { b = metin.charCodeAt(i++) - 63; s |= (b & 31) << k; k += 5; } while (b >= 32); return s & 1 ? ~(s >> 1) : s >> 1; };
    while (i < metin.length) { x += oku(); y += oku(); p.push(x / 1000, y / 1000); }
    return Float32Array.from(p);
  }
  function kutula(halkalar) {
    let b = 999, g = 999, d = -999, k = -999;
    for (let i = 0, p = halkalar[0]; i < p.length; i += 2) { b = Math.min(b, p[i]); d = Math.max(d, p[i]); g = Math.min(g, p[i + 1]); k = Math.max(k, p[i + 1]); }
    return { halkalar, b, g, d, k };
  }
  function veriyiAl() {
    if (!veri) {
      veri = {};
      for (const ad of ['kara', 'gol']) veri[ad] = HARITA_VERISI[ad].map((h) => kutula(h.map(coz)));
      for (const ad of ['nehir', 'sinir']) veri[ad] = HARITA_VERISI[ad].map((c) => kutula([coz(c)]));
    }
    return veri;
  }

  // Arazi dokusu 30 derecelik parçalar halinde, yalnızca gereken yer için indirilir.
  // Dosyadan (file://) açılan sayfada tarayıcı bu resimlerin çizilmesine izin vermez; kara düz renk kalır
  const dokular = new Map();
  function dokuAl(x, y) {
    const ad = x + '-' + y;
    if (!dokular.has(ad)) dokular.set(ad, new Promise((bitti) => {
      if (location.protocol === 'file:') { bitti(null); return; }
      const r = new Image();
      r.onload = () => bitti(r);
      r.onerror = () => { dokular.delete(ad); bitti(null); };
      r.src = 'harita/ortu-' + ad + '.webp';
    }));
    return dokular.get(ad);
  }

  async function karoCiz(x, y, seviye) {
    const v = veriyiAl();
    const aci = 180 / 2 ** seviye, bati = -180 + x * aci, kuzey = 90 - y * aci, dogu = bati + aci, guney = kuzey - aci, olcek = KARO / aci;
    const parcalar = [];
    for (let j = Math.floor((90 - kuzey) / 30); j * 30 < 90 - guney; j++)
      for (let i = Math.floor((bati + 180) / 30); i * 30 < dogu + 180; i++) parcalar.push(dokuAl(i, j).then((r) => ({ r, i, j })));
    const resimler = await Promise.all(parcalar);

    const tuval = document.createElement('canvas');
    tuval.width = tuval.height = KARO;
    const c = tuval.getContext('2d', { willReadFrequently: true });
    // Karo kenarının dışında kalan noktalar kenarın biraz ötesine çekilir, üst üste düşenler atlanır
    const PAY = 8, sik = (n) => (n < -PAY ? -PAY : n > KARO + PAY ? KARO + PAY : n);
    const gorunur = (o) => o.d >= bati && o.b <= dogu && o.k >= guney && o.g <= kuzey;
    const alanYolu = (liste) => {
      const yol = new Path2D();
      for (const o of liste) {
        if (!gorunur(o) || (o.d - o.b) * olcek < 0.7) continue;
        for (const p of o.halkalar) {
          let sx = NaN, sy = NaN;
          for (let i = 0; i < p.length; i += 2) {
            const px = sik((p[i] - bati) * olcek), py = sik((kuzey - p[i + 1]) * olcek);
            if (i && Math.abs(px - sx) < 0.4 && Math.abs(py - sy) < 0.4) continue;
            if (i) yol.lineTo(px, py); else yol.moveTo(px, py);
            sx = px; sy = py;
          }
          yol.closePath();
        }
      }
      return yol;
    };
    const cizgiYolu = (liste) => {
      const yol = new Path2D();
      for (const o of liste) {
        if (!gorunur(o)) continue;
        const p = o.halkalar[0];
        let sx = NaN, sy = NaN;
        for (let i = 0; i < p.length; i += 2) {
          const px = (p[i] - bati) * olcek, py = (kuzey - p[i + 1]) * olcek;
          if (i && i < p.length - 2 && Math.abs(px - sx) < 0.5 && Math.abs(py - sy) < 0.5) continue;
          if (i) yol.lineTo(px, py); else yol.moveTo(px, py);
          sx = px; sy = py;
        }
      }
      return yol;
    };

    c.fillStyle = RENK.deniz; c.fillRect(0, 0, KARO, KARO);
    const kara = alanYolu(v.kara);
    c.fillStyle = RENK.kara; c.fill(kara, 'evenodd');
    c.save(); c.clip(kara, 'evenodd');
    for (const { r, i, j } of resimler) if (r) c.drawImage(r, (-180 + i * 30 - bati - DOKU_PAYI) * olcek, (kuzey - 90 + j * 30 - DOKU_PAYI) * olcek, (30 + 2 * DOKU_PAYI) * olcek, (30 + 2 * DOKU_PAYI) * olcek);
    c.restore();
    c.fillStyle = RENK.deniz; c.fill(alanYolu(v.gol), 'evenodd');
    c.lineJoin = c.lineCap = 'round';
    if (seviye >= 3) { c.strokeStyle = RENK.nehir; c.lineWidth = seviye >= 5 ? 2.6 : 1.8; c.stroke(cizgiYolu(v.nehir)); }
    c.strokeStyle = RENK.sinir; c.lineWidth = seviye >= 4 ? 2 : 1.2; c.stroke(cizgiYolu(v.sinir));
    return tuval;
  }

  // Cesium'a kendi çizdiğimiz karoları veren katman
  function katman() {
    const duzen = new Cesium.GeographicTilingScheme();
    const saglayici = {
      tilingScheme: duzen, rectangle: duzen.rectangle, tileWidth: KARO / 2, tileHeight: KARO / 2, // yarısı bildirilir ki Cesium iki kat ayrıntılı karo istesin, kıyılar net dursun
      minimumLevel: 0, maximumLevel: 9,
      errorEvent: new Cesium.Event(), hasAlphaChannel: false, cizilen: 0,
      credit: undefined, proxy: undefined, tileDiscardPolicy: undefined,
      getTileCredits: () => undefined, pickFeatures: () => undefined,
      requestImage: (x, y, seviye) => karoCiz(x, y, seviye).then((t) => { saglayici.cizilen++; return t; })
    };
    return new Cesium.ImageryLayer(saglayici);
  }

  // ---------- Yer adları ----------
  const HARF = {
    u: { boy: 13, kalin: 700, renk: '#B39C9F', ara: 1.2 },             // ülke
    d: { boy: 14, kalin: 500, renk: '#6C82B8', ara: 3, egik: true },   // deniz
    a: { boy: 12, kalin: 500, renk: '#A9B5AE', ara: 0.2, egik: true }, // ada
    b: { boy: 11, kalin: 600, renk: '#94A39B', ara: 3 },               // dağ, bölge
    n: { boy: 11, kalin: 500, renk: '#5B7CC4', ara: 0.4, egik: true }  // nehir
  };
  function yaziCiz([tur, ad, , , , onem, aci]) {
    const h = HARF[tur], K = 2; // iki kat çözünürlük: yüksek yoğunluklu ekranda da net
    const boy = tur === 'u' ? (onem <= 2 ? 15 : onem <= 4 ? 13 : 11) : tur === 'd' && onem <= 1 ? 16 : h.boy;
    const metin = tur === 'u' || tur === 'b' ? ad.toLocaleUpperCase('tr-TR') : ad;
    // Uzun adlar ortaya en yakın boşluktan ikiye bölünür (eğik duranlar tek satır kalır)
    let satirlar = [metin];
    if (!aci && metin.length > 12 && metin.includes(' ')) {
      let en = -1;
      for (let i = metin.indexOf(' '); i >= 0; i = metin.indexOf(' ', i + 1)) if (en < 0 || Math.abs(i - metin.length / 2) < Math.abs(en - metin.length / 2)) en = i;
      satirlar = [metin.slice(0, en), metin.slice(en + 1)];
    }
    const t = document.createElement('canvas'), c = t.getContext('2d');
    const font = (h.egik ? 'italic ' : '') + h.kalin + ' ' + boy * K + 'px Inter, "Helvetica Neue", Arial, sans-serif';
    c.font = font;
    const olc = (s) => [...s].reduce((n, x) => n + c.measureText(x).width + h.ara * K, 0);
    const en = Math.max(...satirlar.map(olc)), yuk = satirlar.length * boy * K * 1.2, r = -(aci || 0) * Math.PI / 180;
    t.width = Math.ceil(Math.abs(en * Math.cos(r)) + Math.abs(yuk * Math.sin(r))) + 8 * K;
    t.height = Math.ceil(Math.abs(en * Math.sin(r)) + Math.abs(yuk * Math.cos(r))) + 8 * K;
    c.translate(t.width / 2, t.height / 2); c.rotate(r);
    c.font = font; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.fillStyle = h.renk; c.strokeStyle = tur === 'd' || tur === 'n' ? 'rgba(21, 42, 96, .55)' : 'rgba(20, 45, 45, .6)'; c.lineWidth = 2.5 * K;
    satirlar.forEach((s, i) => {
      const y = (i - (satirlar.length - 1) / 2) * boy * K * 1.2;
      for (const boya of ['strokeText', 'fillText']) {
        let x = -olc(s) / 2 + h.ara * K / 2;
        for (const harf of s) { c[boya](harf, x, y); x += c.measureText(harf).width + h.ara * K; }
      }
    });
    return { t, en: t.width / K, boy: t.height / K };
  }

  // Yakınlığa göre sığan adları gösterir; çakışanlardan önemli olan kalır
  function yazilar(viewer) {
    const sahne = viewer.scene, kume = sahne.primitives.add(new Cesium.BillboardCollection({ scene: sahne }));
    const sira = { u: 0, d: 0.5, a: 6, b: 6.5, n: 8 };
    const liste = HARITA_VERISI.yazi.map((y) => ({ y, konum: Cesium.Cartesian3.fromDegrees(y[2], y[3]), duz: sahne.mapProjection.project(Cesium.Cartographic.fromDegrees(y[2], y[3])), onem: y[5] + sira[y[0]] })).sort((a, b) => a.onem - b.onem);
    let anahtar = '';
    function yerlestir() {
      const g = sahne.camera.frustum, w = sahne.canvas.clientWidth, h = sahne.canvas.clientHeight;
      const genislik = g.right - g.left, k = sahne.camera.position;
      if (!(genislik > 0) || !w) return;
      const yeni = [genislik.toPrecision(4), (k.x / genislik).toFixed(3), (k.y / genislik).toFixed(3), w, h].join();
      if (yeni === anahtar) return;
      anahtar = yeni;
      const yakinlik = Math.log2(40075017 / (genislik / w * 256)) + 0.5;
      const dolu = [];
      for (const o of liste) {
        let goster = false;
        const p = { x: w / 2 + (o.duz.x - k.x) * w / genislik, y: h / 2 - (o.duz.y - k.y) * w / genislik };
        if (o.y[4] <= yakinlik && p.x > -80 && p.x < w + 80 && p.y > -40 && p.y < h + 40) {
          o.cizim = o.cizim || yaziCiz(o.y);
          const a = o.cizim.en / 2 - 2, b = o.cizim.boy / 2 - 2;
          goster = !dolu.some((q) => Math.abs(q.x - p.x) < q.a + a && Math.abs(q.y - p.y) < q.b + b);
          if (goster) dolu.push({ x: p.x, y: p.y, a, b });
        }
        if (goster && !o.pano) o.pano = kume.add({ position: o.konum, image: o.cizim.t, imageId: 'yer-' + o.y.join('|'), scale: 0.5 });
        if (o.pano) o.pano.show = goster;
      }
    }
    sahne.preRender.addEventListener(() => { if (kume.show) yerlestir(); });
    return kume;
  }

  return { katman, yazilar };
})();
