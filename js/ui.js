'use strict';
/* ================= RENDERING & SCREENS (pixel style) ================= */
let BTN = [];
const mouse = { x: -1, y: -1 };
const MENU = { looks: {}, stage: 3, timer: 0, active: null, mons: [], cam: { x: 0, y: 0 }, t: 0 };

function inView(x, y, m) { return x > CAM.x - m && x < CAM.x + W + m && y > CAM.y - m && y < CAM.y + H + m; }
function prect(c, x, y, w, h) { c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

/* ---------- world (drawn into the pixel buffer) ---------- */
function drawGround() {
  const c = ctx, B = MAP.biome;
  // walls everywhere outside the map
  c.fillStyle = MAP.wall; c.fillRect(CAM.x - 60, CAM.y - 60, W + 120, H + 120);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(CAM.x - 60, CAM.y - 60, W + 120, H + 120);
  const x0 = Math.max(0, CAM.x - 6), y0 = Math.max(0, CAM.y - 6), x1 = Math.min(MAP.w, CAM.x + W + 6), y1 = Math.min(MAP.h, CAM.y + H + 6);
  if (x1 <= x0 || y1 <= y0) return;
  c.fillStyle = MAP.pattern; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const Q = PX, sm = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false;
  const qx = Math.floor(x0 / Q), qy = Math.floor(y0 / Q), qw = Math.min(MAP.macro.width - qx, Math.ceil((x1 - x0) / Q) + 1), qh = Math.min(MAP.macro.height - qy, Math.ceil((y1 - y0) / Q) + 1);
  if (qw > 0 && qh > 0) c.drawImage(MAP.macro, qx, qy, qw, qh, qx * Q, qy * Q, qw * Q, qh * Q);
  c.imageSmoothingEnabled = sm;
  // front face of the top wall + its shadow on the floor
  if (CAM.y < 60) { c.fillStyle = MAP.wall; c.fillRect(x0, -42, x1 - x0, 42); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x0, -42, x1 - x0, 3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, 0, x1 - x0, 9); }
  c.fillStyle = 'rgba(0,0,0,.3)'; if (CAM.x < 30) c.fillRect(0, y0, 6, y1 - y0);
  // water shimmer / lava glow
  c.globalCompositeOperation = 'lighter';
  for (const p of MAP.pools) { if (!inView(p.x, p.y, 260)) continue; if (B.id === 'volcano') glow(p.x, p.y, p.rx * 1.2, '#ff5a1f', 0.4 + 0.1 * Math.sin(T * 2 + p.x)); else { const k = Math.floor(T * 2 + p.x) % 3; glow(p.x - p.rx * 0.3 + k * 9, p.y - p.ry * 0.2, 9, '#ffffff', 0.35); } }
  c.globalCompositeOperation = 'source-over';
}
function drawDecor() {
  const c = ctx;
  for (const d of MAP.decor) {
    if (d.x < CAM.x - 30 || d.x > CAM.x + W + 30 || d.y < CAM.y - 30 || d.y > CAM.y + H + 30) continue;
    if (DECOR_GLOW[d.t]) { c.globalCompositeOperation = 'lighter'; const col = d.t === 'ember' ? '#ff922b' : d.t === 'star' ? '#d0bfff' : d.t === 'sparkle' ? '#ffffff' : (MAP.biome.id === 'crystal' ? '#e599f7' : '#66d9e8'); glow(d.x, d.y, 8 + 3 * Math.sin(T * 2 + d.ph), col, 0.5 + 0.3 * Math.sin(T * 3 + d.ph)); c.globalCompositeOperation = 'source-over'; continue; }
    const ds = decorSprite(d.t, d.v); if (ds) { const off = (d.t === 'grass' || d.t === 'flower') && Math.floor(T * 1.5 + d.ph) % 2 ? PX : 0; c.drawImage(ds, Math.round(d.x / PX - 4) * PX + off, Math.round(d.y / PX - 4) * PX, 27, 27); continue; }
    const sway = (d.t === 'grass' || d.t === 'grass2' || d.t === 'flower') ? Math.sin(T * 2 + d.ph) * 0.12 : 0;
    if (sway) { c.save(); c.translate(d.x, d.y + 8); c.rotate(sway); c.drawImage(artScaled(bakeDecor(d.t, d.v), 1), -20, -28, 40, 40); c.restore(); }
    else c.drawImage(artScaled(bakeDecor(d.t, d.v), 1), d.x - 20, d.y - 20, 40, 40);
  }
}
function drawObstacle(o) {
  const c = ctx, s = o.r / 40, cv = bakeObs(o.type, o.v);
  const behind = P && P.y < o.y && P.y > o.y - o.r * 3.2 && Math.abs(P.x - o.x) < o.r * 1.4;
  if (o.type === 'torch') { // brazier: animated pixel flame + warm light
    const s2 = o.r / 40, fy = o.y - 40 * 1.45 * s2 * 1.0 - 4, f = Math.floor(T * 10 + o.x) % 3;
    c.drawImage(artScaled(cv, s2 * 2.6), o.x - 110 * s2 * 2.6, o.y - 220 * 0.62 * s2 * 2.6, 220 * s2 * 2.6, 220 * s2 * 2.6);
    const ty = o.y - 40 * s2 * 2.6 * 1.45 - 6;
    c.globalCompositeOperation = 'lighter'; glow(o.x, ty, 70 + f * 4, '#f77622', 0.5); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#f77622'; c.fillRect(o.x - 9, ty - 6, 18, 9); c.fillStyle = '#feae34'; c.fillRect(o.x - 6, ty - 12 - f * 2, 12, 12); c.fillStyle = '#fee761'; c.fillRect(o.x - 3, ty - 9 - f * 3, 6, 9); c.fillStyle = '#feae34'; c.fillRect(o.x - 9 + f * 6, ty - 18 - f, 3, 3);
    return;
  }
  if (behind) c.globalAlpha = 0.5;
  const hs = obsSprite(o); if (hs) { c.drawImage(hs.cv, Math.round(o.x / PX - hs.bx) * PX, Math.round(o.y / PX - hs.by) * PX, hs.cv.width * PX, hs.cv.height * PX); c.globalAlpha = 1; const gc = OBS_GLOW[o.type]; if (gc) { c.globalCompositeOperation = 'lighter'; glow(o.x, o.y - o.r * 1.2, o.r * 1.6, gc, 0.3 + 0.1 * Math.sin(T * 2 + o.x)); c.globalCompositeOperation = 'source-over'; } return; }
  const sway = (o.type === 'tree' || o.type === 'tree2' || o.type === 'pine' || o.type === 'reed' || o.type === 'bush') ? Math.sin(T * 1.5 + o.x) * 0.025 : 0;
  if (sway) { c.save(); c.translate(o.x, o.y); c.rotate(sway); c.drawImage(artScaled(cv, s), -110 * s, -220 * 0.62 * s, 220 * s, 220 * s); c.restore(); }
  else c.drawImage(artScaled(cv, s), o.x - 110 * s, o.y - 220 * 0.62 * s, 220 * s, 220 * s);
  c.globalAlpha = 1;
  const gc = OBS_GLOW[o.type]; if (gc) { c.globalCompositeOperation = 'lighter'; glow(o.x, o.y - o.r * 1.2, o.r * 1.6, gc, 0.3 + 0.1 * Math.sin(T * 2 + o.x)); c.globalCompositeOperation = 'source-over'; }
}
function drawPickups() {
  const c = ctx;
  for (const p of pickups) {
    if (!inView(p.x, p.y, 80)) continue;
    if (p.kind === 'coin') { const w = Math.abs(Math.cos(T * 6 + p.x)) * 5 + 2, big = p.v >= 10, by = Math.abs(Math.sin(T * 5 + p.x)) * 3; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(p.x - 5, p.y + 5, 10, 3); c.fillStyle = big ? '#fee761' : '#feae34'; c.strokeStyle = '#733e39'; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, p.y - by, big ? w * 1.4 : w, big ? 8 : 6, 0, 0, TAU); c.fill(); c.stroke(); continue; }
    if (p.kind === 'heart') { if (p.t < 3 && Math.floor(T * 8) % 2) continue; drawIcon('heart', p.x, p.y + Math.sin(T * 4 + p.x) * 3, 10, '#e43b44'); continue; }
    const col = RCOL[p.it.r], by = Math.round(Math.sin(T * 3 + p.x) * 4) - p.z;
    c.fillStyle = '#3a4466'; c.fillRect(p.x - 15, p.y + 2, 30, 12); c.fillStyle = '#5a6988'; c.fillRect(p.x - 15, p.y + 2, 30, 4); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(p.x - 15, p.y + 14, 30, 4);
    c.globalCompositeOperation = 'lighter'; glow(p.x, p.y - 12 + by, 30 + p.it.r * 5, col, 0.6); c.globalCompositeOperation = 'source-over';
    if (p.it.r >= 3) for (let k = 0; k < 4; k++) { const a = T * 2 + k * TAU / 4; c.fillStyle = col; c.fillRect(p.x + Math.cos(a) * 22 - 1.5, p.y - 12 + by + Math.sin(a) * 22 - 1.5, 3, 3); }
    drawIcon(p.it.icon, p.x, p.y - 12 + by, 12, p.it.col);
  }
}
function drawZonesWarns() {
  const c = ctx;
  for (const z of zones) { if (!inView(z.x, z.y, z.r + 40)) continue; const a = Math.min(1, z.t / z.max * 2);
    if (z.type === 'fire') { c.globalCompositeOperation = 'lighter'; glow(z.x, z.y, z.r * 1.4, '#f77622', 0.7 * a); c.globalCompositeOperation = 'source-over'; if (Math.random() < 0.3) part(z.x + rand(-z.r, z.r) * 0.6, z.y, '#feae34', 1, 30, 3, 0.4); }
    else if (z.type === 'lava') { c.fillStyle = `rgba(80,10,0,${0.85 * a})`; c.beginPath(); c.arc(z.x, z.y, z.r, 0, TAU); c.fill(); c.globalCompositeOperation = 'lighter'; glow(z.x, z.y, z.r * 1.3, '#f77622', 0.9 * a); c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(254,174,52,${a})`; c.lineWidth = 3; c.beginPath(); c.arc(z.x, z.y, z.r * (0.85 + 0.05 * Math.sin(T * 8)), 0, TAU); c.stroke(); }
    else { for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(99,199,77,${0.3 * a})`; c.beginPath(); c.arc(z.x + Math.cos(T + k * 2) * z.r * 0.45, z.y + Math.sin(T * 1.3 + k * 2) * z.r * 0.35, z.r * 0.5, 0, TAU); c.fill(); } }
  }
  for (const w of warns) {
    const f = 1 - w.t / w.max, x = w.kind === 'slam' && w.src ? w.src.x : w.x, y = w.kind === 'slam' && w.src ? w.src.y : w.y;
    const col = w.kind === 'strike' ? '0,153,219' : w.kind === 'mark' ? '168,132,243' : '228,59,68';
    c.fillStyle = `rgba(${col},${0.15 + 0.25 * f})`; c.beginPath(); c.arc(x, y, w.r, 0, TAU); c.fill();
    c.strokeStyle = `rgba(${col},${Math.floor(T * 12) % 2 ? 1 : 0.5})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, w.r, 0, TAU); c.stroke();
    c.fillStyle = `rgba(${col},0.4)`; c.beginPath(); c.arc(x, y, w.r * f, 0, TAU); c.fill();
    if (w.kind === 'meteor') { const my = y - w.t * 400; c.globalCompositeOperation = 'lighter'; glow(x + w.t * 100, my, 24, '#f77622', 1); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#733e39'; c.beginPath(); c.arc(x + w.t * 100, my, 10, 0, TAU); c.fill(); }
  }
}
function drawSniperLines() {
  const c = ctx;
  for (const e of enemies) if (e.arch === 'sniper' && e.st === 1 && inView(e.x, e.y, 100)) { if (Math.floor(T * 14) % 2) continue; c.strokeStyle = 'rgba(255,0,68,.75)'; c.lineWidth = 3; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x + Math.cos(e.aimA) * 900, e.y + Math.sin(e.aimA) * 900); c.stroke(); c.setLineDash([]); }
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
    else if (it.f === 2) drawEnemySprite(it.o, scary);
    else drawPlayer();
  }
}
function drawEnemySprite(e, scary) {
  const c = ctx, dx = P ? P.x - e.x : (Math.sign(e.vx) || 1), dy = P ? P.y - e.y : 0, flash = e.flash > 0 && Math.floor(T * 30) % 2 === 0;
  c.globalCompositeOperation = 'lighter';
  if (e.boss) glow(e.x, e.y, e.r * 2.6, e.def.col, 0.35 + 0.1 * Math.sin(T * 3));
  else { if (e.elite) glow(e.x, e.y, e.r * 2.4, e.eliteCol, 0.55 + 0.2 * Math.sin(T * 8)); if (MON[e.type].feat.includes('glow')) glow(e.x, e.y, e.r * 2.6, MON[e.type].col, 0.45); }
  c.globalCompositeOperation = 'source-over';
  if (e.boss) { const d = Math.hypot(dx, dy) || 1; pxSprite(e.x, e.y, e.kind === 'wyrm' ? 640 : e.r * 4.6, () => drawBoss(e, T, dx / d, dy / d), flash); return; }
  const dd = Math.hypot(dx, dy) || 1, lxi = dx / dd > 0.4 ? 1 : dx / dd < -0.4 ? -1 : 0, lyi = dy / dd > 0.5 ? 1 : dy / dd < -0.5 ? -1 : 0, fr = Math.floor((e.t + e.ph) * 7) % 4;
  const cv = monFrame(e.type, fr, lxi, lyi, { scary: scary ? 1 : 0, elite: e.elite ? 1 : 0, small: e.small ? 1 : 0, flash: flash ? 1 : 0, burrow: e.burrow ? 1 : 0, windup: e.windup ? 1 : 0, dormant: e.dormant ? 1 : 0 });
  const shake = e.windup ? (Math.floor(T * 30) % 2 ? PX : -PX) : 0;
  const md = MON[e.type], ghost = md.arch === 'ghost' || md.shape === 'ghost';
  if (ghost) c.globalAlpha = 0.55 + 0.3 * Math.sin(e.t * 4);
  const n = cv.width, ox = Math.round(e.x / PX), oy = Math.round(e.y / PX); c.drawImage(cv, (ox - n / 2) * PX + shake, (oy - n / 2) * PX, n * PX, n * PX);
  c.globalAlpha = 1;
  const r = e.r;
  if ((e.elite || md.arch === 'tank' || md.arch === 'rich' || md.arch === 'summoner') && e.hp < e.maxHp && !e.burrow) { c.fillStyle = '#181425'; c.fillRect(e.x - r - 3, e.y - r - 18, r * 2 + 6, 9); c.fillStyle = e.elite ? e.eliteCol : '#e43b44'; c.fillRect(e.x - r, e.y - r - 15, (r * 2) * Math.max(0, e.hp / e.maxHp), 3); }
  if (e.stolen) drawIcon('bag', e.x + r * 0.9, e.y - r * 0.6, 8, '#feae34');
}
function heroScreen(x, y, scale, L, stage, moving, face) { const c = ctx, sm = c.imageSmoothingEnabled; c.save(); c.imageSmoothingEnabled = false; c.translate(x, y); c.scale(scale, scale); drawHero(0, 0, { L, stage, moving, animT: T, face, aimX: face, aimY: 0, shooting: false, accent: '#2ce8f5' }); c.restore(); c.imageSmoothingEnabled = sm; }
function pipRadius() { return (19 *(1 + G.stage * 0.05) + Math.min(6, (P.looks.big || 0) * 1.5)) * P.st.bodyScale; }
function drawPlayer() {
  const c = ctx, s = P.st;
  if (s.godAura) { const r = 72 * (G.syn.seraph ? 1.6 : 1); c.globalCompositeOperation = 'lighter'; glow(P.x, P.y, r * 1.2, '#fff3b0', 0.3 + 0.05 * Math.sin(T * 5)); c.globalCompositeOperation = 'source-over'; }
  for (const cl of clones) drawHero(cl.x, cl.y, { L: P.looks, stage: G.stage, moving: true, animT: T + cl.a, face: Math.cos(cl.a) > 0 ? -1 : 1, aimX: 1, aimY: 0, shooting: false, accent: '#63e6be', alpha: 0.6 });
  const R = pipRadius();
  // dust puffs while running
  if (P.moving && Math.random() < 0.25) part(P.x + rand(-6, 6), P.y + R, '#c0cbdc', 1, 25, 4, 0.35);
  if (!(P.inv > 0 && P.dash <= 0 && Math.floor(T * 14) % 2)) {
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(P.x, P.y + R * 1.15, R * 0.95, R * 0.32, 0, 0, TAU); c.fill();
    c.strokeStyle = '#63c74d'; c.lineWidth = 3; c.beginPath(); c.ellipse(P.x, P.y + R * 1.15, R * 1.05, R * 0.38, 0, 0, TAU); c.stroke();
    const AU = [['aura_fire', '#f77622'], ['aura_ice', '#2ce8f5'], ['aura_poison', '#63c74d'], ['aura_elec', '#fee761'], ['aura_dark', '#7a48c8'], ['aura_holy', '#fff3b0']]; let ai = 0;
    c.globalCompositeOperation = 'lighter'; for (const [k, col] of AU) if (P.looks[k]) { glow(P.x, P.y, R * (2.4 + 0.3 * ai) + Math.sin(T * 4 + ai) * 3, col, 0.5); ai++; } if (P.looks.halo || G.stage >= 5) glow(P.x, P.y - R * 2, R * 1.2, '#fee761', 0.4); c.globalCompositeOperation = 'source-over';
    drawHero(P.x, P.y, { L: P.looks, stage: G.stage, moving: P.moving, animT: P.animT, face: P.face, aimX: P.aimX, aimY: P.aimY, shooting: P.shooting, recoil: P.recoil, accent: P.tearCol, flash: P.inv > 1.2 * P.st.invMult });
  }
  if (P.shield > 0) { c.strokeStyle = Math.floor(T * 4) % 2 ? '#2ce8f5' : '#0099db'; c.lineWidth = 3; c.beginPath(); c.arc(P.x, P.y, R * 1.6, 0, TAU); c.stroke(); }
  if (P.rage > 0) { c.strokeStyle = '#ff0044'; c.lineWidth = 3; c.beginPath(); c.arc(P.x, P.y, R * 1.8 + Math.sin(T * 20) * 3, 0, TAU); c.stroke(); }
}
function drawProjectiles() {
  const c = ctx;
  c.globalCompositeOperation = 'lighter';
  for (const b of tears) if (inView(b.x, b.y, 30)) glow(b.x, b.y, b.r * 3, b.col, 0.55);
  for (const b of ebul) if (inView(b.x, b.y, 30)) glow(b.x, b.y, b.r * 3.2, b.col, 0.75);
  c.globalCompositeOperation = 'source-over';
  for (const b of tears) { if (!inView(b.x, b.y, 20)) continue; const r = Math.max(4, b.r); c.fillStyle = '#181425'; c.beginPath(); c.arc(b.x, b.y, r + 2.5, 0, TAU); c.fill(); c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(b.x - r * 0.5 - 1, b.y - r * 0.5 - 1, 3, 3); }
  // enemy bullets: bright colored ring with a white core (easy to read in a bullet hell)
  for (const b of ebul) { if (!inView(b.x, b.y, 20)) continue; const r = Math.max(5, b.r + 1.5); c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, r + 3, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(b.x, b.y, r - 1, 0, TAU); c.fill(); c.fillStyle = shade(b.col, 0.5); c.beginPath(); c.arc(b.x, b.y, Math.max(1.5, r - 4), 0, TAU); c.fill(); }
  for (const o of G.orbs || []) { if (o.kind === 'moon') { c.globalCompositeOperation = 'lighter'; glow(o.x, o.y, 22, '#c0cbdc', 0.4); c.globalCompositeOperation = 'source-over'; drawIcon('moon', o.x, o.y, 10, '#c0cbdc'); } else { c.fillStyle = '#a884f3'; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fill(); c.stroke(); } }
  for (const b of beeAllies) { c.fillStyle = '#feae34'; c.strokeStyle = '#181425'; c.lineWidth = 3; c.beginPath(); c.ellipse(b.x, b.y, 7, 6, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#181425'; c.fillRect(b.x - 1.5, b.y - 6, 3, 12); c.fillStyle = '#ffffff'; c.fillRect(b.x - 4, b.y - 11 + (Math.floor(T * 30) % 2) * 2, 8, 3); }
  for (const b of bombs) { c.fillStyle = '#262b44'; c.strokeStyle = '#181425'; c.lineWidth = 3; const pul = Math.floor(T * (b.t < 0.4 ? 20 : 8)) % 2; c.beginPath(); c.arc(b.x, b.y, 13 + pul * 2, 0, TAU); c.fill(); c.stroke(); c.globalCompositeOperation = 'lighter'; glow(b.x + 8, b.y - 12, 10, pul ? '#fee761' : '#ff0044', 1); c.globalCompositeOperation = 'source-over'; c.strokeStyle = pul ? 'rgba(228,59,68,.8)' : 'rgba(228,59,68,.35)'; c.beginPath(); c.arc(b.x, b.y, 125, 0, TAU); c.stroke(); }
  for (const m of meteors) { const f = 1 - m.t / m.max; c.fillStyle = `rgba(0,0,0,${0.2 + 0.3 * f})`; c.beginPath(); c.ellipse(m.x, m.y, 30 * f + 6, 12 * f + 3, 0, 0, TAU); c.fill(); const my = m.y - m.t * 500; c.globalCompositeOperation = 'lighter'; glow(m.x + m.t * 120, my, 24, '#f77622', 1); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#733e39'; c.beginPath(); c.arc(m.x + m.t * 120, my, 9, 0, TAU); c.fill(); }
}
function drawFx() {
  const c = ctx;
  for (const f of fx) {
    const a = f.t / f.max, step = Math.ceil(a * 4) / 4;
    if (f.type === 'boom') { c.globalCompositeOperation = 'lighter'; glow(f.x, f.y, f.r * 1.3, f.col || '#f77622', step * 0.9); c.globalCompositeOperation = 'source-over'; c.strokeStyle = f.col || '#fee761'; c.globalAlpha = step; c.lineWidth = 6; c.beginPath(); c.arc(f.x, f.y, f.r * (1.1 - step * 0.6), 0, TAU); c.stroke(); c.globalAlpha = 1; }
    else if (f.type === 'beam') { c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,0,68,${step})`; c.lineWidth = f.w * 2 * step + 3; c.lineCap = 'butt'; c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(255,210,225,${step})`; c.lineWidth = f.w * 0.5 * step + 3; c.stroke(); }
    else if (f.type === 'zap') { c.strokeStyle = '#fee761'; c.lineWidth = 4; c.beginPath(); c.moveTo(f.pts[0], f.pts[1]); for (let k = 2; k < f.pts.length; k += 2) { const mx = (f.pts[k - 2] + f.pts[k]) / 2 + rand(-9, 9), my = (f.pts[k - 1] + f.pts[k + 1]) / 2 + rand(-9, 9); c.lineTo(mx, my); c.lineTo(f.pts[k], f.pts[k + 1]); } c.stroke(); }
    else if (f.type === 'bolt') { c.strokeStyle = '#b7f3ff'; c.lineWidth = 6; c.beginPath(); let x = f.x, y = f.y - 500; c.moveTo(x, y); while (y < f.y) { y += 40; x = f.x + rand(-18, 18); c.lineTo(x, Math.min(y, f.y)); } c.stroke(); c.globalCompositeOperation = 'lighter'; glow(f.x, f.y, 70, '#2ce8f5', a); c.globalCompositeOperation = 'source-over'; }
  }
  for (const p of parts) { if (!inView(p.x, p.y, 10)) continue; if (p.life / p.max < 0.25 && Math.floor(T * 30) % 2) continue; const s = Math.max(PX, Math.round(p.s / PX) * PX) * (p.life / p.max > 0.5 ? 1 : 0.67); c.fillStyle = p.col; c.fillRect(p.x - s / 2, p.y - s / 2, s, s); }
}
function drawKey() {
  const k = MAP.key; if (k.taken) return; const dd = dist(k, P), a = clamp(1 - (dd - 90) / 140, 0, 1);
  if (a <= 0.05) return; if (a < 0.6 && Math.floor(T * 3) % 2) return;
  ctx.globalCompositeOperation = 'lighter'; glow(k.x, k.y, 22, '#d6b8ff', a); ctx.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.translate(k.x, k.y + Math.round(Math.sin(T * 3) * 3)); ctx.rotate(-0.6); drawIcon('key', 0, 0, 10, '#d6b8ff'); ctx.restore();
}
function worldScene() {
  const c = ctx;
  drawGround(); drawDecor(); drawZonesWarns();
  drawAltar(MAP.altar, T, G.phase); drawKey();
  for (const s of spawns) { const big = s.type === 'boss', r = (big ? 50 : 15) * (1 + 0.2 * Math.sin(T * 15)); c.strokeStyle = big ? '#ff0044' : '#a884f3'; c.lineWidth = 3; c.beginPath(); c.arc(s.x, s.y, r, 0, TAU); c.stroke(); c.globalCompositeOperation = 'lighter'; glow(s.x, s.y, r * 1.5, big ? '#ff0044' : '#7a48c8', 0.6); c.globalCompositeOperation = 'source-over'; }
  drawPickups(); drawSniperLines(); drawEntities(); drawProjectiles(); drawFx();
  const s = P.st; if (s.dowsing && !MAP.key.taken) { const dd = dist(MAP.key, P); if (dd < 500 + 450 * s.dowsing && Math.floor(T * 3) % 3) { const a = Math.atan2(MAP.key.y - P.y, MAP.key.x - P.x); c.save(); c.translate(P.x + Math.cos(a) * 48, P.y + Math.sin(a) * 48); c.rotate(a); c.fillStyle = '#d6b8ff'; poly(c, [12, 0, -6, -8, -3, 0, -6, 8]); c.fill(); c.restore(); } }
}
function worldOverlay() {
  const c = ctx;
  c.globalCompositeOperation = 'lighter'; drawAmb(MAP.biome.part, G.corrupt > 0.3); c.globalCompositeOperation = 'source-over';
  c.fillStyle = MAP.biome.tint; c.fillRect(-10, -10, W + 20, H + 20);
  if (G.corrupt > 0) { c.fillStyle = `rgba(120,0,15,${0.22 * G.corrupt})`; c.fillRect(-10, -10, W + 20, H + 20); const g = c.createRadialGradient(W / 2, H / 2, 150, W / 2, H / 2, Math.max(W, H) * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(90,0,0,${0.55 * G.corrupt})`); c.fillStyle = g; c.fillRect(-10, -10, W + 20, H + 20); }
  if (G.special === 'bloodmoon') { c.fillStyle = 'rgba(150,0,20,.12)'; c.fillRect(-10, -10, W + 20, H + 20); }
  if (G.special === 'darkness') drawDarkness();
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(-10, -10, W + 20, H + 20);
  if (P.lives === 1 && P.shield === 0 && Math.floor(T * 3) % 2) { c.fillStyle = 'rgba(255,0,40,.08)'; c.fillRect(-10, -10, W + 20, H + 20); }
  if (G.hurtFlash > 0) { c.fillStyle = `rgba(255,0,40,${G.hurtFlash})`; c.fillRect(-10, -10, W + 20, H + 20); }
  if (G.freeze > 0) { c.fillStyle = 'rgba(140,200,255,.16)'; c.fillRect(-10, -10, W + 20, H + 20); }
}
// text and labels stay crisp: drawn on the full-resolution screen after the pixel buffer
function drawWorldLabels() {
  const c = ctx; c.save(); c.translate(-CAM.x, -CAM.y);
  for (const p of pickups) {
    if (p.kind !== 'item' || d2(p, P) > 100 * 100) continue;
    const col = RCOL[p.it.r], lines = wrapText(iDesc(p.it), 230, 11), w = 252, h = 32 + lines.length * 14, bx = p.x - w / 2, by = p.y - 52 - h;
    panel(bx, by, w, h, 'rgba(24,20,37,.94)', col);
    const n = P.items[p.it.id] || 0;
    txt(iName(p.it) + (p.it.active ? ' [E]' : '') + (n ? '  x' + n + '→x' + (n + 1) : ''), p.x, by + 13, 13, col, 'center', false);
    lines.forEach((l, i) => txt(l, p.x, by + 30 + i * 14, 11, '#c0cbdc', 'center', false));
  }
  for (const t of texts) { if (t.life < 0.25 && Math.floor(T * 20) % 2) continue; if (/^[0-9]+$/.test(t.s)) pxNum(t.s, Math.round(t.x), Math.round(t.y), t.size >= 15 ? 3 : 2, t.col, 'center'); else txt(t.s, Math.round(t.x), Math.round(t.y), t.size + 2, t.col); }
  c.restore();
}
function renderWorld() {
  let sx = 0, sy = 0; if (G.shake > 0 && G.state === 'play') { sx = rand(-G.shake, G.shake) * 0.5; sy = rand(-G.shake, G.shake) * 0.5; }
  renderPixelWorld(CAM.x + sx, CAM.y + sy, worldScene, worldOverlay);
  drawWorldLabels();
}
let darkCv = null, darkCtx = null;
function drawDarkness() {
  if (!darkCv || darkCv.width !== Math.ceil(W) || darkCv.height !== H) { darkCv = mkCanvas(W, H); darkCtx = darkCv.getContext('2d'); }
  const d = darkCtx; d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, darkCv.width, H); d.fillStyle = 'rgba(3,2,8,0.95)'; d.fillRect(0, 0, darkCv.width, H);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r) => { const g = d.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(x, y, r, 0, TAU); d.fill(); };
  hole(P.x - CAM.x, P.y - CAM.y, 230 + Math.sin(T * 3) * 6);
  for (const b of tears) hole(b.x - CAM.x, b.y - CAM.y, 40);
  for (const ch of MAP.chests) if (!ch.opened && ch.r >= 2 && inView(ch.x, ch.y, 50)) hole(ch.x - CAM.x, ch.y - CAM.y, 70);
  hole(MAP.altar.x - CAM.x, MAP.altar.y - CAM.y, 140);
  ctx.drawImage(darkCv, 0, 0);
  ctx.globalCompositeOperation = 'lighter'; for (const e of enemies) if (inView(e.x, e.y, 20) && !e.burrow) { glow(e.x - e.r * 0.35 - CAM.x, e.y - e.r * 0.12 - CAM.y, 6, '#ff0044', 0.9); glow(e.x + e.r * 0.35 - CAM.x, e.y - e.r * 0.12 - CAM.y, 6, '#ff0044', 0.9); } ctx.globalCompositeOperation = 'source-over';
}

