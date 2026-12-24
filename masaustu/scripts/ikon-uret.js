// build/icon.svg dosyasından Windows (.ico), macOS (.icns) ve PNG ikonlarını üretir.
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const KLASOR = path.join(__dirname, '..', 'build');
const svg = fs.readFileSync(path.join(KLASOR, 'icon.svg'));
const png = (boyut) => new Resvg(svg, { fitTo: { mode: 'width', value: boyut } }).render().asPng();

// ICO: PNG gömülü girişler (Windows Vista ve sonrası)
function icoYaz(boyutlar) {
  const resimler = boyutlar.map(png);
  const baslik = Buffer.alloc(6);
  baslik.writeUInt16LE(0, 0); baslik.writeUInt16LE(1, 2); baslik.writeUInt16LE(resimler.length, 4);
  const girisler = [];
  let konum = 6 + 16 * resimler.length;
  resimler.forEach((r, i) => {
    const g = Buffer.alloc(16);
    const b = boyutlar[i] >= 256 ? 0 : boyutlar[i];
    g.writeUInt8(b, 0); g.writeUInt8(b, 1); g.writeUInt8(0, 2); g.writeUInt8(0, 3);
    g.writeUInt16LE(1, 4); g.writeUInt16LE(32, 6);
    g.writeUInt32LE(r.length, 8); g.writeUInt32LE(konum, 12);
    konum += r.length;
    girisler.push(g);
  });
  return Buffer.concat([baslik, ...girisler, ...resimler]);
}

// ICNS: PNG gömülü bölümler
function icnsYaz() {
  const turler = [['icp4', 16], ['icp5', 32], ['icp6', 64], ['ic07', 128], ['ic08', 256], ['ic09', 512], ['ic10', 1024], ['ic11', 32], ['ic12', 64], ['ic13', 256], ['ic14', 512]];
  const bolumler = turler.map(([tur, boyut]) => {
    const veri = png(boyut);
    const b = Buffer.alloc(8);
    b.write(tur, 0, 'ascii'); b.writeUInt32BE(veri.length + 8, 4);
    return Buffer.concat([b, veri]);
  });
  const govde = Buffer.concat(bolumler);
  const b = Buffer.alloc(8);
  b.write('icns', 0, 'ascii'); b.writeUInt32BE(govde.length + 8, 4);
  return Buffer.concat([b, govde]);
}

fs.writeFileSync(path.join(KLASOR, 'icon.png'), png(1024));
fs.writeFileSync(path.join(KLASOR, 'icon.ico'), icoYaz([16, 24, 32, 48, 64, 128, 256]));
fs.writeFileSync(path.join(KLASOR, 'icon.icns'), icnsYaz());
console.log('ikonlar üretildi: icon.png, icon.ico, icon.icns');
