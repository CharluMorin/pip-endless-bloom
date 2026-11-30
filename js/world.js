'use strict';
/* ================= WORLD: big maps, obstacles, chests, key, ambience ================= */
let MAP = null;
const CELL = 160;
const OBS_SIZE = { tree: [34, 48], tree2: [34, 48], pine: [30, 42], bigmush: [32, 46], deadtree: [22, 30], crypt: [40, 52], pipe: [36, 46], gearpile: [34, 46], basalt: [30, 42], monolith: [24, 32], pillar: [22, 30], tomb: [20, 28], cactus: [18, 26], reed: [18, 24], bush: [24, 32], bones: [22, 30] };

function genMap(biome, special) {
  const B = biome, w = 3400, h = 2500;
  const M = { biome: B, w, h, obs: [], grid: new Map(), decor: [], pools: [], chests: [], altar: null, key: null };
  M.spawn = { x: rand(500, w - 500), y: rand(450, h - 450) };
  for (let i = 0; i < 200; i++) { const a = { x: rand(300, w - 300), y: rand(300, h - 300) }; if (d2(a, M.spawn) > 1300 * 1300 || i === 199) { M.altar = a; break; } }
  const farOK = (p, m) => d2(p, M.spawn) > m * m && d2(p, M.altar) > 220 * 220;
  // pools (visual)
  for (let i = 0; i < 9; i++) { const p = { x: rand(200, w - 200), y: rand(200, h - 200), rx: rand(80, 220), ry: rand(50, 130) }; if (farOK(p, 400)) M.pools.push(p); }
  // obstacles in clusters
  const addObs = (x, y) => {
    const type = pick(B.obs), sz = OBS_SIZE[type] || [26, 44], r = rand(sz[0], sz[1]);
    if (x < 80 || y < 80 || x > w - 80 || y > h - 80) return;
    const o = { x, y, r, type, v: randi(0, 1) };
    if (!farOK(o, 280)) return;
    for (const q of M.obs) if (d2(q, o) < (q.r + o.r + 60) ** 2) return;
    M.obs.push(o);
  };
  for (let i = 0; i < 16; i++) { const cx = rand(100, w - 100), cy = rand(100, h - 100), n = randi(2, 4); for (let k = 0; k < n; k++) addObs(cx + rand(-180, 180), cy + rand(-180, 180)); }
  for (let i = 0; i < 22; i++) addObs(rand(100, w - 100), rand(100, h - 100));
  // room-like walls made of blocks (with gaps), torches at their ends, crates here and there
  const BS = 48, put = (x, y, type, r, v) => { if (x < 80 || y < 80 || x > w - 80 || y > h - 80) return false; const o = { x, y, r, type, v }; if (!farOK(o, 300)) return false; for (const q of M.obs) if (d2(q, o) < (q.r + o.r + (q.type === 'block' && type === 'block' ? -30 : 45)) ** 2) return false; M.obs.push(o); return true; };
  for (let i = 0; i < 9; i++) {
    const horiz = Math.random() < 0.5, len = randi(4, 10), sx = rand(200, w - 200 - (horiz ? len * BS : 0)), sy = rand(200, h - 200 - (horiz ? 0 : len * BS)), gap = len > 6 ? randi(2, len - 3) : -1;
    for (let k = 0; k < len; k++) { if (k === gap || k === gap + 1) continue; put(sx + (horiz ? k * BS : 0), sy + (horiz ? 0 : k * BS), 'block', 24, B.id); }
    const ex = sx + (horiz ? len * BS : 0) + (horiz ? 4 : 30), ey = sy + (horiz ? 30 : len * BS);
    put(sx - (horiz ? 30 : -30), sy + (horiz ? 0 : -20), 'torch', 11, 0); put(ex, ey, 'torch', 11, 0);
  }
  for (let i = 0; i < 10; i++) { const cx = rand(150, w - 150), cy = rand(150, h - 150), n = randi(1, 2); for (let k = 0; k < n; k++) put(cx + k * 46, cy + (k % 2) * 10, 'crate', 22, 0); }
  for (let i = 0; i < 14; i++) put(rand(150, w - 150), rand(150, h - 150), 'torch', 11, 0);
  for (const o of M.obs) { const x0 = Math.floor((o.x - o.r) / CELL), x1 = Math.floor((o.x + o.r) / CELL), y0 = Math.floor((o.y - o.r) / CELL), y1 = Math.floor((o.y + o.r) / CELL); for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) { const k = cx * 10000 + cy; if (!M.grid.has(k)) M.grid.set(k, []); M.grid.get(k).push(o); } }
  MAP = M;
  // chests
  const free = (p, m) => { if (p.x < 120 || p.y < 120 || p.x > w - 120 || p.y > h - 120) return false; if (d2(p, M.spawn) < 260 * 260 || d2(p, M.altar) < 170 * 170) return false; if (hitObs(p.x, p.y, m)) return false; for (const c of M.chests) if (d2(c, p) < 90 * 90) return false; return true; };
  const place = (o) => { for (let i = 0; i < 60; i++) { const p = { x: rand(120, w - 120), y: rand(120, h - 120) }; if (free(p, 34)) { Object.assign(o, p); M.chests.push(o); return; } } };
  const mult = special === 'treasure' ? 2 : 1;
  const counts = [14, 7, 3, 1 + (Math.random() < 0.5 ? 1 : 0), Math.random() < 0.3 ? 1 : 0];
  counts.forEach((n, r) => { for (let i = 0; i < n * mult; i++) place({ kind: 'chest', r, opened: false, mimic: r <= 2 && Math.random() < 0.07, seen: false }); });
  for (let i = 0; i < 3 * mult; i++) place({ kind: 'barrel', r: 1, opened: false, seen: false });
  for (let i = 0; i < 2; i++) place({ kind: 'shrine', r: 0, opened: false, uses: 0, seen: false });
  // the hidden key: tucked behind a far obstacle
  const far = shuffle(M.obs.filter(o => d2(o, M.spawn) > 1000 * 1000));
  for (const o of far) { const a = rand(0, TAU), p = { x: o.x + Math.cos(a) * (o.r + 16), y: o.y + Math.sin(a) * (o.r + 16) - 6 }; if (!hitObs(p.x, p.y, 8) && p.x > 100 && p.y > 100 && p.x < w - 100 && p.y < h - 100) { M.key = { x: p.x, y: p.y, taken: false }; break; } }
  if (!M.key) M.key = { x: rand(150, w - 150), y: rand(150, h - 150), taken: false };
  // decor
  for (let i = 0; i < 1600; i++) { const p = { x: rand(0, w), y: rand(0, h) }; if (hitObs(p.x, p.y, 4)) continue; M.decor.push({ x: p.x, y: p.y, t: pick(B.decor), v: randi(0, 2), ph: rand(0, TAU) }); }
  if (['mushroom', 'crystal', 'void', 'volcano'].includes(B.id)) for (let i = 0; i < 160; i++) M.decor.push({ x: rand(0, w), y: rand(0, h), t: B.id === 'volcano' ? 'ember' : B.id === 'void' ? 'star' : 'glowdot', v: 0, ph: rand(0, TAU) });
  M.decor.sort((a, b) => a.y - b.y);
  biomePalette(B); if (typeof monFrames !== 'undefined') monFrames.clear(); if (typeof obsPx !== 'undefined') obsPx.clear(); M.pattern = makeGroundPattern(B);
  // macro layer at art resolution (1 px = PX units): ground patches, pixel ponds with shores, a worn path
  const Q = PX, mc = mkCanvas(w / Q, h / Q), g = mc.getContext('2d'); g.imageSmoothingEnabled = false;
  const stone = STONE_BIOMES.includes(B.id);
  for (let i = 0; i < 0; i++) { g.fillStyle = Math.random() < 0.5 ? rgba(B.dark, stone ? 0.25 : 0.35) : rgba(B.g[2], 0.5); g.beginPath(); g.ellipse(rand(0, w / Q), rand(0, h / Q), rand(10, 60), rand(6, 34), 0, 0, TAU); g.fill(); }
  g.strokeStyle = rgba(B.dark, 0.45); g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(M.spawn.x / Q, M.spawn.y / Q); const mx = (M.spawn.x + M.altar.x) / (2 * Q) + rand(-120, 120), my = (M.spawn.y + M.altar.y) / (2 * Q) + rand(-120, 120); g.quadraticCurveTo(mx, my, M.altar.x / Q, M.altar.y / Q); g.stroke();
  for (const p of M.pools) {
    const x = p.x / Q, y = p.y / Q, rx = p.rx / Q, ry = p.ry / Q;
    g.fillStyle = shade(B.dark, -0.2); g.beginPath(); g.ellipse(x, y + 2, rx + 3, ry + 3, 0, 0, TAU); g.fill();
    g.fillStyle = shade(B.pool, -0.35); g.beginPath(); g.ellipse(x, y, rx + 1, ry + 1, 0, 0, TAU); g.fill();
    g.fillStyle = B.pool; g.beginPath(); g.ellipse(x, y + 1, rx - 1, ry - 2, 0, 0, TAU); g.fill();
    g.fillStyle = shade(B.pool, 0.45); for (let k = 0; k < 6; k++) { const lx = x + rand(-rx * 0.6, rx * 0.4), ly = y + rand(-ry * 0.6, ry * 0.6); g.fillRect(Math.round(lx), Math.round(ly), randi(3, 7), 1); }
  }
  M.macro = mc; M.wall = makeWallPattern(B);
  // minimap base
  const mm = mkCanvas(180, 132), m = mm.getContext('2d'), sx = 180 / w, sy = 132 / h;
  m.fillStyle = shade(B.g[0], -0.35); m.fillRect(0, 0, 180, 132);
  for (const p of M.pools) { m.fillStyle = rgba(B.pool, 0.8); m.beginPath(); m.ellipse(p.x * sx, p.y * sy, p.rx * sx, p.ry * sy, 0, 0, TAU); m.fill(); }
  m.fillStyle = 'rgba(0,0,0,.45)'; for (const o of M.obs) { m.beginPath(); m.arc(o.x * sx, o.y * sy, Math.max(1, o.r * sx), 0, TAU); m.fill(); }
  M.mini = mm;
  return M;
}

