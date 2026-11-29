'use strict';
/* ================= ART: icons, Pip, monsters, bosses, map sprites ================= */

/* ---------- item icons ---------- */
function drawIcon(type, x, y, s, col, c = ctx) {
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.fillStyle = col; c.strokeStyle = '#1a1424'; c.lineWidth = Math.max(1.5, s * 0.16);
  const fs = () => { c.fill(); c.stroke(); };
  c.beginPath();
  switch (type) {
    case 'heart': c.moveTo(0, s * 0.85); c.bezierCurveTo(-s * 1.35, -s * 0.1, -s * 0.6, -s * 1.05, 0, -s * 0.35); c.bezierCurveTo(s * 0.6, -s * 1.05, s * 1.35, -s * 0.1, 0, s * 0.85); fs(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-s * 0.42, -s * 0.3, s * 0.18, 0, TAU); c.fill(); break;
    case 'cube': c.rect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4); fs(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-s * 0.5, -s * 0.5, s * 0.4, s * 0.4); break;
    case 'drop': c.moveTo(0, -s); c.bezierCurveTo(s * 0.9, -s * 0.1, s * 0.8, s * 0.9, 0, s * 0.9); c.bezierCurveTo(-s * 0.8, s * 0.9, -s * 0.9, -s * 0.1, 0, -s); fs(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(-s * 0.25, s * 0.25, s * 0.18, 0, TAU); c.fill(); break;
    case 'boot': poly(c, [-s * 0.5, -s * 0.9, s * 0.15, -s * 0.9, s * 0.15, s * 0.15, s * 0.9, s * 0.35, s * 0.9, s * 0.85, -s * 0.5, s * 0.85]); fs(); break;
    case 'ring': c.arc(0, 0, s * 0.65, 0, TAU); c.lineWidth = s * 0.5; c.stroke(); c.lineWidth = s * 0.28; c.strokeStyle = col; c.stroke(); break;
    case 'eye': c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 1.1, s, 0); c.quadraticCurveTo(0, s * 1.1, -s, 0); c.fillStyle = '#fff'; fs(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, s * 0.42, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(0, 0, s * 0.2, 0, TAU); c.fill(); break;
    case 'coin': c.arc(0, 0, s * 0.85, 0, TAU); fs(); c.beginPath(); c.arc(0, 0, s * 0.52, 0, TAU); c.lineWidth = s * 0.12; c.strokeStyle = 'rgba(0,0,0,.35)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-s * 0.3, -s * 0.3, s * 0.15, 0, TAU); c.fill(); break;
    case 'cross': { const w = s * 0.33; poly(c, [-w, -s * 0.85, w, -s * 0.85, w, -w, s * 0.85, -w, s * 0.85, w, w, w, w, s * 0.85, -w, s * 0.85, -w, w, -s * 0.85, w, -s * 0.85, -w, -w, -w]); fs(); break; }
    case 'shield': c.moveTo(0, -s); c.lineTo(s * 0.85, -s * 0.6); c.lineTo(s * 0.7, s * 0.3); c.quadraticCurveTo(s * 0.3, s * 0.8, 0, s); c.quadraticCurveTo(-s * 0.3, s * 0.8, -s * 0.7, s * 0.3); c.lineTo(-s * 0.85, -s * 0.6); c.closePath(); fs(); break;
    case 'orb': c.arc(0, 0, s * 0.8, 0, TAU); fs(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-s * 0.28, -s * 0.28, s * 0.22, 0, TAU); c.fill(); break;
    case 'magnet': c.moveTo(-s * 0.55, -s * 0.75); c.lineTo(-s * 0.55, 0); c.arc(0, 0, s * 0.55, Math.PI, 0, true); c.lineTo(s * 0.55, -s * 0.75); c.lineWidth = s * 0.55; c.stroke(); c.lineWidth = s * 0.32; c.strokeStyle = col; c.stroke(); c.fillStyle = '#dee2e6'; c.fillRect(-s * 0.71, -s * 0.85, s * 0.32, s * 0.28); c.fillRect(s * 0.39, -s * 0.85, s * 0.32, s * 0.28); break;
    case 'flame': c.moveTo(0, -s); c.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.8, s * 0.9, 0, s * 0.9); c.bezierCurveTo(-s * 0.8, s * 0.9, -s * 0.9, 0, -s * 0.3, -s * 0.4); c.quadraticCurveTo(-s * 0.1, -s * 0.1, 0, -s); fs(); c.fillStyle = '#ffe066'; c.beginPath(); c.ellipse(0, s * 0.4, s * 0.3, s * 0.4, 0, 0, TAU); c.fill(); break;
    case 'snow': for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * Math.PI / 3); c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.lineWidth = s * 0.42; c.strokeStyle = '#1a1424'; c.stroke(); c.lineWidth = s * 0.2; c.strokeStyle = col; c.stroke(); c.restore(); } break;
    case 'gun': c.rect(-s * 0.9, -s * 0.45, s * 1.75, s * 0.5); fs(); c.beginPath(); c.rect(-s * 0.75, -s * 0.1, s * 0.45, s * 0.9); fs(); break;
    case 'spike': c.moveTo(0, -s); c.lineTo(s * 0.45, s * 0.9); c.lineTo(-s * 0.45, s * 0.9); c.closePath(); fs(); break;
    case 'leaf': c.moveTo(-s * 0.8, s * 0.8); c.quadraticCurveTo(-s * 0.8, -s * 0.8, s * 0.8, -s * 0.8); c.quadraticCurveTo(s * 0.8, s * 0.8, -s * 0.8, s * 0.8); fs(); c.beginPath(); c.moveTo(-s * 0.6, s * 0.6); c.lineTo(s * 0.4, -s * 0.4); c.lineWidth = s * 0.1; c.stroke(); break;
    case 'petal': for (let k = 0; k < 5; k++) { c.save(); c.rotate(k / 5 * TAU); c.beginPath(); c.ellipse(0, -s * 0.5, s * 0.28, s * 0.5, 0, 0, TAU); c.fillStyle = col; fs(); c.restore(); } c.fillStyle = '#ffe066'; c.beginPath(); c.arc(0, 0, s * 0.25, 0, TAU); fs(); break;
    case 'fang': c.moveTo(-s * 0.6, -s * 0.8); c.lineTo(s * 0.6, -s * 0.8); c.quadraticCurveTo(s * 0.3, s * 0.2, 0, s); c.quadraticCurveTo(-s * 0.3, s * 0.2, -s * 0.6, -s * 0.8); c.fillStyle = '#fff'; fs(); c.fillStyle = col; c.beginPath(); c.arc(0, s * 0.75, s * 0.15, 0, TAU); c.fill(); break;
    case 'bolt': poly(c, [s * 0.2, -s, -s * 0.6, s * 0.1, -s * 0.05, s * 0.1, -s * 0.3, s, s * 0.6, -s * 0.15, s * 0.05, -s * 0.15]); fs(); break;
    case 'mush': c.arc(0, s * 0.05, s * 0.9, Math.PI, 0); c.closePath(); fs(); c.beginPath(); c.rect(-s * 0.3, s * 0.05, s * 0.6, s * 0.8); c.fillStyle = '#fff3e0'; fs(); c.fillStyle = '#fff';[[-0.45, -0.3], [0.15, -0.55], [0.5, -0.2]].forEach(([a, b]) => { c.beginPath(); c.arc(a * s, b * s, s * 0.15, 0, TAU); c.fill(); }); break;
    case 'wave': c.moveTo(-s, 0); for (let k = 0; k <= 12; k++) c.lineTo(-s + k / 12 * 2 * s, Math.sin(k / 12 * TAU) * s * 0.5); c.lineWidth = s * 0.5; c.stroke(); c.lineWidth = s * 0.28; c.strokeStyle = col; c.stroke(); break;
    case 'bomb': c.arc(0, s * 0.15, s * 0.72, 0, TAU); c.fillStyle = '#343a40'; fs(); c.beginPath(); c.moveTo(s * 0.3, -s * 0.45); c.quadraticCurveTo(s * 0.5, -s * 0.9, s * 0.75, -s * 0.8); c.lineWidth = s * 0.15; c.strokeStyle = '#ced4da'; c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(s * 0.78, -s * 0.82, s * 0.22, 0, TAU); c.fill(); break;
    case 'moon': c.arc(0, 0, s * 0.85, 0, TAU); fs(); c.fillStyle = 'rgba(0,0,0,.18)';[[-0.3, -0.2, 0.22], [0.3, 0.25, 0.18], [0.1, -0.45, 0.12]].forEach(([a, b, r]) => { c.beginPath(); c.arc(a * s, b * s, r * s, 0, TAU); c.fill(); }); break;
    case 'horn': c.moveTo(-s * 0.5, s * 0.9); c.quadraticCurveTo(-s * 0.6, -s * 0.6, s * 0.7, -s); c.quadraticCurveTo(0, -s * 0.2, s * 0.4, s * 0.9); c.closePath(); fs(); break;
    case 'clock': poly(c, [-s * 0.7, -s, s * 0.7, -s, s * 0.1, 0, s * 0.7, s, -s * 0.7, s, -s * 0.1, 0]); fs(); break;
    case 'skull': c.arc(0, -s * 0.15, s * 0.75, 0, TAU); fs(); c.beginPath(); c.rect(-s * 0.4, s * 0.3, s * 0.8, s * 0.55); fs(); c.fillStyle = '#1a1424'; c.beginPath(); c.arc(-s * 0.3, -s * 0.15, s * 0.2, 0, TAU); c.arc(s * 0.3, -s * 0.15, s * 0.2, 0, TAU); c.fill(); break;
    case 'ghosti': c.arc(0, -s * 0.15, s * 0.75, Math.PI, 0); c.lineTo(s * 0.75, s * 0.8); for (let k = 0; k < 4; k++) c.lineTo(s * 0.75 - (k + 0.5) / 4 * s * 1.5, s * (k % 2 ? 0.8 : 0.55)); c.lineTo(-s * 0.75, s * 0.8); c.closePath(); fs(); c.fillStyle = '#1a1424'; c.beginPath(); c.arc(-s * 0.25, -s * 0.15, s * 0.13, 0, TAU); c.arc(s * 0.25, -s * 0.15, s * 0.13, 0, TAU); c.fill(); break;
    case 'wing': c.moveTo(-s * 0.8, s * 0.6); c.quadraticCurveTo(-s * 0.6, -s * 0.9, s * 0.9, -s * 0.8); c.quadraticCurveTo(s * 0.5, -s * 0.3, s * 0.7, 0); c.quadraticCurveTo(s * 0.2, 0, s * 0.4, s * 0.4); c.quadraticCurveTo(0, s * 0.5, -s * 0.8, s * 0.6); fs(); break;
    case 'gem': poly(c, [0, -s, s * 0.8, -s * 0.3, s * 0.5, s * 0.9, -s * 0.5, s * 0.9, -s * 0.8, -s * 0.3]); fs(); c.beginPath(); c.moveTo(-s * 0.8, -s * 0.3); c.lineTo(s * 0.8, -s * 0.3); c.moveTo(0, -s); c.lineTo(0, s * 0.9); c.lineWidth = s * 0.08; c.stroke(); break;
    case 'crown': poly(c, [-s * 0.9, s * 0.6, -s * 0.9, -s * 0.5, -s * 0.45, 0, 0, -s * 0.8, s * 0.45, 0, s * 0.9, -s * 0.5, s * 0.9, s * 0.6]); fs(); break;
    case 'star': { const pts = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? s * 0.42 : s, a = -Math.PI / 2 + k * Math.PI / 5; pts.push(Math.cos(a) * r, Math.sin(a) * r); } poly(c, pts); fs(); break; }
    case 'die': rr(c, -s * 0.8, -s * 0.8, s * 1.6, s * 1.6, s * 0.3); c.fillStyle = '#fff'; fs(); c.fillStyle = col;[[-0.4, -0.4], [0.4, -0.4], [0, 0], [-0.4, 0.4], [0.4, 0.4]].forEach(([a, b]) => { c.beginPath(); c.arc(a * s, b * s, s * 0.15, 0, TAU); c.fill(); }); break;
    case 'bell': c.moveTo(-s * 0.8, s * 0.6); c.quadraticCurveTo(-s * 0.7, -s * 0.9, 0, -s * 0.9); c.quadraticCurveTo(s * 0.7, -s * 0.9, s * 0.8, s * 0.6); c.closePath(); fs(); c.beginPath(); c.arc(0, s * 0.75, s * 0.2, 0, TAU); fs(); break;
    case 'potion': c.rect(-s * 0.2, -s * 0.95, s * 0.4, s * 0.5); c.fillStyle = '#dee2e6'; fs(); c.beginPath(); c.arc(0, s * 0.25, s * 0.68, 0, TAU); c.fillStyle = col; fs(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-s * 0.25, s * 0.05, s * 0.15, 0, TAU); c.fill(); break;
    case 'pig': c.ellipse(0, s * 0.1, s * 0.9, s * 0.7, 0, 0, TAU); fs(); c.beginPath(); c.ellipse(s * 0.75, s * 0.1, s * 0.25, s * 0.3, 0, 0, TAU); fs(); c.fillStyle = '#1a1424'; c.fillRect(-s * 0.2, -s * 0.6, s * 0.4, s * 0.1); c.beginPath(); c.arc(s * 0.3, -s * 0.1, s * 0.08, 0, TAU); c.fill(); break;
    case 'glove': c.moveTo(-s * 0.6, s * 0.9); c.lineTo(-s * 0.6, -s * 0.2); c.quadraticCurveTo(-s * 0.6, -s * 0.9, -s * 0.25, -s * 0.9); c.lineTo(s * 0.4, -s * 0.9); c.quadraticCurveTo(s * 0.7, -s * 0.9, s * 0.65, -s * 0.3); c.lineTo(s * 0.9, -s * 0.1); c.lineTo(s * 0.6, s * 0.3); c.lineTo(s * 0.6, s * 0.9); c.closePath(); fs(); break;
    case 'rod': c.moveTo(0, s); c.lineTo(0, -s * 0.1); c.lineTo(-s * 0.7, -s * 0.9); c.moveTo(0, -s * 0.1); c.lineTo(s * 0.7, -s * 0.9); c.lineWidth = s * 0.4; c.stroke(); c.lineWidth = s * 0.2; c.strokeStyle = col; c.stroke(); break;
    case 'ticket': poly(c, [-s * 0.9, -s * 0.55, s * 0.9, -s * 0.55, s * 0.9, -s * 0.15, s * 0.7, 0, s * 0.9, s * 0.15, s * 0.9, s * 0.55, -s * 0.9, s * 0.55, -s * 0.9, s * 0.15, -s * 0.7, 0, -s * 0.9, -s * 0.15]); fs(); c.fillStyle = '#1a1424'; txt('%', 0, s * 0.05, Math.round(s * 0.9), '#1a1424', 'center', false, c); break;
    case 'chip': c.rect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2); fs(); c.strokeStyle = '#1a1424'; c.lineWidth = s * 0.12; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * s * 0.35, -s * 0.6); c.lineTo(k * s * 0.35, -s * 0.95); c.moveTo(k * s * 0.35, s * 0.6); c.lineTo(k * s * 0.35, s * 0.95); c.stroke(); } break;
    case 'bag': c.moveTo(-s * 0.3, -s * 0.6); c.lineTo(s * 0.3, -s * 0.6); c.quadraticCurveTo(s * 1.0, s * 0.1, s * 0.6, s * 0.85); c.lineTo(-s * 0.6, s * 0.85); c.quadraticCurveTo(-s * 1.0, s * 0.1, -s * 0.3, -s * 0.6); fs(); txt('$', 0, s * 0.2, Math.round(s * 0.9), '#1a1424', 'center', false, c); break;
    case 'lamp': c.ellipse(0, s * 0.2, s * 0.8, s * 0.4, 0, 0, TAU); fs(); c.beginPath(); c.moveTo(s * 0.7, s * 0.1); c.lineTo(s * 1.0, -s * 0.3); c.lineWidth = s * 0.2; c.stroke(); c.beginPath(); c.arc(0, -s * 0.25, s * 0.25, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = s * 0.14; c.stroke(); break;
    case 'key': c.arc(-s * 0.4, 0, s * 0.42, 0, TAU); c.moveTo(0, 0); c.lineTo(s * 0.95, 0); c.moveTo(s * 0.7, 0); c.lineTo(s * 0.7, s * 0.35); c.moveTo(s * 0.45, 0); c.lineTo(s * 0.45, s * 0.3); c.lineWidth = s * 0.42; c.strokeStyle = '#1a1424'; c.stroke(); c.lineWidth = s * 0.24; c.strokeStyle = col; c.stroke(); break;
    default: c.arc(0, 0, s * 0.8, 0, TAU); fs();
  }
  c.restore();
}

