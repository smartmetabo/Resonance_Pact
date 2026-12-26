// ===== マップ編集モード（ハルデンなど一枚絵の街）=====
const MEDIT = { on: false, tool: 'pan', brush: 1, lt: 0, ls: 1, v: { x: 0, y: 0, z: 0.4 }, drag: null, last: null };
const ME_BR = [0, 1, 2, 4], ME_BRN = ['極小', '小', '中', '大'];
let meEl = null, meCv = null, meCtx = null, meBack = null;
function meBtn(label, fn, id) { const b = document.createElement('button'); b.textContent = label; if (id) b.id = id; b.style.cssText = "font:12px DotGothic16,sans-serif;color:#fff7dc;background:#243468;border:1px solid #c8b68e;border-radius:6px;padding:7px 3px;flex:1 1 17%;min-width:0"; b.onclick = e => { e.stopPropagation(); fn(b); }; return b; }
function meBuild() {
    meEl = document.createElement('div'); meEl.style.cssText = 'position:fixed;inset:0;z-index:70;background:#0b0b10;display:none;flex-direction:column;touch-action:none';
    meCv = document.createElement('canvas'); meCv.style.cssText = 'flex:1;min-height:0;width:100%;touch-action:none'; meCtx = meCv.getContext('2d');
    const bar = document.createElement('div'); bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;padding:6px;background:#10131f;padding-bottom:max(6px,env(safe-area-inset-bottom))';
    const tools = [['pan', '移動'], ['on', '歩ける'], ['off', '壁'], ['fg', '手前'], ['fgoff', '手前消'], ['obj', '動かす'], ['del', '消す'], ['light', '光'], ['lightdel', '光消'], ['water', '水'], ['waterdel', '水消']];
    tools.forEach(([k, l]) => bar.appendChild(meBtn(l, () => { MEDIT.tool = k; meSync(); }, 'me-t-' + k)));
    bar.appendChild(meBtn('筆：小', b => { MEDIT.brush = (MEDIT.brush + 1) % 4; meSync(); }, 'me-brush'));
    bar.appendChild(meBtn('光：炎', () => { MEDIT.lt = (MEDIT.lt + 1) % 3; meSync(); }, 'me-lt')); bar.appendChild(meBtn('光大：中', () => { MEDIT.ls = (MEDIT.ls + 1) % 3; meSync(); }, 'me-ls'));
    bar.appendChild(meBtn('＋', () => meZoom(1.3))); bar.appendChild(meBtn('－', () => meZoom(1 / 1.3)));
    bar.appendChild(meBtn('宝箱＋', meAddChest)); bar.appendChild(meBtn('街切替', meTown));
    bar.appendChild(meBtn('試し歩き', meTest)); bar.appendChild(meBtn('コピー', meCopy)); bar.appendChild(meBtn('リセット', meReset)); bar.appendChild(meBtn('終了', meExit));
    meEl.appendChild(meCv); meEl.appendChild(bar); document.body.appendChild(meEl);
    meBack = document.createElement('button'); meBack.textContent = '✎ 編集にもどる'; meBack.style.cssText = "position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:71;display:none;font:13px DotGothic16,sans-serif;color:#fff;background:#8a2a2a;border:1px solid #fff;border-radius:8px;padding:6px 12px"; meBack.onclick = () => meOpen(); document.body.appendChild(meBack);
    const pt = e => { const r = meCv.getBoundingClientRect(); return { sx: e.clientX - r.left, sy: e.clientY - r.top }; };
    const w = q => ({ x: (q.sx - MEDIT.v.x) / MEDIT.v.z, y: (q.sy - MEDIT.v.y) / MEDIT.v.z });
    meCv.addEventListener('pointerdown', e => { e.preventDefault(); meCv.setPointerCapture(e.pointerId); const q = pt(e), m = MEDIT, P = PICMAP;
        m.drag = { sx: q.sx, sy: q.sy, vx: m.v.x, vy: m.v.y, obj: null }; m.last = null;
        if (m.tool === 'obj' || m.tool === 'del') { const p = w(q); let best = null, bd = 80; interactables.forEach(o => { const d = Math.hypot(o.gx - p.x, o.gy - p.y); if (d < bd) { bd = d; best = o; } });
            if (m.tool === 'obj') m.drag.obj = best; else if (best && P.extra.some(x => x.key === best.key)) { P.extra = P.extra.filter(x => x.key !== best.key); interactables.splice(interactables.indexOf(best), 1); meSave(); } }
        else if (m.tool === 'light' || m.tool === 'lightdel') { const p = w(q); let best = null, bd = 70 / Math.max(.5, m.v.z * 1.5); P.lights.forEach(l => { const d = Math.hypot(l.x - p.x, l.y - p.y); if (d < bd) { bd = d; best = l; } });
            if (m.tool === 'lightdel') { if (best) { P.lights.splice(P.lights.indexOf(best), 1); meSave(); } } else { if (!best) { best = { x: Math.round(p.x), y: Math.round(p.y), t: Object.keys(LTYPES)[m.lt], s: LSIZES[m.ls][1] }; P.lights.push(best); } m.drag.light = best; } }
        else if (['on', 'off', 'fg', 'fgoff', 'water', 'waterdel'].includes(m.tool)) mePaint(w(q)); meDraw(); });
    meCv.addEventListener('pointermove', e => { const m = MEDIT; if (!m.drag) return; e.preventDefault(); const q = pt(e);
        if (m.tool === 'pan') { m.v.x = m.drag.vx + q.sx - m.drag.sx; m.v.y = m.drag.vy + q.sy - m.drag.sy; }
        else if (m.tool === 'obj' && m.drag.obj) { const p = w(q), o = m.drag.obj; o.gx = Math.round(p.x); o.gy = Math.round(p.y); }
        else if (m.tool === 'light' && m.drag.light) { const p = w(q); m.drag.light.x = Math.round(p.x); m.drag.light.y = Math.round(p.y); }
        else if (['on', 'off', 'fg', 'fgoff', 'water', 'waterdel'].includes(m.tool)) mePaint(w(q));
        meDraw(); });
    const up = () => { const m = MEDIT; if (!m.drag) return; if (m.tool === 'obj' && m.drag.obj) { const o = m.drag.obj, P = PICMAP, ex = P.extra.find(x => x.key === o.key); if (ex) { ex.x = o.gx; ex.y = o.gy; } else P.posUse[o.key || o.name] = [o.gx, o.gy]; }
        m.drag = null; m.last = null; meSave(); };
    meCv.addEventListener('pointerup', up); meCv.addEventListener('pointercancel', up);
    window.addEventListener('resize', () => { if (MEDIT.on) meDraw(); });
}
const ME_BRF = [0, 1, 3, 6];
function mePaint(p) { const P = PICMAP, m = MEDIT, tl = m.tool, isW = tl === 'water' || tl === 'waterdel', isFg = tl === 'fg' || tl === 'fgoff', fine = isFg || isW, val = (tl === 'on' || tl === 'fg' || tl === 'water') ? 1 : 0, L = isW ? P.water : isFg ? P.fg : P.mask, C = fine ? P.fc : P.cell, NC = fine ? P.fcols : P.cols, NR = fine ? P.frows : P.rows, r = (fine ? ME_BRF : ME_BR)[m.brush], from = m.last || p, n = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / (C * .5)));
    for (let i = 1; i <= n; i++) { const x = from.x + (p.x - from.x) * i / n, y = from.y + (p.y - from.y) * i / n, cx = Math.floor(x / C), cy = Math.floor(y / C);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (dx * dx + dy * dy > r * r + 1) continue; const X = cx + dx, Y = cy + dy; if (X >= 0 && Y >= 0 && X < NC && Y < NR) L[Y * NC + X] = val; } }
    if (isFg) P.fgDirty = true; if (isW) P.waterDirty = true; m.last = p; }
