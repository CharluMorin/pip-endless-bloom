'use strict';
/* ================= GAME STATE & SIMULATION ================= */
let G = { state: 'menu' }, P = null, T = 0;
const CAM = { x: 0, y: 0 };
let enemies = [], tears = [], ebul = [], parts = [], texts = [], pickups = [], zones = [], fx = [], spawns = [], bombs = [], meteors = [], clones = [], warns = [], beeAllies = [];
let BEST = { score: 0, round: 0 }; try { const b = JSON.parse(load('pip_best2') || 'null'); if (b) BEST = b; } catch (e) { }

function newPlayer() {
  return {
    x: 0, y: 0, r: 12, vx: 0, vy: 0, lives: 4, maxLives: 4, inv: 0, shield: 0, shieldMax: 0, fireCd: 0, aimX: 0, aimY: 1, shooting: false, shotCount: 0, rage: 0,
    dash: 0, dashX: 0, dashY: 0, dashId: 0, active: null, activeCd: 0, activeMax: 1, items: {}, order: [], looks: {}, itemCount: 0, trailT: 0, moving: false, tearCol: '#c0f5a0', mvx: 0, mvy: 0, face: 1, animT: 0, recoil: 0,
    st: {
      dmg: 4, dmgMul: 1, fireRate: 3, shotSpeed: 440, range: 380, speed: 215, shots: 1, pierce: 0, bounce: 0, homing: 0, bsize: 5.5, crit: 0.05, critMult: 2, knock: 70,
      burn: 0, slow: 0, poison: 0, plague: 0, chain: 0, chainN: 2, explode: 0, split: 0, lifesteal: 0, luck: 0, magnet: 60, dodge: 0, cdr: 0, rear: 0, side: 0, boomer: 0, wavy: 0,
      thorns: 0, orbitals: 0, bshield: 0, enemySlow: 0, revive: 0, mirror: 0, brim: 0, nova: 0, blackhole: 0, godAura: 0, berserk: 0, toxicSpread: 0, iceShatter: 0, fireTrail: 0,
      interest: 0, goldMult: 1, dowsing: 0, coinTears: 0, discount: 1, bounty: 0, goldGun: 0, goldPlate: 0, jackpot: 0, midas: 0,
      bite: 0, petal: 0, wyrm: 0, bees: 0, magmaBoom: 0, hoard: 0, dodgeNova: 0,
      enemySpd: 1, noHeal: 0, cdMult: 1, bodyScale: 1, spreadChaos: 0, chestDouble: 0, invMult: 1, spawnMult: 1, noShield: 0
    }
  };
}

function newGame() {
  ac(); P = newPlayer();
  G = { state: 'play', round: 0, gold: 0, score: 0, kills: 0, time: 0, roundTime: 0, phase: 'explore', syn: {}, queue: [], bq: [], bn: null, msg: null, special: null, sinceSpecial: 0, hasKey: false, keysFound: 0,
    stage: 0, shake: 0, freeze: 0, hurtFlash: 0, overT: 0, newBest: false, corrupt: 0, bosses: [], lastBiome: -1, lastBoss: -1, spawnT: 2, orbs: [], shop: null, secret: null, interestGain: 0, bossesKilled: 0, biomesSeen: 0 };
  startRound(1); sfx('click');
}
function toMenu() { G = { state: 'menu' }; menuInit(); }

/* ---------- difficulty ---------- */
// difficulty ramps gently: round 1 stays easy, then grows each round and with time spent on a map
const diff = () => 1 + (G.round - 1) * 0.7 + (G.round - 1) ** 2 * 0.02 + G.roundTime / 60 * 0.18 + G.time / 60 * 0.03;
const hpMult = D => 0.6 + 0.26 * (D - 1) + 0.028 * (D - 1) ** 2;
const spdMult = D => Math.min(1.5, 0.82 + 0.045 * (D - 1));
const bspd = () => Math.min(310, 100 + diff() * 13);
// money and prices both grow progressively (prices slightly faster)
const goldScale = () => 1 + 0.2 * (G.round - 1) + 0.015 * (G.round - 1) ** 2;
const costMult = () => (1 + 0.28 * (G.round - 1) + 0.025 * (G.round - 1) ** 2) * P.st.discount * (G.special === 'treasure' ? 0.6 : G.special === 'darkness' ? 0.7 : 1);
const DIFF_LABELS = [[2, 'Facile', '#69db7c'], [3.5, 'Moyen', '#a9e34b'], [5, 'Difficile', '#ffd43b'], [7, 'Très difficile', '#ffa94d'], [9.5, 'Brutal', '#ff6b6b'], [13, 'Cauchemar', '#f03e3e'], [99999, 'IMPOSSIBLE', '#c2255c']];
function diffLabel() { const D = diff(); for (const l of DIFF_LABELS) if (D < l[0]) return l; return DIFF_LABELS[DIFF_LABELS.length - 1]; }
const CHEST_BASE = [10, 22, 45, 90, 180];
function chestCost(ch) { if (ch.kind === 'barrel') return Math.round(28 * costMult()); if (ch.kind === 'shrine') return Math.round(14 * costMult() * (1 + ch.uses * 0.6)); return Math.round(CHEST_BASE[ch.r] * costMult()); }

/* ---------- rounds ---------- */
function startRound(n) {
  G.round = n; G.roundTime = 0; G.phase = 'explore'; G.corrupt = 0; G.hasKey = false; G.bosses = []; G.spawnT = 6;
  // special round every 3-4 rounds
  G.special = null; G.sinceSpecial++;
  if (n >= 3 && G.sinceSpecial >= 3 && (Math.random() < 0.5 || G.sinceSpecial >= 4)) { G.special = pick(SPECIALS).id; G.sinceSpecial = 0; }
  let bi; do { bi = randi(0, BIOMES.length - 1); } while (bi === G.lastBiome); G.lastBiome = bi;
  if (n === 1) bi = G.lastBiome = 0;
  const B = BIOMES[bi]; genMap(B, G.special);
  enemies = []; tears = []; ebul = []; parts = []; texts = []; pickups = []; zones = []; fx = []; spawns = []; bombs = []; meteors = []; clones = []; warns = []; beeAllies = [];
  P.x = MAP.spawn.x; P.y = MAP.spawn.y; P.vx = P.vy = 0; P.inv = 1.5; if (!P.st.noShield) P.shield = P.shieldMax;
  CAM.x = P.x - W / 2; CAM.y = P.y - H / 2;
  for (const m of B.mon) bakeMonster(m);
  initAmb();
  msg('ROUND ' + n, biomeName(B), '#ffffff');
  if (G.special) { const S = SPECIALS.find(s => s.id === G.special); G.bq.push({ title: tr('ROUND SPÉCIAL: ', 'SPECIAL ROUND: ') + specName(S), sub: tr('Événement', 'Event'), desc: specDesc(S), col: S.col }); }
  else if (n === 1) G.bq.push({ title: tr('Trouve l\'autel du boss', 'Find the boss altar'), sub: tr('Objectif', 'Goal'), desc: tr('Explore, ouvre des coffres, puis active l\'autel avec F', 'Explore, open chests, then activate the altar with F'), col: '#e599f7' });
  sfx('wave');
}
function activateAltar() {
  G.phase = 'boss'; sfx('altar'); G.shake = 14;
  msg(tr('LE BOSS SE RÉVEILLE', 'THE BOSS AWAKENS'), tr('La carte se corrompt...', 'The map is being corrupted...'), '#ff4d4d');
  const pool = BOSSES.map((b, i) => i).filter(i => i !== G.lastBoss); const i1 = pick(pool); G.lastBoss = i1;
  const list = [i1]; if (G.special === 'champions') list.push(pick(pool.filter(i => i !== i1)));
  list.forEach((bi, k) => spawns.push({ x: MAP.altar.x + (k ? 120 : -0) + rand(-30, 30), y: MAP.altar.y - 90, t: 2.2 + k * 0.4, type: 'boss', def: BOSSES[bi], scale: list.length > 1 ? 0.7 : 1 }));
  for (let k = 0; k < 40; k++) part(MAP.altar.x, MAP.altar.y, '#ff2b2b', 1, 300, 5, 1.2);
}
function bossesDefeated() {
  G.phase = 'cleared'; G.bossesKilled++; sfx('clear');
  msg(tr('BOSS VAINCU!', 'BOSS DEFEATED!'), tr('Entre dans le portail de l\'autel [F]', 'Enter the altar portal [F]'), '#63e6be');
  for (const e of enemies) if (!e.boss && e.arch !== 'thief') { e.dead = true; part(e.x, e.y, '#ffffff', 6, 120, 3, 0.5); }
  enemies = enemies.filter(e => !e.dead);
  for (const b of ebul) part(b.x, b.y, '#ffe066', 1, 60, 2, 0.4); ebul = [];
  P.lives = Math.min(P.maxLives, P.lives + 1);
}
function endRound() {
  sfx('portal');
  G.interestGain = Math.floor(G.gold * Math.min(0.6, P.st.interest)); G.gold += G.interestGain;
  G.score += G.round * 500;
  buildShop(); G.state = 'shop';
}
function buildShop() {
  const offers = [];
  const ws = [40, 30, 18, 9, 3].map((x, i) => x * (1 + P.st.luck * 0.08 * i));
  for (let k = 0; k < 5; k++) { let r = 0, t = ws.reduce((a, b) => a + b), q = Math.random() * t; for (let i = 0; i < 5; i++) { q -= ws[i]; if (q <= 0) { r = i; break; } } const pool = ITEMS.filter(i => i.r === r); offers.push({ it: pick(pool), price: Math.round([15, 32, 65, 130, 260][r] * costMult()), sold: false }); }
  offers.push({ heart: true, price: Math.round(14 * costMult()), sold: false });
  G.shop = { offers, rerolls: 0 };
}
function shopReroll() { const c = rerollCost(); if (G.gold < c) { sfx('deny'); return; } G.gold -= c; const r = G.shop.rerolls + 1; buildShop(); G.shop.rerolls = r; sfx('buy'); }
const rerollCost = () => Math.round(8 * costMult() * (1 + G.shop.rerolls * 0.5));
function shopBuy(i) {
  const o = G.shop.offers[i]; if (!o || o.sold) return;
  if (G.gold < o.price) { sfx('deny'); return; }
  if (o.heart) { if (P.lives >= P.maxLives && !P.st.noHeal) { P.maxLives++; } P.lives = Math.min(P.maxLives, P.lives + 1); }
  else giveItem(o.it);
  G.gold -= o.price; o.sold = true; sfx('buy');
}
function shopContinue() {
  if (G.hasKey) { const opts = shuffle(CURSED.slice()).slice(0, 3); G.secret = { opts }; G.state = 'secret'; sfx('key'); }
  else nextRound();
}
function secretPick(i) { if (i >= 0) { const it = G.secret.opts[i]; giveItem(it); sfx('cursed'); } nextRound(); }
function nextRound() { G.state = 'play'; startRound(G.round + 1); }