/* ---------- pixel UI kit ---------- */
function woodPanel(x, y, w, h) {
  const c = ctx; c.fillStyle = '#181425'; c.fillRect(x - 3, y - 3, w + 6, h + 6);
  c.fillStyle = '#8a5a2b'; c.fillRect(x, y, w, h); c.fillStyle = '#c28569'; c.fillRect(x, y, w, 4); c.fillRect(x, y, 4, h);
  c.fillStyle = '#733e39'; c.fillRect(x, y + h - 5, w, 5); c.fillRect(x + w - 4, y, 4, h);
  c.fillStyle = '#e4a672'; c.fillRect(x + 6, y + 6, w - 12, h - 12); c.fillStyle = '#b86f50'; c.fillRect(x + 6, y + h - 9, w - 12, 3);
}
function panel(x, y, w, h, col = 'rgba(24,20,37,.86)', border = '#3a4466') {
  const c = ctx; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  c.fillStyle = '#181425'; c.fillRect(x - 3, y - 3, w + 6, h + 6);
  c.fillStyle = border; c.fillRect(x, y, w, h);
  c.fillStyle = col; c.fillRect(x + 3, y + 3, w - 6, h - 6);
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 3, y + 3, w - 6, 3);
}
function drawHUD() {
  const c = ctx;
  // lives (hearts), shields and gold, as before
  const hw = Math.max(200, 26 + Math.min(10, P.maxLives) * 21 + P.shieldMax * 19);
  panel(10, 10, hw, 72);
  for (let i = 0; i < P.maxLives; i++) { const x = 28 + (i % 10) * 21, y = 27 + Math.floor(i / 10) * 16; uiIcon('heart', x, y, 9, i < P.lives ? '#e43b44' : '#3a4466'); }
  const sx = 28 + Math.min(10, P.maxLives) * 21; for (let i = 0; i < P.shieldMax; i++) uiIcon('shield', sx + i * 19, 27, 8, i < P.shield ? '#2ce8f5' : '#3a4466');
  uiIcon('coin', 28, 52, 8, '#feae34'); pxNum(String(G.gold), 42, 52, 3, '#fee761', 'left');
  if (G.hasKey) uiIcon('key', hw - 8, 52, 8, '#d6b8ff');
  txt(stageName(G.stage) + ' • ' + P.itemCount + tr(' objets', ' items'), 20, 72, 11, '#9be37a', 'left');
  // pause button, top right
  const pbx = W - 66;
  BTN.push({ x: pbx, y: 10, w: 54, h: 52, fn: () => { G.state = 'pause'; } }); woodPanel(pbx, 10, 54, 52); c.fillStyle = '#ead4aa'; c.fillRect(pbx + 17, 22, 7, 28); c.fillRect(pbx + 30, 22, 7, 28); c.fillStyle = '#733e39'; c.fillRect(pbx + 17, 47, 7, 3); c.fillRect(pbx + 30, 47, 7, 3);
  const B = MAP.biome, dl = diffLabel();
  panel(W / 2 - 150, 10, 300, 60);
  txt('ROUND ' + G.round + ' • ' + biomeName(B), W / 2, 25, 16, '#ffffff');
  const D = diff(); c.fillStyle = '#181425'; c.fillRect(W / 2 - 130, 37, 190, 10); c.fillStyle = dl[2]; c.fillRect(W / 2 - 128, 39, Math.round(186 * Math.min(1, (D - 1) / 13)), 6);
  txt(LANG === 'en' ? EN.diff[DIFF_LABELS.indexOf(dl)] : dl[1], W / 2 - 35, 42, 10, '#fff'); txt(fmtTime(G.time), W / 2 + 102, 42, 14, '#c0cbdc');
  const obj = G.phase === 'explore' ? tr('Trouve l\'autel ☠ et active-le [F]', 'Find the altar ☠ and activate it [F]') : G.phase === 'boss' ? tr('Tue le boss!', 'Kill the boss!') : tr('Entre dans le portail [F]', 'Enter the portal [F]');
  txt(obj, W / 2, 59, 11, G.phase === 'boss' ? '#ff0044' : G.phase === 'cleared' ? '#2ce8f5' : '#d6b8ff');
  if (G.special) { const S = SPECIALS.find(s => s.id === G.special); txt('★ ' + specName(S) + ' ★', W / 2, 84, 14, S.col); }
  drawMinimap();
  const bx = 16, by = H - 66, bs = 48;
  if (P.active) {
    panel(bx - 4, by - 4, 210, bs + 8);
    c.fillStyle = '#181425'; c.fillRect(bx + 2, by + 2, bs - 4, bs - 4);
    uiIcon(P.active.icon, bx + bs / 2, by + bs / 2, 16, P.active.col); if (P.activeCd > 0) { c.fillStyle = 'rgba(24,20,37,.75)'; const f = P.activeCd / P.activeMax; c.fillRect(bx + 2, by + 2, bs - 4, Math.round((bs - 4) * f)); } else if (Math.floor(T * 2) % 2) { c.strokeStyle = '#fee761'; c.lineWidth = 3; c.strokeRect(bx + 2, by + 2, bs - 4, bs - 4); } txt('E', bx + bs - 7, by + bs - 8, 13, '#fee761'); txt(iName(P.active), bx + bs + 10, by + 15, 13, RCOL[P.active.r], 'left'); txt(P.activeCd > 0 ? Math.ceil(P.activeCd) + 's' : tr('PRÊT! [E]', 'READY! [E]'), bx + bs + 10, by + 33, 12, P.activeCd > 0 ? '#8b9bb4' : '#fee761', 'left');
  }
  let x = 248, shown = 0; const y = H - 24;
  for (const id of P.order) { if (x > W - 60) { txt('+' + (P.order.length - shown), x, y, 13, '#fff', 'left'); break; } const it = IT[id]; c.fillStyle = '#181425'; c.fillRect(x - 13, y - 14, 26, 28); c.fillStyle = RCOL[it.r]; c.fillRect(x - 11, y + 10, 22, 2); uiIcon(it.icon, x, y - 1, 9, it.col); if (P.items[id] > 1) txt('x' + P.items[id], x + 13, y + 9, 10, '#fff', 'right'); x += 30; shown++; }
  const ni = nearestInteract();
  if (ni) {
    let label, col = '#fff';
    if (ni.kind === 'altar') { label = G.phase === 'explore' ? tr('[F] Activer l\'autel du boss', '[F] Activate the boss altar') : tr('[F] Entrer dans le portail', '[F] Enter the portal'); col = G.phase === 'explore' ? '#ff0044' : '#2ce8f5'; }
    else { const ch = ni.ch, cost = chestCost(ch), name = ch.kind === 'barrel' ? tr('Baril d\'objet actif', 'Active item barrel') : ch.kind === 'shrine' ? tr('Autel de la chance (42%)', 'Shrine of chance (42%)') : tr('Coffre ', '') + rarName(ch.r).toLowerCase() + tr('', ' chest'); label = '[F] ' + name + '  —  ' + cost + tr(' or', ' gold'); col = G.gold >= cost ? (ch.kind === 'chest' ? RCOL[ch.r] : '#fee761') : '#e43b44'; }
    ctx.font = `bold 15px ${FONT}`; const w = ctx.measureText(label).width + 34; panel(W / 2 - w / 2, H - 124, w, 32, 'rgba(24,20,37,.94)', col); txt(label, W / 2, H - 108, 15, col);
  }
  const bl = G.bosses.filter(b => !b.dead); bl.forEach((b, i) => { const w = 440, x0 = W / 2 - w / 2, y0 = 98 + i * 30 + (G.special ? 10 : 0); panel(x0 - 3, y0 - 3, w + 6, 20, '#181425', '#a22633'); c.fillStyle = '#3e2731'; c.fillRect(x0, y0, w, 14); c.fillStyle = '#e43b44'; c.fillRect(x0, y0, Math.round(w * Math.max(0, b.hp / b.maxHp)), 14); c.fillStyle = '#f6757a'; c.fillRect(x0, y0, Math.round(w * Math.max(0, b.hp / b.maxHp)), 4); txt(bossName(b.def), W / 2, y0 + 7, 12, '#fff'); });
  if (G.bn) { const n = G.bn, y0 = 128 + bl.length * 30, w = Math.max(330, n.desc.length * 7.6 + 40), slide = Math.min(1, (3 - n.t) * 5); if (n.t > 0.25 || Math.floor(T * 20) % 2) { panel(W / 2 - w / 2, y0 - (1 - slide) * 20, w, 66, 'rgba(24,20,37,.95)', n.col); txt(n.title, W / 2, y0 + 17 - (1 - slide) * 20, 19, n.col); txt(n.sub, W / 2, y0 + 35 - (1 - slide) * 20, 11, '#8b9bb4'); txt(n.desc, W / 2, y0 + 52 - (1 - slide) * 20, 13, '#ffffff'); } }
  if (G.msg) { const m = G.msg, sc = 1 + Math.max(0, m.t - 2.3) * 1.5; if (m.t > 0.4 || Math.floor(T * 16) % 2) { txt(m.s, W / 2, H / 2 - 70, Math.round(44 * sc), m.col); if (m.sub) txt(m.sub, W / 2, H / 2 - 34, 17, '#ead4aa'); } }
}
function drawMinimap() {
  const c = ctx, mw = 180, mh = 132, mx = W - mw - 14, my = 76, sx = mw / MAP.w, sy = mh / MAP.h;
  panel(mx - 4, my - 4, mw + 8, mh + 8);
  c.save(); c.beginPath(); c.rect(mx, my, mw, mh); c.clip(); c.imageSmoothingEnabled = false; c.drawImage(MAP.mini, mx, my); c.imageSmoothingEnabled = true;
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.strokeRect(Math.round(mx + CAM.x * sx) + 0.5, Math.round(my + CAM.y * sy) + 0.5, Math.round(W * sx), Math.round(H * sy));
  for (const ch of MAP.chests) { if (!ch.seen) continue; c.fillStyle = ch.opened ? '#3a4466' : ch.kind === 'barrel' ? '#f77622' : ch.kind === 'shrine' ? '#fee761' : RCOL[ch.r]; c.fillRect(Math.round(mx + ch.x * sx) - 2, Math.round(my + ch.y * sy) - 2, 4, 4); }
  const A = MAP.altar, ac2 = G.phase === 'cleared' ? '#2ce8f5' : G.phase === 'boss' ? '#ff0044' : '#d6b8ff';
  if (Math.floor(T * 3) % 3) { c.fillStyle = '#181425'; c.fillRect(Math.round(mx + A.x * sx) - 4, Math.round(my + A.y * sy) - 4, 8, 8); c.fillStyle = ac2; c.fillRect(Math.round(mx + A.x * sx) - 3, Math.round(my + A.y * sy) - 3, 6, 6); }
  for (const b of G.bosses) if (!b.dead) { c.fillStyle = '#ff0044'; c.fillRect(Math.round(mx + b.x * sx) - 3, Math.round(my + b.y * sy) - 3, 6, 6); }
  for (const e of enemies) if (e.arch === 'thief' || e.arch === 'rich') { c.fillStyle = '#fee761'; c.fillRect(Math.round(mx + e.x * sx) - 1, Math.round(my + e.y * sy) - 1, 3, 3); }
  c.fillStyle = '#181425'; c.fillRect(Math.round(mx + P.x * sx) - 3, Math.round(my + P.y * sy) - 3, 6, 6); c.fillStyle = '#ffffff'; c.fillRect(Math.round(mx + P.x * sx) - 2, Math.round(my + P.y * sy) - 2, 4, 4);
  c.restore();
  txt('☠', mx + A.x * sx, my + A.y * sy - 11, 12, ac2);
}

