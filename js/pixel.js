'use strict';
/* ================= PIXEL-ART PIPELINE =================
   The world is drawn into a low-resolution buffer (1 art pixel = PX logical units),
   every pixel is snapped to a retro palette, then the buffer is scaled up with no smoothing.
   The camera keeps its sub-pixel offset, so scrolling stays fluid. */
const PX = 3;
const BASE_PAL = [
  // Endesga 32
  '#be4a2f', '#d77643', '#ead4aa', '#e4a672', '#b86f50', '#733e39', '#3e2731', '#a22633', '#e43b44', '#f77622', '#feae34', '#fee761', '#63c74d', '#3e8948', '#265c42', '#193c3e',
  '#124e89', '#0099db', '#2ce8f5', '#ffffff', '#c0cbdc', '#8b9bb4', '#5a6988', '#3a4466', '#262b44', '#181425', '#ff0044', '#68386c', '#b55088', '#f6757a', '#e8b796', '#c28569',
  // extra ramps (purples, cyans, pinks, light greens, deep darks)
  '#7a48c8', '#a884f3', '#d6b8ff', '#4b2f7a', '#2d1f4a', '#5fcde4', '#b7f3ff', '#ffd2e1', '#ff9ec7', '#9be37a', '#d9f99d', '#2a1a12', '#0c0a12', '#fff3b0', '#8a5a2b', '#4a3a28',
  // neutral greys
  '#2f2f38', '#45454f', '#62626c', '#8a8a94', '#b4b4bc',
];
const OUTLINE = '#181425';
let LUT = new Uint32Array(32768), PAL_EXTRA_KEY = '';
function buildLUT(extra) {
  const key = (extra || []).join(','); if (key === PAL_EXTRA_KEY && LUT[0]) return; PAL_EXTRA_KEY = key;
  const pal = [...BASE_PAL, ...(extra || [])].map(hex2rgb), n = pal.length;
  for (let k = 0; k < 32768; k++) {
    const r = ((k >> 10) & 31) * 8 + 4, g = ((k >> 5) & 31) * 8 + 4, b = (k & 31) * 8 + 4;
    let best = 0, bd = 1e12;
    for (let i = 0; i < n; i++) { const p = pal[i], dr = r - p[0], dg = g - p[1], db = b - p[2], rm = (r + p[0]) / 2, d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db; if (d < bd) { bd = d; best = i; } }
    const p = pal[best]; LUT[k] = ((255 << 24) | (p[2] << 16) | (p[1] << 8) | p[0]) >>> 0;
  }
}
buildLUT([]);
function biomePalette(B) { const ex = [...B.g, B.dark, B.pool, shade(B.dark, -0.4), shade(B.g[0], 0.25)]; for (const m of B.mon) { ex.push(MON[m].col, MON[m].col2); } buildLUT(ex); }

// snap an opaque buffer to the palette
function quantize(c, w, h) {
  const id = c.getImageData(0, 0, w, h), d = new Uint32Array(id.data.buffer);
  for (let i = 0; i < d.length; i++) { const v = d[i]; d[i] = LUT[(((v & 255) >> 3) << 10) | ((((v >> 8) & 255) >> 3) << 5) | (((v >> 16) & 255) >> 3)]; }
  c.putImageData(id, 0, 0);
}
// turn a small sprite canvas into crisp pixel art: hard alpha, palette colors, 1px dark outline
// alpha >= 110 -> solid palette pixel; faint dark alpha -> flat pixel shadow; otherwise transparent.
// outline: 1px dark rim; flash: solid pixels turn white (hit flash)
function pixelize(cv, outline = true, flash = false) {
  const c = cv.getContext('2d', { willReadFrequently: true }), w = cv.width, h = cv.height, id = c.getImageData(0, 0, w, h), d = new Uint32Array(id.data.buffer), solid = new Uint8Array(w * h);
  const SH = ((80 << 24) | (0x25 << 16) | (0x14 << 8) | 0x18) >>> 0, WH = 0xffffffff >>> 0;
  for (let i = 0; i < d.length; i++) {
    const v = d[i], a = v >>> 24;
    if (a >= 110) { solid[i] = 1; d[i] = flash ? WH : LUT[(((v & 255) >> 3) << 10) | ((((v >> 8) & 255) >> 3) << 5) | (((v >> 16) & 255) >> 3)]; }
    else if (a > 35 && (v & 255) + ((v >> 8) & 255) + ((v >> 16) & 255) < 150) d[i] = SH;
    else d[i] = 0;
  }
  if (outline) { const o = hex2rgb(OUTLINE), OL = ((255 << 24) | (o[2] << 16) | (o[1] << 8) | o[0]) >>> 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (solid[i]) continue; if ((x > 0 && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || (y > 0 && solid[i - w]) || (y < h - 1 && solid[i + w])) d[i] = OL; } }
  c.putImageData(id, 0, 0); return cv;
}
// strokes thinner than one art pixel would vanish: clamp them on pixel contexts
const LW_DESC = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'lineWidth');
function hackLW(c, min = PX) { Object.defineProperty(c, 'lineWidth', { configurable: true, get() { return LW_DESC.get.call(this); }, set(v) { LW_DESC.set.call(this, Math.max(v, min)); } }); }