/* ---------- items ---------- */
function rollRarity(min = 0) { const L = P ? P.st.luck : 0; const w = RW.map((x, i) => i < min ? 0 : x * (1 + L * 0.12 * i)); let t = w.reduce((a, b) => a + b, 0), r = Math.random() * t; for (let i = 0; i < 5; i++) { r -= w[i]; if (r <= 0) return i; } return 4; }
function rollItem(min = 0, passive = false, exact) {
  const r = exact !== undefined ? exact : rollRarity(min);
  let pool = ITEMS.filter(i => i.r === r && (!passive || (!i.active && i.id !== 'die')));
  if (!pool.length) pool = ITEMS.filter(i => !i.active);
  let it = pick(pool); if (it.active && Math.random() < 0.5) { const p2 = pool.filter(i => !i.active); if (p2.length) it = pick(p2); }
  return it;
}
function rollActive() { const r = rollRarity(0); const pool = ITEMS.filter(i => i.active && i.r <= Math.max(1, r)); return pick(pool); }
function dropItem(x, y, it, lock) { const p = freeSpot(x, y, 14); pickups.push({ kind: 'item', it, x: p.x, y: p.y, t: 0, z: 30, vz: 0, lock: !!lock }); }
function dropCoins(x, y, total) {
  total = Math.max(1, Math.round(total)); const n = Math.min(8, Math.max(1, Math.round(Math.sqrt(total)))); let left = total;
  for (let i = 0; i < n; i++) { const v = i === n - 1 ? left : Math.max(1, Math.floor(total / n)); left -= v; const a = rand(0, TAU), s = rand(40, 140); pickups.push({ kind: 'coin', v, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 20, delay: 0.3 }); if (left <= 0) break; }
}
function updTearCol() { const s = P.st; P.tearCol = s.brim ? '#ff2b2b' : (s.plague || s.poison >= 0.3) ? '#94d82d' : s.burn >= 0.3 ? '#ff922b' : s.slow >= 0.2 ? '#a5d8ff' : s.chain >= 0.25 ? '#ffe066' : s.blackhole ? '#9775fa' : s.goldGun ? '#ffd43b' : s.explode >= 0.2 ? '#ffa94d' : '#c0f5a0'; }
function addLooks(it, sign) { for (const l of it.look) { P.looks[l] = (P.looks[l] || 0) + sign; if (P.looks[l] <= 0) delete P.looks[l]; } }
function giveItem(it) {
  sfx(it.cursed ? 'cursed' : it.r >= 3 ? 'legend' : 'item');
  if (it.active) {
    if (P.active) { const old = P.active; addLooks(old, -1); dropItem(P.x + 34, P.y, old, true); }
    P.active = it; P.activeCd = 0; P.activeMax = 1;
  } else {
    P.items[it.id] = (P.items[it.id] || 0) + 1; if (!P.order.includes(it.id)) P.order.push(it.id);
    it.apply(P.st, P);
  }
  addLooks(it, 1); P.itemCount++;
  const s = P.st; s.dodge = Math.min(s.dodge, 0.6); s.speed = Math.min(s.speed, 460); if (s.noShield) { P.shieldMax = 0; P.shield = 0; }
  const n = P.items[it.id] || 1;
  G.bq.push({ title: iName(it) + (n > 1 ? '  x' + n : ''), sub: rarName(it.r) + (it.active ? tr(' • ACTIF [E]', ' • ACTIVE [E]') : '') + (n > 1 ? tr(' • plus fort!', ' • stronger!') : ''), desc: iDesc(it), col: RCOL[it.r] });
  part(P.x, P.y, RCOL[it.r], 30, 220, 4, 0.8);
  for (const sy of SYN) { if (G.syn[sy.id]) continue; if (sy.req.every(r => Array.isArray(r) ? r.some(x => P.items[x]) : P.items[r])) { G.syn[sy.id] = 1; if (sy.apply) sy.apply(P.st, P); G.bq.push({ title: tr('SYNERGIE: ', 'SYNERGY: ') + synName(sy), sub: tr('Objets combinés!', 'Items combined!'), desc: synDesc(sy), col: '#63e6be', syn: 1 }); } }
  let st = 0; for (let i = 0; i < STAGES.length; i++) if (P.itemCount >= STAGES[i][0]) st = i;
  if (st > G.stage) { G.stage = st; G.bq.push({ title: tr('ÉVOLUTION!', 'EVOLUTION!'), sub: tr('Pip grandit', 'Pip grows'), desc: tr('Pip devient ', 'Pip becomes ') + stageName(st) + '!', col: '#c0f5a0', evo: 1 }); part(P.x, P.y, '#c0f5a0', 50, 300, 5, 1); }
  updTearCol();
}

/* ---------- fx helpers ---------- */
function part(x, y, col, n, spd, size, life) { for (let i = 0; i < n; i++) { if (parts.length > 900) return; const a = rand(0, TAU), v = rand(0.2, 1) * spd; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, s: rand(size * 0.5, size), life: rand(life * 0.5, life), max: life }); } }
function text(x, y, s, col, size = 13) { if (texts.length < 80) texts.push({ x, y, s, col, size, life: 0.9 }); }
function msg(s, sub, col = '#ffffff') { G.msg = { s, sub, col, t: 2.6 }; }

function effDmg() {
  const s = P.st; let d = s.dmg * s.dmgMul;
  if (s.hoard) d += Math.min(5 * s.hoard, Math.floor(G.gold / 100));
  if (s.brim) d *= 2.5; if (P.rage > 0) d *= 2; if (s.berserk) d *= 1 + 0.2 * s.berserk * (P.maxLives - P.lives);
  if (s.goldGun) d *= 1 + Math.min(0.6 * s.goldGun, G.gold / 15 * 0.01);
  return d;
}
function fireDelay() { const s = P.st; let fr = s.fireRate; if (s.brim) fr *= 0.45; if (P.rage > 0) fr *= 2; return 1 / Math.min(fr, 18); }

function spawnTear(x, y, a, dmg, child) {
  const s = P.st, sp = s.shotSpeed * (child ? 0.8 : 1);
  if (!child && s.spreadChaos) a += rand(-s.spreadChaos, s.spreadChaos);
  const b = { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, sp, r: child ? s.bsize * 0.7 : s.bsize, dmg, life: child ? 0.4 : s.range / s.shotSpeed, t: 0, pierce: s.pierce, bounce: child ? 0 : s.bounce, homing: s.homing, boomer: !child && s.boomer > 0, ret: false, wavy: s.wavy, ph: rand(0, TAU), child, hit: new Set(), split: child ? 0 : s.split, col: P.tearCol };
  b.max = b.life; tears.push(b); return b;
}
function beam(x, y, a, dmg) {
  const s = P.st, len = s.range * 1.9, cx = Math.cos(a), cy = Math.sin(a), w = 10 + s.bsize * 1.4;
  for (const e of enemies) { if (e.dead || e.burrow) continue; for (const c of hitCircles(e)) { const px = c.x - x, py = c.y - y, proj = clamp(px * cx + py * cy, 0, len), qx = x + cx * proj - c.x, qy = y + cy * proj - c.y; if (qx * qx + qy * qy < (c.r + w / 2) ** 2) { hitEnemy(e, dmg * c.m, cx, cy, {}); break; } } }
  fx.push({ type: 'beam', x1: x, y1: y, x2: x + cx * len, y2: y + cy * len, w, t: 0.14, max: 0.14 });
}
function hitCircles(e) { if (e.kind === 'wyrm' && e.segs) { const a = [{ x: e.x, y: e.y, r: e.r * 1.1, m: 1 }]; for (const s of e.segs) a.push({ x: s.x, y: s.y, r: e.r * 0.75, m: 0.7 }); return a; } return [{ x: e.x, y: e.y, r: e.r, m: 1 }]; }

function playerFire() {
  const s = P.st, base = Math.atan2(P.aimY, P.aimX), d = effDmg(), angs = [];
  const n = s.shots, spread = s.brim ? (G.syn.laserfan ? 0.34 : 0.2) : 0.14;
  for (let i = 0; i < n; i++) angs.push(base + (i - (n - 1) / 2) * spread);
  for (let k = 0; k < s.rear; k++) angs.push(base + Math.PI + (k - (s.rear - 1) / 2) * 0.16);
  for (let k = 0; k < s.side; k++) { const o = (k - (s.side - 1) / 2) * 0.16; angs.push(base + Math.PI / 2 + o, base - Math.PI / 2 + o); }
  for (const a of angs) {
    if (s.brim) beam(P.x, P.y, a, d); else spawnTear(P.x + Math.cos(a) * 10, P.y + Math.sin(a) * 10, a, d, false);
    if (Math.random() < s.mirror) { if (s.brim) beam(P.x, P.y, a + 0.07, d * 0.8); else spawnTear(P.x, P.y, a + rand(-0.18, 0.18), d, false); }
  }
  P.shotCount++;
  if (s.nova && P.shotCount % 8 === 0) for (let i = 0; i < 16; i++) spawnTear(P.x, P.y, i / 16 * TAU, d * (0.6 + 0.4 * s.nova), false);
  if (s.petal && P.shotCount % 5 === 0) for (let i = 0; i < 6 * s.petal; i++) spawnTear(P.x, P.y, base + i / (6 * s.petal) * TAU + T, d * 0.8, false);
  sfx(s.brim ? 'zap' : 'shoot'); P.recoil = 6;
}

