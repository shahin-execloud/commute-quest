// Draws the QR code that opens the app and keeps every link in README.md pointing at the live address.
// Needs only Node.js (no packages). Run from anywhere:
//   node .github/make-qr.js https://YOUR-NAME.github.io/commute-quest/
// Writes docs/qr-code.svg, docs/qr-code.png and docs/app-address.txt, and updates README.md.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..');
const qrcode = require(path.join(root, 'vendor', 'qrcode.js'));

let url = (process.argv[2] || '').trim();
if (!/^https:\/\/[^\s"'<>]+$/.test(url)) { console.error('Give the app address, for example https://name.github.io/commute-quest/'); process.exit(1); }
if (!url.endsWith('/')) url += '/';

const q = qrcode(0, 'M'); q.addData(url); q.make();
const n = q.getModuleCount(), quiet = 4, size = n + quiet * 2;

// SVG: one path, one horizontal run per dark stretch, white background so it scans on dark themes too.
let d = '';
for (let y = 0; y < n; y++) {
  for (let x = 0; x < n; x++) {
    if (!q.isDark(y, x)) continue;
    let w = 1; while (x + w < n && q.isDark(y, x + w)) w++;
    d += `M${x + quiet} ${y + quiet}h${w}v1h-${w}z`; x += w - 1;
  }
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 8}" height="${size * 8}" shape-rendering="crispEdges">` +
  `<title>QR code: ${url}</title><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>\n`;

// PNG: 8-bit greyscale, 16 pixels per module, written by hand so no packages are needed.
const px = 16, W = size * px, raw = Buffer.alloc((W + 1) * W, 255);
for (let y = 0; y < W; y++) {
  raw[y * (W + 1)] = 0; // filter: none
  const my = Math.floor(y / px) - quiet;
  for (let x = 0; x < W; x++) {
    const mx = Math.floor(x / px) - quiet;
    if (my >= 0 && my < n && mx >= 0 && mx < n && q.isDark(my, mx)) raw[y * (W + 1) + 1 + x] = 0;
  }
}
const CRC = new Uint32Array(256).map((_, k) => { let c = k; for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = b => { let c = 0xffffffff; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(W, 4); ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);

const docs = path.join(root, 'docs'); fs.mkdirSync(docs, { recursive: true });
fs.writeFileSync(path.join(docs, 'qr-code.svg'), svg);
fs.writeFileSync(path.join(docs, 'qr-code.png'), png);

// Swap the old address for the new one everywhere in README.md.
const addrFile = path.join(docs, 'app-address.txt'), readme = path.join(root, 'README.md');
const old = fs.existsSync(addrFile) ? fs.readFileSync(addrFile, 'utf8').trim() : '';
if (old && old !== url && fs.existsSync(readme)) {
  const text = fs.readFileSync(readme, 'utf8');
  fs.writeFileSync(readme, text.split(old).join(url));
}
fs.writeFileSync(addrFile, url + '\n');
console.log(`QR code for ${url} (${n}×${n} modules) written to docs/`);