/* ---------- sprites pre-reduced to art resolution (cheap 1:1 blits into the buffer) ---------- */
const scaledCache = new Map();
function artScaled(src, scale) {
  const q = Math.max(0.05, Math.round(scale * 20) / 20); let m = scaledCache.get(src); if (!m) { m = {}; scaledCache.set(src, m); }
  if (m[q]) return m[q];
  const w = Math.max(1, Math.round(src.width * q / PX)), h = Math.max(1, Math.round(src.height * q / PX)), cv = mkCanvas(w, h), c = cv.getContext('2d');
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, w, h); pixelize(cv, false); const out = mkCanvas(w, h); out.getContext('2d').drawImage(cv, 0, 0); m[q] = out; return out;
}

/* ---------- pixel icons for the UI ---------- */
const pxIconCache = {};
function pxIcon(type, col) {
  const k = type + col; if (pxIconCache[k]) return pxIconCache[k];
  const cv = mkCanvas(20, 20), c = cv.getContext('2d', { willReadFrequently: true });
  drawIcon(type, 10, 10, 7, col, c); pixelize(cv, true); pxIconCache[k] = cv; return cv;
}
function uiIcon(type, x, y, s, col) { const cv = pxIcon(type, col), sz = 20 * s / 7; const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz); ctx.imageSmoothingEnabled = sm; }

/* ---------- draw any vector routine as pixel art on the screen ---------- */
const pxScratch = {};
function pxDraw(cx, cy, size, fn) {
  const n = Math.ceil(size / PX); let s = pxScratch[n];
  if (!s) { const cv = mkCanvas(n, n), c = cv.getContext('2d', { willReadFrequently: true }); hackLW(c); s = pxScratch[n] = { cv, c }; }
  s.c.setTransform(1, 0, 0, 1, 0, 0); s.c.clearRect(0, 0, n, n); s.c.setTransform(1 / PX, 0, 0, 1 / PX, n / 2, n / 2);
  const saved = ctx; ctx = s.c; try { fn(); } finally { ctx = saved; }
  pixelize(s.cv, true);
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(s.cv, cx - n * PX / 2, cy - n * PX / 2, n * PX, n * PX); ctx.imageSmoothingEnabled = sm;
}

/* ---------- draw a vector routine as a pixel sprite inside the world buffer ---------- */
let NOGLOW = false, PXSPRITE = false;
function pxSprite(cx, cy, size, fn, flash) {
  const n = Math.ceil(size / PX / 2) * 2; let s = pxScratch[n];
  if (!s) { const cv = mkCanvas(n, n), c = cv.getContext('2d', { willReadFrequently: true }); hackLW(c); s = pxScratch[n] = { cv, c }; }
  const ox = Math.round(cx / PX), oy = Math.round(cy / PX);
  s.c.setTransform(1, 0, 0, 1, 0, 0); s.c.globalAlpha = 1; s.c.globalCompositeOperation = 'source-over'; s.c.clearRect(0, 0, n, n);
  s.c.setTransform(1 / PX, 0, 0, 1 / PX, n / 2 - ox, n / 2 - oy);
  const saved = ctx; ctx = s.c; NOGLOW = true; PXSPRITE = true;
  try { fn(); } finally { ctx = saved; NOGLOW = false; PXSPRITE = false; }
  pixelize(s.cv, true, flash);
  ctx.drawImage(s.cv, (ox - n / 2) * PX, (oy - n / 2) * PX, n * PX, n * PX);
}