/* ---------- buttons ---------- */
function button(label, x, y, w, h, fn, col = '#63c74d', size, sel) {
  const hov = sel || (mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h); BTN.push({ x, y, w, h, fn });
  const c = ctx, oy = hov ? 2 : 0; x = Math.round(x); y = Math.round(y);
  c.fillStyle = '#181425'; c.fillRect(x - 3, y - 3 + oy, w + 6, h + 6);
  c.fillStyle = hov ? col : '#262b44'; c.fillRect(x, y + oy, w, h);
  c.fillStyle = hov ? shade(col, 0.35) : '#3a4466'; c.fillRect(x, y + oy, w, 4);
  c.fillStyle = hov ? shade(col, -0.35) : col; c.fillRect(x, y + h - 5 + oy, w, 5);
  c.fillStyle = col; c.fillRect(x, y + oy, 3, h); c.fillRect(x + w - 3, y + oy, 3, h);
  txt(label, x + w / 2, y + h / 2 + oy, size || Math.round(h * 0.38), hov ? '#181425' : '#fff', 'center', !hov);
}
function drawMute() { const s = 34, x = W - s - 14, y = H - s - 14; BTN.push({ x, y, w: s, h: s, fn: toggleMute }); panel(x, y, s, s); uiIcon('bell', x + s / 2, y + s / 2, 9, muted ? '#5a6988' : '#fee761'); if (muted) { ctx.fillStyle = '#e43b44'; for (let k = 0; k < 6; k++) ctx.fillRect(x + 8 + k * 3, y + 8 + k * 3, 3, 3); } }