function obsNear(x, y, r, cb) {
  if (!MAP) return; const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), y0 = Math.floor((y - r) / CELL), y1 = Math.floor((y + r) / CELL);
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) { const a = MAP.grid.get(cx * 10000 + cy); if (a) for (const o of a) cb(o); }
}
function hitObs(x, y, r) { let hit = null; obsNear(x, y, r, o => { if (!hit && (x - o.x) ** 2 + (y - o.y) ** 2 < (o.r + r) ** 2) hit = o; }); return hit; }
function pushOut(e, r) {
  obsNear(e.x, e.y, r, o => { const dx = e.x - o.x, dy = e.y - o.y, dd = dx * dx + dy * dy, R = o.r + r; if (dd < R * R) { const d = Math.sqrt(dd) || 1; e.x = o.x + dx / d * R; e.y = o.y + dy / d * R; } });
  e.x = clamp(e.x, r + 30, MAP.w - r - 30); e.y = clamp(e.y, r + 30, MAP.h - r - 30);
}
function steer(e, vx, vy) {
  const sp = Math.hypot(vx, vy); if (sp < 1) return [vx, vy]; const ux = vx / sp, uy = vy / sp;
  const o = hitObs(e.x + ux * (e.r + 26), e.y + uy * (e.r + 26), e.r * 0.8); if (!o) return [vx, vy];
  const nx = e.x - o.x, ny = e.y - o.y, nl = Math.hypot(nx, ny) || 1; let tx = -ny / nl, ty = nx / nl; if (tx * ux + ty * uy < 0) { tx = -tx; ty = -ty; }
  return [(ux * 0.25 + tx) * sp, (uy * 0.25 + ty) * sp];
}
function freeSpot(x, y, r) { for (let i = 0; i < 20; i++) { const p = { x: x + rand(-i * 10, i * 10), y: y + rand(-i * 10, i * 10) }; if (!hitObs(p.x, p.y, r) && p.x > 60 && p.y > 60 && p.x < MAP.w - 60 && p.y < MAP.h - 60) return p; } return { x, y }; }