// bake a pixel sprite once (centered at 0,0) into a GPU-friendly canvas for reuse
function bakePixel(n, fn, flash) {
  let s = pxScratch[n];
  if (!s) { const cv = mkCanvas(n, n), c = cv.getContext('2d', { willReadFrequently: true }); hackLW(c); s = pxScratch[n] = { cv, c }; }
  s.c.setTransform(1, 0, 0, 1, 0, 0); s.c.globalAlpha = 1; s.c.globalCompositeOperation = 'source-over'; s.c.clearRect(0, 0, n, n);
  s.c.setTransform(1 / PX, 0, 0, 1 / PX, n / 2, n / 2);
  const saved = ctx; ctx = s.c; NOGLOW = true; PXSPRITE = true;
  try { fn(); } finally { ctx = saved; NOGLOW = false; PXSPRITE = false; }
  pixelize(s.cv, true, flash);
  const out = mkCanvas(n, n); out.getContext('2d').drawImage(s.cv, 0, 0); return out;
}
const monFrames = new Map();

/* ---------- world buffer ---------- */
let wbuf = null, wctx = null;
function ensureWBuf() {
  const bw = Math.ceil(W / PX) + 3, bh = Math.ceil(H / PX) + 3;
  if (!wbuf || wbuf.width !== bw || wbuf.height !== bh) { wbuf = mkCanvas(bw, bh); wctx = wbuf.getContext('2d'); hackLW(wctx); }
}
// scene(): draws in world coords. overlay(): draws in screen coords. Both land in the pixel buffer.
function renderPixelWorld(camX, camY, scene, overlay) {
  ensureWBuf();
  const sx = Math.floor(camX / PX) * PX, sy = Math.floor(camY / PX) * PX, fx = camX - sx, fy = camY - sy;
  const saved = ctx; ctx = wctx;
  try {
    wctx.setTransform(1, 0, 0, 1, 0, 0); wctx.globalAlpha = 1; wctx.globalCompositeOperation = 'source-over'; wctx.fillStyle = '#181425'; wctx.fillRect(0, 0, wbuf.width, wbuf.height);
    wctx.imageSmoothingEnabled = false;
    wctx.setTransform(1 / PX, 0, 0, 1 / PX, -(sx - PX) / PX, -(sy - PX) / PX);
    scene();
    wctx.setTransform(1 / PX, 0, 0, 1 / PX, (fx + PX) / PX, (fy + PX) / PX);
    if (overlay) overlay();
  } finally { ctx = saved; }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(wbuf, -PX - fx, -PX - fy, wbuf.width * PX, wbuf.height * PX); ctx.imageSmoothingEnabled = true;
}

/* ---------- chunky 5x7 pixel digits (clear numbers for gold, prices, damage) ---------- */
const DIGITS = {
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'], '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'], '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'], 'x': ['.....', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#'], ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
};
function pxNum(str, x, y, sz, col, align = 'left') {
  const c = ctx, ch = [...String(str)].filter(k => DIGITS[k]), w = ch.length * 6 * sz - sz;
  let x0 = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x), y0 = Math.round(y - 3.5 * sz);
  for (const pass of [0, 1]) {
    c.fillStyle = pass ? col : '#181425'; let cx = x0;
    for (const k of ch) { const g = DIGITS[k]; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (g[r][q] === '#') { if (pass) c.fillRect(cx + q * sz, y0 + r * sz, sz, sz); else c.fillRect(cx + q * sz - sz, y0 + r * sz - sz, sz * 3, sz * 3); } cx += 6 * sz; }
  }
}