/* ---------- menu (animated: a little battle plays behind the title) ---------- */
function randomLooks() { const L = {}; const pool = ITEMS.filter(i => i.look.length); for (let k = 0; k < 7; k++) for (const l of pick(pool).look) L[l] = (L[l] || 0) + 1; return L; }
function menuInit() {
  const B = pick(BIOMES); genMap(B, null); for (const m of B.mon) bakeMonster(m); initAmb();
  MENU.camX0 = 300; MENU.camY0 = MAP.h / 2 - H / 2; MENU.mons = []; MENU.shots = []; MENU.t = 0; MENU.timer = 0; MENU.sel = MENU.sel || 0;
  MENU.hero = { x: 0, y: 0, px: 0, cd: 0, face: 1, animT: 0, L: randomLooks(), stage: 2 };
  MENU.floaters = []; for (let k = 0; k < 16; k++) MENU.floaters.push({ it: pick(ITEMS), x: rand(0, 1), y: rand(0, 1), sp: rand(0.02, 0.05), ph: rand(0, TAU) });
  parts = []; fx = []; texts = []; P = null;
}
function menuSpawnMon() {
  const B = MAP.biome, type = pick(B.mon), d = MON[type], side = Math.random() < 0.5 ? -1 : 1;
  return { type, arch: d.arch, x: CAM.x + (side < 0 ? -40 : W + 40), y: CAM.y + H * rand(0.8, 0.96), r: d.r, t: rand(0, 5), ph: rand(0, TAU), hp: 3, maxHp: 3, flash: 0, vx: -side * rand(35, 60), elite: Math.random() < 0.15, eliteCol: pick(ELITE_COLS) };
}
function updMenu(dt) {
  MENU.t += dt;
  CAM.x = MENU.camX0 + (MAP.w - W - 600) * (0.5 - 0.5 * Math.cos(MENU.t * 0.025)); CAM.y = MENU.camY0 + Math.sin(MENU.t * 0.12) * 60;
  const h = MENU.hero, nx = CAM.x + W * (0.5 + 0.3 * Math.sin(MENU.t * 0.4)); h.face = nx >= h.x ? 1 : -1; h.moving = Math.abs(nx - h.x) > 0.5; h.x = nx; h.y = CAM.y + H * 0.88; h.animT += dt;
  while (MENU.mons.length < 7) MENU.mons.push(menuSpawnMon());
  for (const m of MENU.mons) { m.t += dt; m.flash -= dt; const toward = Math.sign(h.x - m.x) || 1; m.vx = lerp(m.vx, toward * Math.abs(m.vx), dt * 0.5); m.x += m.vx * dt; m.y += Math.sin(m.t * 2 + m.ph) * 8 * dt; }
  MENU.mons = MENU.mons.filter(m => m.hp > 0 && m.x > CAM.x - 120 && m.x < CAM.x + W + 120);
  h.cd -= dt; let tgt = null, bd = 520 * 520; for (const m of MENU.mons) { const dd = (m.x - h.x) ** 2 + (m.y - h.y) ** 2; if (dd < bd) { bd = dd; tgt = m; } }
  h.aimX = tgt ? tgt.x - h.x : h.face; h.aimY = tgt ? tgt.y - (h.y - 10) : 0; const al = Math.hypot(h.aimX, h.aimY) || 1; h.aimX /= al; h.aimY /= al; h.shooting = !!tgt;
  if (tgt && h.cd <= 0) { h.cd = 0.3; h.recoil = 6; MENU.shots.push({ x: h.x + h.aimX * 20, y: h.y - 10 + h.aimY * 20, vx: h.aimX * 520, vy: h.aimY * 520, life: 1.1 }); }
  h.recoil = Math.max(0, (h.recoil || 0) - dt * 60);
  for (const b of MENU.shots) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; for (const m of MENU.mons) if (m.hp > 0 && (m.x - b.x) ** 2 + (m.y - b.y) ** 2 < (m.r + 6) ** 2) { b.life = 0; m.hp--; m.flash = 0.12; part(b.x, b.y, '#9be37a', 4, 80, 4, 0.3); if (m.hp <= 0) { part(m.x, m.y, MON[m.type].col, 14, 170, 5, 0.6); part(m.x, m.y, '#fee761', 6, 120, 4, 0.6); } break; } }
  MENU.shots = MENU.shots.filter(b => b.life > 0);
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-4 * dt); q.vy *= Math.exp(-4 * dt); }
  updAmb(dt, 0, 0, MAP.biome.part);
}
function drawMenuScene(dt) {
  if (!MAP || !MENU.hero) menuInit();
  updMenu(dt);
  const h = MENU.hero;
  renderPixelWorld(CAM.x, CAM.y, () => {
    drawGround(); drawDecor();
    const list = []; for (const o of MAP.obs) if (inView(o.x, o.y, o.r * 3)) list.push({ y: o.y, o }); for (const m of MENU.mons) list.push({ y: m.y, m }); list.push({ y: h.y, hero: 1 });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      if (it.o) drawObstacle(it.o);
      else if (it.m) drawEnemySprite(it.m, false);
      else { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 22, 20, 7, 0, 0, TAU); ctx.fill(); drawHero(h.x, h.y, { L: h.L, stage: h.stage, moving: h.moving, animT: h.animT, face: h.face, aimX: h.aimX, aimY: h.aimY, shooting: h.shooting, recoil: h.recoil, accent: '#9be37a' }); }
    }
    ctx.globalCompositeOperation = 'lighter'; for (const b of MENU.shots) glow(b.x, b.y, 16, '#9be37a', 0.6); ctx.globalCompositeOperation = 'source-over';
    for (const b of MENU.shots) { ctx.fillStyle = '#181425'; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#9be37a'; ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, TAU); ctx.fill(); }
    for (const q of parts) { const sz = Math.max(PX, Math.round(q.s / PX) * PX); ctx.fillStyle = q.col; ctx.fillRect(q.x - sz / 2, q.y - sz / 2, sz, sz); }
  }, () => { ctx.globalCompositeOperation = 'lighter'; drawAmb(MAP.biome.part); ctx.globalCompositeOperation = 'source-over'; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(24,20,37,.65)'); g.addColorStop(0.55, 'rgba(24,20,37,.25)'); g.addColorStop(1, 'rgba(24,20,37,.1)'); ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20); });
}
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), easeBack = t => { t = clamp(t, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function menuActions() { return [[tr('▶  COMMENCER', '▶  START'), newGame, '#63c74d'], [tr('?  COMMENT JOUER', '?  HOW TO PLAY'), () => { G.state = 'howto'; }, '#0099db']]; }
function drawMenu(dt) {
  drawMenuScene(dt);
  const c = ctx, t = MENU.t, cx = W / 2;
  // floating item icons
  for (const f of MENU.floaters) { f.y -= f.sp * dt; if (f.y < -0.1) { f.y = 1.1; f.x = rand(0, 1); f.it = pick(ITEMS); } c.globalAlpha = 0.35; uiIcon(f.it.icon, f.x * W + Math.sin(T + f.ph) * 12, f.y * H, 9, f.it.col); } c.globalAlpha = 1;
  // title: letters drop in then bounce, subtitle waves
  const title = 'PIP', tsz = 124; c.font = `bold ${tsz}px ${FONT}`; const tw = c.measureText(title).width; let lx = cx - tw / 2;
  for (let i = 0; i < title.length; i++) { const ch = title[i], w = c.measureText(ch).width, k = easeBack((t - i * 0.12) / 0.6), y = lerp(-120, 108, k) + Math.round(Math.sin(T * 3 + i * 0.9) * 3) * 2; txt(ch, lx + w / 2 + 4, y + 6, tsz, '#265c42', 'center', false); txt(ch, lx + w / 2, y, tsz, i === 1 ? '#fee761' : '#9be37a'); lx += w; }
  const sub = 'ENDLESS BLOOM', ssz = 38; c.font = `bold ${ssz}px ${FONT}`; const sw = c.measureText(sub).width; let sx = cx - sw / 2; const sa = easeOut((t - 0.5) / 0.5);
  c.globalAlpha = sa; for (let i = 0; i < sub.length; i++) { const ch = sub[i], w = c.measureText(ch).width; txt(ch, sx + w / 2, 186 + Math.round(Math.sin(T * 4 - i * 0.5) * 2) * 2, ssz, `hsl(${(330 + Math.sin(T + i * 0.3) * 20) | 0},90%,78%)`); sx += w; } c.globalAlpha = 1;
  txt(tr('Roguelike • Bullet hell • Survie infinie', 'Roguelike • Bullet hell • Endless survival'), cx, 222, 15, '#ead4aa');
  // buttons slide in from the right; keyboard selection pulses
  menuActions().forEach(([label, fn, col], i) => { const k = easeOut((t - 0.4 - i * 0.15) / 0.45), x = cx - 150 + (1 - k) * (W * 0.6), y = 262 + i * 80, hov = mouse.x > x && mouse.x < x + 300 && mouse.y > y && mouse.y < y + 60; if (hov) MENU.sel = i; const sel = MENU.sel === i, pulse = sel ? Math.round(Math.sin(T * 6) * 2) : 0;
    button(label, x - pulse, y - pulse, 300 + pulse * 2, 60 + pulse * 2, fn, col, 22, sel); if (sel) txt('▶', x - 28 + Math.round(Math.sin(T * 8) * 3), y + 30, 24, col); });
  txt(tr('↑↓ pour choisir • ENTRÉE pour valider', '↑↓ to choose • ENTER to confirm'), cx, 432, 12, '#c0cbdc');
  // language toggle
  const lg = [['FR', 'fr'], ['EN', 'en']]; lg.forEach(([lbl, code], i) => { const x = 16 + i * 62, y = 16, on = LANG === code; BTN.push({ x, y, w: 56, h: 36, fn: () => setLang(code) }); panel(x, y, 56, 36, on ? '#3e8948' : 'rgba(24,20,37,.85)', on ? '#9be37a' : '#3a4466'); txt(lbl, x + 28, y + 18, 17, on ? '#ffffff' : '#8b9bb4'); });
  txt(tr('Langue [L]', 'Language [L]'), 16, 68, 11, '#c0cbdc', 'left');
  // best score
  const bk = easeOut((t - 0.9) / 0.5); c.globalAlpha = bk; panel(cx - 200, 460 + (1 - bk) * 40, 400, 70);
  txt(tr('MEILLEUR SCORE', 'BEST SCORE'), cx, 480 + (1 - bk) * 40, 13, '#8b9bb4'); pxNum(String(BEST.score), cx - 10, 506 + (1 - bk) * 40, 3, '#fee761', 'right'); txt(tr(' pts  •  round ', ' pts  •  round ') + BEST.round, cx - 6, 507 + (1 - bk) * 40, 18, '#fee761', 'left'); c.globalAlpha = 1;
}
function drawHowto(dt) {
  drawMenuScene(dt); const c = ctx; c.fillStyle = 'rgba(24,20,37,.85)'; c.fillRect(0, 0, W, H);
  txt(tr('COMMENT JOUER', 'HOW TO PLAY'), W / 2, 48, 38, '#2ce8f5');
  const L = LANG === 'en' ? [
    ['CONTROLS', '#fee761', ['WASD / ZQSD: move', 'ARROWS: shoot (8 directions)', 'F: open a chest / activate the altar', 'E: use your active item', 'P / ESC: pause      M: sound']],
    ['THE GOAL', '#ff9ec7', ['Survive as many rounds as you can.', 'Every enemy that touches you = -1 life.', 'The longer you stay, the harder it gets!']],
    ['GOLD & CHESTS', '#feae34', ['Enemies drop gold.', 'Spend it on chests (one per rarity).', 'Prices go up every round.']],
    ['THE BOSS', '#e43b44', ['Find the altar ☠ (see the minimap).', 'Activate it when YOU are ready: the map changes!', 'Kill the boss, then take the portal.']],
    ['SHOPS', '#2ce8f5', ['A shop after every round.', 'A key is hidden on every map...', 'Find it to open the secret shop!']],
    ['PIP EVOLVES', '#9be37a', ['Every item changes Pip and his shots.', 'Same item several times = stronger.', 'Some items combine (synergies)!']],
  ] : [
    ['CONTRÔLES', '#fee761', ['WASD / ZQSD : bouger', 'FLÈCHES : tirer (8 directions)', 'F : ouvrir un coffre / activer l\'autel', 'E : utiliser l\'objet actif', 'P / ÉCHAP : pause      M : son']],
    ['LE BUT', '#ff9ec7', ['Survis le plus de rounds possible.', 'Chaque ennemi qui te touche = -1 vie.', 'Plus le temps passe, plus c\'est dur!']],
    ['L\'OR & LES COFFRES', '#feae34', ['Les ennemis lâchent de l\'or.', 'Dépense-le dans les coffres (1 par rareté).', 'Les prix montent à chaque round.']],
    ['LE BOSS', '#e43b44', ['Trouve l\'autel ☠ (voir la mini-carte).', 'Active-le quand TU es prêt: la carte change!', 'Tue le boss puis prends le portail.']],
    ['LES BOUTIQUES', '#2ce8f5', ['Après chaque round: une boutique.', 'Une clé est cachée sur chaque carte...', 'Trouve-la pour ouvrir la boutique secrète!']],
    ['PIP ÉVOLUE', '#9be37a', ['Chaque objet change Pip et ses tirs.', 'Le même objet plusieurs fois = plus fort.', 'Certains objets se combinent (synergies)!']],
  ];
  const cw = 290, gap = 18, x0 = W / 2 - (cw * 3 + gap * 2) / 2;
  L.forEach(([ttl, col, lines], i) => { const k = easeOut((T * 3) % 1000 > 0 ? 1 : 1), x = x0 + (i % 3) * (cw + gap), y = 90 + Math.floor(i / 3) * 222 + Math.round(Math.sin(T * 2 + i) * 2); panel(x, y, cw, 200, 'rgba(38,43,68,.95)', col); txt(ttl, x + cw / 2, y + 24, 17, col); let yy = y + 58; lines.forEach(l => { wrapText(l, cw - 30, 13).forEach(w => { txt(w, x + cw / 2, yy, 13, '#ffffff', 'center', false); yy += 16; }); yy += 12; }); });
  button(tr('←  RETOUR', '←  BACK'), W / 2 - 115, H - 74, 230, 52, () => { G.state = 'menu'; }, '#0099db');
}

/* ---------- shop / secret ---------- */
function itemCard(x, y, w, h, it, price, sold, can, onClick, cursed, hotkey) {
  const c = ctx, hov = !sold && mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h; if (!sold) BTN.push({ x, y, w, h, fn: onClick });
  const col = it ? RCOL[it.r] : '#e43b44', oy = hov ? -4 : 0;
  c.globalAlpha = sold ? 0.35 : 1;
  panel(x, y + oy, w, h, hov ? 'rgba(58,68,102,.98)' : 'rgba(38,43,68,.96)', col);
  c.fillStyle = '#181425'; c.fillRect(x + w / 2 - 34, y + oy + 22, 68, 68); c.fillStyle = rgba(col, 0.25); c.fillRect(x + w / 2 - 31, y + oy + 25, 62, 62);
  uiIcon(it ? it.icon : 'heart', x + w / 2, y + oy + 56 + (hov ? Math.round(Math.sin(T * 6) * 2) * 2 : 0), 22, it ? it.col : '#e43b44');
  const name = it ? iName(it) : tr('Cœur', 'Heart'), nl = wrapText(name, w - 16, 14); nl.forEach((l, i) => txt(l, x + w / 2, y + oy + 108 + i * 16, 14, col));
  const ry = y + oy + 108 + nl.length * 16; txt(it ? rarName(it.r) + (it.active ? tr(' • actif', ' • active') : '') : tr('Soin', 'Heal'), x + w / 2, ry, 11, '#8b9bb4', 'center', false);
  if (it && P.items[it.id]) txt(tr('(tu en as ', '(you have ') + P.items[it.id] + ')', x + w / 2, ry + 14, 11, '#9be37a', 'center', false);
  if (cursed) { let yy = ry + 24; wrapText('+ ' + iGood(it), w - 20, 13).forEach(l => { txt(l, x + w / 2, yy, 13, '#63c74d', 'center', false); yy += 16; }); yy += 6; wrapText('– ' + iBad(it), w - 20, 13).forEach(l => { txt(l, x + w / 2, yy, 13, '#e43b44', 'center', false); yy += 16; }); }
  else { const dl = wrapText(it ? iDesc(it) : tr('+1 vie (ou +1 vie max si pleine)', '+1 life (or +1 max life if full)'), w - 16, 11); dl.slice(0, 5).forEach((l, i) => txt(l, x + w / 2, ry + 32 + i * 14, 11, '#ead4aa', 'center', false)); }
  if (price !== null) { const py = y + oy + h - 36; c.fillStyle = sold ? '#3a4466' : can ? '#3e2731' : '#262b44'; c.fillRect(x + 12, py, w - 24, 24); if (sold) txt(tr('VENDU', 'SOLD'), x + w / 2, py + 12, 13, '#8b9bb4'); else { uiIcon('coin', x + w / 2 - 22, py + 12, 7, '#feae34'); pxNum(String(price), x + w / 2 - 10, py + 12, 2, can ? '#fee761' : '#e43b44', 'left'); } }
  else txt(hov ? tr('▶ CHOISIR', '▶ CHOOSE') : tr('GRATUIT', 'FREE'), x + w / 2, y + oy + h - 22, 14, '#d6b8ff');
  if (hotkey) txt(hotkey, x + 14, y + oy + 16, 12, '#5a6988');
  c.globalAlpha = 1;
}
function drawShop() {
  const c = ctx; c.fillStyle = 'rgba(24,20,37,.88)'; c.fillRect(0, 0, W, H);
  txt(tr('BOUTIQUE', 'SHOP'), W / 2, 46, 40, '#2ce8f5'); txt(tr('Round ' + G.round + ' terminé! Dépense ton or avant de partir.', 'Round ' + G.round + ' cleared! Spend your gold before leaving.'), W / 2, 82, 14, '#ead4aa');
  panel(W / 2 - 95, 96, 190, 36); uiIcon('coin', W / 2 - 52, 114, 10, '#feae34'); pxNum(String(G.gold), W / 2 - 34, 114, 3, '#fee761', 'left');
  if (G.interestGain > 0) txt('+' + G.interestGain + tr(' or d\'intérêts (Tirelire)', ' gold interest (Piggy Bank)'), W / 2, 146, 12, '#ff9ec7');
  const o = G.shop.offers, w = 142, gap = 14, x0 = (W - (o.length * w + (o.length - 1) * gap)) / 2;
  o.forEach((of, i) => itemCard(x0 + i * (w + gap), 166, w, 300, of.heart ? null : of.it, of.price, of.sold, G.gold >= of.price, () => shopBuy(i), false, String(i + 1)));
  button(tr('↻ Relancer (', '↻ Reroll (') + rerollCost() + tr(' or) [R]', ' gold) [R]'), W / 2 - 330, 496, 300, 52, shopReroll, '#feae34', 16);
  button(tr('CONTINUER ▶ [ENTRÉE]', 'CONTINUE ▶ [ENTER]'), W / 2 + 30, 496, 300, 52, shopContinue, '#63c74d', 16);
  txt(G.hasKey ? tr('Tu as la clé: la boutique secrète t\'attend après!', 'You have the key: the secret shop awaits next!') : tr('Astuce: une clé cachée sur la carte ouvre une boutique secrète.', 'Tip: a key hidden on the map opens a secret shop.'), W / 2, 580, 13, G.hasKey ? '#d6b8ff' : '#8b9bb4');
}
function drawSecret() {
  const c = ctx; c.fillStyle = 'rgba(30,8,30,.93)'; c.fillRect(0, 0, W, H);
  for (let k = 0; k < 40; k++) { const x = (k * 97 + T * 20 * (k % 3 + 1)) % W, y = (k * 53 + T * 10) % H; c.fillStyle = k % 2 ? '#68386c' : '#b55088'; c.fillRect(Math.round(x / 3) * 3, Math.round(y / 3) * 3, 3, 3); }
  txt(tr('BOUTIQUE SECRÈTE', 'SECRET SHOP'), W / 2, 54, 42, '#d6b8ff'); txt(tr('Un pouvoir immense... avec un prix. Choisis UN seul objet, gratuitement.', 'Immense power... at a price. Pick ONE item, for free.'), W / 2, 92, 14, '#ead4aa');
  const o = G.secret.opts, w = 230, gap = 28, x0 = (W - (3 * w + 2 * gap)) / 2;
  o.forEach((it, i) => itemCard(x0 + i * (w + gap), 130, w, 300, it, null, false, true, () => secretPick(i), true, String(i + 1)));
  button(tr('Refuser et partir', 'Refuse and leave'), W / 2 - 125, 462, 250, 48, () => secretPick(-1), '#8b9bb4', 16);
}

/* ---------- pause / game over ---------- */
function statLines() {
  const s = P.st, pc = v => Math.round(Math.min(1, v) * 100) + '%';
  return [[tr('Dégâts', 'Damage'), effDmg().toFixed(1)], [tr('Tirs / sec', 'Shots / sec'), (1 / fireDelay()).toFixed(2)], [tr('Tirs par salve', 'Shots per volley'), s.shots + (s.rear ? tr(' +arr', ' +back') : '') + (s.side ? tr(' +côtés', ' +sides') : '')], [tr('Vitesse tirs', 'Shot speed'), Math.round(s.shotSpeed)], [tr('Portée', 'Range'), Math.round(s.range)], [tr('Vitesse', 'Speed'), Math.round(s.speed)],
  [tr('Perforation', 'Pierce'), s.brim ? '∞' : s.pierce], [tr('Rebonds', 'Bounces'), s.bounce], [tr('Critique', 'Crit'), pc(s.crit) + ' x' + s.critMult.toFixed(1)], [tr('Chance', 'Luck'), s.luck.toFixed(1)], [tr('Esquive', 'Dodge'), pc(s.dodge)], [tr('Brûlure', 'Burn'), pc(s.burn)], ['Poison', pc(s.poison)], [tr('Gel', 'Chill'), pc(s.slow)], [tr('Chaîne', 'Chain'), pc(s.chain)], ['Explosion', pc(s.explode)], [tr('Or gagné', 'Gold gain'), 'x' + s.goldMult.toFixed(2)], [tr('Résurrections', 'Revives'), s.revive]];
}
function drawPause() {
  const c = ctx; c.fillStyle = 'rgba(24,20,37,.88)'; c.fillRect(0, 0, W, H);
  txt('PAUSE', W / 2, 48, 42, '#fff');
  const x0 = W / 2 - 450;
  panel(x0, 84, 260, 410); txt('STATS', x0 + 130, 104, 16, '#fee761'); statLines().forEach(([k, v], i) => { const y = 128 + i * 20; txt(k, x0 + 16, y, 13, '#8b9bb4', 'left', false); txt(String(v), x0 + 244, y, 13, '#fff', 'right', false); });
  panel(x0 + 278, 84, 622, 410); txt(tr('OBJETS (', 'ITEMS (') + P.itemCount + ')', x0 + 589, 104, 16, '#fee761');
  let i = 0; for (const id of P.order) { const it = IT[id], col = Math.floor(i / 19), row = i % 19, x = x0 + 294 + col * 205, y = 128 + row * 19; if (col > 2) break; uiIcon(it.icon, x + 6, y, 6, it.col); txt(iName(it) + (P.items[id] > 1 ? ' x' + P.items[id] : ''), x + 18, y, 12, RCOL[it.r], 'left', false); i++; }
  if (!P.order.length) txt(tr('Aucun objet pour l\'instant — ouvre des coffres!', 'No items yet — open some chests!'), x0 + 589, 144, 13, '#5a6988');
  const syn = SYN.filter(s => G.syn[s.id]); if (syn.length) txt(tr('SYNERGIES: ', 'SYNERGIES: ') + syn.map(s => synName(s)).join(', '), W / 2, 516, 12, '#2ce8f5');
  button(tr('REPRENDRE', 'RESUME'), W / 2 - 255, 544, 160, 48, () => { G.state = 'play'; }, '#63c74d', 15); button(tr('RECOMMENCER', 'RESTART'), W / 2 - 80, 544, 160, 48, newGame, '#feae34', 15); button('MENU', W / 2 + 95, 544, 160, 48, toMenu, '#e43b44', 15);
}
function drawOver() {
  const c = ctx, a = Math.min(1, G.overT * 2); c.fillStyle = `rgba(40,8,20,${0.85 * a})`; c.fillRect(0, 0, W, H); if (a < 1) return;
  txt(tr('PIP S\'EST FANÉ...', 'PIP HAS WILTED...'), W / 2, 78, 52, '#e43b44');
  heroScreen(W / 2, 175, 2, P.looks, G.stage, false, 1);
  const rows = [[tr('Round atteint', 'Round reached'), G.round], ['Score', G.score], [tr('Ennemis tués', 'Enemies killed'), G.kills], [tr('Boss vaincus', 'Bosses defeated'), G.bossesKilled], [tr('Temps', 'Time'), fmtTime(G.time)], [tr('Objets', 'Items'), P.itemCount], [tr('Forme finale', 'Final form'), stageName(G.stage)]];
  rows.forEach(([k, v], i) => { const y = 272 + i * 25; txt(k, W / 2 - 20, y, 16, '#8b9bb4', 'right'); txt(String(v), W / 2 + 20, y, 16, '#fff', 'left'); });
  txt(G.newBest ? tr('★ NOUVEAU RECORD! ★', '★ NEW RECORD! ★') : tr('Record: ', 'Best: ') + BEST.score + ' pts • round ' + BEST.round, W / 2, 460, 16, G.newBest ? '#fee761' : '#8b9bb4');
  button(tr('↻  RECOMMENCER  (R)', '↻  RESTART  (R)'), W / 2 - 235, 492, 265, 60, newGame, '#63c74d'); button('MENU', W / 2 + 50, 492, 185, 60, toMenu, '#ff9ec7');
}

function render(dt) {
  ctx.setTransform(SC * DPR, 0, 0, SC * DPR, 0, 0); BTN = [];
  if (G.state === 'menu') { drawMenu(dt); drawMute(); return; }
  if (G.state === 'howto') { drawHowto(dt); drawMute(); return; }
  renderWorld(); drawHUD();
  if (G.state === 'pause') drawPause();
  else if (G.state === 'shop') drawShop();
  else if (G.state === 'secret') drawSecret();
  else if (G.state === 'over') drawOver();
  drawMute();
}