function hitEnemy(e, dmg, kx, ky, o) {
  if (e.dead || e.burrow) return; o = o || {};
  if (e.dormant) wakeMimic(e);
  const s = P.st; let d = dmg, crit = false;
  if (!o.noProc && Math.random() < s.crit) { d *= s.critMult; crit = true; }
  if (!o.noProc && Math.random() < s.bite) { d *= 3; text(e.x, e.y - e.r - 14, tr('CROC!', 'BITE!'), '#ff6b6b', 12); }
  if (G.syn.thermal && e.burn > 0 && e.slowT > 0) d *= 2;
  if (s.wyrm && e.slowT > 0) d *= 1 + s.wyrm;
  if (o.lightning && G.syn.supercond && e.slowT > 0) d *= 3;
  e.hp -= d; e.flash = 0.1;
  if (texts.length < 70 && (crit || Math.random() < 0.6)) texts.push({ x: e.x + rand(-10, 10), y: e.y - e.r - 6, s: String(Math.max(1, Math.round(d))), col: crit ? "#fee761" : "#ff4d4d", size: crit ? 15 : 12, life: 0.6 });
  if ((kx || ky) && !e.boss) { const kb = s.knock * (e.arch === 'tank' || e.arch === 'rich' ? 0.25 : 1) * (13 / e.r); e.kx += kx * kb; e.ky += ky * kb; }
  if (crit) text(e.x, e.y - e.r - 4, 'CRIT!', '#ffd43b', 12);
  if (!o.noProc) {
    if (Math.random() < s.burn) { e.burn = 3; e.burnD = Math.max(e.burnD, dmg * 0.5); }
    if (Math.random() < s.poison) { e.pois = 4; e.poisD = Math.max(e.poisD, dmg * 0.35 * (s.plague ? 2 : 1)); }
    if (Math.random() < s.slow) e.slowT = 2.5;
    if (Math.random() < s.chain) chainLightning(e, s.chainN, dmg * 0.6);
    if (Math.random() < s.explode || (o.child && G.syn.cluster)) explode(e.x, e.y, o.child ? 42 : 62, dmg * (o.child ? 0.6 : 1.2));
    if (Math.random() < s.coinTears) dropCoins(e.x, e.y, 1 * goldScale());
  }
  if (e.arch === 'rich' && Math.random() < 0.12) dropCoins(e.x, e.y, 2 * goldScale());
  if (e.kind === 'hoarder' && Math.random() < 0.05) dropCoins(e.x, e.y, 2 * goldScale());
  sfx('hit');
  if (e.hp <= 0) killEnemy(e);
}
function chainLightning(src, n, dmg) {
  const pts = [src.x, src.y], used = new Set([src]); let cur = src;
  for (let i = 0; i < n; i++) { let best = null, bd = 200 * 200; for (const e of enemies) { if (e.dead || e.burrow || used.has(e)) continue; const dd = d2(e, cur); if (dd < bd) { bd = dd; best = e; } } if (!best) break; used.add(best); pts.push(best.x, best.y); hitEnemy(best, dmg, 0, 0, { noProc: true, lightning: true }); cur = best; }
  if (pts.length > 2) { fx.push({ type: 'zap', pts, t: 0.2, max: 0.2 }); sfx('zap'); }
}
function explode(x, y, r, dmg, big) {
  for (const e of enemies) { if (e.dead) continue; const dd = Math.sqrt(d2(e, { x, y })); if (dd < r + e.r) { const k = dd || 1; hitEnemy(e, dmg, (e.x - x) / k, (e.y - y) / k, { noProc: true }); } }
  fx.push({ type: 'boom', x, y, r, t: 0.35, max: 0.35 }); part(x, y, '#ffa94d', big ? 40 : 14, big ? 320 : 180, 5, 0.6); part(x, y, '#ffe066', big ? 20 : 6, big ? 200 : 120, 4, 0.5);
  G.shake = Math.max(G.shake, big ? 10 : 4); sfx('boom');
  if (G.syn.napalm && zones.length < 90) zones.push({ x, y, r: r * 0.7, t: 2.2, max: 2.2, type: 'fire' });
}
function killEnemy(e) {
  if (e.dead) return; e.dead = true;
  const s = P.st, d = MON[e.type];
  G.kills++; G.score += Math.round((e.boss ? 400 : (d ? d.gold : 3) * 8) * (1 + G.round * 0.15));
  part(e.x, e.y, e.boss ? e.def.col : e.col, e.boss ? 80 : 12, e.boss ? 360 : 170, e.boss ? 7 : 4, 0.7);
  if (e.boss) { G.shake = 20; sfx('boom'); for (let k = 0; k < 3; k++) fx.push({ type: 'boom', x: e.x + rand(-30, 30), y: e.y + rand(-30, 30), r: 90 + k * 30, t: 0.5 + k * 0.15, max: 0.5 + k * 0.15 }); }
  else sfx('kill');
  // gold
  let g = 0;
  if (e.boss) g = 35 * goldScale();
  else if (e.arch === 'thief') { g = (e.stolen || 0) * 2 + 10 * goldScale(); if (e.stolen) text(e.x, e.y - 20, tr('Or récupéré!', 'Gold recovered!'), '#ffd43b'); }
  else g = (d ? d.gold : 3) * 0.5 * goldScale() * rand(0.8, 1.2) * (e.elite ? 3 * (1 + s.bounty) : 1) * (e.small ? 0.3 : 1);
  g *= s.goldMult * (G.special === 'goldrush' ? 2 : G.special === 'horde' ? 1.3 : 1);
  if (g > 0) dropCoins(e.x, e.y, g);
  if (Math.random() < s.midas) { explode(e.x, e.y, 80, effDmg() * 2); dropCoins(e.x, e.y, 6 * goldScale()); text(e.x, e.y - 24, 'MIDAS!', '#ffd43b', 14); }
  // on-death effects
  if (e.arch === 'splitter' && !e.small) for (let k = 0; k < 2; k++) { const m = makeEnemy(e.type, e.x + rand(-8, 8), e.y + rand(-8, 8), false, true); m.kx = rand(-160, 160); m.ky = rand(-160, 160); }
  if (e.arch === 'bomber') { ring(e.x, e.y, diff() < 3 ? 5 : diff() > 5 ? 12 : 8, rand(0, TAU), bspd() * 0.75, 5, d.bc); fx.push({ type: 'boom', x: e.x, y: e.y, r: 34, t: 0.3, max: 0.3 }); }
  if (e.pois > 0 && s.toxicSpread && zones.length < 90) zones.push({ x: e.x, y: e.y, r: 55 * (G.syn.plaguestorm ? 1.5 : 1), t: 2.5, max: 2.5, type: 'poison' });
  if (e.slowT > 0 && s.iceShatter) for (let k = 0; k < 6; k++) spawnTear(e.x, e.y, k / 6 * TAU + rand(0, 1), effDmg() * 0.5, true);
  if (e.burn > 0 && s.magmaBoom) explode(e.x, e.y, 50, effDmg() * 0.8 * s.magmaBoom);
  if (Math.random() < s.lifesteal * (G.syn.bloodlust ? 2 : 1) && P.lives < P.maxLives) { P.lives++; text(P.x, P.y - 26, '+1 ♥', '#ff6b6b'); sfx('heart'); }
  // drops
  const L = s.luck, bm = G.special === 'bloodmoon' ? 3 : 1;
  if (e.boss) {
    if (Math.random() < 0.25) { dropItem(e.x, e.y, IT[e.def.item]); G.bq.push({ title: tr('BUTIN DE BOSS!', 'BOSS LOOT!'), sub: tr('Objet unique (Épique)', 'Unique item (Epic)'), desc: iName(IT[e.def.item]), col: '#b197fc' }); }
    if (G.bosses.every(b => b.dead)) bossesDefeated();
  } else if (e.arch === 'mimic') dropItem(e.x, e.y, rollItem(0, false, e.loot));
  else if (Math.random() < ((e.elite ? 0.08 * (1 + s.bounty) : 0.006) + L * 0.002) * bm) dropItem(e.x, e.y, rollItem(0));
  else if (Math.random() < 0.02 + L * 0.003) pickups.push({ kind: 'heart', x: e.x, y: e.y, t: 16 });
}