function meSync() { ['pan', 'on', 'off', 'fg', 'fgoff', 'obj', 'del', 'light', 'lightdel', 'water', 'waterdel'].forEach(k => { const b = $('me-t-' + k); if (b) b.style.background = MEDIT.tool === k ? '#b8791f' : '#243468'; }); $('me-brush').textContent = '筆：' + ME_BRN[MEDIT.brush]; $('me-lt').textContent = '光：' + LTYPES[Object.keys(LTYPES)[MEDIT.lt]].n; $('me-ls').textContent = '光大：' + LSIZES[MEDIT.ls][0]; meDraw(); }
function meZoom(f) { const m = MEDIT, w = meCv.clientWidth, h = meCv.clientHeight, cx = (w / 2 - m.v.x) / m.v.z, cy = (h / 2 - m.v.y) / m.v.z; m.v.z = Math.max(.15, Math.min(2, m.v.z * f)); m.v.x = w / 2 - cx * m.v.z; m.v.y = h / 2 - cy * m.v.z; meDraw(); }
function meDraw() {
    if (!MEDIT.on || !PICMAP) return; const P = PICMAP, dpr = window.devicePixelRatio || 1, w = meCv.clientWidth, h = meCv.clientHeight, v = MEDIT.v;
    if (meCv.width !== Math.round(w * dpr) || meCv.height !== Math.round(h * dpr)) { meCv.width = Math.round(w * dpr); meCv.height = Math.round(h * dpr); }
    const g = meCtx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0b0b10'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(v.x, v.y); g.scale(v.z, v.z);
    if (P.img && P.img.complete) g.drawImage(P.img, 0, 0, P.W, P.H);
    g.fillStyle = 'rgba(40,255,90,.38)'; for (let y = 0; y < P.rows; y++) { let x0 = -1; for (let x = 0; x <= P.cols; x++) { const on = x < P.cols && P.mask[y * P.cols + x]; if (on && x0 < 0) x0 = x; if (!on && x0 >= 0) { g.fillRect(x0 * P.cell, y * P.cell, (x - x0) * P.cell, P.cell); x0 = -1; } } }
    g.fillStyle = 'rgba(60,120,255,.42)'; for (let y = 0; y < P.frows; y++) { let x0 = -1; for (let x = 0; x <= P.fcols; x++) { const on = x < P.fcols && P.fg[y * P.fcols + x]; if (on && x0 < 0) x0 = x; if (!on && x0 >= 0) { g.fillRect(x0 * P.fc, y * P.fc, (x - x0) * P.fc, P.fc); x0 = -1; } } }
    g.fillStyle = 'rgba(30,210,230,.38)'; for (let y = 0; y < P.frows; y++) { let x0 = -1; for (let x = 0; x <= P.fcols; x++) { const on = x < P.fcols && P.water[y * P.fcols + x]; if (on && x0 < 0) x0 = x; if (!on && x0 >= 0) { g.fillRect(x0 * P.fc, y * P.fc, (x - x0) * P.fc, P.fc); x0 = -1; } } }
    P.lights.forEach(l => { const T = LTYPES[l.t] || LTYPES.lamp, r = T.r * (l.s || 1); g.strokeStyle = 'rgba(255,220,120,.55)'; g.lineWidth = 2 / v.z; g.beginPath(); g.arc(l.x, l.y, r * .5, 0, 7); g.stroke(); g.fillStyle = 'rgba(' + T.c + ',.9)'; g.beginPath(); g.arc(l.x, l.y, 9 / v.z * 1.2, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.stroke(); });
    g.textAlign = 'center'; const fs = Math.max(16, 13 / v.z);
    interactables.forEach(o => { g.fillStyle = o.type === 'GATE' ? '#ffd94a' : o.type === 'CHEST' ? '#ff9a2e' : '#3fa9ff'; g.beginPath(); g.arc(o.gx, o.gy, 11 / v.z * 1.3, 0, 7); g.fill(); g.lineWidth = 2 / v.z; g.strokeStyle = '#fff'; g.stroke();
        g.font = fs + 'px DotGothic16,sans-serif'; g.lineWidth = 4 / v.z; g.strokeStyle = '#000'; g.strokeText(o.name, o.gx, o.gy - 18 / v.z); g.fillStyle = '#fff'; g.fillText(o.name, o.gx, o.gy - 18 / v.z); });
    g.restore();
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, w, 20); g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.textAlign = 'left'; g.fillText('緑＝歩ける ／ ' + ({ pan: '移動：ドラッグで画面移動', on: '歩ける：なぞって塗る', off: '壁：なぞって消す', fg: '手前：キャラが裏に回る部分を塗る(青)', fgoff: '手前消：青を消す', obj: '動かす：丸をドラッグ', del: '消す：追加した宝箱をタップ', light: '光：タップで追加／ドラッグで移動(種類と大きさは下のボタン)', lightdel: '光消：光の丸をタップ', water: '水：水面をなぞって塗る(動く範囲)', waterdel: '水消：水の塗りを消す' })[MEDIT.tool], 6, 14);
}
function meSave() { const P = PICMAP, id = CUR, all = store.get('rp-medit') || {}; const rows = []; for (let y = 0; y < P.rows; y++) { let r = ''; for (let x = 0; x < P.cols; x++) r += P.mask[y * P.cols + x] ? '1' : '0'; rows.push(r); } const fr = []; for (let y = 0; y < P.frows; y++) { const o = []; let cur = P.fg[y * P.fcols], n = 0; for (let x = 0; x < P.fcols; x++) { const v = P.fg[y * P.fcols + x]; if (v === cur) n++; else { o.push(cur + ':' + n); cur = v; n = 1; } } o.push(cur + ':' + n); fr.push(o.join(',')); } all[id] = { mask: rows, ff: fr, ww: rleEnc(P.water, P.fcols, P.frows), lights: P.lights.map(l => ({ x: l.x, y: l.y, t: l.t, s: l.s })), pos: P.posUse, extra: P.extra }; store.set('rp-medit', all); return all[id]; }
function meTown() { const ids = Object.keys(TOWNS).filter(k => TOWNS[k].pic), n = ids[(ids.indexOf(CUR) + 1) % ids.length]; meSave(); const P = TOWNS[n].pic; setMap(n, P.spawn[0], P.spawn[1]); gameState.mode = 'EVENT'; MEDIT.inited = 0; meOpen(); }
function meAddChest() { const m = MEDIT, P = PICMAP, x = Math.max(20, Math.min(P.W - 20, Math.round((meCv.clientWidth / 2 - m.v.x) / m.v.z))), y = Math.max(20, Math.min(P.H - 20, Math.round((meCv.clientHeight / 2 - m.v.y) / m.v.z))), key = 'x' + Date.now().toString(36);
    P.extra.push({ key, x, y }); interactables.push({ type: 'CHEST', name: '宝箱', key, gx: x, gy: y, h: 2, opened: false, loot: xloot(key) }); MEDIT.tool = 'obj'; meSave(); meSync(); }
