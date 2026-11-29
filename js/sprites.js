'use strict';
/* ================= HAND-STYLE PIXEL SPRITES =================
   Everything here is drawn directly at art resolution (1 canvas pixel = 1 art pixel)
   with flat colours, hard shading and a 1px outline: no gradients, no resampling. */

function pcv(w, h) { const cv = mkCanvas(w, h), c = cv.getContext('2d', { willReadFrequently: true }); return [cv, c]; }
function finishSprite(cv, flash, outline = true) { pixelize(cv, outline, flash); const out = mkCanvas(cv.width, cv.height); out.getContext('2d').drawImage(cv, 0, 0); return out; }
function pset(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); }
function prc(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
// fill a path with pixel-art shading: dark rim bottom-right, mid body, light spot top-left
function shadeFill(c, path, col, cx, cy, rx, ry) {
  c.save(); path(); c.fillStyle = shade(col, -0.32); c.fill(); c.clip();
  c.fillStyle = col; c.beginPath(); c.ellipse(cx - rx * 0.18, cy - ry * 0.2, rx * 0.95, ry * 0.9, 0, 0, TAU); c.fill();
  c.fillStyle = shade(col, 0.3); c.beginPath(); c.ellipse(cx - rx * 0.42, cy - ry * 0.45, Math.max(1, rx * 0.32), Math.max(1, ry * 0.24), 0, 0, TAU); c.fill();
  c.restore();
}

/* ---------------- HERO (a small armoured adventurer with Pip's sprout) ---------------- */
const HERO_TOP = [
  '.......gg.......',
  '......gGgg......',
  '.......G........',
  '....oooGooo.....',
  '...ollllhhho....',
  '..olllhhhhhho...',
  '..olhhhhhhhhHo..',
  '..ohhssssssHo...',
  '..ohsssesssesHo.',
  '..oHhsssmsshHo..',
  '....osssssso....',
  '...occcccccco...',
  '..oAaaaaaaaLao..',
  '..oAaaaLLaaaao..',
  '..oAAaaaaaaaAo..',
  '...oAAAAAAAAo...',
];
const HERO_LEGS = [
  ['....oAo..oAo....', '....obo..obo....', '...obbo..obbo...', '...oooo..oooo...'],
  ['...oAo....oAo...', '..obo......obo..', '..obbo.....obbo.', '..oooo.....oooo.'],
  ['....oAo.oAo.....', '....obo.obbo....', '...obbo.oooo....', '...oooo.........'],
  ['...oAo....oAo...', '...obo...obo....', '..obbo..obbo....', '..oooo..oooo....'],
];
// armour evolves with Pip's stage: leather -> leaf -> steel -> silver -> gold -> amethyst -> cosmic
const HERO_PAL = [
  ['#c28569', '#8a5a2b', '#e8b796', '#5a6988', '#3a4466', '#8b9bb4'],
  ['#63c74d', '#3e8948', '#9be37a', '#5a6988', '#3a4466', '#8b9bb4'],
  ['#8b9bb4', '#5a6988', '#c0cbdc', '#3a4466', '#262b44', '#5a6988'],
  ['#c0cbdc', '#8b9bb4', '#ffffff', '#124e89', '#193c3e', '#0099db'],
  ['#feae34', '#f77622', '#fee761', '#a22633', '#3e2731', '#e43b44'],
  ['#a884f3', '#7a48c8', '#d6b8ff', '#4b2f7a', '#2d1f4a', '#7a48c8'],
  ['#2ce8f5', '#0099db', '#b7f3ff', '#262b44', '#181425', '#7a48c8'],
];
function heroColors(L, stage) {
  const p = HERO_PAL[Math.min(stage, 6)];
  const scarf = L.tint_red ? '#e43b44' : L.tint_blue ? '#0099db' : L.tint_green ? '#63c74d' : L.tint_gold ? '#feae34' : L.tint_purple ? '#a884f3' : '#e43b44';
  return { o: '#181425', h: p[0], H: p[1], l: p[2], a: p[3], A: p[4], L: p[5], v: '#262b44', s: '#e8b796', m: '#b86f50', e: L.eyeRed ? '#ff0044' : '#262b44', c: scarf, C: shade(scarf, -0.3), b: L.boots ? (L.boots > 1 ? '#262b44' : '#a22633') : '#3e2731', g: '#63c74d', G: '#3e8948' };
}
const heroCache = new Map();
const HERO_OX = 6, HERO_OY = 7, HERO_W = 28, HERO_H = 29;
function heroFrame(L, stage, frame, run, flash) {
  const lk = Object.keys(L).filter(k => L[k] > 0).sort().map(k => k + L[k]).join(',');
  const key = lk + '|' + stage + '|' + frame + '|' + (run ? 1 : 0) + '|' + (flash ? 1 : 0);
  let cv = heroCache.get(key); if (cv) return cv;
  const [can, c] = pcv(HERO_W, HERO_H), C = heroColors(L, stage), ox = HERO_OX, oy = HERO_OY;
  const bob = run ? (frame % 2 ? -1 : 0) : (frame % 2 ? 1 : 0); // run: body lifts on passing frames; idle: breathing
  const P2 = (x, y, col) => pset(c, ox + x, oy + y, col);
  // ---- behind the body
  if (L.wings || L.phoenix) { const up = frame % 2, wc = L.phoenix ? '#f77622' : '#ffffff', wc2 = L.phoenix ? '#feae34' : '#c0cbdc';
    for (let k = 0; k < 6; k++) { const len = 6 - Math.abs(k - 2); for (let j = 0; j < len; j++) P2(1 - j, 9 + k - (up ? 2 : 0) + Math.floor(j / 2), j < 2 ? wc2 : wc); } }
  if (L.tail) { const fl = frame % 2; for (let k = 0; k < 7; k++) { P2(2 - Math.floor(k / 3) - fl * (k > 3 ? 1 : 0), 11 + k + bob, C.c); P2(3 - Math.floor(k / 3), 11 + k + bob, C.C); } }
  // ---- body
  HERO_TOP.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch !== '.') P2(x, y + bob, C[ch]); } });
  HERO_LEGS[run ? frame : 0].forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch !== '.') P2(x, 16 + y, C[ch]); } });
  // ---- accessories from items
  if (L.mushroom) { for (let x = 2; x <= 13; x++) for (let y = 2; y <= 5; y++) if ((x - 7.5) ** 2 / 36 + (y - 5) ** 2 / 10 <= 1) P2(x, y + bob, '#e43b44'); P2(5, 3 + bob, '#ffffff'); P2(9, 2 + bob, '#ffffff'); P2(11, 4 + bob, '#ffffff'); }
  if (L.ears) for (const x of [5, 10]) for (let y = -3; y <= 3; y++) { P2(x, y + bob, '#ffffff'); P2(x + 1, y + bob, y > -2 && y < 2 ? '#ffd2e1' : '#ffffff'); }
  if (L.horns) { const hc = '#ead4aa'; P2(3, 3 + bob, hc); P2(2, 2 + bob, hc); P2(2, 1 + bob, hc); P2(1, 0 + bob, hc); P2(12, 3 + bob, hc); P2(13, 2 + bob, hc); P2(13, 1 + bob, hc); P2(14, 0 + bob, hc); }
  if (L.crown) { const y = 3 + bob; for (let x = 5; x <= 10; x++) P2(x, y, '#feae34'); P2(5, y - 1, '#fee761'); P2(7, y - 1, '#fee761'); P2(10, y - 1, '#fee761'); P2(7, y, '#e43b44'); }
  if (L.antenna) { for (let y = 0; y < 4; y++) P2(11, y + bob, '#181425'); P2(11, -1 + bob, '#ff9ec7'); P2(12, -1 + bob, '#ff9ec7'); }
  if (L.extraEye) P2(8, 5 + bob, C.e);
  if (L.mask) for (let x = 3; x <= 12; x++) P2(x, 9 + bob, '#a22633');
  if (L.glasses) { for (const x of [6, 8, 10, 12]) P2(x, 8 + bob, '#181425'); P2(7, 8 + bob, '#b7f3ff'); P2(11, 8 + bob, '#b7f3ff'); }
  if (L.armor) { for (const x of [2, 3, 12, 13]) { P2(x, 11 + bob, '#c0cbdc'); P2(x, 12 + bob, '#8b9bb4'); } }
  if (L.spikes) { P2(1, 11 + bob, '#c0cbdc'); P2(0, 10 + bob, '#c0cbdc'); P2(14, 11 + bob, '#c0cbdc'); P2(15, 10 + bob, '#c0cbdc'); }
  if (L.fangs) { P2(7, 10 + bob, '#ffffff'); P2(9, 10 + bob, '#ffffff'); }
  if (L.beak) { P2(13, 8 + bob, '#8a5a2b'); P2(14, 8 + bob, '#8a5a2b'); P2(13, 9 + bob, '#733e39'); }
  if (stage >= 2) { P2(7, -1 + bob, '#ff9ec7'); if (stage >= 3) { P2(6, -1 + bob, '#ff9ec7'); P2(8, -1 + bob, '#ff9ec7'); P2(7, -2 + bob, '#ff9ec7'); P2(7, -1 + bob, '#fee761'); } }
  if (L.halo) { const y = -4 + bob; for (let x = 5; x <= 10; x++) P2(x, y, '#fee761'); P2(4, y + 1, '#fee761'); P2(11, y + 1, '#fee761'); }
  cv = finishSprite(can, flash); heroCache.set(key, cv); return cv;
}
// the blaster Pip holds (accent follows the tear colour)
const weaponCache = {};
function weaponSprite(accent) {
  if (weaponCache[accent]) return weaponCache[accent];
  const rows = ['...oooooo.', '..oMMMMMMo', '.oMNNNNNMo', '.oMMoMoooo', '..ooo.....'];
  const [cv, c] = pcv(10, 5), col = { o: '#181425', M: '#5a6988', N: accent };
  rows.forEach((r, y) => { for (let x = 0; x < 10; x++) if (r[x] !== '.') pset(c, x, y, col[r[x]]); });
  return weaponCache[accent] = finishSprite(cv, false, false);
}
// draw the hero at world position (x,y = body centre); everything snaps to the art grid
function drawHero(x, y, o) {
  const c = ctx, run = o.moving, frame = run ? Math.floor(o.animT * 11) % 4 : Math.floor(T * 2.2) % 2;
  const cv = heroFrame(o.L, o.stage, frame, run, o.flash), face = o.face || 1;
  const bx = Math.round(x / PX) * PX, by = Math.round(y / PX) * PX;
  const left = bx - HERO_W / 2 * PX, top = by + 20 - (HERO_OY + 20) * PX;
  const aim = Math.atan2(o.aimY, o.aimX), aiming = o.shooting, ang = aiming ? aim : (face > 0 ? 0.35 : Math.PI - 0.35);
  const hx = bx + (HERO_OX + 9 - HERO_W / 2) * PX * face, hy = top + (HERO_OY + 13) * PX;
  const gun = () => { const w = weaponSprite(o.accent || '#2ce8f5'); c.save(); c.translate(hx, hy); c.rotate(ang); if (Math.cos(ang) < 0) c.scale(1, -1); c.drawImage(w, -2 * PX - (o.recoil || 0), -3 * PX, w.width * PX, w.height * PX); c.fillStyle = heroColors(o.L, o.stage).a; c.fillRect(-PX, -PX, PX * 2, PX * 2); c.restore(); };
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  if (Math.sin(ang) < -0.4) gun();
  if (face < 0) { c.save(); c.translate(bx, 0); c.scale(-1, 1); c.translate(-bx, 0); }
  c.drawImage(cv, left, top, HERO_W * PX, HERO_H * PX);
  if (face < 0) c.restore();
  if (Math.sin(ang) >= -0.4) gun();
  c.globalAlpha = 1;
}

