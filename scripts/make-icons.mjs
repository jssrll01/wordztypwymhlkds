import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BG0 = '#1fb5a5';
const BG1 = '#0b5551';
const AM0 = '#fcd34d';
const AM1 = '#f59e0b';
const INK = '#6b3a0a';
const C = { bg0: hex(BG0), bg1: hex(BG1), am0: hex(AM0), am1: hex(AM1), ink: hex(INK) };
const LINES = [[96, 132, 300], [96, 216, 236], [96, 300, 170]];
const BADGE = [352, 352, 84];
const BARS = [315, 345, 375];
const mix = (a, b, t) => {
  const k = Math.max(0, Math.min(1, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};

function rr(x, y, x0, y0, w, h, r) {
  const qx = Math.abs(x - (x0 + w / 2)) - (w / 2 - r);
  const qy = Math.abs(y - (y0 + h / 2)) - (h / 2 - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r <= 0;
}

function sample(x, y, o) {
  let r = 0;
  let g = 0;
  let b = 0;
  let A = 0;
  const put = (c, a) => {
    r = c[0] * a + r * (1 - a);
    g = c[1] * a + g * (1 - a);
    b = c[2] * a + b * (1 - a);
    A = a + A * (1 - a);
  };
  if (!o.round || rr(x, y, 0, 0, 512, 512, 112)) put(mix(C.bg0, C.bg1, (x + y) / 1024), 1);
  const flat = o.k === 1;
  const u = (x - 256) / o.k + (flat ? 256 : 266);
  const v = (y - 256) / o.k + (flat ? 256 : 284);
  for (const l of LINES) if (rr(u, v, l[0], l[1], l[2], 44, 22)) put([255, 255, 255], 0.96);
  if (Math.hypot(u - BADGE[0], v - BADGE[1]) <= BADGE[2]) put(mix(C.am0, C.am1, (u - 268 + (v - 268)) / 336), 1);
  for (const x0 of BARS) if (rr(u, v, x0, 320, 14, 64, 7)) put(C.ink, 1);
  return [r, g, b, A];
}

function render(size, o) {
  const N = 3;
  const buf = Buffer.alloc(size * size * 4);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let A = 0;
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const s = sample(((px + (i + 0.5) / N) / size) * 512, ((py + (j + 0.5) / N) / size) * 512, o);
          r += s[0];
          g += s[1];
          b += s[2];
          A += s[3];
        }
      }
      const k = (py * size + px) * 4;
      if (A > 0) {
        buf[k] = Math.round(r / A);
        buf[k + 1] = Math.round(g / A);
        buf[k + 2] = Math.round(b / A);
        buf[k + 3] = Math.round((A / (N * N)) * 255);
      }
    }
  }
  return buf;
}

const T = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc(buf) {
  let c = -1;
  for (const b of buf) c = T[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, sum]);
}
function png(size, rgba) {
  const row = size * 4 + 1;
  const raw = Buffer.alloc(row * size);
  for (let y = 0; y < size; y++) rgba.copy(raw, y * row + 1, y * size * 4, (y + 1) * size * 4);
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head[8] = 8;
  head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
function ico(p) {
  const h = Buffer.alloc(22);
  h.writeUInt16LE(1, 2);
  h.writeUInt16LE(1, 4);
  h[6] = 32;
  h[7] = 32;
  h.writeUInt16LE(1, 10);
  h.writeUInt16LE(32, 12);
  h.writeUInt32LE(p.length, 14);
  h.writeUInt32LE(22, 18);
  return Buffer.concat([h, p]);
}

const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Wordz">',
  '<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + BG0 + '"/><stop offset="1" stop-color="' + BG1 + '"/></linearGradient>',
  '<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + AM0 + '"/><stop offset="1" stop-color="' + AM1 + '"/></linearGradient></defs>',
  '<rect width="512" height="512" rx="112" fill="url(#a)"/>',
  ...LINES.map((l) => '<rect x="' + l[0] + '" y="' + l[1] + '" width="' + l[2] + '" height="44" rx="22" fill="#fff" fill-opacity=".96"/>'),
  '<circle cx="352" cy="352" r="84" fill="url(#b)"/>',
  ...BARS.map((x) => '<rect x="' + x + '" y="320" width="14" height="64" rx="7" fill="' + INK + '"/>'),
  '</svg>',
].join('');

mkdirSync('public', { recursive: true });
const out = (name, data) => {
  writeFileSync('public/' + name, data);
  console.log(name, data.length + ' bytes');
};
const std = { round: true, k: 1 };
out('icon-192.png', png(192, render(192, std)));
out('icon-512.png', png(512, render(512, std)));
out('icon-maskable-512.png', png(512, render(512, { round: false, k: 0.8 })));
out('apple-touch-icon.png', png(180, render(180, { round: false, k: 0.9 })));
out('favicon.ico', ico(png(32, render(32, std))));
out('icon.svg', svg);
