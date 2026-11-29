'use strict';
/* ================= RENDERING & SCREENS ================= */
let BTN = [];
const mouse = { x: -1, y: -1 };
const MENU = { looks: {}, stage: 3, timer: 0, active: null, mons: [], cam: { x: 0, y: 0 }, t: 0 };

function inView(x, y, m) { return x > CAM.x - m && x < CAM.x + W + m && y > CAM.y - m && y < CAM.y + H + m; }

/* ---------- world ---------- */
function drawGround() {
  const c = ctx, B = MAP.biome;
  c.fillStyle = shade(B.dark, -0.5); c.fillRect(CAM.x, CAM.y, W, H);
  const x0 = Math.max(0, CAM.x), y0 = Math.max(0, CAM.y), x1 = Math.min(MAP.w, CAM.x + W), y1 = Math.min(MAP.h, CAM.y + H);
  if (x1 <= x0 || y1 <= y0) return;
  c.fillStyle = MAP.pattern; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.imageSmoothingEnabled = true; c.drawImage(MAP.macro, x0 / 8, y0 / 8, (x1 - x0) / 8, (y1 - y0) / 8, x0, y0, x1 - x0, y1 - y0);
  // pool shine / lava glow
  c.globalCompositeOperation = 'lighter';
  for (const p of MAP.pools) { if (!inView(p.x, p.y, 260)) continue; if (B.id === 'volcano') glow(p.x, p.y, p.rx * 1.3, '#ff5a1f', 0.45 + 0.1 * Math.sin(T * 2 + p.x)); else glow(p.x - p.rx * 0.2, p.y - p.ry * 0.2, p.rx * 0.5, '#ffffff', 0.08 + 0.04 * Math.sin(T * 2 + p.x)); }
  c.globalCompositeOperation = 'source-over';
  // map border cliffs
  c.strokeStyle = shade(B.dark, -0.3); c.lineWidth = 60; c.strokeRect(-30, -30, MAP.w + 60, MAP.h + 60);
  const edge = 50; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, MAP.w, edge * 0.4); c.fillRect(0, 0, edge * 0.4, MAP.h);
}
function drawDecor() {
  const c = ctx;
  for (const d of MAP.decor) {
    if (d.x < CAM.x - 30 || d.x > CAM.x + W + 30 || d.y < CAM.y - 30 || d.y > CAM.y + H + 30) continue;
    if (DECOR_GLOW[d.t]) { c.globalCompositeOperation = 'lighter'; const col = d.t === 'ember' ? '#ff922b' : d.t === 'star' ? '#d0bfff' : d.t === 'sparkle' ? '#ffffff' : (MAP.biome.id === 'crystal' ? '#e599f7' : '#66d9e8'); glow(d.x, d.y, 8 + 3 * Math.sin(T * 2 + d.ph), col, 0.5 + 0.3 * Math.sin(T * 3 + d.ph)); c.globalCompositeOperation = 'source-over'; continue; }
    const im = bakeDecor(d.t, d.v); c.drawImage(im, d.x - 20, d.y - 20);
  }
}
function drawObstacle(o) {
  const c = ctx, s = o.r / 40, cv = bakeObs(o.type, o.v);
  const behind = P && P.y < o.y && P.y > o.y - o.r * 3.2 && Math.abs(P.x - o.x) < o.r * 1.4;
  if (behind) c.globalAlpha = 0.45;
  c.drawImage(cv, o.x - 110 * s, o.y - 220 * 0.62 * s, 220 * s, 220 * s);
  c.globalAlpha = 1;
  const gc = OBS_GLOW[o.type]; if (gc) { c.globalCompositeOperation = 'lighter'; glow(o.x, o.y - o.r * 1.2, o.r * 1.8, gc, 0.35 + 0.1 * Math.sin(T * 2 + o.x)); c.globalCompositeOperation = 'source-over'; }
}
function drawPickups() {
  const c = ctx;
  for (const p of pickups) {
    if (!inView(p.x, p.y, 80)) continue;
    if (p.kind === 'coin') { const w = Math.abs(Math.cos(T * 6 + p.x)) * 5 + 1.5, big = p.v >= 10; c.globalCompositeOperation = 'lighter'; glow(p.x, p.y, big ? 14 : 9, '#ffd43b', 0.5); c.globalCompositeOperation = 'source-over'; c.fillStyle = big ? '#ffe066' : '#fcc419'; c.strokeStyle = '#8a5a00'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(p.x, p.y, big ? w * 1.4 : w, big ? 7 : 5, 0, 0, TAU); c.fill(); c.stroke(); continue; }
    if (p.kind === 'heart') { if (p.t < 3 && Math.floor(T * 8) % 2) continue; drawIcon('heart', p.x, p.y + Math.sin(T * 4 + p.x) * 2, 9, '#ff4d6d'); continue; }
    const col = RCOL[p.it.r], by = Math.sin(T * 3 + p.x) * 3 - p.z;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(p.x, p.y + 10, 14, 5, 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter'; glow(p.x, p.y - 10 + by, 34 + p.it.r * 5, col, 0.7); c.globalCompositeOperation = 'source-over';
    if (p.it.r >= 3) { c.save(); c.translate(p.x, p.y - 10 + by); c.rotate(T); c.strokeStyle = col; c.lineWidth = 1.5; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(18, 0); c.lineTo(26, 0); c.stroke(); } c.restore(); }
    drawIcon(p.it.icon, p.x, p.y - 10 + by, 12, p.it.col);
    if (d2(p, P) < 100 * 100) {
      const lines = wrapText(p.it.desc, 230, 10), w = 250, h = 30 + lines.length * 13;
      c.fillStyle = 'rgba(12,8,20,.9)'; rr(c, p.x - w / 2, p.y - 46 - h, w, h, 6); c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
      const n = P.items[p.it.id] || 0;
      txt(p.it.name + (p.it.active ? ' [E]' : '') + (n ? '  (x' + n + ' → x' + (n + 1) + ')' : ''), p.x, p.y - 46 - h + 12, 12, col, 'center', false);
      lines.forEach((l, i) => txt(l, p.x, p.y - 46 - h + 28 + i * 13, 10, '#dee2e6', 'center', false));
    }
  }
}
function drawZonesWarns() {
  const c = ctx;
  for (const z of zones) { if (!inView(z.x, z.y, z.r + 40)) continue; const a = Math.min(1, z.t / z.max * 2);
    if (z.type === 'fire') { c.globalCompositeOperation = 'lighter'; glow(z.x, z.y, z.r * 1.4, '#ff6b35', 0.6 * a); c.globalCompositeOperation = 'source-over'; }
    else if (z.type === 'lava') { c.fillStyle = `rgba(80,10,0,${0.8 * a})`; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill(); c.globalCompositeOperation = 'lighter'; glow(z.x, z.y, z.r * 1.3, '#ff5a1f', 0.8 * a); c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(255,170,60,${a})`; c.lineWidth = 3; c.beginPath(); c.arc(z.x, z.y, z.r * (0.85 + 0.05 * Math.sin(T * 8)), 0, TAU); c.stroke(); }
    else { c.fillStyle = `rgba(130,200,50,${0.25 * a})`; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill(); for (let k = 0; k < 3; k++) { c.fillStyle = `rgba(160,230,80,${0.2 * a})`; c.beginPath(); c.arc(z.x + Math.cos(T + k * 2) * z.r * 0.5, z.y + Math.sin(T * 1.3 + k * 2) * z.r * 0.4, z.r * 0.45, 0, TAU); c.fill(); } }
  }
  for (const w of warns) {
    const f = 1 - w.t / w.max, x = w.kind === 'slam' && w.src ? w.src.x : w.x, y = w.kind === 'slam' && w.src ? w.src.y : w.y;
    const col = w.kind === 'strike' ? '116,192,252' : w.kind === 'mark' ? '200,120,255' : '255,60,60';
    c.fillStyle = `rgba(${col},${0.12 + 0.25 * f})`; c.beginPath(); c.arc(x, y, w.r, 0, TAU); c.fill();
    c.strokeStyle = `rgba(${col},${0.6 + 0.4 * Math.sin(T * 20)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, w.r, 0, TAU); c.stroke();
    c.fillStyle = `rgba(${col},0.35)`; c.beginPath(); c.arc(x, y, w.r * f, 0, TAU); c.fill();
    if (w.kind === 'meteor') { const my = y - w.t * 400; c.globalCompositeOperation = 'lighter'; glow(x + w.t * 100, my, 22, '#ff922b', 1); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#5c3a2e'; c.beginPath(); c.arc(x + w.t * 100, my, 10, 0, TAU); c.fill(); }
  }
}
function drawSniperLines() {
  const c = ctx;
  for (const e of enemies) if (e.arch === 'sniper' && e.st === 1 && inView(e.x, e.y, 100)) { c.strokeStyle = `rgba(255,50,50,${0.3 + 0.4 * (1 - e.timer / 0.85)})`; c.lineWidth = 1.5; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + Math.cos(e.aimA) * 900, e.y + Math.sin(e.aimA) * 900); c.stroke(); c.setLineDash([]); }
}
function drawEntities() {
  const list = [];
  for (const o of MAP.obs) if (inView(o.x, o.y, o.r * 3)) list.push({ y: o.y, f: 0, o });
  for (const ch of MAP.chests) if (!ch.gone && inView(ch.x, ch.y, 60)) list.push({ y: ch.y, f: 1, o: ch });
  for (const e of enemies) if (inView(e.x, e.y, e.r * 3 + (e.segs ? 300 : 0))) list.push({ y: e.y, f: 2, o: e });
  list.push({ y: P.y, f: 3 });
  list.sort((a, b) => a.y - b.y);
  const scary = G.round >= 4 || G.phase === 'boss';
  for (const it of list) {
    if (it.f === 0) drawObstacle(it.o);
    else if (it.f === 1) drawChest(it.o, T);
    else if (it.f === 2) { const e = it.o, dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1; if (e.boss) drawBoss(e, T, dx / d, dy / d); else drawMonster(e, T, dx / d, dy / d, scary); }
    else drawPlayer();
  }
}
function drawPlayer() {
  const c = ctx, s = P.st;
  if (s.godAura) { const r = 72 * (G.syn.seraph ? 1.6 : 1); c.globalCompositeOperation = 'lighter'; glow(P.x, P.y, r * 1.2, '#fff5be', 0.25 + 0.05 * Math.sin(T * 5)); c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(255,245,190,.25)'; c.lineWidth = 1; c.beginPath(); c.arc(P.x, P.y, r, 0, TAU); c.stroke(); }
  for (const cl of clones) drawPip(cl.x, cl.y, 10, P.looks, G.stage, T + cl.a, P.aimX, P.aimY, { alpha: 0.6 });
  const R = (16 * (1 + G.stage * 0.05) + Math.min(6, (P.looks.big || 0) * 1.5)) * s.bodyScale;
  if (!(P.inv > 0 && P.dash <= 0 && Math.floor(T * 14) % 2)) {
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(P.x, P.y + R * 1.15, R * 0.95, R * 0.32, 0, 0, TAU); c.fill();
    drawPip(P.x, P.y, R, P.looks, G.stage, T, P.aimX, P.aimY, { moving: P.moving, active: P.active, shooting: P.shooting, rage: P.rage > 0 });
  }
  if (P.shield > 0) { c.strokeStyle = `rgba(116,192,252,${0.5 + 0.2 * Math.sin(T * 5)})`; c.lineWidth = 2; c.beginPath(); c.arc(P.x, P.y, R * 1.6, 0, TAU); c.stroke(); }
  if (P.rage > 0) { c.strokeStyle = 'rgba(255,60,90,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(P.x, P.y, R * 1.8 + Math.sin(T * 20) * 2, 0, TAU); c.stroke(); }
}
function drawProjectiles() {
  const c = ctx;
  c.globalCompositeOperation = 'lighter';
  for (const b of tears) if (inView(b.x, b.y, 30)) glow(b.x, b.y, b.r * 3.2, b.col, 0.6);
  for (const b of ebul) if (inView(b.x, b.y, 30)) glow(b.x, b.y, b.r * 3.4, b.col, 0.8);
  c.globalCompositeOperation = 'source-over';
  for (const b of tears) { if (!inView(b.x, b.y, 20)) continue; c.fillStyle = b.col; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.35, 0, TAU); c.fill(); }
  for (const b of ebul) { if (!inView(b.x, b.y, 20)) continue; c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r + 1.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, b.r * 0.55, 0, TAU); c.fill(); }
  for (const o of G.orbs || []) { if (o.kind === 'moon') { c.globalCompositeOperation = 'lighter'; glow(o.x, o.y, 22, '#e9ecef', 0.4); c.globalCompositeOperation = 'source-over'; drawIcon('moon', o.x, o.y, 10, '#e9ecef'); } else { c.fillStyle = 'rgba(145,167,255,.85)'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fill(); c.stroke(); } }
  for (const b of beeAllies) { c.fillStyle = '#ffd43b'; c.strokeStyle = '#1a1424'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(b.x, b.y, 6, 5, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#1a1424'; c.fillRect(b.x - 1, b.y - 5, 2, 10); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(b.x, b.y - 6, 4, 2.5, Math.sin(T * 40), 0, TAU); c.fill(); }
  for (const b of bombs) { c.fillStyle = '#343a40'; c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, 13 + (1 - b.t) * 4, 0, TAU); c.fill(); c.stroke(); c.globalCompositeOperation = 'lighter'; glow(b.x + 8, b.y - 12, 10, Math.floor(T * 20) % 2 ? '#ffe066' : '#ff4d6d', 1); c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(255,80,80,${0.3 + 0.3 * Math.sin(T * 20)})`; c.beginPath(); c.arc(b.x, b.y, 125, 0, TAU); c.stroke(); }
  for (const m of meteors) { const f = 1 - m.t / m.max; c.fillStyle = `rgba(0,0,0,${0.2 + 0.3 * f})`; c.beginPath(); c.ellipse(m.x, m.y, 30 * f + 6, 12 * f + 3, 0, 0, TAU); c.fill(); const my = m.y - m.t * 500; c.globalCompositeOperation = 'lighter'; glow(m.x + m.t * 120, my, 24, '#ff922b', 1); c.globalCompositeOperation = 'source-over'; }
}
function drawFx() {
  const c = ctx;
  for (const f of fx) {
    const a = f.t / f.max;
    if (f.type === 'boom') { c.globalCompositeOperation = 'lighter'; glow(f.x, f.y, f.r * 1.4, f.col || '#ff922b', a * 0.9); c.globalCompositeOperation = 'source-over'; c.strokeStyle = f.col || `rgba(255,220,120,${a})`; c.globalAlpha = a; c.lineWidth = 4; c.beginPath(); c.arc(f.x, f.y, f.r * (1.1 - a * 0.6), 0, TAU); c.stroke(); c.globalAlpha = 1; }
    else if (f.type === 'beam') { c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,30,30,${a})`; c.lineWidth = f.w * 2 * a + 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(255,220,220,${a})`; c.lineWidth = f.w * 0.4 * a + 1; c.stroke(); }
    else if (f.type === 'zap') { c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,240,120,${a})`; c.lineWidth = 3; c.beginPath(); c.moveTo(f.pts[0], f.pts[1]); for (let k = 2; k < f.pts.length; k += 2) { const mx = (f.pts[k - 2] + f.pts[k]) / 2 + rand(-8, 8), my = (f.pts[k - 1] + f.pts[k + 1]) / 2 + rand(-8, 8); c.lineTo(mx, my); c.lineTo(f.pts[k], f.pts[k + 1]); } c.stroke(); c.globalCompositeOperation = 'source-over'; }
    else if (f.type === 'bolt') { c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(200,230,255,${a})`; c.lineWidth = 5; c.beginPath(); let x = f.x, y = f.y - 500; c.moveTo(x, y); while (y < f.y) { y += 40; x = f.x + rand(-18, 18); c.lineTo(x, Math.min(y, f.y)); } c.stroke(); glow(f.x, f.y, 70, '#a5d8ff', a); c.globalCompositeOperation = 'source-over'; }
  }
  for (const p of parts) { if (!inView(p.x, p.y, 10)) continue; c.globalAlpha = Math.min(1, p.life / p.max * 1.5); c.fillStyle = p.col; c.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } c.globalAlpha = 1;
  for (const t of texts) { c.globalAlpha = Math.min(1, t.life * 2); txt(t.s, t.x, t.y, t.size, t.col); c.globalAlpha = 1; }
}
function drawKey() {
  const k = MAP.key; if (k.taken) return; const dd = dist(k, P), a = clamp(1 - (dd - 90) / 140, 0, 1);
  if (a <= 0) return; ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(T * 4)); ctx.globalCompositeOperation = 'lighter'; glow(k.x, k.y, 22, '#e599f7', 1); ctx.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.translate(k.x, k.y + Math.sin(T * 3) * 2); ctx.rotate(-0.6); drawIcon('key', 0, 0, 9, '#e599f7'); ctx.restore(); ctx.globalAlpha = 1;
}

function renderWorld() {
  const c = ctx;
  c.save();
  let sx = 0, sy = 0; if (G.shake > 0 && G.state === 'play') { sx = rand(-G.shake, G.shake) * 0.5; sy = rand(-G.shake, G.shake) * 0.5; }
  c.translate(-Math.round(CAM.x) + sx, -Math.round(CAM.y) + sy);
  drawGround(); drawDecor(); drawZonesWarns();
  drawAltar(MAP.altar, T, G.phase); drawKey();
  for (const s of spawns) { const big = s.type === 'boss', r = (big ? 50 : 14) * (1 + 0.2 * Math.sin(T * 15)); c.strokeStyle = big ? 'rgba(255,60,60,.85)' : 'rgba(200,80,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(s.x, s.y, r, 0, TAU); c.stroke(); c.globalCompositeOperation = 'lighter'; glow(s.x, s.y, r * 1.5, big ? '#ff2b2b' : '#9b59b6', 0.5); c.globalCompositeOperation = 'source-over'; }
  drawPickups(); drawSniperLines(); drawEntities(); drawProjectiles(); drawFx();
  // dowsing arrow
  const s = P.st; if (s.dowsing && !MAP.key.taken) { const dd = dist(MAP.key, P); if (dd < 500 + 450 * s.dowsing) { const a = Math.atan2(MAP.key.y - P.y, MAP.key.x - P.x); c.save(); c.translate(P.x + Math.cos(a) * 46, P.y + Math.sin(a) * 46); c.rotate(a); c.fillStyle = `rgba(229,153,247,${0.5 + 0.3 * Math.sin(T * 5)})`; poly(c, [10, 0, -6, -7, -3, 0, -6, 7]); c.fill(); c.restore(); } }
  c.restore();
  // screen-space ambience & grading
  c.globalCompositeOperation = 'lighter'; drawAmb(MAP.biome.part, G.corrupt > 0.3); c.globalCompositeOperation = 'source-over';
  c.fillStyle = MAP.biome.tint; c.fillRect(0, 0, W, H);
  if (G.corrupt > 0) { c.fillStyle = `rgba(120,0,15,${0.22 * G.corrupt})`; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H / 2, 150, W / 2, H / 2, 640); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(90,0,0,${0.55 * G.corrupt})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (G.special === 'bloodmoon') { c.fillStyle = 'rgba(150,0,20,.12)'; c.fillRect(0, 0, W, H); }
  if (G.special === 'darkness') drawDarkness();
  const g = c.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 660); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (P.lives === 1 && P.shield === 0) { c.fillStyle = `rgba(255,0,40,${0.05 + 0.05 * Math.sin(T * 6)})`; c.fillRect(0, 0, W, H); }
  if (G.hurtFlash > 0) { c.fillStyle = `rgba(255,0,40,${G.hurtFlash})`; c.fillRect(0, 0, W, H); }
  if (G.freeze > 0) { c.fillStyle = 'rgba(140,200,255,.14)'; c.fillRect(0, 0, W, H); }
}
const darkCv = mkCanvas(W, H), darkCtx = darkCv.getContext('2d');
function drawDarkness() {
  const d = darkCtx; d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = 'rgba(3,2,8,0.94)'; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => { const g = d.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill(); };
  hole(P.x - CAM.x, P.y - CAM.y, 230 + Math.sin(T * 3) * 6);
  for (const b of tears) hole(b.x - CAM.x, b.y - CAM.y, 40);
  for (const ch of MAP.chests) if (!ch.opened && ch.r >= 2 && inView(ch.x, ch.y, 50)) hole(ch.x - CAM.x, ch.y - CAM.y, 70);
  hole(MAP.altar.x - CAM.x, MAP.altar.y - CAM.y, 140);
  ctx.drawImage(darkCv, 0, 0, W, H);
  // glowing enemy eyes in the dark
  ctx.globalCompositeOperation = 'lighter'; for (const e of enemies) if (inView(e.x, e.y, 20) && !e.burrow) { glow(e.x - e.r * 0.35 - CAM.x, e.y - e.r * 0.12 - CAM.y, 6, '#ff2020', 0.9); glow(e.x + e.r * 0.35 - CAM.x, e.y - e.r * 0.12 - CAM.y, 6, '#ff2020', 0.9); } ctx.globalCompositeOperation = 'source-over';
}

/* ---------- HUD ---------- */
function panel(x, y, w, h, col = 'rgba(12,8,22,.78)', border = 'rgba(255,255,255,.1)') { ctx.fillStyle = col; rr(ctx, x, y, w, h, 8); ctx.fill(); ctx.strokeStyle = border; ctx.lineWidth = 1.5; ctx.stroke(); }
function drawHUD() {
  const c = ctx;
  // lives / gold
  const hw = Math.max(190, 22 + Math.min(10, P.maxLives) * 20 + P.shieldMax * 18);
  panel(8, 8, hw, 72);
  for (let i = 0; i < P.maxLives; i++) { const x = 24 + (i % 10) * 20, y = 24 + Math.floor(i / 10) * 15; drawIcon('heart', x, y, 8, i < P.lives ? '#ff4d6d' : '#3b3150'); }
  const sx = 24 + Math.min(10, P.maxLives) * 20; for (let i = 0; i < P.shieldMax; i++) drawIcon('shield', sx + i * 18, 24, 7, i < P.shield ? '#74c0fc' : '#3b3150');
  drawIcon('coin', 24, 50, 8, '#ffd43b'); txt(String(G.gold), 38, 51, 17, '#ffe066', 'left');
  if (G.hasKey) { c.save(); c.translate(hw - 14, 50); c.rotate(-0.6); drawIcon('key', 0, 0, 8, '#e599f7'); c.restore(); }
  txt(STAGES[G.stage][1] + ' • ' + P.itemCount + ' objets', 16, 70, 10, '#c0f5a0', 'left');
  // round / difficulty
  const B = MAP.biome, dl = diffLabel();
  panel(W / 2 - 170, 8, 340, 58);
  txt('ROUND ' + G.round + '  •  ' + B.name, W / 2, 22, 15, '#ffffff');
  const D = diff(), seg = (D % 2) / 2; c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, W / 2 - 150, 34, 200, 10, 4); c.fill(); c.fillStyle = dl[2]; rr(c, W / 2 - 150, 34, 200 * Math.min(1, (D - 1) / 13), 10, 4); c.fill();
  txt(dl[1], W / 2 - 50, 39, 9, '#fff'); txt(fmtTime(G.time), W / 2 + 115, 39, 13, '#adb5bd');
  const obj = G.phase === 'explore' ? 'Trouve l\'autel ☠ et active-le [F]' : G.phase === 'boss' ? 'Tue le boss!' : 'Entre dans le portail [F]';
  txt(obj, W / 2, 56, 10, G.phase === 'boss' ? '#ff6b6b' : G.phase === 'cleared' ? '#63e6be' : '#e599f7');
  if (G.special) { const S = SPECIALS.find(s => s.id === G.special); txt('★ ' + S.name + ' ★', W / 2, 78, 12, S.col); }
  drawMinimap();
  // active item
  const bx = 12, by = H - 64, bs = 46;
  panel(bx - 4, by - 4, 200, bs + 8);
  c.fillStyle = '#1e1630'; rr(c, bx, by, bs, bs, 6); c.fill(); c.lineWidth = 2; c.strokeStyle = P.active ? (P.activeCd <= 0 ? '#ffe066' : RCOL[P.active.r]) : '#3b3150'; c.stroke();
  if (P.active) { drawIcon(P.active.icon, bx + bs / 2, by + bs / 2, 15, P.active.col); if (P.activeCd > 0) { c.fillStyle = 'rgba(0,0,0,.65)'; const f = P.activeCd / P.activeMax; c.fillRect(bx + 2, by + 2, bs - 4, (bs - 4) * f); } txt('E', bx + bs - 6, by + bs - 6, 12, '#ffe066'); txt(P.active.name, bx + bs + 8, by + 14, 12, RCOL[P.active.r], 'left'); txt(P.activeCd > 0 ? Math.ceil(P.activeCd) + 's' : 'PRÊT! [E]', bx + bs + 8, by + 32, 11, P.activeCd > 0 ? '#adb5bd' : '#ffe066', 'left'); }
  else txt('Aucun objet actif', bx + bs + 8, by + 23, 11, '#6c6385', 'left');
  // items row
  let x = 230, shown = 0; const y = H - 20;
  for (const id of P.order) { if (x > W - 40) { txt('+' + (P.order.length - shown), x, y, 12, '#fff', 'left'); break; } const it = IT[id]; c.fillStyle = 'rgba(12,8,22,.7)'; rr(c, x - 12, y - 13, 24, 26, 5); c.fill(); c.fillStyle = RCOL[it.r]; c.fillRect(x - 10, y + 11, 20, 2); drawIcon(it.icon, x, y - 1, 8, it.col); if (P.items[id] > 1) txt('x' + P.items[id], x + 12, y + 8, 9, '#fff', 'right'); x += 28; shown++; }
  // interaction prompt
  const ni = nearestInteract();
  if (ni) {
    let label, col = '#fff';
    if (ni.kind === 'altar') { label = G.phase === 'explore' ? '[F] Activer l\'autel du boss' : '[F] Entrer dans le portail'; col = G.phase === 'explore' ? '#ff6b6b' : '#63e6be'; }
    else { const ch = ni.ch, cost = chestCost(ch), name = ch.kind === 'barrel' ? 'Baril d\'objet actif' : ch.kind === 'shrine' ? 'Autel de la chance (42%)' : 'Coffre ' + RAR[ch.r].toLowerCase(); label = '[F] ' + name + '  —  ' + cost + ' or'; col = G.gold >= cost ? (ch.kind === 'chest' ? RCOL[ch.r] : '#ffe066') : '#ff6b6b'; }
    ctx.font = `bold 14px ${FONT}`; const w = ctx.measureText(label).width + 30; panel(W / 2 - w / 2, H - 120, w, 30, 'rgba(12,8,22,.88)', col); txt(label, W / 2, H - 105, 14, col);
  }
  // boss bars
  const bl = G.bosses.filter(b => !b.dead); bl.forEach((b, i) => { const w = 420, x0 = W / 2 - w / 2, y0 = 92 + i * 28 + (G.special ? 8 : 0); panel(x0 - 6, y0 - 6, w + 12, 26, 'rgba(0,0,0,.7)'); c.fillStyle = '#3b0a0a'; c.fillRect(x0, y0, w, 14); const g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#ff6b6b'); g.addColorStop(1, '#c92a2a'); c.fillStyle = g; c.fillRect(x0, y0, w * Math.max(0, b.hp / b.maxHp), 14); txt(b.name, W / 2, y0 + 7, 11, '#fff'); });
  // banner
  if (G.bn) { const n = G.bn, a = Math.min(1, n.t * 3, (3 - n.t) * 6), y0 = 120 + bl.length * 28, w = Math.max(320, n.desc.length * 7.2 + 40); c.globalAlpha = a; panel(W / 2 - w / 2, y0, w, 62, 'rgba(12,8,22,.92)', n.col); txt(n.title, W / 2, y0 + 16, 18, n.col); txt(n.sub, W / 2, y0 + 33, 10, '#adb5bd'); txt(n.desc, W / 2, y0 + 49, 12, '#f1f3f5'); c.globalAlpha = 1; }
  if (G.msg) { const m = G.msg, a = Math.min(1, m.t * 2), sc = 1 + Math.max(0, m.t - 2.3) * 1.5; c.globalAlpha = a; txt(m.s, W / 2, H / 2 - 70, Math.round(40 * sc), m.col); if (m.sub) txt(m.sub, W / 2, H / 2 - 36, 16, '#dee2e6'); c.globalAlpha = 1; }
}
function drawMinimap() {
  const c = ctx, mx = W - 192, my = 8, mw = 180, mh = 132, sx = mw / MAP.w, sy = mh / MAP.h;
  panel(mx - 4, my - 4, mw + 8, mh + 8, 'rgba(12,8,22,.85)');
  c.save(); rr(c, mx, my, mw, mh, 5); c.clip(); c.globalAlpha = 0.9; c.drawImage(MAP.mini, mx, my); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.strokeRect(mx + CAM.x * sx, my + CAM.y * sy, W * sx, H * sy);
  for (const ch of MAP.chests) { if (!ch.seen) continue; c.fillStyle = ch.opened ? '#495057' : ch.kind === 'barrel' ? '#ffa94d' : ch.kind === 'shrine' ? '#ffd43b' : RCOL[ch.r]; c.fillRect(mx + ch.x * sx - 1.5, my + ch.y * sy - 1.5, 3, 3); }
  const A = MAP.altar, ac2 = G.phase === 'cleared' ? '#63e6be' : G.phase === 'boss' ? '#ff2b2b' : '#e599f7';
  c.fillStyle = ac2; c.beginPath(); c.arc(mx + A.x * sx, my + A.y * sy, 4 + Math.sin(T * 4), 0, TAU); c.fill(); c.strokeStyle = '#000'; c.stroke();
  for (const b of G.bosses) if (!b.dead) { c.fillStyle = '#ff2b2b'; c.beginPath(); c.arc(mx + b.x * sx, my + b.y * sy, 3.5, 0, TAU); c.fill(); }
  for (const e of enemies) if (e.arch === 'thief' || e.arch === 'rich') { c.fillStyle = '#ffd43b'; c.fillRect(mx + e.x * sx - 1, my + e.y * sy - 1, 2, 2); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(mx + P.x * sx, my + P.y * sy, 3, 0, TAU); c.fill();
  c.restore();
  txt('☠', mx + A.x * sx, my + A.y * sy - 9, 10, ac2);
}

/* ---------- buttons ---------- */
function button(label, x, y, w, h, fn, col = '#69db7c', size) {
  const hov = mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h; BTN.push({ x, y, w, h, fn });
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hov ? shade(col, 0.2) : 'rgba(40,30,62,.95)'); g.addColorStop(1, hov ? col : 'rgba(22,16,36,.95)');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
  txt(label, x + w / 2, y + h / 2 + 1, size || Math.round(h * 0.36), hov ? '#140f1f' : '#fff', 'center', !hov);
}
function drawMute() { const x = W - 44, y = H - 42, s = 32; BTN.push({ x, y, w: s, h: s, fn: toggleMute }); const c = ctx; panel(x, y, s, s, 'rgba(30,22,48,.9)'); c.fillStyle = '#fff'; poly(c, [x + 7, y + 13, x + 12, y + 13, x + 17, y + 8, x + 17, y + 24, x + 12, y + 19, x + 7, y + 19]); c.fill(); c.strokeStyle = muted ? '#ff6b6b' : '#fff'; c.lineWidth = 2; c.beginPath(); if (muted) { c.moveTo(x + 20, y + 12); c.lineTo(x + 26, y + 20); c.moveTo(x + 26, y + 12); c.lineTo(x + 20, y + 20); } else { c.arc(x + 17, y + 16, 5, -0.8, 0.8); c.moveTo(x + 23, y + 9); c.arc(x + 17, y + 16, 9, -0.8, 0.8); } c.stroke(); }

/* ---------- menu ---------- */
function randomLooks() { const L = {}; const pool = ITEMS.filter(i => i.look.length); for (let k = 0; k < 7; k++) for (const l of pick(pool).look) L[l] = (L[l] || 0) + 1; return L; }
function menuInit() {
  const B = pick(BIOMES); genMap(B, null); for (const m of B.mon) bakeMonster(m); initAmb();
  MENU.cam = { x: MAP.w / 2 - W / 2, y: MAP.h / 2 - H / 2 }; MENU.mons = [];
  for (let i = 0; i < 9; i++) { const type = pick(B.mon), d = MON[type]; MENU.mons.push({ type, arch: d.arch, x: MENU.cam.x + rand(0, W), y: MENU.cam.y + rand(H * 0.55, H), r: d.r, t: rand(0, 5), ph: rand(0, TAU), hp: 1, maxHp: 1, flash: 0, vx: rand(-40, 40) }); }
  MENU.timer = 0;
}
function drawMenuScene(dt) {
  if (!MAP) menuInit();
  MENU.t += dt; CAM.x = MENU.cam.x + Math.sin(MENU.t * 0.05) * 300; CAM.y = MENU.cam.y + Math.cos(MENU.t * 0.04) * 150;
  const c = ctx; c.save(); c.translate(-Math.round(CAM.x), -Math.round(CAM.y));
  drawGround(); drawDecor();
  const list = []; for (const o of MAP.obs) if (inView(o.x, o.y, o.r * 3)) list.push({ y: o.y, o }); for (const m of MENU.mons) { m.t += dt; m.x += m.vx * dt; if (m.x < CAM.x - 50) m.x = CAM.x + W + 40; if (m.x > CAM.x + W + 50) m.x = CAM.x - 40; list.push({ y: m.y, m }); }
  list.sort((a, b) => a.y - b.y);
  for (const it of list) { if (it.o) drawObstacle(it.o); else drawMonster(it.m, T, Math.sign(it.m.vx) || 1, 0, false); }
  c.restore();
  c.globalCompositeOperation = 'lighter'; drawAmb(MAP.biome.part); c.globalCompositeOperation = 'source-over'; updAmb(dt, 0, 0, MAP.biome.part);
}
function drawMenu(dt) {
  const c = ctx;
  drawMenuScene(dt);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,5,16,.55)'); g.addColorStop(0.5, 'rgba(8,5,16,.35)'); g.addColorStop(1, 'rgba(8,5,16,.85)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  MENU.timer -= dt; if (MENU.timer <= 0) { MENU.timer = 2.6; MENU.looks = randomLooks(); MENU.stage = 1 + Math.floor(Math.random() * 6); MENU.active = Math.random() < 0.5 ? pick(ITEMS.filter(i => i.active)) : null; }
  const by = Math.sin(T * 2) * 5;
  c.globalCompositeOperation = 'lighter'; glow(W / 2, 110 + by, 220, '#69db7c', 0.25); c.globalCompositeOperation = 'source-over';
  txt('PIP', W / 2, 100 + by, 104, '#c0f5a0'); txt('ENDLESS BLOOM', W / 2, 168, 32, '#ff8fab');
  txt('Roguelike • Bullet hell • Survie infinie', W / 2, 200, 14, '#dee2e6');
  drawPip(W / 2 - 170, 330, 40, MENU.looks, MENU.stage, T, Math.cos(T), Math.sin(T) * 0.5, { active: MENU.active, moving: true });
  txt(STAGES[MENU.stage][1], W / 2 - 170, 410, 13, '#c0f5a0');
  button('▶  COMMENCER', W / 2 - 20, 270, 300, 62, newGame, '#69db7c');
  button('?  COMMENT JOUER', W / 2 - 20, 350, 300, 52, () => { G.state = 'howto'; }, '#74c0fc');
  txt('ou appuie sur ENTRÉE', W / 2 + 130, 418, 11, '#adb5bd');
  panel(W / 2 - 220, 470, 440, 70, 'rgba(12,8,22,.75)');
  txt('MEILLEUR SCORE', W / 2, 488, 12, '#adb5bd'); txt(BEST.score + ' pts  •  round ' + BEST.round, W / 2, 514, 20, '#ffd43b');
  txt('10 cartes • 43 monstres • 10 boss • ' + (ITEMS.length + BOSS_ITEMS.length + CURSED.length) + ' objets • ' + SYN.length + ' synergies', W / 2, 568, 12, '#8f86a8');
  RAR.forEach((r, i) => txt(r, W / 2 - 280 + i * 112, 596, 12, RCOL[i]));
}
function drawHowto() {
  const c = ctx; drawMenuScene(1 / 60); c.fillStyle = 'rgba(8,5,16,.88)'; c.fillRect(0, 0, W, H);
  txt('COMMENT JOUER', W / 2, 46, 34, '#74c0fc');
  const L = [
    ['CONTRÔLES', '#ffe066', ['WASD / ZQSD : bouger', 'FLÈCHES : tirer (8 directions)', 'F : ouvrir un coffre / activer l\'autel', 'E : utiliser l\'objet actif', 'P / ÉCHAP : pause      M : son']],
    ['LE BUT', '#ff8fab', ['Survis le plus de rounds possible.', 'Chaque ennemi qui te touche = -1 vie.', 'Plus le temps passe, plus c\'est dur!']],
    ['L\'OR & LES COFFRES', '#ffd43b', ['Les ennemis lâchent de l\'or.', 'Dépense-le dans les coffres (1 par rareté).', 'Les prix montent à chaque round.']],
    ['LE BOSS', '#ff6b6b', ['Trouve l\'autel ☠ (voir la mini-carte).', 'Active-le quand TU es prêt: la carte change!', 'Tue le boss puis prends le portail.']],
    ['LES BOUTIQUES', '#63e6be', ['Après chaque round: une boutique.', 'Une clé est cachée sur chaque carte...', 'Trouve-la pour ouvrir la boutique secrète!']],
    ['PIP ÉVOLUE', '#c0f5a0', ['Chaque objet change Pip et ses tirs.', 'Le même objet plusieurs fois = plus fort.', 'Certains objets se combinent (synergies)!']],
  ];
  L.forEach(([t, col, lines], i) => { const x = 40 + (i % 3) * 300, y = 86 + Math.floor(i / 3) * 220; panel(x, y, 280, 200, 'rgba(20,14,34,.9)', col); txt(t, x + 140, y + 22, 16, col); lines.forEach((l, k) => { wrapText(l, 250, 12).forEach((w, j) => txt(w, x + 140, y + 54 + k * 30 + j * 14, 12, '#e9ecef', 'center', false)); }); });
  button('←  RETOUR', W / 2 - 110, H - 72, 220, 50, () => { G.state = 'menu'; }, '#74c0fc');
}

/* ---------- shop / secret ---------- */
function itemCard(x, y, w, h, it, price, sold, can, onClick, cursed, hotkey) {
  const c = ctx, hov = !sold && mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h; if (!sold) BTN.push({ x, y, w, h, fn: onClick });
  const col = it ? RCOL[it.r] : '#ff4d6d';
  c.globalAlpha = sold ? 0.35 : 1;
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hov ? 'rgba(60,44,90,.98)' : 'rgba(34,24,54,.96)'); g.addColorStop(1, 'rgba(14,10,24,.96)'); c.fillStyle = g; rr(c, x, y, w, h, 12); c.fill(); c.lineWidth = hov ? 3.5 : 2; c.strokeStyle = col; c.stroke();
  c.globalCompositeOperation = 'lighter'; glow(x + w / 2, y + 56, 46, col, hov ? 0.7 : 0.4); c.globalCompositeOperation = 'source-over';
  if (it) drawIcon(it.icon, x + w / 2, y + 56 + (hov ? Math.sin(T * 6) * 3 : 0), 20, it.col); else drawIcon('heart', x + w / 2, y + 56, 20, '#ff4d6d');
  const name = it ? it.name : 'Cœur', nl = wrapText(name, w - 16, 13); nl.forEach((l, i) => txt(l, x + w / 2, y + 100 + i * 15, 13, col));
  const ry = y + 100 + nl.length * 15; txt(it ? RAR[it.r] + (it.active ? ' • actif' : '') : 'Soin', x + w / 2, ry, 10, '#adb5bd');
  if (it && P.items[it.id]) txt('(tu en as ' + P.items[it.id] + ')', x + w / 2, ry + 13, 10, '#c0f5a0');
  if (cursed) { let yy = ry + 22; wrapText('+ ' + it.good, w - 18, 12).forEach(l => { txt(l, x + w / 2, yy, 12, '#69db7c', 'center', false); yy += 15; }); yy += 4; wrapText('– ' + it.bad, w - 18, 12).forEach(l => { txt(l, x + w / 2, yy, 12, '#ff6b6b', 'center', false); yy += 15; }); }
  else { const dl = wrapText(it ? it.desc : '+1 vie (ou +1 vie max si pleine)', w - 16, 10); dl.slice(0, 5).forEach((l, i) => txt(l, x + w / 2, ry + 30 + i * 13, 10, '#dee2e6', 'center', false)); }
  if (price !== null) { const py = y + h - 34; c.fillStyle = sold ? '#343a40' : can ? 'rgba(255,212,59,.18)' : 'rgba(255,80,80,.15)'; rr(c, x + 12, py, w - 24, 24, 6); c.fill(); if (sold) txt('VENDU', x + w / 2, py + 12, 12, '#adb5bd'); else { drawIcon('coin', x + w / 2 - 22, py + 12, 6, '#ffd43b'); txt(String(price), x + w / 2 + 6, py + 12, 14, can ? '#ffe066' : '#ff6b6b'); } }
  else txt(hov ? 'CHOISIR' : 'GRATUIT', x + w / 2, y + h - 22, 13, '#e599f7');
  if (hotkey) txt(hotkey, x + 14, y + 14, 11, '#6c6385');
  c.globalAlpha = 1;
}
function drawShop() {
  const c = ctx; c.fillStyle = 'rgba(6,4,12,.86)'; c.fillRect(0, 0, W, H);
  txt('BOUTIQUE', W / 2, 44, 36, '#63e6be'); txt('Round ' + G.round + ' terminé! Dépense ton or avant de partir.', W / 2, 78, 13, '#dee2e6');
  panel(W / 2 - 90, 92, 180, 34); drawIcon('coin', W / 2 - 50, 109, 9, '#ffd43b'); txt(String(G.gold), W / 2 + 4, 110, 20, '#ffe066');
  if (G.interestGain > 0) txt('+' + G.interestGain + ' or d\'intérêts (Tirelire)', W / 2, 140, 11, '#ffa8c5');
  const o = G.shop.offers, w = 140, gap = 12, x0 = (W - (o.length * w + (o.length - 1) * gap)) / 2;
  o.forEach((of, i) => itemCard(x0 + i * (w + gap), 160, w, 300, of.heart ? null : of.it, of.price, of.sold, G.gold >= of.price, () => shopBuy(i), false, String(i + 1)));
  button('↻ Relancer (' + rerollCost() + ' or) [R]', W / 2 - 330, 490, 300, 50, shopReroll, '#ffd43b', 15);
  button('CONTINUER ▶ [ENTRÉE]', W / 2 + 30, 490, 300, 50, shopContinue, '#69db7c', 15);
  txt(G.hasKey ? '🗝 Tu as la clé: la boutique secrète t\'attend après!' : 'Astuce: une clé cachée sur la carte ouvre une boutique secrète.', W / 2, 570, 12, G.hasKey ? '#e599f7' : '#8f86a8');
}
function drawSecret() {
  const c = ctx; c.fillStyle = 'rgba(20,0,20,.92)'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter'; glow(W / 2, 300, 420, '#862e9c', 0.35 + 0.1 * Math.sin(T * 2)); c.globalCompositeOperation = 'source-over';
  txt('BOUTIQUE SECRÈTE', W / 2, 52, 38, '#e599f7'); txt('Un pouvoir immense... avec un prix. Choisis UN seul objet, gratuitement.', W / 2, 88, 13, '#dee2e6');
  const o = G.secret.opts, w = 220, gap = 26, x0 = (W - (3 * w + 2 * gap)) / 2;
  o.forEach((it, i) => itemCard(x0 + i * (w + gap), 130, w, 290, it, null, false, true, () => secretPick(i), true, String(i + 1)));
  button('Refuser et partir', W / 2 - 120, 450, 240, 46, () => secretPick(-1), '#868e96', 15);
}

/* ---------- pause / game over ---------- */
function statLines() {
  const s = P.st, pc = v => Math.round(Math.min(1, v) * 100) + '%';
  return [['Dégâts', effDmg().toFixed(1)], ['Tirs / sec', (1 / fireDelay()).toFixed(2)], ['Tirs par salve', s.shots + (s.rear ? ' +arr' : '') + (s.side ? ' +côtés' : '')], ['Vitesse tirs', Math.round(s.shotSpeed)], ['Portée', Math.round(s.range)], ['Vitesse', Math.round(s.speed)],
  ['Perforation', s.brim ? '∞' : s.pierce], ['Rebonds', s.bounce], ['Critique', pc(s.crit) + ' x' + s.critMult.toFixed(1)], ['Chance', s.luck.toFixed(1)], ['Esquive', pc(s.dodge)], ['Brûlure', pc(s.burn)], ['Poison', pc(s.poison)], ['Gel', pc(s.slow)], ['Chaîne', pc(s.chain)], ['Explosion', pc(s.explode)], ['Or gagné', 'x' + s.goldMult.toFixed(2)], ['Résurrections', s.revive]];
}
function drawPause() {
  const c = ctx; c.fillStyle = 'rgba(6,4,12,.86)'; c.fillRect(0, 0, W, H);
  txt('PAUSE', W / 2, 46, 38, '#fff');
  panel(30, 80, 260, 410); txt('STATS', 160, 100, 15, '#ffe066'); statLines().forEach(([k, v], i) => { const y = 124 + i * 20; txt(k, 46, y, 12, '#adb5bd', 'left', false); txt(String(v), 274, y, 12, '#fff', 'right', false); });
  panel(306, 80, 624, 410); txt('OBJETS (' + P.itemCount + ')', 618, 100, 15, '#ffe066');
  let i = 0; for (const id of P.order) { const it = IT[id], col = Math.floor(i / 19), row = i % 19, x = 322 + col * 205, y = 124 + row * 19; if (col > 2) break; drawIcon(it.icon, x + 6, y, 6, it.col); txt(it.name + (P.items[id] > 1 ? ' x' + P.items[id] : ''), x + 18, y, 11, RCOL[it.r], 'left', false); i++; }
  if (!P.order.length) txt('Aucun objet pour l\'instant — ouvre des coffres!', 618, 140, 12, '#6c6385');
  const syn = SYN.filter(s => G.syn[s.id]); if (syn.length) txt('SYNERGIES: ' + syn.map(s => s.name).join(', '), W / 2, 510, 11, '#63e6be');
  button('REPRENDRE', W / 2 - 250, 540, 150, 46, () => { G.state = 'play'; }, '#69db7c'); button('RECOMMENCER', W / 2 - 75, 540, 150, 46, newGame, '#ffd43b', 14); button('MENU', W / 2 + 100, 540, 150, 46, toMenu, '#ff6b6b');
}
function drawOver() {
  const c = ctx, a = Math.min(1, G.overT * 2); c.fillStyle = `rgba(20,0,8,${0.82 * a})`; c.fillRect(0, 0, W, H); c.globalAlpha = a;
  txt('PIP S\'EST FANÉ...', W / 2, 80, 48, '#ff6b6b');
  drawPip(W / 2, 185, 38, P.looks, G.stage, T, 0, 0.4, { sad: true });
  const rows = [['Round atteint', G.round], ['Score', G.score], ['Ennemis tués', G.kills], ['Boss vaincus', G.bossesKilled], ['Temps', fmtTime(G.time)], ['Objets', P.itemCount], ['Forme finale', STAGES[G.stage][1]]];
  rows.forEach(([k, v], i) => { const y = 270 + i * 25; txt(k, W / 2 - 20, y, 15, '#adb5bd', 'right'); txt(String(v), W / 2 + 20, y, 15, '#fff', 'left'); });
  txt(G.newBest ? '★ NOUVEAU RECORD! ★' : 'Record: ' + BEST.score + ' pts • round ' + BEST.round, W / 2, 458, 15, G.newBest ? '#ffd43b' : '#8f86a8');
  button('↻  RECOMMENCER  (R)', W / 2 - 230, 490, 260, 58, newGame, '#69db7c'); button('MENU', W / 2 + 50, 490, 180, 58, toMenu, '#ff8fab');
  c.globalAlpha = 1;
}

function render(dt) {
  ctx.setTransform(SC * DPR, 0, 0, SC * DPR, 0, 0); BTN = [];
  if (G.state === 'menu') { drawMenu(dt); drawMute(); return; }
  if (G.state === 'howto') { drawHowto(); drawMute(); return; }
  renderWorld(); drawHUD();
  if (G.state === 'pause') drawPause();
  else if (G.state === 'shop') drawShop();
  else if (G.state === 'secret') drawSecret();
  else if (G.state === 'over') drawOver();
  drawMute();
}