/* ---------- enemies ---------- */
const ELITE_COLS = ['#ff6b35', '#74c0fc', '#ffe066', '#b197fc', '#ff4d6d'];
function makeEnemy(type, x, y, elite, small) {
  const d = MON[type], D = diff(), hm = hpMult(D) * (G.special === 'horde' ? 0.6 : 1);
  const e = { type, arch: d.arch, x, y, r: d.r * (elite ? 1.25 : 1) * (small ? 0.65 : 1), hp: d.hp * hm * (elite ? 2.8 : 1) * (small ? 0.3 : 1), spd: d.spd * spdMult(D) * (elite ? 1.15 : 1) * P.st.enemySpd * (G.special === 'treasure' ? 1.2 : 1) * (small ? 1.2 : 1), col: d.col, elite, small, eliteCol: pick(ELITE_COLS), t: rand(0, 5), ph: rand(0, TAU), st: 0, timer: rand(1, 2.5), timer2: rand(3, 6), kx: 0, ky: 0, flash: 0, burn: 0, burnD: 0, pois: 0, poisD: 0, slowT: 0, orbCd: 0, ang: rand(0, TAU), boss: false, dead: false, dashHit: -1 };
  e.maxHp = e.hp; enemies.push(e); return e;
}
function makeBoss(def, x, y, scale) {
  const D = diff();
  const e = { type: 'boss', kind: def.kind, def, name: def.name, x, y, r: def.r, hp: def.hp * hpMult(D) * scale * (0.55 + 0.15 * (G.round - 1)), spd: 75 * spdMult(D), col: def.col, boss: true, arch: 'boss', t: 0, st: 0, timer: 2, timer2: 4, kx: 0, ky: 0, flash: 0, burn: 0, burnD: 0, pois: 0, poisD: 0, slowT: 0, orbCd: 0, ang: 0, vx: 0, vy: 0, dead: false, dashHit: -1, ph: 0 };
  e.maxHp = e.hp;
  if (def.kind === 'wyrm') { e.segs = []; for (let k = 0; k < 11; k++) e.segs.push({ x, y: y + k * 20 }); }
  enemies.push(e); G.bosses.push(e); G.shake = 16; sfx('boss'); return e;
}
function wakeMimic(e) { e.dormant = false; text(e.x, e.y - 30, tr('MIMIQUE!', 'MIMIC!'), '#ff6b6b', 16); sfx('hurt'); G.shake = 8; }
function pickType() { const B = MAP.biome, D = diff(); const ws = [10, 7, D < 2 ? 3 : 6, 1.5 + D * 0.5]; let t = ws.reduce((a, b) => a + b), r = Math.random() * t; for (let i = 0; i < 4; i++) { r -= ws[i]; if (r <= 0) return B.mon[i]; } return B.mon[0]; }
function spawnPosAround(minD = 540, maxD = 780) {
  for (let i = 0; i < 20; i++) { const a = rand(0, TAU), dd = rand(minD, maxD), p = { x: P.x + Math.cos(a) * dd, y: P.y + Math.sin(a) * dd }; if (p.x < 60 || p.y < 60 || p.x > MAP.w - 60 || p.y > MAP.h - 60) continue; if (hitObs(p.x, p.y, 24)) continue; return p; }
  return null;
}
function eb(x, y, a, spd, r, col) { if (ebul.length > 800) return; ebul.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r, col, life: 7 }); }
function fan(x, y, a, n, spread, spd, r, col) { for (let i = 0; i < n; i++) eb(x, y, a + (i - (n - 1) / 2) * spread, spd, r, col); sfx('eshoot'); }
function ring(x, y, n, a0, spd, r, col) { for (let i = 0; i < n; i++) eb(x, y, a0 + i / n * TAU, spd, r, col); sfx('eshoot'); }

function updDirector(dt) {
  if (G.phase === 'cleared') return;
  const D = diff(), sp = G.special;
  G.spawnT -= dt;
  let interval = 3.6 / (1 + 0.16 * D) / P.st.spawnMult; if (sp === 'horde') interval /= 2.5; if (G.phase === 'boss') interval *= 0.65;
  const cap = Math.min(100, (6 + D * 3.4) * (sp === 'horde' ? 1.8 : 1));
  if (G.spawnT <= 0) {
    G.spawnT = interval * rand(0.7, 1.3);
    if (enemies.length + spawns.length < cap) {
      const pos = spawnPosAround(); if (pos) {
        const n = 1 + Math.floor(Math.random() * (0.6 + D * 0.28)), type = Math.random() < 0.6 ? pickType() : null;
        for (let k = 0; k < n; k++) { const el = Math.random() < clamp((D - 3) * 0.03, 0, 0.3) + (sp === 'bloodmoon' ? 0.35 : 0); const p = freeSpot(pos.x + rand(-50, 50), pos.y + rand(-50, 50), 20); spawns.push({ x: p.x, y: p.y, t: 1.2, type: type || pickType(), elite: el }); }
      }
    }
  }
  if (D > 1.8 && Math.random() < dt * (sp === 'goldrush' ? 0.12 : 0.014)) { const p = spawnPosAround(); if (p) spawns.push({ x: p.x, y: p.y, t: 0.9, type: 'thief' }); }
  if (Math.random() < dt * (sp === 'goldrush' ? 0.05 : 0.006)) { const p = spawnPosAround(); if (p) spawns.push({ x: p.x, y: p.y, t: 0.9, type: 'goldgolem' }); }
}
function updSpawns(dt) {
  for (let i = spawns.length - 1; i >= 0; i--) {
    const s = spawns[i]; s.t -= dt; if (s.t > 0) continue; spawns.splice(i, 1);
    if (s.type === 'boss') makeBoss(s.def, s.x, s.y, s.scale); else makeEnemy(s.type, s.x, s.y, s.elite);
    part(s.x, s.y, '#9b59b6', 10, 120, 4, 0.4);
  }
}

function bossAI(e, dt, ux, uy, d) {
  const ph2 = e.hp < e.maxHp * 0.5, sp = ph2 ? 1.35 : 1, A = MAP.altar;
  e.timer -= dt * sp; e.timer2 -= dt * sp; e.vx = 0; e.vy = 0;
  const ang = Math.atan2(uy, ux);
  switch (e.kind) {
    case 'maw':
      if (e.st === 0) { e.vx = ux * e.spd; e.vy = uy * e.spd; if (e.timer <= 0) { e.st = 1; e.timer = 0.65; e.dx = ux; e.dy = uy; } }
      else if (e.st === 1) { e.windup = true; if (e.timer <= 0) { e.st = 2; e.timer = 0.7; e.windup = false; } }
      else { e.vx = e.dx * e.spd * 6; e.vy = e.dy * e.spd * 6; if (e.timer <= 0) { e.st = 0; e.timer = 2.2; ring(e.x, e.y, 16 + (ph2 ? 8 : 0), rand(0, TAU), bspd() * 0.8, 7, '#ff8787'); G.shake = 8; } }
      break;
    case 'queen': {
      const cx = A.x + Math.cos(e.t * 0.4) * 260, cy = A.y + Math.sin(e.t * 0.8) * 150; e.vx = (cx - e.x) * 1.5; e.vy = (cy - e.y) * 1.5;
      if (e.timer <= 0) { e.timer = 0.09; e.ang += 0.23; const arms = ph2 ? 5 : 3; for (let k = 0; k < arms; k++) eb(e.x, e.y, e.ang + k * TAU / arms, bspd() * 0.62, 6, '#f06595'); sfx('eshoot'); }
      if (e.timer2 <= 0) { e.timer2 = 6; for (let k = 0; k < 3 + (ph2 ? 2 : 0); k++) makeEnemy(MAP.biome.mon[0], e.x + rand(-40, 40), e.y + rand(-40, 40), false, true); }
      break;
    }
    case 'watcher': {
      const tx = P.x - ux * 280, ty = P.y - uy * 280; e.vx = (tx - e.x) * 1.2; e.vy = (ty - e.y) * 1.2;
      if (e.timer <= 0) { e.timer = 1.4; fan(e.x, e.y, ang, ph2 ? 9 : 7, 0.17, bspd(), 6, '#ffd43b'); }
      if (e.timer2 <= 0) { e.timer2 = 4.5; ring(e.x, e.y, ph2 ? 36 : 26, e.t, bspd() * 0.5, 5, '#ff6b6b'); }
      break;
    }
    case 'colossus':
      if (e.st === 0) { e.vx = ux * e.spd * 0.7; e.vy = uy * e.spd * 0.7; if (e.timer <= 0) { e.st = 1; e.timer = 0.9; warns.push({ x: e.x, y: e.y, r: 170, t: 0.9, max: 0.9, kind: 'slam', src: e }); } }
      else if (e.st === 1) { if (e.timer <= 0) { e.st = 0; e.timer = 3.5; ring(e.x, e.y, 28, 0, bspd() * 0.7, 7, '#ced4da'); setTimeout(() => { if (!e.dead && G.state === 'play') ring(e.x, e.y, 28, 0.11, bspd() * 0.55, 7, '#adb5bd'); }, 280); G.shake = 14; part(e.x, e.y, '#adb5bd', 30, 250, 6, 0.8); } }
      if (e.timer2 <= 0) { e.timer2 = 2.6; fan(e.x, e.y, ang, ph2 ? 5 : 3, 0.3, bspd() * 0.6, 13, '#868e96'); }
      break;
    case 'wyrm': {
      e.ang = e.ang || ang; const da = angDiff(ang + Math.sin(e.t * 2) * 0.6, e.ang); e.ang += clamp(da, -2.2 * dt, 2.2 * dt);
      e.vx = Math.cos(e.ang) * e.spd * 2.4; e.vy = Math.sin(e.ang) * e.spd * 2.4;
      let px = e.x, py = e.y; for (const s of e.segs) { const dx = s.x - px, dy = s.y - py, dd = Math.hypot(dx, dy) || 1; if (dd > 24) { s.x = px + dx / dd * 24; s.y = py + dy / dd * 24; } px = s.x; py = s.y; }
      if (e.timer <= 0) { e.timer = ph2 ? 2.2 : 3; fan(e.x, e.y, ang, 9, 0.12, bspd() * 0.95, 6, '#a5d8ff'); setTimeout(() => { if (!e.dead && G.state === 'play') fan(e.x, e.y, Math.atan2(P.y - e.y, P.x - e.x), 7, 0.14, bspd() * 0.8, 6, '#d0ebff'); }, 300); }
      if (e.timer2 <= 0) { e.timer2 = 5; for (const s of e.segs) if (Math.random() < 0.5) eb(s.x, s.y, rand(0, TAU), bspd() * 0.4, 5, '#e7f5ff'); }
      break;
    }
    case 'hive': {
      const cx = A.x + Math.cos(e.t * 0.3) * 180, cy = A.y + Math.sin(e.t * 0.5) * 100; e.vx = (cx - e.x) * 0.8; e.vy = (cy - e.y) * 0.8;
      if (e.timer <= 0) { e.timer = ph2 ? 3 : 4.2; for (let k = 0; k < (ph2 ? 6 : 4); k++) makeEnemy('bee', e.x + rand(-40, 40), e.y + rand(-40, 40), false, true); sfx('eshoot'); }
      if (e.timer2 <= 0) { e.timer2 = 2; fan(e.x, e.y, ang, 3, 0.4, bspd() * 0.55, 11, '#fcc419'); ring(e.x, e.y, 10, e.t, bspd() * 0.45, 5, '#ffe066'); }
      break;
    }
    case 'magma':
      e.vx = ux * e.spd * 0.8; e.vy = uy * e.spd * 0.8;
      if (e.timer <= 0) { e.timer = ph2 ? 2.2 : 3; zones.push({ x: e.x, y: e.y, r: 65, t: 7, max: 7, type: 'lava' }); ring(e.x, e.y, 14, rand(0, TAU), bspd() * 0.7, 6, '#ff922b'); }
      if (e.timer2 <= 0) { e.timer2 = 5; for (let k = 0; k < (ph2 ? 8 : 6); k++) warns.push({ x: P.x + rand(-170, 170) + P.vx * 0.5, y: P.y + rand(-170, 170) + P.vy * 0.5, r: 55, t: 1.2 + k * 0.08, max: 1.2 + k * 0.08, kind: 'meteor' }); sfx('warn'); }
      break;
    case 'hoarder': {
      const want = d < 220 ? -1 : d > 360 ? 1 : 0; e.vx = (ux * want - uy * 0.6) * e.spd; e.vy = (uy * want + ux * 0.6) * e.spd;
      if (e.timer <= 0) { e.timer = 0.12; e.ang += 0.31; eb(e.x, e.y, e.ang, bspd() * 0.6, 7, '#ffd43b'); eb(e.x, e.y, e.ang + Math.PI, bspd() * 0.6, 7, '#ffd43b'); if (ph2) eb(e.x, e.y, e.ang + Math.PI / 2, bspd() * 0.6, 7, '#fab005'); }
      if (e.timer2 <= 0) { e.timer2 = 7; for (let k = 0; k < 2; k++) makeEnemy('thief', e.x + rand(-40, 40), e.y + rand(-40, 40), false); fan(e.x, e.y, ang, 7, 0.15, bspd(), 8, '#fff3bf'); }
      break;
    }
    case 'voidtwin':
      if (e.st === 0) { e.vx = -uy * e.spd; e.vy = ux * e.spd; if (e.timer <= 0) { e.st = 1; e.timer = 0.6; e.tele = true; const a = rand(0, TAU); e.tx = clamp(P.x + Math.cos(a) * 220, 100, MAP.w - 100); e.ty = clamp(P.y + Math.sin(a) * 220, 100, MAP.h - 100); warns.push({ x: e.tx, y: e.ty, r: 40, t: 0.6, max: 0.6, kind: 'mark' }); } }
      else if (e.timer <= 0) { e.st = 0; e.timer = ph2 ? 2.2 : 3; e.tele = false; part(e.x, e.y, '#9775fa', 20, 200, 5, 0.6); e.x = e.tx; e.y = e.ty; ring(e.x, e.y, ph2 ? 24 : 18, rand(0, TAU), bspd() * 0.7, 6, '#d0bfff'); }
      if (ph2 && !e.cloned) { e.cloned = true; for (let k = 0; k < 2; k++) makeEnemy('nullghost', e.x + rand(-60, 60), e.y + rand(-60, 60), true); }
      if (e.timer2 <= 0) { e.timer2 = 1.8; fan(e.x, e.y, ang, 3, 0.25, bspd() * 1.1, 6, '#e599f7'); }
      break;
    case 'djinn': {
      const tx = P.x - ux * 300 + Math.cos(e.t) * 80, ty = P.y - uy * 300 + Math.sin(e.t) * 80; e.vx = (tx - e.x) * 1.1; e.vy = (ty - e.y) * 1.1;
      if (e.timer <= 0) { e.timer = ph2 ? 1.1 : 1.6; warns.push({ x: P.x, y: P.y, r: 55, t: 0.9, max: 0.9, kind: 'strike' }); warns.push({ x: P.x + P.vx * 0.8, y: P.y + P.vy * 0.8, r: 55, t: 1.0, max: 1.0, kind: 'strike' }); sfx('warn'); }
      if (e.timer2 <= 0) { e.timer2 = 4; ring(e.x, e.y, 24, e.t, bspd() * 0.6, 6, '#74c0fc'); }
      break;
    }
  }
}

