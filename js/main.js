'use strict';
/* ================= INPUT & LOOP ================= */
const K = {};
addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
  K[e.code] = true; if (e.repeat) return; ac();
  const c = e.code;
  if (c === 'KeyM') { toggleMute(); return; }
  if (c === 'KeyL' && G.state !== 'play') { setLang(LANG === 'fr' ? 'en' : 'fr'); sfx('click'); return; }
  switch (G.state) {
    case 'menu': {
      const acts = menuActions();
      if (c === 'ArrowUp' || c === 'KeyW') { MENU.sel = (MENU.sel + acts.length - 1) % acts.length; sfx('click'); }
      else if (c === 'ArrowDown' || c === 'KeyS') { MENU.sel = (MENU.sel + 1) % acts.length; sfx('click'); }
      else if (c === 'Enter' || c === 'Space') acts[MENU.sel || 0][1]();
      else if (c === 'KeyH') G.state = 'howto';
      break;
    }
    case 'howto': if (c === 'Escape' || c === 'Enter' || c === 'Backspace') G.state = 'menu'; break;
    case 'play': if (c === 'KeyE') useActive(); else if (c === 'KeyF') interact(); else if (c === 'KeyP' || c === 'Escape') G.state = 'pause'; break;
    case 'pause': if (c === 'KeyP' || c === 'Escape' || c === 'Enter') G.state = 'play'; break;
    case 'shop': { const n = parseInt(c.replace('Digit', '').replace('Numpad', '')); if (n >= 1 && n <= 6) shopBuy(n - 1); else if (c === 'KeyR') shopReroll(); else if (c === 'Enter' || c === 'Space') shopContinue(); break; }
    case 'secret': { const n = parseInt(c.replace('Digit', '').replace('Numpad', '')); if (n >= 1 && n <= 3) secretPick(n - 1); else if (c === 'Escape') secretPick(-1); break; }
    case 'over': if (G.overT > 0.6) { if (c === 'KeyR' || c === 'Enter' || c === 'Space') newGame(); else if (c === 'Escape') toMenu(); } break;
  }
});
addEventListener('keyup', e => { K[e.code] = false; });
addEventListener('blur', () => { for (const k in K) K[k] = false; if (G.state === 'play') G.state = 'pause'; });
function canvasPos(e) { const r = cvs.getBoundingClientRect(); return { x: (e.clientX - r.left) / SC, y: (e.clientY - r.top) / SC }; }
cvs.addEventListener('pointermove', e => { const p = canvasPos(e); mouse.x = p.x; mouse.y = p.y; });
cvs.addEventListener('pointerdown', e => {
  ac(); cvs.focus(); const p = canvasPos(e); mouse.x = p.x; mouse.y = p.y;
  for (const b of BTN.slice().reverse()) if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { if (G.state === 'over' && G.overT < 0.6 && b.fn !== toggleMute) return; b.fn(); sfx('click'); return; }
});

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now; T += dt;
  try { update(dt); if (G.state === 'over') G.overT += dt; render(dt); } catch (err) { console.error(err); }
  requestAnimationFrame(loop);
}
menuInit(); cvs.focus(); requestAnimationFrame(loop);
