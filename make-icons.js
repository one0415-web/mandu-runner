/* 만두 러너 아이콘 생성기 — 외부 라이브러리 없이 PNG 직접 인코딩 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = 'C:/Users/one04/OneDrive/바탕 화면/만두게임';

// ---------- PNG 인코딩 ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

// ---------- 유틸 ----------
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
function mix(a, b, t) {
  t = clamp01(t);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function over(dst, src, a) { return [dst[0] + (src[0] - dst[0]) * a, dst[1] + (src[1] - dst[1]) * a, dst[2] + (src[2] - dst[2]) * a]; }

// ---------- 아이콘 한 점 색 계산 (u,v ∈ 0..1) ----------
const C = {
  bg0: hex('#140930'), bg1: hex('#5b1a63'), bg2: hex('#c2355f'), bg3: hex('#ff8552'),
  cream0: hex('#fffdf6'), cream1: hex('#ffeccd'), cream2: hex('#f3d09a'),
  edge: hex('#d19a5e'), eye: hex('#3a1c3f'), white: hex('#ffffff'),
  blush: hex('#ff9a9a'), mouth: hex('#8a4444'), pink: hex('#ff5f9e')
};

function sample(u, v) {
  // 배경
  let col;
  if (v < 0.45) col = mix(C.bg0, C.bg1, v / 0.45);
  else if (v < 0.78) col = mix(C.bg1, C.bg2, (v - 0.45) / 0.33);
  else col = mix(C.bg2, C.bg3, (v - 0.78) / 0.22);

  // 하단 핑크 글로우
  const glow = Math.max(0, 1 - Math.abs(v - 0.80) / 0.26);
  col = over(col, C.pink, glow * glow * 0.22);

  // 바닥 네온 라인
  if (v > 0.836 && v < 0.866) col = over(col, C.pink, 1);
  else if (v > 0.812 && v < 0.890) col = over(col, C.pink, 0.45);

  // 만두 몸통
  const cx = 0.5, bot = 0.782, hh = 0.455, ww = 0.60;
  const rx = ww / 2, ry = hh / 2, cy = bot - ry;
  const nx = (u - cx) / rx, ny = (v - cy) / ry;
  const e = Math.sqrt(nx * nx + ny * ny);

  // 주름 노치 (위쪽 2군데 파임)
  const notchR = 0.075;
  const n1 = Math.hypot(u - (cx - 0.125), v - (bot - hh * 0.93));
  const n2 = Math.hypot(u - (cx + 0.125), v - (bot - hh * 0.93));
  const notched = n1 < notchR || n2 < notchR;

  if (e < 1 && !notched) {
    const t = clamp01((v - (cy - ry)) / (ry * 2));
    let body = t < 0.55 ? mix(C.cream0, C.cream1, t / 0.55) : mix(C.cream1, C.cream2, (t - 0.55) / 0.45);
    if (e > 0.955) body = over(body, C.edge, 0.75);

    // 볼
    const blushA = (dx, dy) => {
      const d = Math.hypot((u - dx) / 0.042, (v - dy) / 0.028);
      return clamp01((1 - d) * 0.9);
    };
    body = over(body, C.blush, Math.max(blushA(cx - 0.205, 0.575), blushA(cx + 0.205, 0.575)) * 0.55);

    // 눈
    const eyeA = (dx) => {
      const d = Math.hypot((u - dx) / 0.0205, (v - 0.512) / 0.0295);
      return clamp01((1 - d) * 1.6);
    };
    const ea = Math.max(eyeA(cx - 0.115), eyeA(cx + 0.115));
    body = over(body, C.eye, ea);

    // 눈 반짝임
    const glint = (dx) => clamp01((1 - Math.hypot((u - (dx - 0.006)) / 0.0065, (v - 0.503) / 0.0075)) * 1.4);
    body = over(body, C.white, Math.max(glint(cx - 0.115), glint(cx + 0.115)) * 0.9);

    // 입 (아래로 볼록한 호)
    const mdx = (u - cx) / 0.040, mdy = (v - 0.594) / 0.040;
    const mr = Math.hypot(mdx, mdy);
    if (mdy >= 0 && mr > 0.78 && mr < 1.0) body = over(body, C.mouth, 0.85);

    col = body;
  } else if (e < 1 && notched) {
    // 노치 경계도 살짝 어둡게 (실루엣 유지)
    col = over(col, C.bg2, 0.0);
  }

  return col;
}

// ---------- 슈퍼샘플링 렌더 ----------
function render(size, ss) {
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const u = (x + (sx + 0.5) / ss) / size;
          const v = (y + (sy + 0.5) / ss) / size;
          const c = sample(u, v);
          r += c[0]; g += c[1]; b += c[2];
        }
      }
      const n = ss * ss;
      const i = (y * size + x) * 4;
      buf[i] = Math.round(r / n);
      buf[i + 1] = Math.round(g / n);
      buf[i + 2] = Math.round(b / n);
      buf[i + 3] = 255;
    }
  }
  return buf;
}

const targets = [
  ['icon-512.png', 512],
  ['icon-192.png', 192],
  ['apple-touch-icon.png', 180],
  ['icon-maskable-512.png', 512]
];

for (const [name, size] of targets) {
  const ss = size >= 400 ? 4 : 3;
  const png = encodePNG(size, size, render(size, ss));
  fs.writeFileSync(path.join(OUT, name), png);
  console.log(name, size + 'x' + size, png.length + ' bytes');
}