function updEnemies(dt) {
  const ES = 1 - P.st.enemySlow, frozen = G.freeze > 0, D = diff();
  for (const e of enemies) {
    if (e.dead) continue;
    e.flash -= dt; e.orbCd -= dt;
    if (e.burn > 0) { e.burn -= dt; e.hp -= e.burnD * dt; if (Math.random() < dt * 10) part(e.x + rand(-e.r, e.r), e.y + rand(-e.r, e.r) * 0.5, '#ff922b', 1, 30, 3, 0.4); }
    if (e.pois > 0) { e.pois -= dt; e.hp -= e.poisD * dt * (G.syn.plaguestorm ? 1.5 : 1); if (Math.random() < dt * 8) part(e.x + rand(-e.r, e.r), e.y, '#94d82d', 1, 25, 3, 0.5); }
    if (e.hp <= 0) { killEnemy(e); continue; }
    if (frozen || e.dormant) continue;
    const sl = (e.slowT > 0 ? 0.5 : 1) * ES; e.slowT -= dt; e.t += dt * sl;
    const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ang = Math.atan2(dy, dx);
    const md = MON[e.type]; let vx = 0, vy = 0;
    e.near = d < 140;
    if (d > 1600 && !e.boss && e.arch !== 'thief') { // despawn far stragglers and respawn near
      const p = spawnPosAround(); if (p) { e.x = p.x; e.y = p.y; } continue;
    }
    switch (e.arch) {
      case 'chase': vx = ux * e.spd; vy = uy * e.spd; break;
      case 'swarm': { const w = Math.sin(e.t * 6 + e.ph) * 0.6; vx = (ux - uy * w) * e.spd; vy = (uy + ux * w) * e.spd; break; }
      case 'shooter': { const f = d < 190 ? -1 : d > 290 ? 1 : 0, sd = Math.sin(e.t * 0.8 + e.ph) > 0 ? 1 : -1; vx = (ux * f - uy * sd * 0.6) * e.spd; vy = (uy * f + ux * sd * 0.6) * e.spd; e.timer -= dt * sl;
        if (e.timer <= 0 && d < 600) { e.timer = rand(1.8, 2.6) * (D < 2.5 ? 1.9 : D < 4 ? 1.4 : 1) / (e.elite ? 1.4 : 1); const n = (D > 5 ? 3 : 1) + (e.elite ? 2 : 0); fan(e.x, e.y, ang, n, 0.22, bspd(), 5, md.bc); } break; }
      case 'tank': vx = ux * e.spd; vy = uy * e.spd; e.timer -= dt * sl; if (D > 3 && e.timer <= 0 && d < 600) { e.timer = 4; ring(e.x, e.y, 8 + (e.elite ? 6 : 0) + Math.floor(D / 3), rand(0, TAU), bspd() * 0.65, 6, md.bc); } break;
      case 'splitter': vx = ux * e.spd; vy = uy * e.spd; break;
      case 'dasher': e.timer -= dt * sl;
        if (e.st === 0) { vx = ux * e.spd; vy = uy * e.spd; if (e.timer <= 0 && d < 450) { e.st = 1; e.timer = 0.55; e.windup = true; } }
        else if (e.st === 1) { e.dx = ux; e.dy = uy; if (e.timer <= 0) { e.st = 2; e.timer = 0.42; e.windup = false; } }
        else { vx = e.dx * e.spd * 7; vy = e.dy * e.spd * 7; if (e.timer <= 0) { e.st = 0; e.timer = rand(1.3, 2.3); if (e.elite) ring(e.x, e.y, 8, 0, bspd() * 0.6, 5, '#ff8787'); } }
        break;
      case 'bomber': vx = ux * e.spd; vy = uy * e.spd; if (d < e.r + P.r + 14) { killEnemy(e); continue; } break;
      case 'spinner': vx = ux * e.spd * 0.6 + Math.cos(e.t) * 20; vy = uy * e.spd * 0.6 + Math.sin(e.t * 1.3) * 20; e.timer -= dt * sl;
        if (e.timer <= 0 && d < 520) { e.timer = D < 3 ? 0.55 : D < 5 ? 0.35 : D < 8 ? 0.22 : 0.15; e.ang += 0.45; const arms = Math.min(3, (D < 4 ? 1 : D < 7 ? 2 : 3) + (e.elite ? 1 : 0)); for (let k = 0; k < arms; k++) eb(e.x, e.y, e.ang + k * TAU / arms, bspd() * 0.55, 5, md.bc); } break;
      case 'ghost': { const w = Math.sin(e.t * 3) * 0.9; vx = (ux - uy * w) * e.spd; vy = (uy + ux * w) * e.spd; e.timer -= dt * sl; if (D > 4 && e.timer <= 0 && d < 500) { e.timer = 3; fan(e.x, e.y, ang, 3, 0.3, bspd() * 0.8, 5, md.bc); } break; }
      case 'summoner': { const f = d < 230 ? -1 : d > 330 ? 1 : 0; vx = ux * f * e.spd; vy = uy * f * e.spd; e.timer2 -= dt * sl; if (e.timer2 <= 0 && d < 600) { e.timer2 = 5.5; for (let k = 0; k < 2 + (e.elite ? 2 : 0); k++) makeEnemy(MAP.biome.mon[1], e.x + rand(-30, 30), e.y + rand(-30, 30), false, true); part(e.x, e.y, md.bc, 14, 150, 4, 0.5); }
        e.timer -= dt * sl; if (e.timer <= 0 && d < 550) { e.timer = 2.5; fan(e.x, e.y, ang, 2, 0.4, bspd() * 0.7, 6, md.bc); } break; }
      case 'sniper': { const f = d < 300 ? -1 : d > 440 ? 1 : 0; vx = ux * f * e.spd; vy = uy * f * e.spd; e.timer -= dt * sl;
        if (e.st === 0 && e.timer <= 0 && d < 650) { e.st = 1; e.timer = 0.85; e.aimA = ang; }
        else if (e.st === 1) { vx = vy = 0; e.aimA += clamp(angDiff(ang, e.aimA), -0.6 * dt, 0.6 * dt); if (e.timer <= 0) { e.st = 0; e.timer = rand(2.2, 3); eb(e.x, e.y, e.aimA, bspd() * 2.2, 5, md.bc); if (e.elite) { eb(e.x, e.y, e.aimA + 0.15, bspd() * 2, 5, md.bc); eb(e.x, e.y, e.aimA - 0.15, bspd() * 2, 5, md.bc); } sfx('eshoot'); } }
        break; }
      case 'burrower': e.timer -= dt * sl;
        if (e.st === 0) { e.burrow = true; vx = ux * e.spd * 2; vy = uy * e.spd * 2; if (e.timer <= 0 || d < 60) { e.st = 1; e.timer = 0.6; warns.push({ x: e.x, y: e.y, r: 34, t: 0.6, max: 0.6, kind: 'mark' }); } }
        else if (e.st === 1) { if (e.timer <= 0) { e.st = 2; e.timer = 2.6; e.burrow = false; ring(e.x, e.y, (D < 3 ? 5 : 8) + Math.floor(D / 2), rand(0, TAU), bspd() * 0.7, 5, md.bc); part(e.x, e.y, '#a67c00', 16, 160, 4, 0.5); } }
        else { vx = ux * e.spd * 0.5; vy = uy * e.spd * 0.5; if (e.timer <= 0) { e.st = 0; e.timer = rand(2, 3.2); } }
        break;
      case 'thief':
        if (!e.stolen) { vx = ux * e.spd; vy = uy * e.spd; if (d < e.r + P.r + 4 && P.inv <= 0) { const s = Math.min(G.gold, Math.ceil(G.gold * 0.1) + 2); G.gold -= s; e.stolen = s; e.timer = 10; text(P.x, P.y - 30, '-' + s + tr(' or!', ' gold!'), '#ff6b6b', 15); sfx('steal'); } }
        else { vx = -ux * e.spd * 1.15; vy = -uy * e.spd * 1.15; e.timer -= dt; if (e.timer <= 0) { e.dead = true; text(e.x, e.y - 20, tr('Le voleur s\'est enfui...', 'The thief got away...'), '#adb5bd'); part(e.x, e.y, '#51cf66', 12, 120, 4, 0.5); continue; } }
        break;
      case 'rich': { const w = Math.sin(e.t * 0.7 + e.ph); vx = (ux * 0.4 - uy * w) * e.spd; vy = (uy * 0.4 + ux * w) * e.spd; break; }
      case 'mimic': vx = ux * e.spd; vy = uy * e.spd; break;
      case 'boss': bossAI(e, dt * sl, ux, uy, d); vx = e.vx; vy = e.vy; break;
    }
    if (e.arch !== 'ghost' && e.arch !== 'boss' && !e.burrow && !(e.arch === 'dasher' && e.st === 2)) [vx, vy] = steer(e, vx, vy);
    e.x += (vx * sl + e.kx) * dt; e.y += (vy * sl + e.ky) * dt;
    const kd = Math.exp(-8 * dt); e.kx *= kd; e.ky *= kd;
    if (e.arch !== 'ghost' && !e.burrow && e.kind !== 'wyrm' && e.kind !== 'voidtwin') pushOut(e, e.r * 0.9); else { e.x = clamp(e.x, e.r + 30, MAP.w - e.r - 30); e.y = clamp(e.y, e.r + 30, MAP.h - e.r - 30); }
  }
  // separation
  for (let i = 0; i < enemies.length; i++) { const a = enemies[i]; if (a.dead || a.burrow) continue; for (let j = i + 1; j < enemies.length; j++) { const b = enemies[j]; if (b.dead || b.burrow) continue; const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r; if (Math.abs(dx) > R || Math.abs(dy) > R) continue; const dd = dx * dx + dy * dy; if (dd < R * R && dd > 0.01) { const d = Math.sqrt(dd), o = (R - d) / 2 / d, wa = a.boss ? 0 : 1, wb = b.boss ? 0 : 1; a.x -= dx * o * wa; a.y -= dy * o * wa; b.x += dx * o * wb; b.y += dy * o * wb; } } }
  enemies = enemies.filter(e => !e.dead);
}