/* ---------- ambient particles (screen space) ---------- */
let AMB = [];
function initAmb() { AMB = []; for (let i = 0; i < 70; i++) AMB.push(newAmb(true)); }
function newAmb(any) { return { x: rand(0, W), y: any ? rand(0, H) : -10, vx: 0, vy: 0, s: rand(0.6, 1.4), ph: rand(0, TAU), life: rand(4, 10) }; }
function updAmb(dt, dcx, dcy, type) {
  for (const p of AMB) {
    p.ph += dt; p.life -= dt;
    switch (type) {
      case 'leaf': p.vx = 25 + Math.sin(p.ph) * 20; p.vy = 30; break;
      case 'snow': p.vx = Math.sin(p.ph) * 15 - 10; p.vy = 45 * p.s; break;
      case 'dust': p.vx = 90 * p.s; p.vy = Math.sin(p.ph * 2) * 6; break;
      case 'ember': case 'spore': case 'bubble': case 'wisp': case 'steam': p.vx = Math.sin(p.ph) * 12; p.vy = -22 * p.s; break;
      default: p.vx = Math.sin(p.ph) * 6; p.vy = Math.cos(p.ph) * 6;
    }
    p.x += p.vx * dt - dcx; p.y += p.vy * dt - dcy;
    if (p.x < -20) p.x += W + 40; if (p.x > W + 20) p.x -= W + 40; if (p.y < -20) p.y += H + 40; if (p.y > H + 20) p.y -= H + 40;
  }
}
function drawAmb(type, corrupt) {
  const c = ctx;
  for (const p of AMB) {
    const tw = 0.5 + 0.5 * Math.sin(p.ph * 3);
    switch (type) {
      case 'leaf': c.save(); c.translate(p.x, p.y); c.rotate(p.ph * 2); c.fillStyle = '#8ce99a'; c.beginPath(); c.ellipse(0, 0, 4 * p.s, 2 * p.s, 0, 0, TAU); c.fill(); c.restore(); break;
      case 'snow': c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(p.x, p.y, 2 * p.s, 0, TAU); c.fill(); break;
      case 'dust': c.fillStyle = 'rgba(255,230,180,.35)'; c.fillRect(p.x, p.y, 10 * p.s, 1.5); break;
      case 'spore': glow(p.x, p.y, 7 * p.s, '#b197fc', 0.6 * tw); break;
      case 'bubble': c.strokeStyle = 'rgba(190,255,120,.45)'; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y, 3 * p.s, 0, TAU); c.stroke(); break;
      case 'sparkle': glow(p.x, p.y, 6 * p.s, '#e599f7', tw); break;
      case 'ember': glow(p.x, p.y, 6 * p.s, '#ff922b', 0.8 * tw); break;
      case 'wisp': glow(p.x, p.y, 10 * p.s, '#63e6be', 0.35 * tw); break;
      case 'steam': c.fillStyle = `rgba(230,230,230,${0.06 * tw})`; c.beginPath(); c.arc(p.x, p.y, 16 * p.s, 0, TAU); c.fill(); break;
      case 'voidstar': glow(p.x, p.y, 5 * p.s, '#d0bfff', tw); break;
    }
    if (corrupt) glow(p.x + 30, p.y + 50, 4, '#ff4d4d', 0.6 * tw);
  }
}