/* ---------- Pip ---------- */
const TINTS = { tint_red: [255, 125, 115], tint_blue: [140, 200, 255], tint_green: [150, 230, 140], tint_gold: [255, 215, 90], tint_purple: [190, 150, 255], aura_dark: [130, 105, 180] };
function bodyColor(L) { let c = [246, 232, 200]; for (const k in TINTS) { if (!L[k]) continue; const t = Math.min(0.6, 0.3 * L[k]); c = c.map((v, i) => v + (TINTS[k][i] - v) * t); } return rgb2hex(c); }
function drawPip(x, y, R, L, stage, t, ax, ay, o) {
  o = o || {}; const c = ctx; c.save();
  const bob = Math.sin(t * (o.moving ? 14 : 4)) * (o.moving ? 1.6 : 0.8);
  c.translate(x, y + bob); const baseA = o.alpha !== undefined ? o.alpha : 1; c.globalAlpha = baseA;
  const sq = o.moving ? 1 + Math.sin(t * 14) * 0.045 : 1 + Math.sin(t * 3) * 0.015;
  const bcol = bodyColor(L), blight = shade(bcol, 0.45), bdark = shade(bcol, -0.3), ol = shade(bcol, -0.72);
  // auras
  const AU = [['aura_fire', '#ff6e32'], ['aura_ice', '#78beff'], ['aura_poison', '#96dc3c'], ['aura_elec', '#ffe65a'], ['aura_dark', '#7850e6'], ['aura_holy', '#fff5be']];
  let ai = 0; for (const [k, col] of AU) { if (!L[k]) continue; c.globalCompositeOperation = 'lighter'; glow(0, 0, R * (2.4 + 0.3 * ai) + Math.sin(t * 4 + ai) * 2, col, 0.5 * baseA); c.globalCompositeOperation = 'source-over'; ai++; }
  if (L.aura_elec && Math.random() < 0.35) { c.strokeStyle = '#ffe066'; c.lineWidth = 1.5; c.beginPath(); let a = rand(0, TAU), r = R; c.moveTo(Math.cos(a) * r, Math.sin(a) * r); for (let k = 0; k < 3; k++) { r += R * 0.35; a += rand(-0.4, 0.4); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); }
  if (stage >= 4) { c.strokeStyle = `rgba(192,245,160,${0.25 + 0.15 * Math.sin(t * 3)})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * 1.75, 0, TAU); c.stroke(); }
  if (stage >= 6) { c.save(); c.rotate(t * 0.8); c.strokeStyle = 'rgba(255,230,150,.35)'; c.setLineDash([4, 6]); c.beginPath(); c.arc(0, 0, R * 2.2, 0, TAU); c.stroke(); c.restore(); }
  // wings
  if (L.wings || L.phoenix) {
    const f = Math.sin(t * 10) * 0.35;
    for (const sd of [-1, 1]) {
      c.save(); c.scale(sd, 1); c.translate(R * 0.5, -R * 0.25); c.rotate(-0.25 + f);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(R * 0.8, -R * 1.4, R * 2, -R * 1.2); c.quadraticCurveTo(R * 1.6, -R * 0.7, R * 1.8, -R * 0.3); c.quadraticCurveTo(R * 1.2, -R * 0.2, R * 1.3, R * 0.3); c.quadraticCurveTo(R * 0.6, R * 0.2, 0, R * 0.3); c.closePath();
      const g = c.createLinearGradient(0, 0, R * 2, -R); if (L.phoenix) { g.addColorStop(0, '#ffe066'); g.addColorStop(1, '#ff4500'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d0ebff'); }
      c.fillStyle = g; c.strokeStyle = ol; c.lineWidth = 2; c.fill(); c.stroke();
      c.strokeStyle = rgba(ol, 0.35); c.lineWidth = 1; c.beginPath(); c.moveTo(R * 0.4, 0); c.quadraticCurveTo(R * 1, -R * 0.5, R * 1.6, -R * 0.8); c.moveTo(R * 0.4, R * 0.15); c.quadraticCurveTo(R * 1, -R * 0.1, R * 1.4, -R * 0.1); c.stroke(); c.restore();
    }
  }
  // tail
  if (L.tail) { const sd = ax > 0.1 ? -1 : 1, w = Math.sin(t * 6) * R * 0.2; c.strokeStyle = ol; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(sd * R * 0.5, R * 0.55); c.quadraticCurveTo(sd * R * 1.5, R * 0.9 + w, sd * R * 1.6, R * 0.1); c.stroke(); c.strokeStyle = bdark; c.lineWidth = 3.5; c.stroke(); c.fillStyle = L.aura_fire ? '#ff4500' : bdark; c.beginPath(); c.moveTo(sd * R * 1.6, R * 0.1 - R * 0.4); c.lineTo(sd * R * 1.6 + R * 0.3, R * 0.2); c.lineTo(sd * R * 1.6 - R * 0.3, R * 0.2); c.closePath(); c.fill(); c.strokeStyle = ol; c.lineWidth = 1.5; c.stroke(); }
  // spikes
  if (L.spikes) { const n = Math.min(18, 6 + L.spikes * 3); c.lineWidth = 1.5; c.strokeStyle = ol; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2; c.fillStyle = i % 2 ? '#6a994e' : '#8ab661'; c.beginPath(); c.moveTo(Math.cos(a - 0.18) * R * 0.92, Math.sin(a - 0.18) * R * 0.95); c.lineTo(Math.cos(a) * R * 1.42, Math.sin(a) * R * 1.47); c.lineTo(Math.cos(a + 0.18) * R * 0.92, Math.sin(a + 0.18) * R * 0.95); c.closePath(); c.fill(); c.stroke(); } }
  // side guns
  if (L.arms) { for (const sd of [-1, 1]) { const gx = sd > 0 ? R * 0.8 : -R * 1.5; const g = c.createLinearGradient(0, -R * 0.15, 0, R * 0.25); g.addColorStop(0, '#ced4da'); g.addColorStop(1, '#495057'); c.fillStyle = g; c.strokeStyle = '#1a1424'; c.lineWidth = 1.8; rr(c, gx, -R * 0.15, R * 0.7, R * 0.36, 3); c.fill(); c.stroke(); } }
  // feet
  const step = o.moving ? Math.sin(t * 14) * R * 0.14 : 0;
  for (const sd of [-1, 1]) { const fc = L.boots ? (L.boots > 1 ? '#343a40' : '#e03131') : bdark; const g = c.createLinearGradient(0, R * 0.75, 0, R * 1.15); g.addColorStop(0, shade(fc, 0.25)); g.addColorStop(1, shade(fc, -0.25)); c.fillStyle = g; c.strokeStyle = ol; c.lineWidth = 2; c.beginPath(); c.ellipse(sd * R * 0.45, R * 0.95 + sd * step, R * 0.36, R * 0.23, 0, 0, TAU); c.fill(); c.stroke(); }
  // arms (little nubs)
  const shooting = o.shooting;
  for (const sd of [-1, 1]) {
    let hx = sd * R * 1.0, hy = R * 0.25 + (o.moving ? Math.sin(t * 14 + (sd > 0 ? 0 : Math.PI)) * R * 0.12 : 0);
    if (shooting && ((ax >= 0 && sd > 0) || (ax < 0 && sd < 0) || (Math.abs(ax) < 0.2 && sd > 0))) { hx = ax * R * 1.15 + sd * R * 0.15; hy = ay * R * 0.9 + R * 0.1; }
    const g = c.createRadialGradient(hx - 2, hy - 2, 1, hx, hy, R * 0.3); g.addColorStop(0, blight); g.addColorStop(1, bdark); c.fillStyle = g; c.strokeStyle = ol; c.lineWidth = 1.8; c.beginPath(); c.arc(hx, hy, R * 0.24, 0, TAU); c.fill(); c.stroke();
  }
  // body
  c.globalAlpha = baseA * (L.ghost ? 0.72 : 1);
  c.beginPath(); c.ellipse(0, 0, R * (2 - sq), R * sq * 1.05, 0, 0, TAU);
  const bg = c.createRadialGradient(-R * 0.35, -R * 0.45, R * 0.1, 0, 0, R * 1.15); bg.addColorStop(0, blight); bg.addColorStop(0.55, bcol); bg.addColorStop(1, bdark);
  c.fillStyle = bg; c.fill(); c.lineWidth = 2.4; c.strokeStyle = ol; c.stroke();
  c.save(); c.clip();
  c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(0, R * 0.5, R * 0.7, R * 0.45, 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.arc(R * 0.1, R * 0.1, R * 0.95, 0.2, 1.4); c.stroke();
  if (L.armor) { const g = c.createLinearGradient(0, R * 0.38, 0, R * 0.75); g.addColorStop(0, '#ced4da'); g.addColorStop(1, '#5c636a'); c.fillStyle = g; c.fillRect(-R * 1.1, R * 0.38, R * 2.2, R * 0.36); c.fillStyle = '#f1f3f5'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(k * R * 0.38, R * 0.56, R * 0.06, 0, TAU); c.fill(); } }
  if (L.headband) { c.fillStyle = '#e03131'; c.fillRect(-R * 1.1, -R * 0.72, R * 2.2, R * 0.22); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-R * 1.1, -R * 0.72, R * 2.2, R * 0.06); }
  const ex = ax * R * 0.18, ey = ay * R * 0.14;
  if (L.mask) { c.fillStyle = '#a51d1d'; c.fillRect(-R * 1.1, -R * 0.42 + ey, R * 2.2, R * 0.58); }
  c.restore();
  if (L.headband) { const fl = Math.sin(t * 9) * R * 0.15; c.strokeStyle = '#e03131'; c.lineWidth = 3; c.beginPath(); c.moveTo(-R * 0.95, -R * 0.6); c.lineTo(-R * 1.5, -R * 0.45 + fl); c.moveTo(-R * 0.95, -R * 0.6); c.lineTo(-R * 1.45, -R * 0.75 - fl); c.stroke(); }
  c.globalAlpha = baseA;
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-R * 0.45, -R * 0.58, R * 0.2, R * 0.11, -0.6, 0, TAU); c.fill();
  // face
  if (L.cheeks) { for (const sd of [-1, 1]) { glow(sd * R * 0.62 + ex * 0.5, R * 0.22 + ey * 0.5, R * 0.28, '#ff7896', 0.6 * baseA); } }
  if (L.freckles) { c.fillStyle = 'rgba(140,80,40,.7)'; for (const [a, b] of [[-0.62, 0.12], [-0.5, 0.22], [-0.7, 0.25], [0.62, 0.12], [0.5, 0.22], [0.7, 0.25]]) { c.beginPath(); c.arc(a * R + ex * 0.5, b * R + ey * 0.5, R * 0.04, 0, TAU); c.fill(); } }
  if (L.bandaid) { c.save(); c.translate(R * 0.58 + ex * 0.5, R * 0.05 + ey * 0.5); c.rotate(-0.5); c.fillStyle = '#f1c27d'; c.strokeStyle = ol; c.lineWidth = 1.2; c.fillRect(-R * 0.28, -R * 0.1, R * 0.56, R * 0.2); c.strokeRect(-R * 0.28, -R * 0.1, R * 0.56, R * 0.2); c.restore(); }
  const es = R * 0.29 * (L.eyesWide ? 1.22 : 1), blink = !o.sad && (t % 4.2) < 0.12, iris = L.eyeRed ? '#ff2020' : (L.tint_gold ? '#f59f00' : '#2bb5a8');
  for (const sd of [-1, 1]) {
    const exx = sd * R * 0.38 + ex, eyy = -R * 0.08 + ey;
    if (o.sad) { c.strokeStyle = ol; c.lineWidth = 2.5; c.beginPath(); c.moveTo(exx - es * 0.6, eyy - es * 0.6); c.lineTo(exx + es * 0.6, eyy + es * 0.6); c.moveTo(exx + es * 0.6, eyy - es * 0.6); c.lineTo(exx - es * 0.6, eyy + es * 0.6); c.stroke(); continue; }
    if (blink) { c.strokeStyle = ol; c.lineWidth = 2; c.beginPath(); c.arc(exx, eyy - es * 0.2, es * 0.8, 0.3, Math.PI - 0.3); c.stroke(); continue; }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(exx, eyy, es, 0, TAU); c.fill(); c.strokeStyle = ol; c.lineWidth = 1.6; c.stroke();
    const ix = exx + ax * es * 0.3, iy = eyy + ay * es * 0.3 + es * 0.05;
    const ig = c.createRadialGradient(ix, iy - es * 0.2, 0, ix, iy, es * 0.68); ig.addColorStop(0, shade(iris, 0.4)); ig.addColorStop(1, shade(iris, -0.3));
    c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, es * 0.66, 0, TAU); c.fill();
    c.fillStyle = '#120d1c'; c.beginPath(); c.arc(ix, iy, es * 0.36, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - es * 0.25, iy - es * 0.28, es * 0.2, 0, TAU); c.fill(); c.beginPath(); c.arc(ix + es * 0.2, iy + es * 0.22, es * 0.09, 0, TAU); c.fill();
  }
  if (L.eyeRed) { c.globalCompositeOperation = 'lighter'; glow(ex, -R * 0.08 + ey, R * 1.1, '#ff2020', 0.35 * baseA); c.globalCompositeOperation = 'source-over'; }
  if (L.extraEye) { const n = Math.min(5, L.extraEye), s2 = es * 0.6; for (let k = 0; k < n; k++) { const xx = (k - (n - 1) / 2) * R * 0.36 + ex, yy = -R * 0.52 + ey - (k % 2) * R * 0.06; c.fillStyle = '#fff'; c.beginPath(); c.arc(xx, yy, s2, 0, TAU); c.fill(); c.strokeStyle = ol; c.lineWidth = 1.2; c.stroke(); c.fillStyle = iris; c.beginPath(); c.arc(xx + ax * s2 * 0.3, yy + ay * s2 * 0.3, s2 * 0.6, 0, TAU); c.fill(); c.fillStyle = '#120d1c'; c.beginPath(); c.arc(xx + ax * s2 * 0.3, yy + ay * s2 * 0.3, s2 * 0.32, 0, TAU); c.fill(); } }
  if (L.glasses) { c.strokeStyle = '#222'; c.lineWidth = 2; c.fillStyle = 'rgba(120,200,255,.18)'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * R * 0.38 + ex, -R * 0.08 + ey, es * 1.3, 0, TAU); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(-R * 0.38 + ex + es * 1.3, -R * 0.1 + ey); c.lineTo(R * 0.38 + ex - es * 1.3, -R * 0.1 + ey); c.stroke(); }
  if (L.monocle) { c.strokeStyle = '#fcc419'; c.lineWidth = 2; c.beginPath(); c.arc(R * 0.38 + ex, -R * 0.08 + ey, es * 1.35, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(R * 0.38 + ex + es * 0.9, -R * 0.08 + ey + es); c.quadraticCurveTo(R * 0.9, R * 0.4, R * 0.7, R * 0.7); c.lineWidth = 1; c.stroke(); }
  const mx = ex * 0.6, my = R * 0.36 + ey * 0.5;
  if (L.beak) { c.fillStyle = '#3d2b1f'; c.strokeStyle = ol; c.lineWidth = 1.5; c.beginPath(); c.moveTo(mx - R * 0.24, my - R * 0.12); c.lineTo(mx + R * 0.24, my - R * 0.12); c.lineTo(mx + ax * R * 0.4, my + R * 0.75); c.closePath(); c.fill(); c.stroke(); }
  else {
    c.strokeStyle = ol; c.lineWidth = 2; c.beginPath();
    if (o.sad) c.arc(mx, my + R * 0.15, R * 0.16, Math.PI + 0.4, -0.4);
    else if (o.rage) { c.fillStyle = '#5c0011'; c.ellipse(mx, my, R * 0.18, R * 0.13, 0, 0, TAU); c.fill(); }
    else c.arc(mx, my - R * 0.05, R * 0.16, 0.4, Math.PI - 0.4);
    c.stroke();
    if (L.fangs) { c.fillStyle = '#fff'; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(mx + sd * R * 0.14, my + R * 0.03); c.lineTo(mx + sd * R * 0.06, my + R * 0.04); c.lineTo(mx + sd * R * 0.1, my + R * 0.22); c.closePath(); c.fill(); c.lineWidth = 1; c.stroke(); } }
  }
  // headwear
  const top = L.mushroom ? -R * 1.2 : -R * 0.98;
  if (L.ears) { for (const sd of [-1, 1]) { c.save(); c.translate(sd * R * 0.42, -R * 0.85); c.rotate(sd * 0.28 + Math.sin(t * 3 + sd) * 0.06); c.fillStyle = '#f8f9fa'; c.strokeStyle = ol; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -R * 0.5, R * 0.2, R * 0.6, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffc9c9'; c.beginPath(); c.ellipse(0, -R * 0.5, R * 0.09, R * 0.42, 0, 0, TAU); c.fill(); c.restore(); } }
  if (L.horns) { for (const sd of [-1, 1]) { const g = c.createLinearGradient(sd * R * 0.3, -R * 0.7, sd * R * 1.05, -R * 1.6); g.addColorStop(0, '#5c0f0f'); g.addColorStop(1, '#e8590c'); c.fillStyle = g; c.strokeStyle = '#1a1424'; c.lineWidth = 2; c.beginPath(); c.moveTo(sd * R * 0.3, -R * 0.82); c.quadraticCurveTo(sd * R * 1.0, -R * 0.9, sd * R * 1.05, -R * 1.6); c.quadraticCurveTo(sd * R * 0.75, -R * 1.05, sd * R * 0.62, -R * 0.62); c.closePath(); c.fill(); c.stroke(); } }
  if (L.mushroom) { const g = c.createRadialGradient(-R * 0.3, -R * 1.0, 1, 0, -R * 0.7, R * 1.2); g.addColorStop(0, '#ff8787'); g.addColorStop(1, '#a51111'); c.fillStyle = g; c.strokeStyle = '#1a1424'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -R * 0.62, R * 1.12, R * 0.62, 0, Math.PI, TAU); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; for (const [a, b, r] of [[-0.55, -0.85, 0.15], [0.1, -1.05, 0.18], [0.6, -0.8, 0.13]]) { c.beginPath(); c.arc(a * R, b * R, r * R, 0, TAU); c.fill(); } }
  if (L.antenna) { const n = Math.min(3, L.antenna); for (let k = 0; k < n; k++) { const bx = (k - (n - 1) / 2) * R * 0.55 + R * 0.15; c.strokeStyle = ol; c.lineWidth = 2; c.beginPath(); c.moveTo(bx * 0.6, top + R * 0.1); c.quadraticCurveTo(bx, top - R * 0.4, bx * 1.2 + Math.sin(t * 5 + k) * 2, top - R * 0.75); c.stroke(); c.fillStyle = k % 2 ? '#ffe066' : '#ff8fab'; c.beginPath(); c.arc(bx * 1.2 + Math.sin(t * 5 + k) * 2, top - R * 0.75, R * 0.13, 0, TAU); c.fill(); c.stroke(); } }
  // sprout / flower (evolution)
  const stemH = R * (0.55 + stage * 0.09), sx = Math.sin(t * 2.5) * R * 0.06;
  c.strokeStyle = '#1f6f30'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, top + R * 0.05); c.quadraticCurveTo(sx, top - stemH * 0.5, sx * 1.5, top - stemH); c.stroke();
  c.strokeStyle = '#40c057'; c.lineWidth = 1.8; c.stroke();
  if (stage >= 4) { c.fillStyle = '#2b8a3e'; for (const k of [0.35, 0.65]) { c.beginPath(); c.moveTo(sx * k, top - stemH * k); c.lineTo(sx * k + R * 0.15, top - stemH * k - R * 0.05); c.lineTo(sx * k, top - stemH * k - R * 0.1); c.fill(); } }
  const nLeaf = 1 + (stage >= 1 ? 1 : 0) + (L.leaf2 || 0);
  for (let k = 0; k < Math.min(5, nLeaf); k++) {
    const sd = k % 2 ? -1 : 1, ly = top - stemH * (0.35 + 0.18 * Math.floor(k / 2)), ls = R * (0.44 + 0.04 * stage);
    c.save(); c.translate(sx * 0.5, ly); c.rotate(sd * (0.6 + Math.sin(t * 3 + k) * 0.12));
    const g = c.createLinearGradient(0, 0, sd * ls, -ls * 0.4); g.addColorStop(0, '#2f9e44'); g.addColorStop(1, '#8ce99a'); c.fillStyle = g; c.strokeStyle = '#1b4d2a'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sd * ls * 0.6, -ls * 0.75, sd * ls * 1.25, -ls * 0.15); c.quadraticCurveTo(sd * ls * 0.6, ls * 0.28, 0, 0); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(27,77,42,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(sd * ls * 0.95, -ls * 0.18); c.stroke(); c.restore();
  }
  const fxp = sx * 1.5, fyp = top - stemH;
  const petal = L.tint_blue ? '#74c0fc' : L.tint_red ? '#ff6b6b' : L.tint_purple ? '#b197fc' : L.tint_gold ? '#ffd43b' : L.tint_green ? '#a9e34b' : stage >= 5 ? '#e64980' : '#ff8fab';
  if (stage === 2) { const g = c.createLinearGradient(fxp, fyp - R * 0.4, fxp, fyp); g.addColorStop(0, shade(petal, 0.3)); g.addColorStop(1, shade(petal, -0.3)); c.fillStyle = g; c.strokeStyle = '#1a1424'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(fxp, fyp - R * 0.12, R * 0.17, R * 0.27, 0, 0, TAU); c.fill(); c.stroke(); }
  else if (stage >= 3) {
    const np = stage >= 4 ? 7 : 5, pr = R * (0.24 + 0.05 * (stage - 3));
    if (stage >= 5) { c.globalCompositeOperation = 'lighter'; glow(fxp, fyp, pr * 3, petal, 0.5 * baseA); c.globalCompositeOperation = 'source-over'; }
    c.save(); c.translate(fxp, fyp); c.rotate(stage >= 6 ? t * 1.2 : Math.sin(t) * 0.1);
    for (let k = 0; k < np; k++) { c.save(); c.rotate(k / np * TAU); const pc = stage >= 6 ? `hsl(${(k * 50 + t * 60) % 360},90%,70%)` : petal; c.fillStyle = pc; c.strokeStyle = '#1a1424'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, -pr * 1.05, pr * 0.55, pr, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(0, -pr * 1.25, pr * 0.2, pr * 0.45, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = stage >= 5 ? '#ffd43b' : '#fff3bf'; c.beginPath(); c.arc(0, 0, pr * 0.6, 0, TAU); c.fill(); c.stroke(); c.restore();
  }
  if (L.crown) { const cy = top + R * 0.05, g = c.createLinearGradient(0, cy - R * 0.55, 0, cy); g.addColorStop(0, '#fff3bf'); g.addColorStop(1, '#f59f00'); c.fillStyle = g; c.strokeStyle = '#1a1424'; c.lineWidth = 1.5; poly(c, [-R * 0.5, cy, -R * 0.55, cy - R * 0.45, -R * 0.25, cy - R * 0.2, 0, cy - R * 0.55, R * 0.25, cy - R * 0.2, R * 0.55, cy - R * 0.45, R * 0.5, cy]); c.fill(); c.stroke(); c.fillStyle = '#e03131'; c.beginPath(); c.arc(0, cy - R * 0.15, R * 0.08, 0, TAU); c.fill(); }
  if (L.magnet) { c.save(); c.translate(R * 0.85, -R * 0.75); c.rotate(0.5); drawIcon('magnet', 0, 0, R * 0.32, '#e03131'); c.restore(); }
  if (L.gears) { c.save(); c.translate(-R * 0.95, -R * 0.15); c.rotate(t * 2); c.fillStyle = '#adb5bd'; c.strokeStyle = '#1a1424'; c.lineWidth = 1.2; const gn = 8; c.beginPath(); for (let k = 0; k < gn * 2; k++) { const r = k % 2 ? R * 0.2 : R * 0.3, a = k / (gn * 2) * TAU; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1a1424'; c.beginPath(); c.arc(0, 0, R * 0.07, 0, TAU); c.fill(); c.restore(); }
  if (L.stars) { const n = Math.min(6, 2 + L.stars); for (let k = 0; k < n; k++) { const a = t * 1.5 + k / n * TAU, xx = Math.cos(a) * R * 1.7, yy = Math.sin(a) * R * 1.2, ss = R * 0.13 * (1 + 0.3 * Math.sin(t * 6 + k)); c.fillStyle = '#fff3bf'; poly(c, [xx, yy - ss * 2, xx + ss * 0.5, yy - ss * 0.5, xx + ss * 2, yy, xx + ss * 0.5, yy + ss * 0.5, xx, yy + ss * 2, xx - ss * 0.5, yy + ss * 0.5, xx - ss * 2, yy, xx - ss * 0.5, yy - ss * 0.5]); c.fill(); } }
  if (L.halo) { const hy = fyp - R * 0.55 + Math.sin(t * 3) * 2; c.globalCompositeOperation = 'lighter'; glow(fxp, hy, R * 0.9, '#ffe066', 0.5 * baseA); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#ffe066'; c.lineWidth = 3; c.beginPath(); c.ellipse(fxp, hy, R * 0.55, R * 0.16, 0, 0, TAU); c.stroke(); }
  if (o.active) drawIcon(o.active.icon, R * 1.25, R * 0.5 + Math.sin(t * 3) * 1.5, R * 0.36, o.active.col);
  c.restore();
}

/* ---------- monsters: baked bodies + live parts ---------- */
const MSCALE = 2; const monCache = {};
function bodyPath(c, shape, r) {
  c.beginPath();
  switch (shape) {
    case 'blob': c.moveTo(-r, r * 0.45); c.bezierCurveTo(-r * 1.1, -r * 0.6, -r * 0.5, -r * 1.0, 0, -r * 0.95); c.bezierCurveTo(r * 0.5, -r * 1.0, r * 1.1, -r * 0.6, r, r * 0.45); c.quadraticCurveTo(r * 0.9, r * 0.85, 0, r * 0.85); c.quadraticCurveTo(-r * 0.9, r * 0.85, -r, r * 0.45); break;
    case 'round': case 'bat': c.arc(0, 0, r, 0, TAU); break;
    case 'bug': c.ellipse(0, 0, r * 1.05, r * 0.88, 0, 0, TAU); break;
    case 'shell': c.moveTo(-r * 1.15, r * 0.45); c.bezierCurveTo(-r * 1.15, -r * 1.1, r * 1.15, -r * 1.1, r * 1.15, r * 0.45); c.quadraticCurveTo(0, r * 0.75, -r * 1.15, r * 0.45); break;
    case 'tall': rr(c, -r * 0.8, -r * 1.1, r * 1.6, r * 2.05, r * 0.7); break;
    case 'worm': c.ellipse(0, -r * 0.25, r * 0.85, r * 0.95, 0, 0, TAU); break;
    case 'quad': c.ellipse(0, 0, r * 1.25, r * 0.85, 0, 0, TAU); break;
    case 'ghost': c.arc(0, -r * 0.15, r, Math.PI, 0); c.lineTo(r, r * 0.8); for (let k = 0; k < 6; k++) c.lineTo(r - (k + 0.5) / 6 * r * 2, r * (k % 2 ? 0.8 : 0.5)); c.lineTo(-r, r * 0.8); c.closePath(); break;
    case 'slime': c.moveTo(-r * 1.15, r * 0.75); c.bezierCurveTo(-r * 1.2, -r * 0.2, -r * 0.6, -r * 1.05, 0, -r * 1.0); c.bezierCurveTo(r * 0.6, -r * 1.05, r * 1.2, -r * 0.2, r * 1.15, r * 0.75); c.closePath(); break;
    case 'crystal': poly(c, [0, -r * 1.25, r * 0.85, -r * 0.45, r * 0.9, r * 0.5, 0, r * 0.95, -r * 0.9, r * 0.5, -r * 0.85, -r * 0.45]); break;
    case 'flame': c.moveTo(0, -r * 1.35); c.bezierCurveTo(r * 0.5, -r * 0.6, r * 1.1, -r * 0.3, r * 0.95, r * 0.35); c.bezierCurveTo(r * 0.8, r * 0.95, -r * 0.8, r * 0.95, -r * 0.95, r * 0.35); c.bezierCurveTo(-r * 1.1, -r * 0.3, -r * 0.4, -r * 0.5, 0, -r * 1.35); break;
    case 'skull': c.arc(0, -r * 0.15, r * 0.92, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(r * 0.55, r * 0.9); c.lineTo(-r * 0.55, r * 0.9); c.closePath(); break;
    case 'mech': rr(c, -r, -r * 0.9, r * 2, r * 1.8, r * 0.3); break;
    case 'eye': c.arc(0, 0, r, 0, TAU); break;
    case 'hood': c.moveTo(0, -r * 1.3); c.quadraticCurveTo(r * 0.95, -r * 0.8, r * 1.0, r * 0.9); c.lineTo(-r * 1.0, r * 0.9); c.quadraticCurveTo(-r * 0.95, -r * 0.8, 0, -r * 1.3); break;
    case 'chest': rr(c, -r * 1.1, -r * 0.6, r * 2.2, r * 1.4, r * 0.25); break;
    default: c.arc(0, 0, r, 0, TAU);
  }
}
function bakeMonster(id) {
  if (monCache[id]) return monCache[id];
  const d = MON[id], r = d.r * MSCALE, pad = r * 1.9, S = Math.ceil(pad * 2), cv = mkCanvas(S, S), c = cv.getContext('2d');
  c.translate(S / 2, S / 2); c.lineJoin = 'round'; c.lineCap = 'round';
  hackLW(c, 6); const ol = shade(d.col2, -0.55), lw = 3.6 * MSCALE, f = new Set(d.feat);
  // back features
  if (f.has('mane')) { c.fillStyle = shade(d.col, -0.08); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.32, 0, TAU); c.fill(); } }
  if (f.has('petals')) { for (let k = 0; k < 8; k++) { c.save(); c.rotate(k / 8 * TAU); c.fillStyle = k % 2 ? '#ffd43b' : '#ffa94d'; c.strokeStyle = ol; c.lineWidth = lw * 0.7; c.beginPath(); c.ellipse(0, -r * 1.15, r * 0.3, r * 0.42, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
  if (f.has('spikes')) { c.fillStyle = shade(d.col2, -0.2); c.strokeStyle = ol; c.lineWidth = lw * 0.6; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(a - 0.2) * r * 0.85, Math.sin(a - 0.2) * r * 0.85); c.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4); c.lineTo(Math.cos(a + 0.2) * r * 0.85, Math.sin(a + 0.2) * r * 0.85); c.closePath(); c.fill(); c.stroke(); } }
  if (f.has('sack')) { c.fillStyle = '#c08552'; c.strokeStyle = ol; c.lineWidth = lw * 0.7; c.beginPath(); c.ellipse(r * 0.9, -r * 0.3, r * 0.6, r * 0.7, 0.3, 0, TAU); c.fill(); c.stroke(); txt('$', r * 0.9, -r * 0.25, Math.round(r * 0.6), '#ffe066', 'center', false, c); }
  if (d.shape === 'worm') { for (let k = 2; k >= 1; k--) { const g = c.createRadialGradient(-r * 0.2, r * 0.4 * k - r * 0.2, 1, 0, r * 0.45 * k, r * 0.8); g.addColorStop(0, shade(d.col, 0.25)); g.addColorStop(1, d.col2); c.fillStyle = g; c.strokeStyle = ol; c.lineWidth = lw; c.beginPath(); c.ellipse(0, r * 0.45 * k, r * (0.8 - k * 0.08), r * 0.5, 0, 0, TAU); c.fill(); c.stroke(); } }
  // body with shading
  bodyPath(c, d.shape, r);
  const g = c.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.3);
  g.addColorStop(0, shade(d.col, 0.45)); g.addColorStop(0.5, d.col); g.addColorStop(1, d.col2);
  c.fillStyle = g; c.fill(); c.lineWidth = lw; c.strokeStyle = ol; c.stroke();
  c.save(); bodyPath(c, d.shape, r); c.clip();
  // inner details
  if (d.shape === 'shell') { c.strokeStyle = rgba(ol, 0.5); c.lineWidth = lw * 0.6; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * r * 0.5, -r * 0.8); c.lineTo(k * r * 0.6, r * 0.5); c.stroke(); } c.beginPath(); c.moveTo(-r * 1.1, -r * 0.1); c.quadraticCurveTo(0, -r * 0.4, r * 1.1, -r * 0.1); c.stroke(); }
  if (f.has('moss')) { c.fillStyle = '#5c940d'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(rand(-r, r), -r * 0.7 + rand(-r * 0.2, r * 0.3), r * rand(0.18, 0.3), 0, TAU); c.fill(); } }
  if (f.has('stripes')) { c.fillStyle = '#212529'; for (let k = -1; k <= 1; k++) c.fillRect(-r * 1.2, k * r * 0.5 + r * 0.05, r * 2.4, r * 0.2); }
  if (f.has('spots')) { c.fillStyle = rgba('#ffffff', 0.35); for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(rand(-r * 0.7, r * 0.7), rand(-r * 0.2, r * 0.7), r * rand(0.1, 0.2), 0, TAU); c.fill(); } }
  if (f.has('shellbug')) { c.strokeStyle = rgba(ol, 0.7); c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(0, -r * 0.3); c.lineTo(0, r); c.stroke(); }
  if (f.has('bubbles')) { c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(rand(-r * 0.6, r * 0.6), rand(-r * 0.2, r * 0.6), r * rand(0.06, 0.14), 0, TAU); c.fill(); } }
  if (d.shape === 'crystal') { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(0, -r * 1.25); c.lineTo(0, r * 0.95); c.moveTo(-r * 0.85, -r * 0.45); c.lineTo(r * 0.9, r * 0.5); c.stroke(); }
  if (d.shape === 'mech') { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-r, r * 0.35, r * 2, r * 0.1); c.fillStyle = '#ced4da'; for (const [a, b] of [[-0.75, -0.65], [0.75, -0.65], [-0.75, 0.65], [0.75, 0.65]]) { c.beginPath(); c.arc(a * r, b * r, r * 0.07, 0, TAU); c.fill(); } }
  if (d.shape === 'hood') { c.fillStyle = '#0b0712'; c.beginPath(); c.ellipse(0, -r * 0.2, r * 0.55, r * 0.5, 0, 0, TAU); c.fill(); }
  if (d.shape === 'chest') { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-r * 1.1, -r * 0.05, r * 2.2, r * 0.12); c.fillStyle = '#fcc419'; c.fillRect(-r * 0.15, -r * 0.2, r * 0.3, r * 0.35); }
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.55, r * 0.35, r * 0.18, -0.5, 0, TAU); c.fill();
  c.restore();
  // front features
  if (f.has('leaf')) { c.strokeStyle = '#2b8a3e'; c.lineWidth = lw; c.beginPath(); c.moveTo(0, -r * 0.9); c.lineTo(r * 0.1, -r * 1.35); c.stroke(); c.fillStyle = '#8ce99a'; c.strokeStyle = ol; c.lineWidth = lw * 0.6; c.beginPath(); c.ellipse(r * 0.35, -r * 1.4, r * 0.35, r * 0.17, -0.4, 0, TAU); c.fill(); c.stroke(); }
  if (f.has('cap')) { const cg = c.createRadialGradient(-r * 0.3, -r * 1.0, 1, 0, -r * 0.7, r * 1.4); cg.addColorStop(0, shade(d.col2, 0.6)); cg.addColorStop(1, d.col2); c.fillStyle = cg; c.strokeStyle = ol; c.lineWidth = lw; c.beginPath(); c.ellipse(0, -r * 0.55, r * 1.3, r * 0.75, 0, Math.PI, TAU); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, s] of [[-0.6, -0.85, 0.16], [0.05, -1.1, 0.2], [0.65, -0.8, 0.14]]) { c.beginPath(); c.arc(a * r, b * r, s * r, 0, TAU); c.fill(); } }
  if (f.has('horns')) { for (const sd of [-1, 1]) { c.fillStyle = '#f1f3f5'; c.strokeStyle = ol; c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(sd * r * 0.35, -r * 0.75); c.quadraticCurveTo(sd * r * 0.9, -r * 0.9, sd * r * 0.95, -r * 1.45); c.quadraticCurveTo(sd * r * 0.7, -r * 1.0, sd * r * 0.65, -r * 0.55); c.closePath(); c.fill(); c.stroke(); } }
  if (f.has('ears')) { for (const sd of [-1, 1]) { c.fillStyle = d.col; c.strokeStyle = ol; c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(sd * r * 0.6, -r * 0.5); c.lineTo(sd * r * 1.5, -r * 0.9); c.lineTo(sd * r * 0.85, -r * 0.1); c.closePath(); c.fill(); c.stroke(); } }
  if (f.has('helm')) { c.fillStyle = '#495057'; c.strokeStyle = ol; c.lineWidth = lw; c.beginPath(); c.arc(0, -r * 0.1, r * 1.02, Math.PI, 0); c.lineTo(r * 1.02, r * 0.1); c.lineTo(-r * 1.02, r * 0.1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#0b0712'; c.fillRect(-r * 0.7, -r * 0.3, r * 1.4, r * 0.2); c.fillStyle = '#e03131'; c.beginPath(); c.moveTo(0, -r * 1.1); c.quadraticCurveTo(r * 0.6, -r * 1.6, r * 0.9, -r * 1.2); c.lineTo(0, -r * 0.95); c.fill(); }
  if (f.has('teeth')) { c.fillStyle = '#2b0006'; c.beginPath(); c.ellipse(0, r * 0.35, r * 0.55, r * 0.28, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * r * 0.2 - r * 0.08, r * 0.12); c.lineTo(k * r * 0.2 + r * 0.08, r * 0.12); c.lineTo(k * r * 0.2, r * 0.32); c.fill(); } }
  if (f.has('gem')) { c.fillStyle = '#ff6b6b'; c.strokeStyle = ol; c.lineWidth = lw * 0.6; poly(c, [0, -r * 0.75, r * 0.2, -r * 0.5, 0, -r * 0.25, -r * 0.2, -r * 0.5]); c.fill(); c.stroke(); }
  if (f.has('bow')) { c.strokeStyle = '#8d6e63'; c.lineWidth = lw * 0.9; c.beginPath(); c.arc(r * 1.05, r * 0.1, r * 0.7, -1.2, 1.2); c.stroke(); c.strokeStyle = '#f1f3f5'; c.lineWidth = lw * 0.3; c.beginPath(); c.moveTo(r * 1.05 + Math.cos(-1.2) * r * 0.7, r * 0.1 + Math.sin(-1.2) * r * 0.7); c.lineTo(r * 1.05 + Math.cos(1.2) * r * 0.7, r * 0.1 + Math.sin(1.2) * r * 0.7); c.stroke(); }
  if (f.has('shovel')) { c.strokeStyle = '#8d6e63'; c.lineWidth = lw; c.beginPath(); c.moveTo(r * 1.1, -r * 0.9); c.lineTo(r * 1.0, r * 0.8); c.stroke(); c.fillStyle = '#adb5bd'; c.strokeStyle = ol; c.lineWidth = lw * 0.5; c.beginPath(); c.ellipse(r * 1.0, r * 0.95, r * 0.25, r * 0.35, 0, 0, TAU); c.fill(); c.stroke(); }
  if (f.has('bones')) { c.fillStyle = '#f8f9fa'; c.strokeStyle = ol; c.lineWidth = lw * 0.5; for (let k = 0; k < 3; k++) { c.save(); c.translate(rand(-r * 0.6, r * 0.6), r * 0.55); c.rotate(rand(-1, 1)); rr(c, -r * 0.45, -r * 0.08, r * 0.9, r * 0.16, r * 0.08); c.fill(); c.stroke(); c.restore(); } }
  if (f.has('gun')) { c.fillStyle = '#343a40'; c.strokeStyle = ol; c.lineWidth = lw * 0.6; c.fillRect(-r * 0.2, -r * 1.35, r * 0.4, r * 0.6); c.strokeRect(-r * 0.2, -r * 1.35, r * 0.4, r * 0.6); }
  if (f.has('scope')) { c.fillStyle = '#212529'; c.fillRect(-r * 0.15, -r * 1.25, r * 0.3, r * 0.45); }
  if (f.has('fuse')) { c.strokeStyle = '#ced4da'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.4, -r * 1.5, r * 0.6, -r * 1.4); c.stroke(); }
  if (f.has('hoodGhost')) { c.fillStyle = 'rgba(30,20,40,.55)'; c.beginPath(); c.arc(0, -r * 0.25, r * 0.85, Math.PI, 0); c.lineTo(r * 0.6, r * 0.1); c.lineTo(-r * 0.6, r * 0.1); c.closePath(); c.fill(); }
  if (f.has('flameHand')) { c.fillStyle = '#ffa94d'; c.beginPath(); c.arc(r * 1.0, r * 0.3, r * 0.25, 0, TAU); c.fill(); }
  const out = { cv, S: S / MSCALE }; monCache[id] = out; return out;
}
const EYE_CFG = { blob: [0.38, -0.1, 0.3], round: [0.38, -0.12, 0.3], bat: [0.36, -0.1, 0.3], bug: [0.4, -0.05, 0.28], shell: [0.4, 0.05, 0.24], tall: [0.32, -0.4, 0.26], worm: [0.35, -0.45, 0.25], quad: [0.42, -0.1, 0.24], ghost: [0.35, -0.2, 0.25], slime: [0.38, -0.1, 0.27], crystal: [0.32, -0.15, 0.22], flame: [0.32, 0.05, 0.25], skull: [0.36, -0.2, 0.27], mech: [0, -0.2, 0.36], eye: [0, 0, 0.62], hood: [0.22, -0.2, 0.17], chest: [0.4, -0.3, 0.2] };
function drawMonster(e, t, lx, ly, scary) {
  const d = MON[e.type], b = bakeMonster(e.type), c = ctx, r = e.r, s = r / d.r;
  const arch = d.arch;
  c.save(); c.translate(e.x, e.y);
  if (e.burrow) { // underground mound
    c.fillStyle = 'rgba(60,40,20,.5)'; c.beginPath(); c.ellipse(0, r * 0.5, r * 1.1, r * 0.45, 0, 0, TAU); c.fill(); c.fillStyle = rgba(d.col2, 0.6); for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(Math.sin(t * 9 + k) * r * 0.6, r * 0.4 + Math.cos(t * 7 + k) * 3, 3, 0, TAU); c.fill(); } c.restore(); return;
  }
  // shadow
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, r * 0.95, r * 1.0, r * 0.32, 0, 0, TAU); c.fill();
  if (e.elite) { c.globalCompositeOperation = 'lighter'; glow(0, 0, r * 2.4, e.eliteCol, 0.55 + 0.2 * Math.sin(t * 8)); c.globalCompositeOperation = 'source-over'; }
  if (d.feat.includes('glow')) { c.globalCompositeOperation = 'lighter'; glow(0, 0, r * 2.6, d.col, 0.45); c.globalCompositeOperation = 'source-over'; }
  if ((arch === 'ghost' || d.shape === 'ghost') && !PXSPRITE) c.globalAlpha = 0.55 + 0.3 * Math.sin(e.t * 4);
  // legs (behind)
  const walk = Math.sin(e.t * 14);
  if (d.shape === 'bug' || d.shape === 'quad' || d.shape === 'shell') {
    const n = d.shape === 'bug' ? 3 : 2; c.strokeStyle = shade(d.col2, -0.5); c.lineWidth = 2.5 * s; c.lineCap = 'round';
    for (const sd of [-1, 1]) for (let k = 0; k < n; k++) { const bx = sd * r * (0.45 + k * 0.25), by = r * 0.45; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + sd * r * 0.25, by + r * 0.45 + (k % 2 ? walk : -walk) * r * 0.15); c.stroke(); }
  }
  if (d.feat.includes('wings')) {
    const f = Math.sin(t * 30 + e.ph) * 0.6; c.fillStyle = d.shape === 'bat' ? shade(d.col2, -0.2) : 'rgba(230,245,255,.65)'; c.strokeStyle = shade(d.col2, -0.5); c.lineWidth = 1.5;
    for (const sd of [-1, 1]) { c.save(); c.scale(sd, 1); c.translate(r * 0.5, -r * 0.3); c.rotate(-0.4 + f); c.beginPath(); if (d.shape === 'bat') { c.moveTo(0, 0); c.lineTo(r * 1.4, -r * 0.6); c.lineTo(r * 1.2, r * 0.1); c.lineTo(r * 0.8, -r * 0.05); c.lineTo(r * 0.6, r * 0.35); c.closePath(); } else c.ellipse(r * 0.6, -r * 0.2, r * 0.7, r * 0.35, -0.3, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  }
  // body sprite with squash
  const sq = arch === 'tank' ? 1 + Math.sin(e.t * 4) * 0.03 : 1 + Math.sin(e.t * 9 + e.ph) * 0.06;
  c.save(); c.scale((2 - sq) * s, sq * s);
  if (e.windup) c.rotate(Math.sin(t * 40) * 0.08);
  c.drawImage(typeof artScaled === 'function' ? artScaled(b.cv, s / MSCALE) : b.cv, -b.S / 2, -b.S / 2, b.S, b.S); c.restore();
  if (e.flash > 0) { c.globalAlpha = Math.min(1, e.flash * 10) * 0.8; c.globalCompositeOperation = 'lighter'; glow(0, 0, r * 1.4, '#ffffff', 1); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  // eyes
  const ec = EYE_CFG[d.shape] || EYE_CFG.round, red = scary || e.elite;
  if (d.shape === 'eye') {
    const es = r * ec[2]; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, es, 0, TAU); c.fill(); c.strokeStyle = '#1a1424'; c.lineWidth = 2; c.stroke();
    c.fillStyle = d.bc; c.beginPath(); c.arc(lx * es * 0.35, ly * es * 0.35, es * 0.55, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.ellipse(lx * es * 0.4, ly * es * 0.4, es * 0.18, es * 0.4, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(lx * es * 0.35 - es * 0.2, ly * es * 0.35 - es * 0.25, es * 0.12, 0, TAU); c.fill();
    if (d.feat.includes('tentacles')) { c.strokeStyle = d.col2; c.lineWidth = 3; for (let k = 0; k < 4; k++) { const bx = (k - 1.5) * r * 0.4; c.beginPath(); c.moveTo(bx, r * 0.8); c.quadraticCurveTo(bx + Math.sin(t * 4 + k) * 6, r * 1.3, bx + Math.sin(t * 4 + k + 1) * 9, r * 1.6); c.stroke(); } }
  } else if (d.shape === 'mech') {
    const es = r * 0.3; c.fillStyle = '#1a1424'; rr(c, -r * 0.7, -r * 0.45, r * 1.4, r * 0.5, 4); c.fill(); c.globalCompositeOperation = 'lighter'; glow(lx * r * 0.35, -r * 0.2, es * 2, red ? '#ff2b2b' : '#66d9e8', 0.9); c.globalCompositeOperation = 'source-over'; c.fillStyle = red ? '#ff6b6b' : '#c5f6fa'; c.beginPath(); c.arc(lx * r * 0.35, -r * 0.2, es * 0.45, 0, TAU); c.fill();
  } else if (d.shape === 'chest') {
    if (!e.dormant) { c.fillStyle = '#ff2b2b'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * r * 0.4, -r * 0.3, r * 0.14, 0, TAU); c.fill(); } }
  } else if (d.shape === 'hood' || d.shape === 'skull') {
    const col = d.shape === 'skull' ? (red ? '#ff2b2b' : '#66d9e8') : (red ? '#ff2b2b' : d.bc);
    for (const sd of [-1, 1]) { const x = sd * r * ec[0] + lx * r * 0.08, y = r * ec[1] + ly * r * 0.08; if (d.shape === 'skull') { c.fillStyle = '#1a1424'; c.beginPath(); c.arc(sd * r * ec[0], r * ec[1], r * ec[2], 0, TAU); c.fill(); } c.globalCompositeOperation = 'lighter'; glow(x, y, r * 0.35, col, 0.9); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 0.07, 0, TAU); c.fill(); }
  } else {
    const es = r * ec[2], blink = !PXSPRITE && ((t + e.ph) % 3.7) < 0.1;
    for (const sd of [-1, 1]) {
      const x = sd * r * ec[0] + lx * r * 0.13, y = r * ec[1] + ly * r * 0.12;
      if (blink) { c.strokeStyle = '#1a1424'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - es, y); c.lineTo(x + es, y); c.stroke(); continue; }
      c.fillStyle = red ? '#ffd8d8' : '#fff'; c.beginPath(); c.arc(x, y, es, 0, TAU); c.fill(); c.strokeStyle = '#1a1424'; c.lineWidth = 1.5; c.stroke();
      if (red) { c.globalCompositeOperation = 'lighter'; glow(x + lx * es * 0.35, y + ly * es * 0.35, es * 1.6, '#ff2020', 0.7); c.globalCompositeOperation = 'source-over'; }
      c.fillStyle = red ? '#c00000' : '#1a1424'; c.beginPath(); c.arc(x + lx * es * 0.38, y + ly * es * 0.38, es * 0.52, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + lx * es * 0.38 - es * 0.18, y + ly * es * 0.38 - es * 0.2, es * 0.17, 0, TAU); c.fill();
      if (arch !== 'swarm' || red) { c.strokeStyle = '#1a1424'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + sd * es * 1.3, y - es * 1.3); c.lineTo(x - sd * es * 0.5, y - es * 0.65); c.stroke(); }
    }
  }
  if (d.feat.includes('prop')) { c.strokeStyle = '#495057'; c.lineWidth = 3; const a = t * 40; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.8, -r * 1.1); c.lineTo(-Math.cos(a) * r * 0.8, -r * 1.1); c.stroke(); }
  if (d.feat.includes('fuse') || arch === 'bomber') { const near = e.near; c.globalCompositeOperation = 'lighter'; glow(r * 0.6, -r * 1.4, 8 + (Math.floor(t * (near ? 24 : 8)) % 2) * 6, '#ffa94d', 1); c.globalCompositeOperation = 'source-over'; }
  if (d.feat.includes('rift')) { c.save(); c.rotate(t * 2); c.strokeStyle = rgba('#d0bfff', 0.6); c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.arc(0, 0, r * 1.4, 0, TAU); c.stroke(); c.restore(); }
  c.globalAlpha = 1;
  if (!PXSPRITE && (e.elite || arch === 'tank' || arch === 'rich' || arch === 'summoner') && e.hp < e.maxHp) { c.fillStyle = 'rgba(0,0,0,.6)'; rr(c, -r, -r - 14, r * 2, 5, 2); c.fill(); c.fillStyle = e.elite ? e.eliteCol : '#ff6b6b'; c.fillRect(-r + 1, -r - 13, (r * 2 - 2) * Math.max(0, e.hp / e.maxHp), 3); }
  if (e.stolen && !PXSPRITE) { drawIcon('bag', r * 0.9, -r * 0.6, 7, '#ffd43b'); }
  c.restore();
}

/* ---------- bosses ---------- */
function bodyGrad(c, r, col, col2) { return col; const g = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.2); g.addColorStop(0, shade(col, 0.45)); g.addColorStop(0.55, col); g.addColorStop(1, col2); return g; }
function bossEyes(c, r, lx, ly, n = 2, sz = 0.2, sp = 0.4, y = -0.15) {
  for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * r * sp + lx * r * 0.1, yy = r * y + ly * r * 0.1, es = r * sz; c.fillStyle = '#ffe3e3'; c.beginPath(); c.arc(x, yy, es, 0, TAU); c.fill(); c.strokeStyle = '#1a1424'; c.lineWidth = 2; c.stroke(); c.globalCompositeOperation = 'lighter'; glow(x + lx * es * 0.3, yy + ly * es * 0.3, es * 1.8, '#ff2020', 0.8); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#b00000'; c.beginPath(); c.arc(x + lx * es * 0.35, yy + ly * es * 0.35, es * 0.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + lx * es * 0.35 - es * 0.15, yy + ly * es * 0.35 - es * 0.18, es * 0.15, 0, TAU); c.fill(); c.strokeStyle = '#1a1424'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - es * 1.2, yy - es * 1.4 + (k % 2 ? 0 : es * 0.5)); c.lineTo(x + es * 1.2, yy - es * 1.4 + (k % 2 ? es * 0.5 : 0)); c.stroke(); }
}
function drawBoss(e, t, lx, ly) {
  const c = ctx, r = e.r, B = e.def; c.save(); c.translate(e.x, e.y);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, r * 0.95, r * 1.1, r * 0.35, 0, 0, TAU); c.fill();
  c.globalCompositeOperation = 'lighter'; glow(0, 0, r * 2.6, B.col, 0.35 + 0.1 * Math.sin(t * 3)); c.globalCompositeOperation = 'source-over';
  const fl = e.flash > 0, col = fl ? '#ffffff' : B.col, col2 = B.col2;
  c.lineWidth = 3; c.strokeStyle = '#140a14';
  switch (e.kind) {
    case 'maw': {
      if (e.st === 1 && Math.floor(t * 16) % 2) c.globalAlpha = 0.7;
      c.fillStyle = bodyGrad(c, r, col, col2); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
      for (let k = 0; k < 9; k++) { const a = -Math.PI * 0.95 + k * 0.24; c.fillStyle = shade(col2, -0.2); c.beginPath(); c.moveTo(Math.cos(a - 0.1) * r, Math.sin(a - 0.1) * r); c.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); c.lineTo(Math.cos(a + 0.1) * r, Math.sin(a + 0.1) * r); c.fill(); c.stroke(); }
      const open = e.st === 2 ? 0.55 : 0.28 + Math.sin(t * 6) * 0.06; c.fillStyle = '#2b0006'; c.beginPath(); c.ellipse(lx * r * 0.15, r * 0.3 + ly * r * 0.1, r * 0.65, r * open, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#fff'; for (let k = 0; k < 7; k++) { const x = (k - 3) * r * 0.18 + lx * r * 0.15, y0 = r * 0.3 - r * open + 2; c.beginPath(); c.moveTo(x - r * 0.07, y0); c.lineTo(x + r * 0.07, y0); c.lineTo(x, y0 + r * 0.18); c.fill(); const y1 = r * 0.3 + r * open - 2; c.beginPath(); c.moveTo(x - r * 0.07, y1); c.lineTo(x + r * 0.07, y1); c.lineTo(x, y1 - r * 0.15); c.fill(); }
      c.fillStyle = '#ff8787'; c.beginPath(); c.ellipse(lx * r * 0.15, r * 0.45, r * 0.3, r * 0.12, 0, 0, TAU); c.fill();
      bossEyes(c, r, lx, ly, 2, 0.16, 0.6, -0.45); break;
    }
    case 'queen': {
      c.save(); c.rotate(t * 1.2); for (let k = 0; k < 10; k++) { c.save(); c.rotate(k / 10 * TAU); const g = c.createLinearGradient(0, -r * 0.5, 0, -r * 1.9); g.addColorStop(0, '#c2255c'); g.addColorStop(1, '#ffc9e3'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -r * 1.15, r * 0.36, r * 0.7, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } c.restore();
      c.fillStyle = bodyGrad(c, r * 0.75, col, col2); c.beginPath(); c.arc(0, 0, r * 0.75, 0, TAU); c.fill(); c.stroke(); bossEyes(c, r * 0.75, lx, ly, 2, 0.22, 0.45, -0.1);
      const g = c.createLinearGradient(0, -r * 1.2, 0, -r * 0.6); g.addColorStop(0, '#fff3bf'); g.addColorStop(1, '#f59f00'); c.fillStyle = g; poly(c, [-r * 0.4, -r * 0.6, -r * 0.45, -r * 1.0, -r * 0.2, -r * 0.8, 0, -r * 1.15, r * 0.2, -r * 0.8, r * 0.45, -r * 1.0, r * 0.4, -r * 0.6]); c.fill(); c.stroke(); break;
    }
    case 'watcher': {
      for (let k = 0; k < 7; k++) { c.strokeStyle = '#5f3dc4'; c.lineWidth = 6; const bx = (k - 3) * r * 0.28; c.beginPath(); c.moveTo(bx, r * 0.6); c.quadraticCurveTo(bx + Math.sin(t * 3 + k) * 14, r * 1.2, bx + Math.sin(t * 3 + k + 1) * 18, r * 1.7); c.stroke(); }
      c.strokeStyle = '#140a14'; c.lineWidth = 3; c.fillStyle = bodyGrad(c, r, col, '#adb5bd'); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(220,30,30,.55)'; c.lineWidth = 1.5; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); c.quadraticCurveTo(Math.cos(a + 0.3) * r * 0.7, Math.sin(a + 0.3) * r * 0.7, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55); c.stroke(); }
      const ix = lx * r * 0.3, iy = ly * r * 0.3; const ig = c.createRadialGradient(ix, iy, 0, ix, iy, r * 0.5); ig.addColorStop(0, '#fff3bf'); ig.addColorStop(1, '#e67700'); c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, r * 0.47, 0, TAU); c.fill();
      c.fillStyle = '#000'; c.beginPath(); c.ellipse(ix * 1.2, iy * 1.2, r * 0.12, r * 0.34, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ix - r * 0.18, iy - r * 0.2, r * 0.08, 0, TAU); c.fill();
      c.strokeStyle = '#140a14'; c.lineWidth = 3; break;
    }
    case 'colossus': {
      for (const sd of [-1, 1]) { c.fillStyle = bodyGrad(c, r * 0.45, '#adb5bd', col2); c.beginPath(); c.arc(sd * r * 1.05, r * 0.15 + Math.sin(t * 2 + sd) * 4 + (e.st === 1 ? -r * 0.4 : 0), r * 0.42, 0, TAU); c.fill(); c.stroke(); }
      c.fillStyle = bodyGrad(c, r, col, col2); poly(c, [-r * 0.9, -r * 0.6, -r * 0.4, -r * 1.0, r * 0.45, -r * 0.95, r * 0.95, -r * 0.5, r * 0.9, r * 0.7, -r * 0.85, r * 0.75]); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.3); c.lineTo(-r * 0.1, r * 0.2); c.lineTo(-r * 0.3, r * 0.6); c.moveTo(r * 0.4, -r * 0.6); c.lineTo(r * 0.2, -r * 0.1); c.stroke();
      c.fillStyle = '#8ce99a'; c.beginPath(); c.arc(-r * 0.55, -r * 0.75, r * 0.15, 0, TAU); c.arc(r * 0.6, -r * 0.5, r * 0.12, 0, TAU); c.fill();
      c.globalCompositeOperation = 'lighter'; glow(0, 0, r * 0.6, '#ff922b', 0.7 + 0.2 * Math.sin(t * 5)); c.globalCompositeOperation = 'source-over';
      bossEyes(c, r, lx, ly, 2, 0.13, 0.5, -0.45); c.strokeStyle = '#140a14'; c.lineWidth = 3; break;
    }
    case 'wyrm': {
      for (let k = e.segs.length - 1; k >= 0; k--) { const s = e.segs[k], sr = r * (0.95 - k * 0.045); c.save(); c.translate(s.x - e.x, s.y - e.y); c.fillStyle = bodyGrad(c, sr, k % 2 ? col : shade(col, -0.1), col2); c.beginPath(); c.arc(0, 0, sr, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e7f5ff'; c.beginPath(); c.moveTo(-sr * 0.3, -sr * 0.8); c.lineTo(0, -sr * 1.35); c.lineTo(sr * 0.3, -sr * 0.8); c.fill(); c.stroke(); c.restore(); }
      c.fillStyle = bodyGrad(c, r * 1.15, col, col2); c.beginPath(); c.ellipse(0, 0, r * 1.2, r * 1.05, 0, 0, TAU); c.fill(); c.stroke();
      for (const sd of [-1, 1]) { c.fillStyle = '#e7f5ff'; c.beginPath(); c.moveTo(sd * r * 0.5, -r * 0.8); c.quadraticCurveTo(sd * r * 1.2, -r * 1.2, sd * r * 1.3, -r * 1.8); c.quadraticCurveTo(sd * r * 0.9, -r * 1.1, sd * r * 0.2, -r * 0.9); c.fill(); c.stroke(); }
      c.globalCompositeOperation = 'lighter'; glow(lx * r * 0.8, ly * r * 0.6 + r * 0.3, r * 0.8, '#a5d8ff', 0.6); c.globalCompositeOperation = 'source-over';
      bossEyes(c, r, lx, ly, 2, 0.22, 0.6, -0.2); break;
    }
    case 'hive': {
      c.fillStyle = bodyGrad(c, r, col, col2); c.beginPath(); c.ellipse(0, 0, r * 1.05, r * 1.15, 0, 0, TAU); c.fill(); c.stroke();
      c.save(); c.beginPath(); c.ellipse(0, 0, r * 1.05, r * 1.15, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(80,40,0,.5)'; c.lineWidth = 2; for (let yy = -r; yy < r; yy += r * 0.3) for (let xx = -r; xx < r; xx += r * 0.35) { const ox = (Math.round(yy / (r * 0.3)) % 2) * r * 0.17; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.lineTo(xx + ox + Math.cos(a) * r * 0.17, yy + Math.sin(a) * r * 0.17); } c.closePath(); c.stroke(); } c.restore();
      c.fillStyle = '#3d1f00'; c.beginPath(); c.ellipse(0, r * 0.35, r * 0.3, r * 0.2, 0, 0, TAU); c.fill();
      for (const sd of [-1, 1]) { c.fillStyle = 'rgba(230,245,255,.7)'; c.beginPath(); c.ellipse(sd * r * 1.1, -r * 0.6, r * 0.55, r * 0.25, sd * (-0.5 + Math.sin(t * 30) * 0.3), 0, TAU); c.fill(); c.stroke(); }
      bossEyes(c, r, lx, ly, 3, 0.15, 0.4, -0.3); break;
    }
    case 'magma': {
      c.fillStyle = bodyGrad(c, r, fl ? '#fff' : '#5c3a2e', '#1a0e0b'); c.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, rr2 = r * (k % 2 ? 0.92 : 1.05); c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#ff922b'; c.lineWidth = 3; c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); c.lineTo(Math.cos(a + 0.2) * r * 0.6, Math.sin(a + 0.2) * r * 0.6); c.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); c.stroke(); } glow(0, 0, r * 1.2, '#ff6b35', 0.5 + 0.2 * Math.sin(t * 6)); c.globalCompositeOperation = 'source-over';
      const g = c.createLinearGradient(0, -r * 1.5, 0, -r * 0.8); g.addColorStop(0, '#ffe066'); g.addColorStop(1, '#ff4500'); c.fillStyle = g; c.strokeStyle = '#140a14'; c.lineWidth = 2; poly(c, [-r * 0.55, -r * 0.8, -r * 0.6, -r * 1.35, -r * 0.3, -r * 1.05, 0, -r * 1.5, r * 0.3, -r * 1.05, r * 0.6, -r * 1.35, r * 0.55, -r * 0.8]); c.fill(); c.stroke();
      bossEyes(c, r, lx, ly, 2, 0.17, 0.5, -0.2); break;
    }
    case 'hoarder': {
      c.fillStyle = bodyGrad(c, r, fl ? '#fff' : '#8d6e63', '#3e2723'); c.beginPath(); c.ellipse(0, r * 0.1, r * 1.1, r * 0.95, 0, 0, TAU); c.fill(); c.stroke();
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t * 0.5; drawIcon('coin', Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.0, 9, '#ffd43b'); }
      c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(0, r * 0.75, r * 0.9, r * 0.35, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#212529'; rr(c, -r * 0.55, -r * 1.25, r * 1.1, r * 0.55, 4); c.fill(); c.fillRect(-r * 0.8, -r * 0.75, r * 1.6, r * 0.12);
      bossEyes(c, r, lx, ly, 2, 0.17, 0.5, -0.25); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-r * 0.4, r * 0.15); c.lineTo(r * 0.4, r * 0.15); c.lineTo(0, r * 0.4); c.fill(); break;
    }
    case 'voidtwin': {
      c.globalAlpha = e.tele ? 0.3 : 1;
      c.fillStyle = bodyGrad(c, r, col, col2); c.beginPath(); c.moveTo(0, -r * 1.3); c.quadraticCurveTo(r * 1.2, -r * 0.5, r * 0.9, r * 0.9); c.lineTo(-r * 0.9, r * 0.9); c.quadraticCurveTo(-r * 1.2, -r * 0.5, 0, -r * 1.3); c.fill(); c.stroke();
      c.save(); c.rotate(t * 2); c.strokeStyle = '#d0bfff'; c.setLineDash([6, 6]); c.beginPath(); c.arc(0, 0, r * 1.5, 0, TAU); c.stroke(); c.restore();
      for (const sd of [-1, 1]) { c.globalCompositeOperation = 'lighter'; glow(sd * r * 0.3 + lx * 5, -r * 0.2 + ly * 5, r * 0.4, '#e599f7', 1); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.beginPath(); c.arc(sd * r * 0.3 + lx * 5, -r * 0.2 + ly * 5, r * 0.08, 0, TAU); c.fill(); }
      c.globalAlpha = 1; break;
    }
    case 'djinn': {
      c.fillStyle = bodyGrad(c, r, col, col2); c.beginPath(); c.moveTo(-r * 0.9, -r * 0.2); c.quadraticCurveTo(-r, -r * 1.1, 0, -r * 1.05); c.quadraticCurveTo(r, -r * 1.1, r * 0.9, -r * 0.2); c.quadraticCurveTo(r * 0.6, r * 0.6, Math.sin(t * 3) * r * 0.3, r * 1.6); c.quadraticCurveTo(-r * 0.6, r * 0.6, -r * 0.9, -r * 0.2); c.fill(); c.stroke();
      for (const sd of [-1, 1]) { c.fillStyle = bodyGrad(c, r * 0.3, col, col2); c.beginPath(); c.arc(sd * r * 1.15, -r * 0.1 + Math.sin(t * 2 + sd) * 6, r * 0.28, 0, TAU); c.fill(); c.stroke(); }
      c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(0, -r * 0.95, r * 0.7, r * 0.3, 0, Math.PI, TAU); c.fill(); c.stroke(); c.fillStyle = '#e03131'; c.beginPath(); c.arc(0, -r * 1.05, r * 0.1, 0, TAU); c.fill();
      if (Math.random() < 0.3) { c.strokeStyle = '#e7f5ff'; c.lineWidth = 2; c.beginPath(); let a = rand(0, TAU), rr2 = r; c.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); for (let k = 0; k < 4; k++) { rr2 += 10; a += rand(-0.4, 0.4); c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.stroke(); }
      bossEyes(c, r, lx, ly, 2, 0.17, 0.5, -0.4); break;
    }
  }
  c.restore();
}

/* ---------- obstacles (baked per biome type) ---------- */
const obsCache = {};
function bakeObs(type, variant) {
  const key = type + variant; if (obsCache[key]) return obsCache[key];
  const R = 40, S = 220, cv = mkCanvas(S, S), c = cv.getContext('2d'); c.translate(S / 2, S * 0.62); c.lineJoin = 'round';
  hackLW(c, 5); const ol = '#120c16'; c.lineWidth = 5; c.strokeStyle = ol;
  const shadow = (w = 1, h = 0.4) => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, R * 0.35, R * w * 1.05, R * h, 0, 0, TAU); c.fill(); };
  const blobRock = (col, col2, spec) => { shadow(); c.beginPath(); const n = 9; for (let k = 0; k < n; k++) { const a = k / n * TAU, rr2 = R * (0.85 + Math.sin(k * 2.3 + variant) * 0.15); c.lineTo(Math.cos(a) * rr2 * 1.05, Math.sin(a) * rr2 * 0.85 - R * 0.15); } c.closePath(); const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.5, col); g.addColorStop(1, col2); c.fillStyle = g; c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-R * 0.3, -R * 0.5); c.lineTo(-R * 0.05, -R * 0.1); c.lineTo(R * 0.25, 0); c.stroke(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-R * 0.35, -R * 0.55, R * 0.3, R * 0.12, -0.4, 0, TAU); c.fill(); if (spec) spec(); };
  const canopy = (cols, trunk) => { shadow(1.1, 0.45); c.fillStyle = trunk; c.fillRect(-R * 0.15, -R * 0.6, R * 0.3, R * 0.9); c.strokeRect(-R * 0.15, -R * 0.6, R * 0.3, R * 0.9); const blobs = [[0, -R * 1.5, R * 0.75], [-R * 0.55, -R * 1.1, R * 0.6], [R * 0.55, -R * 1.1, R * 0.6], [0, -R * 0.95, R * 0.6]]; for (const [x, y, rr2] of blobs) { c.beginPath(); c.arc(x, y, rr2, 0, TAU); c.fillStyle = cols[1]; c.fill(); c.stroke(); } for (const [x, y, rr2] of blobs) { const g = c.createRadialGradient(x - rr2 * 0.4, y - rr2 * 0.4, 1, x, y, rr2); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr2 - 1.5, 0, TAU); c.fill(); } };
  const crystalCluster = (col) => { shadow(); const shards = [[0, -R * 1.6, R * 0.35], [-R * 0.55, -R * 1.0, R * 0.28], [R * 0.5, -R * 1.15, R * 0.3], [-R * 0.2, -R * 0.7, R * 0.25], [R * 0.25, -R * 0.6, R * 0.22]]; for (const [x, top, w] of shards) { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.45)); c.fillStyle = g; poly(c, [x - w, R * 0.2, x - w * 0.9, top + w, x, top, x + w * 0.9, top + w, x + w, R * 0.2]); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, top + 4); c.lineTo(x, R * 0.1); c.stroke(); c.strokeStyle = ol; c.lineWidth = 2.5; } };
  switch (type) {
    case 'tree': canopy(['#8ce99a', '#2b8a3e'], '#6b4226'); for (let k = 0; k < 5; k++) { c.fillStyle = '#ff8787'; c.beginPath(); c.arc(rand(-R * 0.8, R * 0.8), rand(-R * 1.9, -R * 0.8), 3, 0, TAU); c.fill(); } break;
    case 'tree2': canopy(['#99e9f2', '#3b5bdb'], '#3b2a4a'); break;
    case 'bush': shadow(0.9, 0.3); for (const [x, y, rr2] of [[-R * 0.4, -R * 0.2, R * 0.45], [R * 0.4, -R * 0.2, R * 0.45], [0, -R * 0.5, R * 0.5]]) { const g = c.createRadialGradient(x - 5, y - 5, 1, x, y, rr2); g.addColorStop(0, '#8ce99a'); g.addColorStop(1, '#2f9e44'); c.fillStyle = g; c.beginPath(); c.arc(x, y, rr2, 0, TAU); c.fill(); c.stroke(); } break;
    case 'rock': blobRock('#868e96', '#343a40'); break;
    case 'sandrock': blobRock('#d4a373', '#7f5539'); break;
    case 'icerock': blobRock('#d0ebff', '#4dabf7', () => { c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(0, -R * 0.75, R * 0.7, R * 0.2, 0, 0, TAU); c.fill(); }); break;
    case 'mossrock': blobRock('#6c757d', '#343a40', () => { c.fillStyle = '#5c940d'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(rand(-R * 0.7, R * 0.7), -R * 0.65 + rand(0, R * 0.25), rand(4, 9), 0, TAU); c.fill(); } }); break;
    case 'basalt': shadow(); for (let k = -2; k <= 2; k++) { const h = R * (1.1 + Math.abs(Math.sin(k * 1.7 + variant)) * 0.8), x = k * R * 0.32; const g = c.createLinearGradient(x - 10, 0, x + 10, 0); g.addColorStop(0, '#495057'); g.addColorStop(1, '#1a1a1a'); c.fillStyle = g; c.fillRect(x - R * 0.17, -h + R * 0.2, R * 0.34, h); c.strokeRect(x - R * 0.17, -h + R * 0.2, R * 0.34, h); } break;
    case 'lavarock': blobRock('#3d2b26', '#120a08', () => { c.strokeStyle = '#ff6b35'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-R * 0.6, -R * 0.4); c.lineTo(-R * 0.1, -R * 0.2); c.lineTo(R * 0.1, -R * 0.6); c.lineTo(R * 0.6, -R * 0.3); c.stroke(); }); break;
    case 'obsidian': shadow(); { const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, '#495057'); g.addColorStop(0.5, '#0b0712'); g.addColorStop(1, '#212529'); c.fillStyle = g; poly(c, [-R * 0.6, R * 0.25, -R * 0.4, -R * 1.2, R * 0.1, -R * 1.8, R * 0.5, -R * 0.9, R * 0.65, R * 0.25]); c.fill(); c.stroke(); c.strokeStyle = 'rgba(200,180,255,.5)'; c.beginPath(); c.moveTo(R * 0.1, -R * 1.7); c.lineTo(-R * 0.1, R * 0.1); c.stroke(); } break;
    case 'voidrock': blobRock('#3b2a5c', '#0d0718', () => { c.fillStyle = '#e599f7'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(rand(-R * 0.6, R * 0.6), rand(-R * 0.8, 0), 2, 0, TAU); c.fill(); } }); break;
    case 'bigmush': shadow(1, 0.4); { c.fillStyle = '#f1e3d3'; c.fillRect(-R * 0.22, -R * 1.0, R * 0.44, R * 1.2); c.strokeRect(-R * 0.22, -R * 1.0, R * 0.44, R * 1.2); const g = c.createRadialGradient(-R * 0.3, -R * 1.5, 2, 0, -R * 1.1, R * 1.2); g.addColorStop(0, '#d0bfff'); g.addColorStop(1, '#6741d9'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -R * 1.0, R * 1.05, R * 0.75, 0, Math.PI, TAU); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e5dbff'; for (const [a, b] of [[-0.5, -1.35], [0.1, -1.55], [0.55, -1.25]]) { c.beginPath(); c.arc(a * R, b * R, R * 0.13, 0, TAU); c.fill(); } } break;
    case 'cactus': shadow(0.7, 0.3); { const g = c.createLinearGradient(-R * 0.3, 0, R * 0.3, 0); g.addColorStop(0, '#8ce99a'); g.addColorStop(1, '#2b8a3e'); c.fillStyle = g; rr(c, -R * 0.28, -R * 1.6, R * 0.56, R * 1.85, R * 0.28); c.fill(); c.stroke(); rr(c, -R * 0.85, -R * 1.1, R * 0.38, R * 0.7, R * 0.19); c.fill(); c.stroke(); rr(c, R * 0.47, -R * 1.3, R * 0.38, R * 0.6, R * 0.19); c.fill(); c.stroke(); c.fillStyle = '#ff8fab'; c.beginPath(); c.arc(0, -R * 1.62, 5, 0, TAU); c.fill(); } break;
    case 'bones': shadow(0.9, 0.3); { c.fillStyle = '#f1f3f5'; c.beginPath(); c.arc(0, -R * 0.5, R * 0.5, Math.PI * 0.9, Math.PI * 0.1); c.lineTo(R * 0.3, -R * 0.05); c.lineTo(-R * 0.3, -R * 0.05); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1a1424'; c.beginPath(); c.arc(-R * 0.18, -R * 0.5, R * 0.12, 0, TAU); c.arc(R * 0.18, -R * 0.5, R * 0.12, 0, TAU); c.fill(); c.strokeStyle = '#f1f3f5'; c.lineWidth = 6; c.beginPath(); c.moveTo(-R * 0.9, R * 0.1); c.lineTo(R * 0.9, -R * 0.1); c.stroke(); } break;
    case 'pine': shadow(0.9, 0.35); c.fillStyle = '#5c3d2e'; c.fillRect(-R * 0.12, -R * 0.3, R * 0.24, R * 0.5); for (let k = 0; k < 3; k++) { const y = -R * (0.3 + k * 0.55), w = R * (0.95 - k * 0.22); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#2b8a3e'); g.addColorStop(1, '#0b3d1a'); c.fillStyle = g; poly(c, [-w, y, 0, y - R * 0.85, w, y]); c.fill(); c.stroke(); c.fillStyle = '#f8f9fa'; poly(c, [-w * 0.4, y - R * 0.5, 0, y - R * 0.85, w * 0.4, y - R * 0.5]); c.fill(); } break;
    case 'icespike': crystalCluster('#a5d8ff'); break;
    case 'crystal': crystalCluster('#cc5de8'); break;
    case 'crystal2': crystalCluster('#4dabf7'); break;
    case 'voidcrystal': crystalCluster('#e64980'); break;
    case 'deadtree': shadow(0.8, 0.3); c.strokeStyle = '#2b1d14'; c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, R * 0.2); c.lineTo(0, -R * 1.2); c.moveTo(0, -R * 0.7); c.lineTo(-R * 0.7, -R * 1.4); c.moveTo(0, -R * 0.9); c.lineTo(R * 0.6, -R * 1.6); c.stroke(); c.strokeStyle = '#5c4033'; c.lineWidth = 6; c.stroke(); break;
    case 'reed': shadow(0.7, 0.25); for (let k = 0; k < 7; k++) { const x = (k - 3) * R * 0.18; c.strokeStyle = '#2b3a1a'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, R * 0.2); c.quadraticCurveTo(x + 6, -R * 0.6, x + (k - 3) * 4, -R * 1.3); c.stroke(); c.strokeStyle = '#74b816'; c.lineWidth = 2.5; c.stroke(); if (k % 2) { c.fillStyle = '#5c3d2e'; c.fillRect(x + (k - 3) * 4 - 3, -R * 1.35, 6, 14); } } break;
    case 'tomb': shadow(0.8, 0.3); { const g = c.createLinearGradient(-R * 0.5, 0, R * 0.5, 0); g.addColorStop(0, '#adb5bd'); g.addColorStop(1, '#495057'); c.fillStyle = g; c.beginPath(); c.moveTo(-R * 0.55, R * 0.2); c.lineTo(-R * 0.55, -R * 0.9); c.arc(0, -R * 0.9, R * 0.55, Math.PI, 0); c.lineTo(R * 0.55, R * 0.2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#343a40'; c.fillRect(-R * 0.08, -R * 1.15, R * 0.16, R * 0.6); c.fillRect(-R * 0.28, -R * 0.95, R * 0.56, R * 0.14); c.fillStyle = '#5c940d'; c.beginPath(); c.ellipse(-R * 0.3, R * 0.1, R * 0.3, R * 0.12, 0, 0, TAU); c.fill(); } break;
    case 'crypt': shadow(1.1, 0.4); { const g = c.createLinearGradient(0, -R * 1.5, 0, R * 0.2); g.addColorStop(0, '#868e96'); g.addColorStop(1, '#343a40'); c.fillStyle = g; c.fillRect(-R * 0.9, -R * 1.0, R * 1.8, R * 1.2); c.strokeRect(-R * 0.9, -R * 1.0, R * 1.8, R * 1.2); poly(c, [-R * 1.05, -R * 1.0, 0, -R * 1.7, R * 1.05, -R * 1.0]); c.fill(); c.stroke(); c.fillStyle = '#0b0712'; c.beginPath(); c.moveTo(-R * 0.3, R * 0.2); c.lineTo(-R * 0.3, -R * 0.4); c.arc(0, -R * 0.4, R * 0.3, Math.PI, 0); c.lineTo(R * 0.3, R * 0.2); c.fill(); } break;
    case 'pillar': shadow(0.7, 0.3); { const g = c.createLinearGradient(-R * 0.4, 0, R * 0.4, 0); g.addColorStop(0, '#e8c39e'); g.addColorStop(1, '#7f5539'); c.fillStyle = g; c.fillRect(-R * 0.4, -R * 1.7, R * 0.8, R * 1.9); c.strokeRect(-R * 0.4, -R * 1.7, R * 0.8, R * 1.9); c.fillRect(-R * 0.55, -R * 1.85, R * 1.1, R * 0.22); c.strokeRect(-R * 0.55, -R * 1.85, R * 1.1, R * 0.22); c.strokeStyle = 'rgba(0,0,0,.3)'; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * R * 0.2, -R * 1.6); c.lineTo(k * R * 0.2, R * 0.1); c.stroke(); } } break;
    case 'gearpile': shadow(); for (const [x, y, rr2] of [[-R * 0.4, -R * 0.3, R * 0.55], [R * 0.45, -R * 0.4, R * 0.45], [0, -R * 0.9, R * 0.5]]) { c.save(); c.translate(x, y); c.rotate(variant + x); const g = c.createRadialGradient(-5, -5, 1, 0, 0, rr2); g.addColorStop(0, '#ffd8a8'); g.addColorStop(1, '#a0522d'); c.fillStyle = g; c.beginPath(); for (let k = 0; k < 20; k++) { const a = k / 20 * TAU, q = k % 2 ? rr2 * 0.8 : rr2; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#2c231a'; c.beginPath(); c.arc(0, 0, rr2 * 0.3, 0, TAU); c.fill(); c.restore(); } break;
    case 'pipe': shadow(1.1, 0.35); { const g = c.createLinearGradient(0, -R * 0.9, 0, 0); g.addColorStop(0, '#99e9f2'); g.addColorStop(0.5, '#2f6f6f'); g.addColorStop(1, '#123'); c.fillStyle = g; rr(c, -R * 1.1, -R * 0.9, R * 2.2, R * 0.9, R * 0.3); c.fill(); c.stroke(); c.fillStyle = '#495057'; c.fillRect(-R * 0.8, -R * 1.0, R * 0.25, R * 1.1); c.fillRect(R * 0.55, -R * 1.0, R * 0.25, R * 1.1); } break;
    case 'monolith': shadow(0.7, 0.3); { const g = c.createLinearGradient(-R * 0.4, 0, R * 0.4, 0); g.addColorStop(0, '#2b1d4a'); g.addColorStop(1, '#05030c'); c.fillStyle = g; poly(c, [-R * 0.45, R * 0.2, -R * 0.35, -R * 1.9, R * 0.35, -R * 2.0, R * 0.45, R * 0.2]); c.fill(); c.stroke(); c.strokeStyle = '#e599f7'; c.lineWidth = 2; c.beginPath(); c.moveTo(-R * 0.15, -R * 1.5); c.lineTo(R * 0.15, -R * 1.2); c.lineTo(-R * 0.1, -R * 0.9); c.lineTo(R * 0.1, -R * 0.5); c.stroke(); } break;
    case 'crate': { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-R + 6, R * 0.3, R * 2, R * 0.35);
      const g = c.createLinearGradient(0, -R * 1.5, 0, -R * 0.3); g.addColorStop(0, '#e4a672'); g.addColorStop(1, '#c28569'); c.fillStyle = g; c.fillRect(-R, -R * 1.5, R * 2, R * 1.25); c.strokeRect(-R, -R * 1.5, R * 2, R * 1.25);
      c.fillStyle = '#8a5a2b'; c.fillRect(-R, -R * 0.25, R * 2, R * 0.6); c.strokeRect(-R, -R * 0.25, R * 2, R * 0.6);
      c.strokeStyle = '#733e39'; c.lineWidth = 5; c.beginPath(); c.moveTo(-R + 6, -R * 1.5 + 6); c.lineTo(R - 6, -R * 0.25 - 6); c.moveTo(-R + 6, -R * 0.9); c.lineTo(R - 6, -R * 0.9); c.stroke();
      c.strokeStyle = ol; c.lineWidth = 5; c.strokeRect(-R, -R * 1.5, R * 2, R * 1.85); break; }
    case 'torch': { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(4, R * 0.3, R * 0.6, R * 0.2, 0, 0, TAU); c.fill();
      const g = c.createLinearGradient(-R * 0.35, 0, R * 0.35, 0); g.addColorStop(0, '#c28569'); g.addColorStop(1, '#733e39'); c.fillStyle = g; c.fillRect(-R * 0.32, -R * 1.2, R * 0.64, R * 1.45); c.strokeRect(-R * 0.32, -R * 1.2, R * 0.64, R * 1.45);
      c.fillStyle = '#8a5a2b'; c.fillRect(-R * 0.5, -R * 1.45, R, R * 0.32); c.strokeRect(-R * 0.5, -R * 1.45, R, R * 0.32);
      c.fillStyle = '#3e2731'; c.fillRect(-R * 0.32, -R * 0.6, R * 0.64, R * 0.12); break; }
    case 'block': { const bc = BLOCK_COL[variant] || ['#62626c', '#45454f', 'brick'], top = bc[0], front = bc[1], kind = bc[2];
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-R, R * 0.35, R * 2, R * 0.3);
      c.fillStyle = front; c.fillRect(-R, -R * 0.25, R * 2, R * 0.6);
      c.fillStyle = shade(front, -0.2); c.fillRect(-R, R * 0.2, R * 2, R * 0.15);
      c.fillStyle = top; c.fillRect(-R, -R * 1.65, R * 2, R * 1.42);
      if (kind === 'hedge') { for (const [x, y] of [[-0.55, -1.25], [0.05, -1.35], [0.55, -1.1], [-0.3, -0.7], [0.4, -0.6], [-0.75, -0.55]]) { c.fillStyle = shade(top, 0.18); c.beginPath(); c.arc(x * R, y * R, R * 0.28, 0, TAU); c.fill(); c.fillStyle = shade(top, -0.12); c.beginPath(); c.arc(x * R + 4, y * R + 5, R * 0.14, 0, TAU); c.fill(); } }
      else if (kind === 'ice') { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-R * 0.7, -R * 1.45, R * 0.5, 6); c.fillRect(-R * 0.1, -R * 1.0, R * 0.7, 5); }
      else if (kind === 'metal') { c.fillStyle = shade(top, 0.2); c.fillRect(-R, -R * 1.65, R * 2, 6); c.fillStyle = '#c0cbdc'; for (const [x, y] of [[-0.75, -1.45], [0.75, -1.45], [-0.75, -0.45], [0.75, -0.45]]) { c.beginPath(); c.arc(x * R, y * R, 4, 0, TAU); c.fill(); } }
      else { c.strokeStyle = shade(top, -0.2); c.lineWidth = 4; c.beginPath(); c.moveTo(-R, -R * 0.95); c.lineTo(R, -R * 0.95); c.moveTo(0, -R * 1.65); c.lineTo(0, -R * 0.95); c.moveTo(-R * 0.5, -R * 0.95); c.lineTo(-R * 0.5, -R * 0.25); c.moveTo(R * 0.5, -R * 0.95); c.lineTo(R * 0.5, -R * 0.25); c.stroke(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-R, -R * 1.65, R * 2, 5); }
      c.strokeStyle = ol; c.lineWidth = 5; c.strokeRect(-R, -R * 1.65, R * 2, R * 2); break; }
    default: blobRock('#868e96', '#343a40');
  }
  obsCache[key] = cv; return cv;
}
const OBS_GLOW = { crystal: '#cc5de8', crystal2: '#4dabf7', voidcrystal: '#e64980', icespike: '#a5d8ff', lavarock: '#ff6b35', monolith: '#b197fc', tree2: '#66d9e8', bigmush: '#9775fa' };

/* ---------- decor ---------- */
const decCache = {};
function bakeDecor(type, v) {
  const key = type + v; if (decCache[key]) return decCache[key];
  const S = 40, cv = mkCanvas(S, S), c = cv.getContext('2d'); c.translate(S / 2, S / 2); c.lineCap = 'round';
  switch (type) {
    case 'grass': case 'grass2': { const col = type === 'grass' ? ['#69db7c', '#2f9e44'] : ['#5c7a3a', '#2b3a1a']; for (let k = 0; k < 6; k++) { c.strokeStyle = col[k % 2]; c.lineWidth = 2; const x = rand(-8, 8); c.beginPath(); c.moveTo(x, 8); c.quadraticCurveTo(x + rand(-3, 3), 0, x + rand(-6, 6), rand(-10, -2)); c.stroke(); } break; }
    case 'flower': { c.strokeStyle = '#2f9e44'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 10); c.lineTo(0, 0); c.stroke(); const pc = pick(['#ff8fab', '#ffd43b', '#fff', '#74c0fc', '#da77f2']); c.fillStyle = pc; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.beginPath(); c.arc(Math.cos(a) * 3.5, Math.sin(a) * 3.5, 3, 0, TAU); c.fill(); } c.fillStyle = '#ffe066'; c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fill(); break; }
    case 'pebble': { for (let k = 0; k < 3; k++) { c.fillStyle = pick(['#868e96', '#adb5bd', '#495057']); c.beginPath(); c.ellipse(rand(-8, 8), rand(-3, 6), rand(2, 4), rand(1.5, 3), 0, 0, TAU); c.fill(); } break; }
    case 'minimush': { c.fillStyle = '#f1e3d3'; c.fillRect(-1.5, -2, 3, 8); c.fillStyle = pick(['#9775fa', '#66d9e8', '#ff8787']); c.beginPath(); c.arc(0, -2, 6, Math.PI, 0); c.fill(); break; }
    case 'ripple': { c.strokeStyle = 'rgba(120,80,20,.3)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, k * 5 + 4, 14, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); } break; }
    case 'skullsm': { c.fillStyle = '#e9ecef'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.fillRect(-3, 3, 6, 3); c.fillStyle = '#1a1424'; c.beginPath(); c.arc(-2, 0, 1.3, 0, TAU); c.arc(2, 0, 1.3, 0, TAU); c.fill(); break; }
    case 'snowtuft': { c.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(rand(-8, 8), rand(-2, 5), rand(3, 6), 0, TAU); c.fill(); } break; }
    case 'lily': { c.fillStyle = '#5c940d'; c.beginPath(); c.arc(0, 0, 9, 0.4, TAU - 0.1); c.lineTo(0, 0); c.fill(); if (Math.random() < 0.5) { c.fillStyle = '#ff8fab'; c.beginPath(); c.arc(2, -2, 3, 0, TAU); c.fill(); } break; }
    case 'shard': { c.fillStyle = pick(['#cc5de8', '#4dabf7', '#e599f7']); poly(c, [-3, 8, -2, -6, 0, -10, 2, -6, 3, 8]); c.fill(); break; }
    case 'crack': { c.strokeStyle = '#ff6b35'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 4); c.lineTo(-5, -2); c.lineTo(2, 3); c.lineTo(12, -5); c.stroke(); break; }
    case 'candle': { c.fillStyle = '#f1f3f5'; c.fillRect(-2, -4, 4, 10); c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(0, -7, 2, 3.5, 0, 0, TAU); c.fill(); break; }
    case 'bolt': { c.fillStyle = '#adb5bd'; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.lineTo(Math.cos(a) * 4, Math.sin(a) * 4); } c.fill(); break; }
    case 'plate': { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-14, -8, 28, 16); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-14, -8, 28, 3); break; }
    case 'rune': { c.strokeStyle = 'rgba(229,153,247,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, 6); c.lineTo(0, -8); c.lineTo(6, 6); c.moveTo(-4, 1); c.lineTo(4, 1); c.stroke(); break; }
    case 'bubble': { c.strokeStyle = 'rgba(200,255,150,.5)'; c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(rand(-8, 8), rand(-6, 6), rand(2, 4), 0, TAU); c.stroke(); } break; }
    default: break;
  }
  decCache[key] = cv; return cv;
}
const DECOR_GLOW = { glowdot: 1, sparkle: 1, ember: 1, star: 1 };

/* ---------- pixel ground tiles & walls per biome (1 canvas pixel = 1 art pixel) ---------- */
const STONE_BIOMES = ['crystal', 'graveyard', 'clockwork', 'void', 'volcano'];
function makeGroundPattern(B) {
  // 16x16 tiles in a soft checkerboard; a few cracked / darker tiles; biome specks on top
  const S = 128, cv = mkCanvas(S, S), c = cv.getContext('2d'), px = (x, y, col) => { c.fillStyle = col; c.fillRect(((x % S) + S) % S, ((y % S) + S) % S, 1, 1); };
  const a = B.g[0], b = shade(B.g[0], STONE_BIOMES.includes(B.id) ? -0.12 : -0.08);
  for (let ty = 0; ty < S; ty += 16) for (let tx = 0; tx < S; tx += 16) {
    let base = ((tx + ty) / 16) % 2 ? b : a; if (Math.random() < 0.12) base = shade(base, -0.1); if (Math.random() < 0.08) base = B.g[2];
    c.fillStyle = base; c.fillRect(tx, ty, 16, 16);
    c.fillStyle = shade(base, 0.07); c.fillRect(tx, ty, 16, 1);
    c.fillStyle = shade(base, -0.1); c.fillRect(tx, ty + 15, 16, 1);
    for (let k = 0; k < 4; k++) px(tx + randi(1, 14), ty + randi(1, 14), shade(base, Math.random() < 0.5 ? -0.08 : 0.06));
    if (Math.random() < 0.12) { let x = tx + randi(3, 12), y = ty + randi(2, 8); for (let k = 0; k < 5; k++) { px(x, y, shade(base, -0.22)); x += randi(-1, 1); y++; } }
    if ((B.id === 'meadow' || B.id === 'swamp' || B.id === 'mushroom') && Math.random() < 0.3) { const x = tx + randi(3, 12), y = ty + randi(4, 12), col = shade(B.g[2], 0.25); px(x, y, col); px(x - 1, y - 1, col); px(x + 1, y - 1, col); }
    if (B.id === 'tundra' && Math.random() < 0.3) px(tx + randi(1, 14), ty + randi(1, 14), '#ffffff');
    if (B.id === 'void' && Math.random() < 0.3) px(tx + randi(1, 14), ty + randi(1, 14), '#d6b8ff');
    if (B.id === 'volcano' && Math.random() < 0.12) { let x = tx + randi(2, 13), y = ty + randi(2, 6); for (let k = 0; k < 5; k++) { px(x, y, '#f77622'); x += randi(-1, 1); y++; } }
    if (B.id === 'crystal' && Math.random() < 0.2) px(tx + randi(2, 13), ty + randi(2, 13), '#a884f3');
  }
  const pat = ctx.createPattern(cv, 'repeat'); pat.setTransform(new DOMMatrix([PX, 0, 0, PX, 0, 0])); return pat;
}
const BLOCK_COL = { meadow: ['#3e8948', '#265c42', 'hedge'], mushroom: ['#7a48c8', '#4b2f7a', 'hedge'], desert: ['#e4a672', '#b86f50', 'brick'], tundra: ['#c0cbdc', '#8b9bb4', 'ice'], swamp: ['#3e8948', '#193c3e', 'hedge'], crystal: ['#5a6988', '#3a4466', 'brick'], volcano: ['#45454f', '#2f2f38', 'brick'], graveyard: ['#62626c', '#45454f', 'brick'], clockwork: ['#b86f50', '#733e39', 'metal'], void: ['#4b2f7a', '#2d1f4a', 'brick'] };
function makeWallPattern(B) {
  const cv = mkCanvas(32, 16), c = cv.getContext('2d'), base = shade(B.dark, 0.15);
  c.fillStyle = shade(B.dark, -0.35); c.fillRect(0, 0, 32, 16);
  for (let row = 0; row < 2; row++) for (let k = -1; k < 3; k++) { const x = k * 16 + (row ? 8 : 0), y = row * 8; c.fillStyle = base; c.fillRect(x + 1, y + 1, 14, 6); c.fillStyle = shade(base, 0.18); c.fillRect(x + 1, y + 1, 14, 1); c.fillStyle = shade(base, -0.2); c.fillRect(x + 1, y + 6, 14, 1); }
  const pat = ctx.createPattern(cv, 'repeat'); pat.setTransform(new DOMMatrix([PX, 0, 0, PX, 0, 0])); return pat;
}

/* ---------- chests / altar / key ---------- */
const CHEST_STYLE = [
  { body: '#8d5a2b', trim: '#5a3412', glowc: '#cfd8dc' },
  { body: '#2f9e44', trim: '#1b5e20', glowc: '#69db7c' },
  { body: '#1c7ed6', trim: '#d0ebff', glowc: '#4dabf7' },
  { body: '#7048e8', trim: '#e5dbff', glowc: '#b197fc' },
  { body: '#f08c00', trim: '#fff3bf', glowc: '#ffa94d' },
];
function drawChest(ch, t) {
  const c = ctx; c.save(); c.translate(ch.x, ch.y);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 14, 24, 7, 0, 0, TAU); c.fill();
  if (ch.kind === 'shrine') {
    const g = c.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#ced4da'); g.addColorStop(1, '#495057'); c.fillStyle = g; c.strokeStyle = '#120c16'; c.lineWidth = 2.5;
    rr(c, -14, -34, 28, 48, 4); c.fill(); c.stroke(); c.fillStyle = '#343a40'; c.fillRect(-18, -38, 36, 8); c.strokeRect(-18, -38, 36, 8);
    if (!ch.opened) { c.globalCompositeOperation = 'lighter'; glow(0, -14, 22, '#ffd43b', 0.6 + 0.2 * Math.sin(t * 4)); c.globalCompositeOperation = 'source-over'; drawIcon('coin', 0, -14, 8, '#ffd43b'); }
    c.restore(); return;
  }
  if (ch.kind === 'barrel') {
    const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#e8590c'); g.addColorStop(0.5, '#ffa94d'); g.addColorStop(1, '#a33c00'); c.fillStyle = g; c.strokeStyle = '#120c16'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(0, -6, 15, 20, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#495057'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -14); c.lineTo(14, -14); c.moveTo(-14, 2); c.lineTo(14, 2); c.stroke();
    if (!ch.opened) { drawIcon('bolt', 0, -6, 7, '#ffe066'); } else { c.fillStyle = '#1a1424'; c.beginPath(); c.ellipse(0, -24, 12, 4, 0, 0, TAU); c.fill(); }
    c.restore(); return;
  }
  const st = CHEST_STYLE[ch.r];
  if (!ch.opened && ch.r >= 2) { c.globalCompositeOperation = 'lighter'; glow(0, -6, 34 + ch.r * 4, st.glowc, 0.45 + 0.15 * Math.sin(t * 3)); c.globalCompositeOperation = 'source-over'; }
  const w = 22 + ch.r * 2, h = 15;
  const g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, shade(st.body, 0.25)); g.addColorStop(1, shade(st.body, -0.3));
  c.fillStyle = g; c.strokeStyle = '#120c16'; c.lineWidth = 2.5; rr(c, -w, -h + 4, w * 2, h * 1.5, 4); c.fill(); c.stroke();
  c.fillStyle = st.trim; c.fillRect(-w, -h + 10, w * 2, 3); c.fillRect(-w + 5, -h + 4, 4, h * 1.5); c.fillRect(w - 9, -h + 4, 4, h * 1.5);
  c.save(); c.translate(0, -h + 4); if (ch.opened) { c.rotate(-0.9); c.translate(-w * 0.5, -h * 0.6); }
  const g2 = c.createLinearGradient(0, -h, 0, 0); g2.addColorStop(0, shade(st.body, 0.4)); g2.addColorStop(1, st.body); c.fillStyle = g2; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h * 0.5); c.quadraticCurveTo(0, -h * 1.4, w, -h * 0.5); c.lineTo(w, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = st.trim; c.fillRect(-3, -4, 6, 8); c.restore();
  if (ch.opened) { c.fillStyle = '#1a1424'; c.fillRect(-w + 3, -h + 5, w * 2 - 6, 4); }
  if (ch.r === 4 && !ch.opened && Math.random() < 0.2) { part(ch.x + rand(-20, 20), ch.y - 20 + rand(-10, 10), '#ffe066', 1, 20, 3, 0.6); }
  c.restore();
}
function drawAltar(a, t, phase) {
  const c = ctx; c.save(); c.translate(a.x, a.y);
  const active = phase !== 'explore';
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 10, 70, 24, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#868e96'); g.addColorStop(1, '#343a40');
  c.fillStyle = g; c.strokeStyle = '#120c16'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 64, 22, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#495057'; c.beginPath(); c.ellipse(0, -6, 50, 16, 0, 0, TAU); c.fill(); c.stroke();
  const col = phase === 'cleared' ? '#63e6be' : active ? '#ff2b2b' : '#e599f7';
  c.save(); c.scale(1, 0.33); c.rotate(t * (active ? 1.5 : 0.4)); c.strokeStyle = col; c.lineWidth = 3; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 44, Math.sin(a) * 44 - 18); c.lineTo(Math.cos(a + 2.1) * 44, Math.sin(a + 2.1) * 44 - 18); c.stroke(); } c.restore();
  c.globalCompositeOperation = 'lighter'; glow(0, -10, 70, col, 0.55 + 0.2 * Math.sin(t * 3)); c.globalCompositeOperation = 'source-over';
  if (phase === 'cleared') {
    for (let k = 0; k < 3; k++) { c.save(); c.translate(0, -50); c.rotate(t * (2 + k) * (k % 2 ? -1 : 1)); c.strokeStyle = rgba('#63e6be', 0.8 - k * 0.2); c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 30 - k * 7, 42 - k * 9, 0, 0, TAU * 0.8); c.stroke(); c.restore(); }
    c.globalCompositeOperation = 'lighter'; glow(0, -50, 50, '#c3fae8', 0.8); c.globalCompositeOperation = 'source-over';
  } else {
    c.fillStyle = '#212529'; c.strokeStyle = '#120c16'; poly(c, [-10, -10, -6, -70, 0, -80, 6, -70, 10, -10]); c.fill(); c.stroke();
    c.globalCompositeOperation = 'lighter'; glow(0, -62, 18, col, 1); c.globalCompositeOperation = 'source-over';
    drawIcon('skull', 0, -45, 8, active ? '#ff6b6b' : '#e9ecef');
  }
  c.restore();
}