/* ---------- player ---------- */
function updPlayer(dt) {
  const s = P.st;
  let mx = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0), my = (K.KeyS ? 1 : 0) - (K.KeyW ? 1 : 0);
  const ml = Math.hypot(mx, my); if (ml) { mx /= ml; my /= ml; } P.mvx = mx; P.mvy = my;
  const ax = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0), ay = (K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0);
  P.shooting = !!(ax || ay); if (P.shooting) { const l = Math.hypot(ax, ay); P.aimX = ax / l; P.aimY = ay / l; }
  if (P.dash > 0) {
    P.dash -= dt; P.vx = P.dashX * 900; P.vy = P.dashY * 900; part(P.x, P.y, '#74c0fc', 2, 40, 4, 0.3);
    for (const e of enemies) if (!e.dead && !e.burrow && e.dashHit !== P.dashId && d2(e, P) < (e.r + P.r + 8) ** 2) { e.dashHit = P.dashId; hitEnemy(e, effDmg() * 4, P.dashX, P.dashY, {}); }
  } else { const k = Math.min(1, dt * 12); P.vx = lerp(P.vx, mx * s.speed, k); P.vy = lerp(P.vy, my * s.speed, k); }
  P.x += P.vx * dt; P.y += P.vy * dt; pushOut(P, P.r * s.bodyScale);
  P.moving = ml > 0; if (P.moving) P.animT += dt * (0.6 + 0.4 * s.speed / 215); P.recoil = Math.max(0, P.recoil - dt * 60);
  if (P.shooting && Math.abs(P.aimX) > 0.2) P.face = Math.sign(P.aimX); else if (!P.shooting && Math.abs(mx) > 0.1) P.face = Math.sign(mx);
  P.inv -= dt; P.fireCd -= dt; P.rage -= dt; if (P.activeCd > 0) P.activeCd -= dt;
  if (P.shooting && P.fireCd <= 0) { playerFire(); P.fireCd = fireDelay(); }
  if (s.fireTrail && P.moving) { P.trailT -= dt; if (P.trailT <= 0 && zones.length < 90) { P.trailT = 0.12; zones.push({ x: P.x, y: P.y + 6, r: 16, t: 1.6, max: 1.6, type: 'fire' }); } }
  const hr = P.r * s.bodyScale;
  for (const e of enemies) { if (e.dead || e.burrow || e.dormant || e.arch === 'thief') continue; for (const c of hitCircles(e)) if (d2(c, P) < (c.r + hr * 0.5) ** 2) { hurt(); if (G.state !== 'play') return; break; } }
  // key
  const k = MAP.key; if (!k.taken && d2(k, P) < 34 * 34) { k.taken = true; G.hasKey = true; G.keysFound++; sfx('key'); G.bq.unshift({ title: tr('CLÉ SECRÈTE TROUVÉE!', 'SECRET KEY FOUND!'), sub: tr('Boutique secrète débloquée', 'Secret shop unlocked'), desc: tr('Elle s\'ouvrira après le boss de ce round', 'It opens after this round\'s boss'), col: '#e599f7' }); part(k.x, k.y, '#e599f7', 40, 260, 5, 1); }
  // discover chests near
  for (const ch of MAP.chests) if (!ch.seen && d2(ch, P) < 520 * 520) ch.seen = true;
}
function nearestInteract() {
  let best = null, bd = 70 * 70;
  for (const ch of MAP.chests) { if (ch.opened) continue; const dd = d2(ch, P); if (dd < bd) { bd = dd; best = { kind: 'chest', ch }; } }
  if (G.phase !== 'boss' && d2(MAP.altar, P) < 95 * 95) best = { kind: 'altar' };
  return best;
}
function interact() {
  const it = nearestInteract(); if (!it) return;
  if (it.kind === 'altar') { if (G.phase === 'explore') activateAltar(); else if (G.phase === 'cleared') endRound(); return; }
  const ch = it.ch, cost = chestCost(ch);
  if (G.gold < cost) { sfx('deny'); text(P.x, P.y - 30, tr('Pas assez d\'or!', 'Not enough gold!'), '#ff6b6b'); return; }
  G.gold -= cost;
  if (ch.kind === 'shrine') {
    ch.uses++;
    if (Math.random() < 0.42 + P.st.luck * 0.02) { dropItem(ch.x, ch.y + 30, rollItem(0)); text(ch.x, ch.y - 40, tr('Succès!', 'Success!'), '#69db7c', 15); sfx('chest'); if (ch.uses >= 3) ch.opened = true; }
    else { text(ch.x, ch.y - 40, tr('Rien...', 'Nothing...'), '#adb5bd', 15); sfx('deny'); if (ch.uses >= 5) ch.opened = true; }
    return;
  }
  ch.opened = true; sfx('chest'); part(ch.x, ch.y - 10, ch.kind === 'barrel' ? '#ffa94d' : RCOL[ch.r], 24, 200, 4, 0.7);
  if (ch.kind === 'barrel') { dropItem(ch.x, ch.y + 30, rollActive()); return; }
  if (ch.mimic) { const m = makeEnemy('mimic', ch.x, ch.y, false); m.loot = ch.r; m.hp *= 1 + ch.r; m.maxHp = m.hp; ch.gone = true; wakeMimic(m); return; }
  let n = 1 + (P.st.chestDouble ? 1 : 0) + (Math.random() < P.st.jackpot ? 1 : 0);
  for (let i = 0; i < n; i++) dropItem(ch.x + (i - (n - 1) / 2) * 34, ch.y + 30, rollItem(0, false, ch.r));
  if (n > 1 && Math.random() < P.st.jackpot) text(ch.x, ch.y - 40, 'JACKPOT!', '#ffd43b', 16);
}