function meOpen() { MEDIT.on = true; if (!meEl) meBuild(); gameState.mode = 'EVENT'; gameState.input.moveX = gameState.input.moveY = 0; meEl.style.display = 'flex'; meBack.style.display = 'none'; cmdPanel.style.display = 'none';
    const P = PICMAP, w = meCv.clientWidth, h = meCv.clientHeight; if (!MEDIT.inited) { MEDIT.inited = 1; MEDIT.v.z = Math.max(h / P.H * .95, w / P.W * 1.5); MEDIT.v.x = w / 2 - 1000 * MEDIT.v.z; MEDIT.v.y = (h - P.H * MEDIT.v.z) / 2; } meSync(); requestAnimationFrame(meDraw); }
function meTest() { meSave(); MEDIT.on = false; applyWorld(); meEl.style.display = 'none'; meBack.style.display = 'block'; const P = PICMAP; gameState.player.gx = P.spawn[0]; gameState.player.gy = P.spawn[1]; gameState.mode = 'FIELD'; evActive = false; }
function meExit() { meSave(); MEDIT.on = false; meEl.style.display = 'none'; meBack.style.display = 'none'; openFront('title'); playTheme('title'); }
function meReset() { if (!MEDIT.confirm) { MEDIT.confirm = 1; const b = [...meEl.querySelectorAll('button')].find(x => x.textContent.startsWith('リセット')); b.textContent = 'もう一度で確定'; setTimeout(() => { MEDIT.confirm = 0; b.textContent = 'リセット'; }, 2500); return; }
    MEDIT.confirm = 0; const all = store.get('rp-medit') || {}; delete all[CUR]; store.set('rp-medit', all); setMap(CUR, PICMAP.spawn[0], PICMAP.spawn[1]); gameState.mode = 'EVENT'; [...meEl.querySelectorAll('button')].forEach(x => { if (x.textContent === 'もう一度で確定') x.textContent = 'リセット'; }); meSync(); }