/* ---------------- MONSTERS (procedural pixel art from each monster's data) ---------------- */
const monPx = new Map();
function monPath(c, shape, cx, cy, rx, ry, f) {
  return () => {
    c.beginPath();
    switch (shape) {
      case 'slime': case 'shell': c.ellipse(cx, cy + ry * 0.35, rx, ry, 0, Math.PI, TAU); c.lineTo(cx + rx, cy + ry * 0.75); c.lineTo(cx - rx, cy + ry * 0.75); c.closePath(); break;
      case 'tall': case 'mech': case 'chest': rr(c, cx - rx, cy - ry, rx * 2, ry * 2, shape === 'mech' || shape === 'chest' ? 1.5 : rx * 0.7); break;
      case 'crystal': poly(c, [cx, cy - ry * 1.25, cx + rx, cy - ry * 0.2, cx + rx * 0.7, cy + ry, cx - rx * 0.7, cy + ry, cx - rx, cy - ry * 0.2]); break;
      case 'flame': c.moveTo(cx, cy - ry * 1.4); c.quadraticCurveTo(cx + rx * 1.2, cy - ry * 0.1, cx + rx * 0.8, cy + ry * 0.7); c.lineTo(cx - rx * 0.8, cy + ry * 0.7); c.quadraticCurveTo(cx - rx * 1.2, cy - ry * 0.1, cx, cy - ry * 1.4); break;
      case 'ghost': c.ellipse(cx, cy, rx, ry, 0, Math.PI, TAU); c.lineTo(cx + rx, cy + ry * 0.9); for (let k = 0; k < 4; k++) c.lineTo(cx + rx - (k + 0.5) / 4 * rx * 2, cy + ry * ((k + f) % 2 ? 0.9 : 0.5)); c.lineTo(cx - rx, cy + ry * 0.9); c.closePath(); break;
      case 'hood': c.moveTo(cx, cy - ry * 1.3); c.lineTo(cx + rx, cy + ry); c.lineTo(cx - rx, cy + ry); c.closePath(); break;
      case 'skull': c.ellipse(cx, cy - ry * 0.15, rx, ry * 0.85, 0, 0, TAU); c.rect(cx - rx * 0.55, cy + ry * 0.3, rx * 1.1, ry * 0.55); break;
      default: c.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    }
  };
}
function monFrame(type, f, lxi, lyi, fl) {
  const key = type + f + lxi + lyi + fl.scary + fl.elite + fl.small + fl.flash + fl.burrow + fl.windup + fl.dormant;
  let cv = monPx.get(key); if (cv) return cv;
  const d = MON[type], vr = Math.max(4, Math.round(d.r * (fl.elite ? 1.25 : 1) * (fl.small ? 0.65 : 1) * 1.5 / PX)), S = vr * 2 + 12;
  const [can, c] = pcv(S, S), cx = S / 2, cy = S / 2 + 1, feat = new Set(d.feat), sh = d.shape;
  const sq = [0, 1, 0, -1][f] * (vr >= 6 ? 1 : 0.5);
  let rx = vr, ry = vr * 0.92;
  if (sh === 'bug' || sh === 'quad') { rx = vr * 1.15; ry = vr * 0.8; } else if (sh === 'tall' || sh === 'hood') { rx = vr * 0.78; ry = vr * 1.05; } else if (sh === 'worm') { rx = vr * 0.85; ry = vr * 0.8; }
  rx += sq * 0.5; ry -= sq * 0.6;
  const dark = shade(d.col, -0.35), bone = '#ead4aa';
  if (fl.burrow) { c.fillStyle = shade(d.col2, -0.2); c.beginPath(); c.ellipse(cx, cy + vr * 0.5, vr * 1.1, vr * 0.45, 0, 0, TAU); c.fill(); for (let k = 0; k < 4; k++) pset(c, cx - vr + k * vr * 0.6 + f, cy + vr * 0.2 - (k % 2), '#8a5a2b'); cv = finishSprite(can, false); monPx.set(key, cv); return cv; }
  // shadow
  c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(cx, cy + ry + 1, rx * 0.9, Math.max(1.5, vr * 0.25), 0, 0, TAU); c.fill();
  // behind: wings, mane, petals, legs, worm segments
  if (feat.has('wings')) { const up = f % 2 ? -2 : 1, wc = sh === 'bat' ? shade(d.col2, -0.1) : '#c0cbdc'; for (const sd of [-1, 1]) { c.fillStyle = wc; c.beginPath(); c.ellipse(cx + sd * rx * 1.05, cy - ry * 0.4 + up, rx * 0.65, ry * 0.4, sd * 0.4, 0, TAU); c.fill(); } }
  if (feat.has('mane')) for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; c.fillStyle = shade(d.col, -0.1); c.beginPath(); c.arc(cx + Math.cos(a) * rx * 0.95, cy + Math.sin(a) * ry * 0.95, vr * 0.38, 0, TAU); c.fill(); }
  if (feat.has('petals')) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.fillStyle = k % 2 ? '#fee761' : '#feae34'; c.beginPath(); c.arc(cx + Math.cos(a) * rx * 1.05, cy + Math.sin(a) * ry * 1.05, vr * 0.35, 0, TAU); c.fill(); }
  if (sh === 'bug' || sh === 'quad' || sh === 'shell') { const n = sh === 'bug' ? 3 : 2; for (const sd of [-1, 1]) for (let k = 0; k < n; k++) { const lx = cx + sd * rx * (0.35 + k * 0.3), lift = ((k + f + (sd > 0 ? 1 : 0)) % 2) ? 1 : 0; prc(c, lx, cy + ry * 0.55, 1, ry * 0.5 + 1 - lift, shade(d.col2, -0.4)); } }
  if (sh === 'worm') for (let k = 2; k >= 1; k--) { const sy = cy + k * vr * 0.55 + (k === 1 ? sq * 0.5 : 0); c.fillStyle = k % 2 ? d.col : shade(d.col, -0.15); c.beginPath(); c.ellipse(cx, sy, rx * (0.85 - k * 0.08), ry * 0.6, 0, 0, TAU); c.fill(); }
  if (sh === 'skull' || feat.has('bones')) {}
  // body
  shadeFill(c, monPath(c, sh, cx, cy, rx, ry, f), d.col, cx, cy, rx, ry);
  // body details
  c.save(); monPath(c, sh, cx, cy, rx, ry, f)(); c.clip();
  if (feat.has('stripes')) for (let k = -1; k <= 1; k++) prc(c, cx - rx, cy + k * ry * 0.5, rx * 2, Math.max(1, ry * 0.2), '#262b44');
  if (feat.has('spots')) { pset(c, cx - rx * 0.4, cy + ry * 0.2, shade(d.col, 0.4)); pset(c, cx + rx * 0.3, cy + ry * 0.4, shade(d.col, 0.4)); pset(c, cx + rx * 0.1, cy - ry * 0.1, shade(d.col, 0.4)); }
  if (feat.has('moss')) { c.fillStyle = '#3e8948'; c.beginPath(); c.ellipse(cx, cy - ry * 0.75, rx * 0.9, ry * 0.35, 0, 0, TAU); c.fill(); }
  if (sh === 'shell' || feat.has('shellbug')) prc(c, cx, cy - ry * 0.6, 1, ry * 1.4, dark);
  if (sh === 'mech') { prc(c, cx - rx, cy + ry * 0.35, rx * 2, 1, dark); pset(c, cx - rx + 1, cy - ry + 1, '#c0cbdc'); pset(c, cx + rx - 2, cy - ry + 1, '#c0cbdc'); }
  if (sh === 'chest') { prc(c, cx - rx, cy - 1, rx * 2, 1, '#3e2731'); prc(c, cx - 1, cy - 2, 2, 3, '#feae34'); }
  if (sh === 'crystal') prc(c, cx, cy - ry, 1, ry * 2, shade(d.col, 0.35));
  c.restore();
  // front features
  if (feat.has('cap')) { c.fillStyle = d.col2; c.beginPath(); c.ellipse(cx, cy - ry * 0.35, rx * 1.25, ry * 0.75, 0, Math.PI, TAU); c.closePath(); c.fill(); c.fillStyle = shade(d.col2, 0.25); c.beginPath(); c.ellipse(cx - rx * 0.4, cy - ry * 0.75, rx * 0.35, ry * 0.2, 0, 0, TAU); c.fill(); pset(c, cx - rx * 0.6, cy - ry * 0.55, '#ffffff'); pset(c, cx + rx * 0.2, cy - ry * 0.85, '#ffffff'); pset(c, cx + rx * 0.7, cy - ry * 0.5, '#ffffff'); }
  if (feat.has('leaf')) { pset(c, cx, cy - ry - 1, '#3e8948'); pset(c, cx + 1, cy - ry - 2, '#63c74d'); pset(c, cx + 2, cy - ry - 2, '#63c74d'); pset(c, cx + 2, cy - ry - 3, '#9be37a'); }
  if (feat.has('horns')) for (const sd of [-1, 1]) { pset(c, cx + sd * rx * 0.55, cy - ry * 0.9, bone); pset(c, cx + sd * (rx * 0.55 + 1), cy - ry * 0.9 - 1, bone); pset(c, cx + sd * (rx * 0.55 + 1), cy - ry * 0.9 - 2, bone); }
  if (feat.has('ears')) for (const sd of [-1, 1]) { c.fillStyle = d.col; poly(c, [cx + sd * rx * 0.5, cy - ry * 0.4, cx + sd * (rx + 3), cy - ry * 0.9, cx + sd * rx * 0.8, cy]); c.fill(); }
  if (feat.has('spikes')) for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.45; c.fillStyle = shade(d.col2, -0.1); poly(c, [cx + Math.cos(a - 0.15) * rx, cy + Math.sin(a - 0.15) * ry, cx + Math.cos(a) * (rx + 3), cy + Math.sin(a) * (ry + 3), cx + Math.cos(a + 0.15) * rx, cy + Math.sin(a + 0.15) * ry]); c.fill(); }
  if (feat.has('helm')) { c.fillStyle = '#5a6988'; c.beginPath(); c.ellipse(cx, cy - ry * 0.1, rx * 1.02, ry * 0.95, 0, Math.PI, TAU); c.closePath(); c.fill(); prc(c, cx - rx * 0.75, cy - ry * 0.4, rx * 1.5, Math.max(1, ry * 0.22), '#181425'); pset(c, cx, cy - ry - 1, '#e43b44'); pset(c, cx + 1, cy - ry - 2, '#e43b44'); }
  if (feat.has('gem')) { pset(c, cx, cy - ry * 0.6, '#ff0044'); pset(c, cx, cy - ry * 0.6 - 1, '#f6757a'); }
  if (feat.has('sack')) { c.fillStyle = '#b86f50'; c.beginPath(); c.ellipse(cx + rx * 0.9, cy - ry * 0.2, rx * 0.5, ry * 0.55, 0, 0, TAU); c.fill(); pset(c, cx + rx * 0.9, cy - ry * 0.2, '#fee761'); }
  if (feat.has('fuse')) { prc(c, cx + 1, cy - ry - 2, 1, 3, '#c0cbdc'); pset(c, cx + 2, cy - ry - 3, f % 2 ? '#fee761' : '#f77622'); }
  if (feat.has('prop')) prc(c, cx - (f % 2 ? rx : 2), cy - ry - 2, f % 2 ? rx * 2 : 4, 1, '#3a4466');
  if (feat.has('gun')) prc(c, cx - 1, cy - ry - 3, 3, 3, '#3a4466');
  if (feat.has('tentacles')) for (let k = 0; k < 3; k++) prc(c, cx - rx * 0.5 + k * rx * 0.5, cy + ry, 1, 2 + ((k + f) % 2), d.col2);
  if (feat.has('bow')) { prc(c, cx + rx + 1, cy - ry * 0.6, 1, ry * 1.2, '#8a5a2b'); }
  if (feat.has('shovel')) { prc(c, cx + rx + 1, cy - ry, 1, ry * 1.8, '#8a5a2b'); prc(c, cx + rx, cy + ry * 0.8, 3, 2, '#c0cbdc'); }
  if (feat.has('bubbles')) { pset(c, cx - rx * 0.3, cy + ry * 0.1, '#ffffff'); pset(c, cx + rx * 0.4, cy - ry * 0.2, '#ffffff'); }
  if (feat.has('teeth')) { const my = cy + ry * 0.35; prc(c, cx - rx * 0.5, my, rx, Math.max(1, ry * 0.3), '#3e2731'); for (let k = 0; k < 3; k++) pset(c, cx - rx * 0.4 + k * rx * 0.4, my, '#ffffff'); }
  // eyes
  const red = fl.scary || fl.elite, wht = red ? '#ffd2e1' : '#ffffff', pup = red ? '#a22633' : '#181425';
  const es = vr >= 9 ? 2 : 1;
  if (sh === 'eye') { const er = Math.max(2, vr * 0.55); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx, cy, er, 0, TAU); c.fill(); c.fillStyle = d.bc; c.beginPath(); c.arc(cx + lxi * er * 0.35, cy + lyi * er * 0.35, er * 0.6, 0, TAU); c.fill(); prc(c, cx + lxi * er * 0.4 - 0.5, cy + lyi * er * 0.4 - 1, 1, 2, '#181425'); }
  else if (sh === 'mech') { prc(c, cx - rx * 0.6, cy - ry * 0.35, rx * 1.2, Math.max(2, ry * 0.35), '#181425'); pset(c, cx + lxi * rx * 0.35, cy - ry * 0.25, red ? '#ff0044' : '#2ce8f5'); pset(c, cx + lxi * rx * 0.35 + 1, cy - ry * 0.25, red ? '#ff0044' : '#2ce8f5'); }
  else if (sh === 'hood' || sh === 'skull') { c.fillStyle = '#181425'; c.beginPath(); c.ellipse(cx, cy - ry * 0.1, rx * 0.55, ry * 0.42, 0, 0, TAU); c.fill(); const g = sh === 'skull' ? (red ? '#ff0044' : '#2ce8f5') : (red ? '#ff0044' : d.bc); pset(c, cx - rx * 0.25 + lxi, cy - ry * 0.1, g); pset(c, cx + rx * 0.25 + lxi, cy - ry * 0.1, g); }
  else if (sh === 'chest') { if (!fl.dormant) { pset(c, cx - rx * 0.45, cy - ry * 0.45, '#ff0044'); pset(c, cx + rx * 0.45, cy - ry * 0.45, '#ff0044'); } }
  else {
    const ex = Math.max(2, Math.round(rx * 0.4)), ey = Math.round(cy - ry * (sh === 'tall' ? 0.35 : 0.12)) + (fl.windup ? 0 : 0);
    for (const sd of [-1, 1]) {
      const x0 = Math.round(cx + sd * ex - es / 2 - (sd > 0 ? 0 : 1)) + lxi, y0 = ey - es + (lyi > 0 ? 1 : 0);
      prc(c, x0, y0, es + 1, es + 1, wht); prc(c, x0 + (lxi > 0 ? es : lxi < 0 ? 0 : (sd > 0 ? 0 : es)), y0 + (lyi > 0 ? es : lyi < 0 ? 0 : es * 0.5), es, es, pup);
      if (fl.scary || d.arch !== 'swarm') { pset(c, x0 + (sd > 0 ? es + 1 : -1), y0 - 2, '#181425'); pset(c, x0 + (sd > 0 ? es : 0), y0 - 1, '#181425'); }
    }
  }
  cv = finishSprite(can, fl.flash); monPx.set(key, cv); return cv;
}