function hurt() {
  if (P.inv > 0 || P.dash > 0 || G.state !== 'play') return;
  const s = P.st;
  if (Math.random() < s.dodge) { P.inv = 0.4; text(P.x, P.y - 26, tr('ESQUIVE', 'DODGE'), '#ced4da'); sfx('dodge'); if (s.dodgeNova) for (let k = 0; k < 12 * s.dodgeNova; k++) spawnTear(P.x, P.y, k / (12 * s.dodgeNova) * TAU, effDmg(), false); return; }
  if (s.thorns) { const n = 12 * (G.syn.ironthorns ? 2 : 1); for (let k = 0; k < n; k++) spawnTear(P.x, P.y, k / n * TAU, effDmg() * 1.5, true); }
  for (const b of ebul) if (d2(b, P) < 90 * 90) b.life = 0;
  const plateCost = Math.ceil(6 * goldScale());
  if (s.goldPlate && Math.random() < Math.min(0.75, s.goldPlate) && G.gold >= plateCost) { G.gold -= plateCost; P.inv = 1.0 * s.invMult; text(P.x, P.y - 26, '-' + plateCost + tr(' or', ' gold'), '#ffd43b', 14); sfx('block'); part(P.x, P.y, '#ffd43b', 18, 200, 4, 0.6); return; }
  if (P.shield > 0) { P.shield--; P.inv = 1.0 * s.invMult; sfx('block'); part(P.x, P.y, '#74c0fc', 20, 200, 4, 0.6); text(P.x, P.y - 26, tr('BLOQUÉ', 'BLOCKED'), '#74c0fc'); return; }
  P.lives--; P.inv = 1.8 * s.invMult; G.shake = 12; G.hurtFlash = 0.35; sfx('hurt'); part(P.x, P.y, '#ff4d6d', 26, 240, 4, 0.7);
  if (P.lives <= 0) {
    if (s.revive > 0) { s.revive--; P.lives = P.maxLives; P.inv = 3; G.bq.unshift({ title: tr('RESSUSCITÉ!', 'REVIVED!'), sub: tr('Pip refleurit', 'Pip blooms again'), desc: tr('Toutes tes vies sont restaurées', 'All your lives are restored'), col: '#ffa94d' }); for (let k = 0; k < 32; k++) spawnTear(P.x, P.y, k / 32 * TAU, effDmg() * 2, false); ebul = []; part(P.x, P.y, '#ffa94d', 60, 350, 6, 1); sfx('legend'); }
    else gameOver();
  }
}
function gameOver() {
  G.state = 'over'; G.overT = 0; sfx('over');
  if (G.score > BEST.score || G.round > BEST.round) { G.newBest = G.score > BEST.score; BEST = { score: Math.max(BEST.score, G.score), round: Math.max(BEST.round, G.round) }; store('pip_best2', JSON.stringify(BEST)); }
}

/* ---------- actives ---------- */
function useActive() {
  if (!P.active || P.activeCd > 0 || G.state !== 'play') return;
  const a = P.active.active; P.activeMax = a.cd * (1 - Math.min(0.6, P.st.cdr)) * P.st.cdMult; P.activeCd = P.activeMax; sfx('active');
  switch (a.fn) {
    case 'bomb': bombs.push({ x: P.x, y: P.y, t: 1.0 }); break;
    case 'dash': { let dx = P.mvx, dy = P.mvy; if (!dx && !dy) { dx = P.aimX; dy = P.aimY; } const l = Math.hypot(dx, dy) || 1; P.dash = 0.2; P.dashX = dx / l; P.dashY = dy / l; P.dashId++; P.inv = Math.max(P.inv, 0.4); break; }
    case 'nova': { const d = effDmg() * 1.2; for (let i = 0; i < 24; i++) spawnTear(P.x, P.y, i / 24 * TAU, d, false); break; }
    case 'freeze': G.freeze = 3; msg(tr('TEMPS ARRÊTÉ', 'TIME STOP'), '', '#a5d8ff'); break;
    case 'rage': P.rage = 5; msg('RAGE!', '', '#ff4d6d'); break;
    case 'meteor': { const near = enemies.filter(e => d2(e, P) < 600 * 600); for (let i = 0; i < 8; i++) { const e = near.length ? pick(near) : null; meteors.push({ x: e ? e.x : P.x + rand(-300, 300), y: e ? e.y : P.y + rand(-250, 250), t: 0.5 + i * 0.12, max: 0.5 + i * 0.12 }); } break; }
    case 'eraser': for (const b of ebul) { part(b.x, b.y, '#ffc9c9', 1, 80, 3, 0.5); G.score += 2; } ebul = []; for (const e of enemies) e.slowT = Math.max(e.slowT, 2.5); fx.push({ type: 'boom', x: P.x, y: P.y, r: 500, t: 0.4, max: 0.4, col: '#ffc9c9' }); break;
    case 'clone': clones = [{ a: 0, t: 10, cd: 0 }, { a: Math.PI, t: 10, cd: 0.2 }]; break;
  }
}

/* ---------- main update ---------- */
function update(dt) {
  if (G.state !== 'play') return;
  G.time += dt; G.roundTime += dt;
  if (G.queue.length) giveItem(G.queue.shift());
  if (G.freeze > 0) G.freeze -= dt;
  G.shake = Math.max(0, G.shake - dt * 30); G.hurtFlash = Math.max(0, G.hurtFlash - dt);
  if (G.phase === 'boss') G.corrupt = Math.min(1, G.corrupt + dt * 0.6); else if (G.phase === 'cleared') G.corrupt = Math.max(0, G.corrupt - dt * 0.4);
  updPlayer(dt); if (G.state !== 'play') return;
  updDirector(dt); updSpawns(dt); updEnemies(dt); updTears(dt); updEbul(dt); if (G.state !== 'play') return;
  updOrbitals(dt); updZones(dt); updWarns(dt); updPickups(dt); updMisc(dt);
  // camera
  const tx = clamp(P.x - W / 2 + P.aimX * (P.shooting ? 40 : 0), -60, MAP.w - W + 60), ty = clamp(P.y - H / 2 + P.aimY * (P.shooting ? 30 : 0), -60, MAP.h - H + 60);
  const ox = CAM.x, oy = CAM.y; CAM.x = lerp(CAM.x, tx, Math.min(1, dt * 6)); CAM.y = lerp(CAM.y, ty, Math.min(1, dt * 6));
  updAmb(dt, CAM.x - ox, CAM.y - oy, MAP.biome.part);
  if (!G.bn && G.bq.length) { G.bn = Object.assign({ t: 3 }, G.bq.shift()); if (G.bn.syn) sfx('syn'); if (G.bn.evo) sfx('evolve'); }
  if (G.bn) { G.bn.t -= dt; if (G.bn.t <= 0) G.bn = null; }
  if (G.msg) { G.msg.t -= dt; if (G.msg.t <= 0) G.msg = null; }
}