function meCopy() { const d = meSave(), txt = JSON.stringify({ town: CUR, mask: d.mask, ff: d.ff, ww: d.ww, lights: d.lights, pos: d.pos, extra: d.extra });
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.85);display:flex;flex-direction:column;gap:8px;padding:14px';
    const ta = document.createElement('textarea'); ta.value = txt; ta.readOnly = true; ta.style.cssText = 'flex:1;font:11px monospace;background:#111;color:#cfe;border:1px solid #888;border-radius:6px;padding:6px';
    const msg = document.createElement('div'); msg.style.cssText = 'color:#fff;font:14px DotGothic16,sans-serif'; msg.textContent = 'データを出しました。コピーして私に貼ってね（長押し→すべて選択でもOK）';
    const ok = document.createElement('button'); ok.textContent = '閉じる'; ok.style.cssText = 'font:15px DotGothic16,sans-serif;padding:10px;color:#fff;background:#243468;border:1px solid #c8b68e;border-radius:8px'; ok.onclick = () => box.remove();
    box.appendChild(msg); box.appendChild(ta); box.appendChild(ok); document.body.appendChild(box); ta.focus(); ta.select();
    try { navigator.clipboard.writeText(txt).then(() => { msg.textContent = 'クリップボードにコピーしました！ そのまま私に貼ってね'; }, () => {}); } catch (e) {} }

tapOn('btn-back', () => show('title'));
tapOn('btn-medit', () => { sound.playBlip(520); JUMP = true; enterField(chapterState(10)); setTimeout(() => { setMap('haruden', TOWNS.haruden.pic.spawn[0], TOWNS.haruden.pic.spawn[1]); meOpen(); }, 900); });
const cycle = (key, n) => () => { config[key] = (config[key] + 1) % n; store.set(CONF_KEY, config); applyConfig(); sound.playBlip(660); renderSettings(); };
tapOn('set-bgm', cycle('bgm', 4));
tapOn('set-se', cycle('se', 4));
tapOn('set-speed', cycle('speed', 3));
tapOn('set-lefty', () => { config.lefty = !config.lefty; store.set(CONF_KEY, config); applyHand(); sound.playBlip(660); renderSettings(); });
tapOn('set-delete', () => {
    if (!FR.armed) { FR.armed = true; $('set-delete').textContent = 'もう一度押すと削除します'; return; }
    store.del(SAVE_KEY); renderSettings();
});
tapOn('fr-story', advance);
tapOn('btn-skip', () => enterField(null));
tapOn('btn-movie-skip', goStory);
tapOn('fr-movie', () => {});

