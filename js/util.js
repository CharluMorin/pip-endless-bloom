'use strict';
/* ================= Core setup, math helpers, audio ================= */
const cvs = document.getElementById('c'), SCREEN = cvs.getContext('2d');
let ctx = SCREEN; // swapped to the low-res pixel buffer while the world is drawn
const H = 640, TAU = Math.PI * 2;
let W = 960, SC = 1, DPR = 1;
// The logical height is fixed (640); the logical width follows the window so the game fills the whole screen.
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  SC = Math.min(innerHeight / H, innerWidth / 720);
  W = innerWidth / SC;
  cvs.style.width = innerWidth + 'px'; cvs.style.height = Math.round(H * SC) + 'px';
  cvs.width = Math.round(innerWidth * DPR); cvs.height = Math.round(H * SC * DPR);
}
addEventListener('resize', resize); resize();

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(Math.random() * a.length)];
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const dist = (a, b) => Math.sqrt(d2(a, b));
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function wpick(list, wf) { let t = 0; for (const x of list) t += wf(x); let r = Math.random() * t; for (const x of list) { r -= wf(x); if (r <= 0) return x; } return list[list.length - 1]; }

function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgb2hex(c) { return '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); }
function shade(a, f) { return f < 0 ? mix(a, '#000000', -f) : mix(a, '#ffffff', f); }
function rgba(h, a) { const c = hex2rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function poly(c, pts) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); }
const FONT = '"Pixelify Sans","Courier New",monospace';
function txt(s, x, y, size, col, align = 'center', stroke = true, c = ctx) {
  s = String(s).replace(/f(?=[ilf])/g, 'f‌'); // the pixel font has a broken "fi" ligature
  c.font = `bold ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle';
  if (stroke) { c.lineWidth = Math.max(3, size / 4); c.strokeStyle = '#181425'; c.lineJoin = 'miter'; c.miterLimit = 2; c.strokeText(s, x, y); }
  c.fillStyle = col; c.fillText(s, x, y);
}
function wrapText(s, maxW, size) {
  ctx.font = `bold ${size}px ${FONT}`; const words = s.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function fmtTime(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

/* ---- cached glow sprites (additive light) ---- */
const glowCache = {};
function glowSprite(col) {
  if (glowCache[col]) return glowCache[col];
  const s = 24, c = mkCanvas(s, s), g = c.getContext('2d'), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  gr.addColorStop(0, rgba(col, 0.9)); gr.addColorStop(0.35, rgba(col, 0.35)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.fillRect(0, 0, s, s); glowCache[col] = c; return c;
}
function glow(x, y, r, col, a = 1) { if (typeof NOGLOW !== 'undefined' && NOGLOW) return; ctx.globalAlpha = a; ctx.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }

/* ================= Audio (Web Audio synth) ================= */
let AC = null, muted = load('pip_mute') === '1', noiseBuf = null, master = null;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.8; master.connect(AC.destination); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') AC.resume(); return AC;
}
function tone(f, d, type = 'square', v = 0.08, f2, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + d);
  g.gain.setValueAtTime(0.0001, n); g.gain.linearRampToValueAtTime(v, n + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, n + d);
  o.connect(g); g.connect(master); o.start(n); o.stop(n + d + 0.03);
}
function noise(d, v = 0.15, freq = 1200, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), n = a.currentTime + delay;
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.0001, n + d);
  s.connect(f); f.connect(g); g.connect(master); s.start(n); s.stop(n + d);
}
const lastS = {};
function arp(fs, gap, type, v, d) { fs.forEach((f, i) => tone(f, d, type, v, null, i * gap / 1000)); }
function sfx(n) {
  const now = performance.now(), lim = { shoot: 55, hit: 35, kill: 28, boom: 70, zap: 50, eshoot: 80, coin: 40 }[n] || 0;
  if (lastS[n] && now - lastS[n] < lim) return; lastS[n] = now;
  switch (n) {
    case 'shoot': tone(560 + Math.random() * 90, 0.07, 'square', 0.022, 280); break;
    case 'zap': tone(1300, 0.1, 'sawtooth', 0.03, 300); break;
    case 'hit': tone(210, 0.05, 'triangle', 0.045, 120); break;
    case 'kill': tone(320, 0.12, 'square', 0.035, 70); noise(0.08, 0.04, 2200); break;
    case 'hurt': tone(190, 0.4, 'sawtooth', 0.12, 45); noise(0.3, 0.15, 700); break;
    case 'block': tone(900, 0.15, 'triangle', 0.08, 500); break;
    case 'item': arp([523, 659, 784, 1047], 65, 'triangle', 0.08, 0.15); break;
    case 'legend': arp([392, 523, 659, 784, 1047, 1319, 1568], 70, 'triangle', 0.09, 0.2); break;
    case 'cursed': arp([220, 207, 196, 185, 330], 110, 'sawtooth', 0.06, 0.3); break;
    case 'syn': arp([660, 880, 1320], 90, 'sine', 0.09, 0.25); break;
    case 'evolve': arp([262, 330, 392, 523, 659, 784], 80, 'square', 0.05, 0.22); break;
    case 'boom': noise(0.5, 0.22, 500); tone(90, 0.4, 'sine', 0.14, 30); break;
    case 'clear': arp([523, 659, 784, 1047], 100, 'square', 0.05, 0.2); break;
    case 'boss': tone(70, 1.2, 'sawtooth', 0.13, 35); tone(105, 1.2, 'sawtooth', 0.08, 50); noise(1, 0.08, 300); break;
    case 'heart': tone(700, 0.12, 'sine', 0.09, 1100); break;
    case 'active': tone(380, 0.25, 'sine', 0.11, 950); break;
    case 'eshoot': tone(950, 0.05, 'sine', 0.012, 620); break;
    case 'dodge': tone(1200, 0.08, 'sine', 0.05, 1800); break;
    case 'click': tone(520, 0.06, 'square', 0.04); break;
    case 'coin': tone(1320 + Math.random() * 200, 0.07, 'square', 0.025); tone(1980, 0.09, 'square', 0.02, null, 0.04); break;
    case 'chest': noise(0.15, 0.08, 900); arp([392, 523, 784], 60, 'triangle', 0.07, 0.15); break;
    case 'buy': arp([880, 1175], 70, 'square', 0.05, 0.1); break;
    case 'deny': tone(160, 0.18, 'square', 0.06, 120); break;
    case 'key': arp([784, 988, 1175, 1568, 1976], 80, 'sine', 0.09, 0.3); break;
    case 'portal': tone(200, 1.2, 'sine', 0.1, 900); noise(1, 0.06, 1500); break;
    case 'altar': tone(110, 1.5, 'sawtooth', 0.1, 55); arp([220, 233, 220, 208], 250, 'sawtooth', 0.05, 0.4); break;
    case 'steal': arp([700, 500, 300], 60, 'square', 0.06, 0.1); break;
    case 'over': arp([392, 330, 262, 196], 190, 'triangle', 0.1, 0.35); break;
    case 'warn': tone(440, 0.15, 'square', 0.04, 330); break;
  }
}
function toggleMute() { muted = !muted; store('pip_mute', muted ? '1' : '0'); if (!muted) sfx('click'); }