function nearestEnemy(x, y, r) { let best = null, bd = r * r; for (const e of enemies) { if (e.dead || e.burrow || e.dormant) continue; const dd = (e.x - x) ** 2 + (e.y - y) ** 2; if (dd < bd) { bd = dd; best = e; } } return best; }
function updTears(dt) {
  const s = P.st;
  for (let i = tears.length - 1; i >= 0; i--) {
    const b = tears[i]; if (!b) continue; b.t += dt; b.life -= dt;
    if (b.homing) { const e = nearestEnemy(b.x, b.y, 300); if (e) { const cur = Math.atan2(b.vy, b.vx), da = angDiff(Math.atan2(e.y - b.y, e.x - b.x), cur), na = cur + clamp(da, -1, 1) * Math.min(1, b.homing * 4 * dt); b.vx = Math.cos(na) * b.sp; b.vy = Math.sin(na) * b.sp; } }
    if (b.boomer && !b.ret && b.t > b.max * 0.5) { b.ret = true; b.hit.clear(); }
    if (b.ret) { const a = Math.atan2(P.y - b.y, P.x - b.x); b.vx = lerp(b.vx, Math.cos(a) * b.sp, Math.min(1, dt * 6)); b.vy = lerp(b.vy, Math.sin(a) * b.sp, Math.min(1, dt * 6)); b.life = Math.max(b.life, 0.05); if (d2(b, P) < P.r * P.r || b.t > b.max * 2.5) { tears.splice(i, 1); continue; } }
    let mx = b.vx * dt, my = b.vy * dt;
    if (b.wavy) { const w = Math.cos(b.t * 14 + b.ph) * b.sp * 0.6 * dt; mx += -b.vy / b.sp * w; my += b.vx / b.sp * w; }
    b.x += mx; b.y += my;
    const o = b.ret ? null : hitObs(b.x, b.y, b.r);
    if (o || b.x < 0 || b.y < 0 || b.x > MAP.w || b.y > MAP.h) {
      if (b.bounce > 0) {
        b.bounce--; b.hit.clear();
        if (o) { const nx = b.x - o.x, ny = b.y - o.y, nl = Math.hypot(nx, ny) || 1, ux = nx / nl, uy = ny / nl, dot = b.vx * ux + b.vy * uy; b.vx -= 2 * dot * ux; b.vy -= 2 * dot * uy; b.x = o.x + ux * (o.r + b.r + 1); b.y = o.y + uy * (o.r + b.r + 1); }
        else { if (b.x < 0 || b.x > MAP.w) b.vx *= -1; else b.vy *= -1; b.x = clamp(b.x, 0, MAP.w); b.y = clamp(b.y, 0, MAP.h); }
        if (G.syn.pinball) { const e = nearestEnemy(b.x, b.y, 320); if (e) { fx.push({ type: 'zap', pts: [b.x, b.y, e.x, e.y], t: 0.15, max: 0.15 }); hitEnemy(e, b.dmg * 0.7, 0, 0, { noProc: true, lightning: true }); } }
      } else { part(b.x, b.y, b.col, 4, 70, 3, 0.3); tears.splice(i, 1); continue; }
    }
    if (b.life <= 0) { part(b.x, b.y, b.col, 3, 50, 3, 0.3); tears.splice(i, 1); continue; }
    if (s.blackhole) for (const e of enemies) { if (e.boss || e.dead) continue; const dx = b.x - e.x, dy = b.y - e.y, dd = dx * dx + dy * dy; if (dd < 85 * 85 && dd > 1) { const d = Math.sqrt(dd); e.x += dx / d * 100 * dt; e.y += dy / d * 100 * dt; } }
    let hitE = null;
    for (const e of enemies) {
      if (e.dead || e.burrow || b.hit.has(e)) continue;
      if (Math.abs(e.x - b.x) > 400 && !e.segs) continue;
      for (const c of hitCircles(e)) {
        const R = c.r + b.r; if ((c.x - b.x) ** 2 + (c.y - b.y) ** 2 < R * R) { b.hit.add(e); hitEnemy(e, b.dmg * c.m, b.vx / b.sp, b.vy / b.sp, { child: b.child }); if (b.pierce > 0) b.pierce--; else hitE = e; break; }
      }
      if (hitE) break;
    }
    if (hitE) {
      part(b.x, b.y, b.col, 4, 80, 3, 0.3); tears.splice(i, 1);
      if (b.split > 0) { const n = b.split + 1, dir = Math.atan2(b.vy, b.vx); for (let k = 0; k < n; k++) { const c = spawnTear(b.x, b.y, dir + (k - (n - 1) / 2) * 0.6, b.dmg * 0.5, true); c.hit.add(hitE); } }
    }
  }
}
function updEbul(dt) {
  const ES = 1 - P.st.enemySlow, frozen = G.freeze > 0, hr = P.r * P.st.bodyScale;
  for (let i = ebul.length - 1; i >= 0; i--) {
    const b = ebul[i]; if (!b) continue;
    if (!frozen) { b.x += b.vx * dt * ES; b.y += b.vy * dt * ES; b.life -= dt; }
    if (b.life <= 0 || b.x < 0 || b.y < 0 || b.x > MAP.w || b.y > MAP.h) { ebul.splice(i, 1); continue; }
    if (hitObs(b.x, b.y, b.r * 0.5)) { part(b.x, b.y, b.col, 2, 50, 2, 0.3); ebul.splice(i, 1); continue; }
    if (P.inv <= 0 && P.dash <= 0 && (b.x - P.x) ** 2 + (b.y - P.y) ** 2 < (b.r * 0.85 + hr * 0.45) ** 2) { ebul.splice(i, 1); hurt(); if (G.state !== 'play') return; }
  }
}
function orbPositions() { const s = P.st, res = []; for (let i = 0; i < s.orbitals; i++) { const a = T * 2.2 + i / s.orbitals * TAU; res.push({ x: P.x + Math.cos(a) * 50, y: P.y + Math.sin(a) * 50, r: 9, kind: 'moon' }); } for (let i = 0; i < s.bshield; i++) { const a = -T * 3 + i / s.bshield * TAU; res.push({ x: P.x + Math.cos(a) * 32, y: P.y + Math.sin(a) * 32, r: 7, kind: 'ward' }); } return res; }
function updOrbitals(dt) {
  const os = orbPositions(); G.orbs = os; const d = effDmg();
  for (const o of os) {
    for (const b of ebul) if (b.life > 0 && (b.x - o.x) ** 2 + (b.y - o.y) ** 2 < (b.r + o.r) ** 2) { b.life = 0; part(b.x, b.y, '#dee2e6', 2, 40, 2, 0.3); }
    if (o.kind === 'moon' || G.syn.fortress) for (const e of enemies) if (!e.dead && !e.burrow && e.orbCd <= 0 && (e.x - o.x) ** 2 + (e.y - o.y) ** 2 < (e.r + o.r) ** 2) { e.orbCd = 0.25; hitEnemy(e, d * (o.kind === 'moon' ? 1.3 : 0.6), 0, 0, {}); }
  }
  if (G.syn.gravwell) for (const e of enemies) { if (e.boss || e.dead) continue; const dx = P.x - e.x, dy = P.y - e.y, dd = Math.hypot(dx, dy); if (dd < 170 && dd > 55) { e.x += dx / dd * 40 * dt; e.y += dy / dd * 40 * dt; } }
  // allied bees
  const nb = P.st.bees; while (beeAllies.length < nb) beeAllies.push({ x: P.x, y: P.y, cd: 0, ph: rand(0, TAU) });
  for (const b of beeAllies) {
    b.cd -= dt; b.ph += dt * 6; const tgt = nearestEnemy(P.x, P.y, 320);
    let tx = P.x + Math.cos(b.ph * 0.5) * 40, ty = P.y + Math.sin(b.ph * 0.5) * 30 - 20;
    if (tgt && b.cd <= 0) { tx = tgt.x; ty = tgt.y; }
    const dx = tx - b.x, dy = ty - b.y, dd = Math.hypot(dx, dy) || 1, sp = Math.min(dd / dt, 420); b.x += dx / dd * sp * dt; b.y += dy / dd * sp * dt;
    if (tgt && b.cd <= 0 && d2(b, tgt) < (tgt.r + 6) ** 2) { hitEnemy(tgt, d * 0.7, 0, 0, {}); b.cd = 0.45; }
  }
}
function updZones(dt) {
  const d = effDmg();
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i]; z.t -= dt; if (z.t <= 0) { zones.splice(i, 1); continue; }
    if (z.type === 'lava') { if (d2(z, P) < (z.r * 0.85) ** 2) hurt(); continue; }
    for (const e of enemies) { if (e.dead) continue; if ((e.x - z.x) ** 2 + (e.y - z.y) ** 2 < (z.r + e.r) ** 2) { if (z.type === 'fire') { e.burn = Math.max(e.burn, 1); e.burnD = Math.max(e.burnD, d * 0.5); } else { e.pois = Math.max(e.pois, 1.5); e.poisD = Math.max(e.poisD, d * 0.3 * (P.st.plague ? 2 : 1)); } } }
  }
}
function updWarns(dt) {
  for (let i = warns.length - 1; i >= 0; i--) {
    const w = warns[i]; w.t -= dt; if (w.t > 0) continue; warns.splice(i, 1);
    if (w.kind === 'mark') continue;
    if (w.kind === 'slam' && w.src) { w.x = w.src.x; w.y = w.src.y; }
    if (d2(w, P) < w.r * w.r) hurt(); if (G.state !== 'play') return;
    if (w.kind === 'meteor') { ring(w.x, w.y, 6, rand(0, TAU), bspd() * 0.5, 5, '#ff922b'); fx.push({ type: 'boom', x: w.x, y: w.y, r: w.r, t: 0.35, max: 0.35 }); part(w.x, w.y, '#ff6b35', 14, 180, 5, 0.5); }
    if (w.kind === 'strike') { fx.push({ type: 'bolt', x: w.x, y: w.y, t: 0.25, max: 0.25 }); part(w.x, w.y, '#a5d8ff', 14, 160, 4, 0.4); sfx('zap'); }
    G.shake = Math.max(G.shake, 6);
  }
}
function updPickups(dt) {
  const s = P.st;
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    if (p.kind === 'coin') {
      p.t -= dt; if (p.delay > 0) { p.delay -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9; continue; }
      const dd = Math.sqrt(d2(p, P)), mr = s.magnet + 70;
      if (dd < mr) { const sp = 380 + (mr - dd) * 3; p.x += (P.x - p.x) / dd * sp * dt; p.y += (P.y - p.y) / dd * sp * dt; }
      if (dd < P.r + 10) { G.gold += p.v; sfx('coin'); pickups.splice(i, 1); continue; }
      if (p.t <= 0) pickups.splice(i, 1);
      continue;
    }
    if (p.kind === 'heart') {
      p.t -= dt; if (p.t <= 0) { pickups.splice(i, 1); continue; }
      const dd = Math.sqrt(d2(p, P)); if (dd < s.magnet + 30 && dd > 1) { p.x += (P.x - p.x) / dd * 260 * dt; p.y += (P.y - p.y) / dd * 260 * dt; }
      if (dd < P.r + 12) { pickups.splice(i, 1); if (s.noHeal) { G.gold += Math.round(5 * goldScale()); text(P.x, P.y - 24, tr('+or', '+gold'), '#ffd43b'); } else if (P.lives < P.maxLives) { P.lives++; text(P.x, P.y - 24, '+1 ♥', '#ff6b6b'); } else { G.score += 100; text(P.x, P.y - 24, '+100', '#ffe066'); } sfx('heart'); }
      continue;
    }
    p.t += dt; if (p.z > 0) p.z = Math.max(0, p.z - dt * 90);
    const dd = Math.sqrt(d2(p, P));
    if (p.lock) { if (dd > 50) p.lock = false; } else if (p.t > 0.4 && dd < P.r + 18) { pickups.splice(i, 1); giveItem(p.it); }
  }
}
function updMisc(dt) {
  const s = P.st;
  if (s.godAura) { const r = 72 * (G.syn.seraph ? 1.6 : 1), dps = effDmg() * 1.2 * s.godAura; for (const e of enemies) if (!e.dead && !e.burrow && d2(e, P) < (r + e.r) ** 2) { e.hp -= dps * dt; if (e.hp <= 0) killEnemy(e); } }
  for (let i = bombs.length - 1; i >= 0; i--) { const b = bombs[i]; b.t -= dt; if (b.t <= 0) { bombs.splice(i, 1); explode(b.x, b.y, 125, 30 + effDmg() * 6, true); for (const q of ebul) if (d2(q, b) < 125 * 125) q.life = 0; } }
  for (let i = meteors.length - 1; i >= 0; i--) { const m = meteors[i]; m.t -= dt; if (m.t <= 0) { meteors.splice(i, 1); explode(m.x, m.y, 65, 20 + effDmg() * 3, false); } }
  for (let i = clones.length - 1; i >= 0; i--) { const c = clones[i]; c.t -= dt; c.a += dt * 2; c.cd -= dt; c.x = P.x + Math.cos(c.a) * 55; c.y = P.y + Math.sin(c.a) * 55; if (c.t <= 0) { part(c.x, c.y, '#63e6be', 12, 120, 4, 0.5); clones.splice(i, 1); continue; } if (c.cd <= 0) { const e = nearestEnemy(c.x, c.y, 500); if (e) { c.cd = fireDelay() * 1.2; spawnTear(c.x, c.y, Math.atan2(e.y - c.y, e.x - c.x), effDmg() * 0.6, false); } } }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; const f = Math.exp(-4 * dt); p.vx *= f; p.vy *= f; }
  for (let i = texts.length - 1; i >= 0; i--) { const t = texts[i]; t.life -= dt; t.y -= 32 * dt; if (t.life <= 0) texts.splice(i, 1); }
  for (let i = fx.length - 1; i >= 0; i--) { fx[i].t -= dt; if (fx[i].t <= 0) fx.splice(i, 1); }
  // hidden key glint
  const k = MAP.key; if (!k.taken && Math.random() < dt * 0.7 && d2(k, P) < 420 * 420) part(k.x, k.y - 4, '#e599f7', 2, 30, 3, 0.8);
}