/* ---------------- OBSTACLES & DECOR ---------------- */
const obsPx = new Map();
const HAND_OBS = { tree: 1, tree2: 1, bush: 1, pine: 1, rock: 1, sandrock: 1, icerock: 1, mossrock: 1, voidrock: 1, lavarock: 1, crystal: 1, crystal2: 1, icespike: 1, voidcrystal: 1, cactus: 1, tomb: 1, deadtree: 1, bigmush: 1, basalt: 1 };
function obsSprite(o) {
  if (!HAND_OBS[o.type]) return null;
  const rr2 = Math.max(5, Math.round(o.r / PX)), key = o.type + '|' + rr2 + '|' + o.v; let g = obsPx.get(key); if (g) return g;
  const w = rr2 * 4 + 8, h = rr2 * 6 + 8, [cv, c] = pcv(w, h), bx = w / 2, by = h - rr2 - 3, R = rr2;
  const shadow = (k = 1) => { c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.ellipse(bx + 1, by + R * 0.45, R * 1.05 * k, R * 0.4, 0, 0, TAU); c.fill(); };
  const canopy = (mid, trunk, dots) => {
    shadow(1.1); prc(c, bx - R * 0.2, by - R * 1.2, R * 0.4 + 1, R * 1.5, trunk); prc(c, bx - R * 0.2, by - R * 1.2, 1, R * 1.5, shade(trunk, 0.2));
    const blobs = [[0, -2.4, 0.95], [-0.7, -1.75, 0.75], [0.7, -1.75, 0.75], [0, -1.5, 0.8]];
    const path = () => { c.beginPath(); for (const [x, y, r] of blobs) { c.moveTo(bx + x * R + r * R, by + y * R); c.arc(bx + x * R, by + y * R, r * R, 0, TAU); } };
    shadeFill(c, path, mid, bx, by - R * 2, R * 1.4, R * 1.2);
    if (dots) for (let k = 0; k < 4; k++) pset(c, bx + rand(-R, R), by - R * rand(1.3, 2.9), dots);
  };
  const rock = (mid, extra) => { shadow(); const n = 8, pts = []; for (let k = 0; k < n; k++) { const a = k / n * TAU, q = R * (0.85 + Math.sin(k * 2.3 + o.v * 1.7) * 0.15); pts.push(bx + Math.cos(a) * q * 1.1, by - R * 0.45 + Math.sin(a) * q * 0.8); } shadeFill(c, () => poly(c, pts), mid, bx, by - R * 0.45, R * 1.1, R * 0.8); prc(c, bx - R * 0.3, by - R * 0.5, R * 0.5, 1, shade(mid, -0.3)); if (extra) extra(); };
  const crystals = (mid) => { shadow(); for (const [x, hgt, wd] of [[-0.6, 1.6, 0.35], [0.55, 1.9, 0.38], [0, 2.6, 0.45], [-0.15, 1.2, 0.3]]) { const X = bx + x * R, top = by - hgt * R, W2 = wd * R; c.fillStyle = shade(mid, -0.3); poly(c, [X - W2, by, X - W2, top + W2, X, top, X + W2, top + W2, X + W2, by]); c.fill(); c.fillStyle = mid; poly(c, [X - W2, by, X - W2, top + W2, X, top, X, by]); c.fill(); prc(c, X - W2 + 1, top + W2, 1, (by - top) * 0.6, shade(mid, 0.4)); } };
  switch (o.type) {
    case 'tree': canopy('#3e8948', '#733e39', '#e43b44'); break;
    case 'tree2': canopy('#0099db', '#3e2731', '#b7f3ff'); break;
    case 'bush': { shadow(0.9); const path = () => { c.beginPath(); for (const [x, y, r] of [[-0.45, -0.5, 0.55], [0.45, -0.5, 0.55], [0, -0.85, 0.6]]) { c.moveTo(bx + x * R + r * R, by + y * R); c.arc(bx + x * R, by + y * R, r * R, 0, TAU); } }; shadeFill(c, path, '#63c74d', bx, by - R * 0.6, R, R * 0.6); break; }
    case 'pine': { shadow(0.9); prc(c, bx - 1, by - R * 0.6, 3, R * 0.8, '#733e39'); for (let k = 0; k < 3; k++) { const y = by - R * (0.5 + k * 0.75), wd = R * (1.05 - k * 0.25); c.fillStyle = '#265c42'; poly(c, [bx - wd, y, bx, y - R * 1.1, bx + wd, y]); c.fill(); c.fillStyle = '#3e8948'; poly(c, [bx - wd, y, bx, y - R * 1.1, bx, y]); c.fill(); if (MAP && MAP.biome.id === 'tundra') { c.fillStyle = '#ffffff'; poly(c, [bx - wd * 0.4, y - R * 0.65, bx, y - R * 1.1, bx + wd * 0.4, y - R * 0.65]); c.fill(); } } break; }
    case 'rock': rock('#8b9bb4'); break;
    case 'sandrock': rock('#e4a672'); break;
    case 'icerock': rock('#c0cbdc', () => prc(c, bx - R * 0.6, by - R * 1.1, R * 1.2, 2, '#ffffff')); break;
    case 'mossrock': rock('#62626c', () => { c.fillStyle = '#3e8948'; c.beginPath(); c.ellipse(bx - R * 0.2, by - R * 1.05, R * 0.7, R * 0.3, 0, 0, TAU); c.fill(); }); break;
    case 'voidrock': rock('#4b2f7a', () => { pset(c, bx - R * 0.3, by - R * 0.7, '#d6b8ff'); pset(c, bx + R * 0.4, by - R * 0.4, '#d6b8ff'); }); break;
    case 'lavarock': rock('#45454f', () => { for (let k = 0; k < R; k++) pset(c, bx - R * 0.6 + k * 1.2, by - R * 0.5 + Math.sin(k) * 2, '#f77622'); }); break;
    case 'basalt': { shadow(); for (let k = -2; k <= 2; k++) { const hh = R * (1.1 + Math.abs(Math.sin(k * 1.7 + o.v)) * 0.8), x = bx + k * R * 0.32 - R * 0.16; prc(c, x, by - hh, R * 0.32, hh, '#45454f'); prc(c, x, by - hh, R * 0.32, 2, '#62626c'); prc(c, x + R * 0.32 - 1, by - hh, 1, hh, '#2f2f38'); } break; }
    case 'crystal': crystals('#a884f3'); break;
    case 'crystal2': crystals('#0099db'); break;
    case 'icespike': crystals('#b7f3ff'); break;
    case 'voidcrystal': crystals('#b55088'); break;
    case 'cactus': { shadow(0.7); const col = '#3e8948'; prc(c, bx - R * 0.3, by - R * 2, R * 0.6, R * 2.1, col); prc(c, bx - R * 0.3, by - R * 2, 2, R * 2.1, '#63c74d'); prc(c, bx - R * 0.9, by - R * 1.4, R * 0.35, R * 0.7, col); prc(c, bx - R * 0.9, by - R * 0.75, R * 0.65, R * 0.25, col); prc(c, bx + R * 0.5, by - R * 1.6, R * 0.35, R * 0.6, col); prc(c, bx + R * 0.25, by - R * 1.05, R * 0.6, R * 0.25, col); pset(c, bx, by - R * 2 - 1, '#ff9ec7'); break; }
    case 'tomb': { shadow(0.8); const path = () => { c.beginPath(); c.moveTo(bx - R * 0.6, by); c.lineTo(bx - R * 0.6, by - R * 1.2); c.arc(bx, by - R * 1.2, R * 0.6, Math.PI, 0); c.lineTo(bx + R * 0.6, by); c.closePath(); }; shadeFill(c, path, '#8b9bb4', bx, by - R, R * 0.6, R); prc(c, bx - 1, by - R * 1.5, 2, R * 0.7, '#3a4466'); prc(c, bx - R * 0.3, by - R * 1.3, R * 0.6, 2, '#3a4466'); break; }
    case 'deadtree': { shadow(0.8); const col = '#733e39'; prc(c, bx - 1, by - R * 1.8, 3, R * 1.9, col); for (const [x, y, dx, dy] of [[0, -1.2, -0.7, -0.6], [0, -1.5, 0.6, -0.7], [-0.4, -1.6, -0.2, -0.5]]) { for (let k = 0; k < 6; k++) pset(c, bx + (x + dx * k / 6) * R, by + (y + dy * k / 6) * R, col); } break; }
    case 'bigmush': { shadow(); prc(c, bx - R * 0.25, by - R * 1.2, R * 0.5, R * 1.3, '#ead4aa'); const path = () => { c.beginPath(); c.ellipse(bx, by - R * 1.15, R * 1.15, R * 0.8, 0, Math.PI, TAU); c.closePath(); }; shadeFill(c, path, '#7a48c8', bx, by - R * 1.5, R * 1.15, R * 0.6); pset(c, bx - R * 0.5, by - R * 1.5, '#d6b8ff'); pset(c, bx + R * 0.3, by - R * 1.7, '#d6b8ff'); break; }
  }
  g = { cv: finishSprite(cv, false), bx, by }; obsPx.set(key, g); return g;
}
const decPx = {};
function decorSprite(t, v) {
  const key = t + v; if (decPx[key] !== undefined) return decPx[key];
  const [cv, c] = pcv(9, 9); let ok = true;
  switch (t) {
    case 'grass': case 'grass2': { const col = t === 'grass' ? '#63c74d' : '#3e8948'; pset(c, 2, 5, col); pset(c, 3, 4, col); pset(c, 4, 6, col); pset(c, 4, 3, shade(col, 0.2)); pset(c, 6, 5, col); pset(c, 5, 4, col); break; }
    case 'flower': { const col = ['#ff9ec7', '#fee761', '#ffffff', '#2ce8f5', '#a884f3'][v % 5]; pset(c, 4, 6, '#3e8948'); pset(c, 4, 5, '#3e8948'); pset(c, 4, 3, col); pset(c, 3, 4, col); pset(c, 5, 4, col); pset(c, 4, 4, '#feae34'); break; }
    case 'pebble': pset(c, 3, 5, '#8b9bb4'); pset(c, 4, 5, '#5a6988'); pset(c, 6, 4, '#8b9bb4'); break;
    case 'snowtuft': prc(c, 2, 4, 4, 2, '#ffffff'); pset(c, 3, 3, '#ffffff'); break;
    case 'shard': pset(c, 4, 3, '#d6b8ff'); prc(c, 4, 4, 1, 3, '#a884f3'); pset(c, 5, 6, '#7a48c8'); break;
    case 'minimush': prc(c, 4, 5, 1, 2, '#ead4aa'); prc(c, 3, 4, 3, 1, ['#a884f3', '#2ce8f5', '#e43b44'][v % 3]); pset(c, 4, 3, ['#a884f3', '#2ce8f5', '#e43b44'][v % 3]); break;
    case 'skullsm': prc(c, 3, 3, 3, 3, '#ead4aa'); pset(c, 3, 4, '#181425'); pset(c, 5, 4, '#181425'); prc(c, 3, 6, 3, 1, '#c0cbdc'); break;
    case 'lily': prc(c, 2, 4, 5, 2, '#3e8948'); pset(c, 4, 4, '#265c42'); if (v % 2) pset(c, 5, 3, '#ff9ec7'); break;
    case 'candle': prc(c, 4, 4, 1, 3, '#ead4aa'); pset(c, 4, 3, '#feae34'); break;
    case 'crack': for (let k = 0; k < 6; k++) pset(c, 1 + k, 4 + (k % 3 === 0 ? -1 : 0), '#f77622'); break;
    case 'bolt': prc(c, 3, 4, 2, 2, '#8b9bb4'); break;
    case 'rune': pset(c, 3, 6, '#a884f3'); pset(c, 4, 3, '#a884f3'); pset(c, 5, 6, '#a884f3'); pset(c, 4, 5, '#a884f3'); break;
    case 'bubble': pset(c, 3, 3, '#9be37a'); pset(c, 6, 5, '#9be37a'); break;
    default: ok = false;
  }
  return decPx[key] = ok ? finishSprite(cv, false, false) : null;
}
