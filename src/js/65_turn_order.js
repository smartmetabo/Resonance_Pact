// ===== 行動順（AGI順・1ラウンドに全員が1回ずつ） =====
// 手番の単位: { side: 'ally', m: 味方 } / { side: 'foe', o: 敵 }
// 状態: B.now=行動中の手番 / B.queue=このラウンドの残り / B.round=ラウンド番号
// ここは順番の計算だけ。行動の実行は 70_battle_commands.js の nextTurn、表示は updOrderBar。
const ORDER_SHOW = 6;   // 行動順バーに出す手数（現在の手番を含む）
const unitAlive = u => u.side === 'ally' ? u.m.hp > 0 : (!u.o.dead && u.o.hp > 0);
const unitAgi = u => u.side === 'ally' ? u.m.spd : (u.o.agi ?? 8);
function roundOrder() {   // 生きている全員を速い順に。同じ速さなら味方が先（元の並び順）
    return [...B.party.map(m => ({ side: 'ally', m })), ...B.foes.map(o => ({ side: 'foe', o }))]
        .filter(unitAlive).sort((a, b) => !!a.o?.late - !!b.o?.late || unitAgi(b) - unitAgi(a));   // 足止めされた敵は最後
}
function takeTurn() {   // 次の手番を取り出して B.now にする。ラウンドが変わったら true
    let fresh = false;
    B.queue = B.queue.filter(unitAlive);
    if (!B.queue.length) { B.queue = roundOrder(); B.foes.forEach(o => { o.late = false; }); B.round++; fresh = true; }
    B.now = B.queue.shift();
    return fresh;
}
function forecastTurns(n) {   // 現在の手番から n 手先まで（状態は変えない）
    const L = [B.now, ...B.queue].filter(u => u && unitAlive(u)), next = roundOrder();
    while (next.length && L.length < n) L.push(...next);
    return L.slice(0, n);
}
// 必殺の割り込み: 今の行動の直後に差し込む（通常の手番は残る）。複数予約は予約した順
function interruptTurn(unit) { let i = 0; while (B.queue[i]?.special) i++; B.queue.splice(i, 0, unit); }
function delayFoe(o) {   // 足止め: このラウンドの残りの最後へ。もう動いた／最後の敵は、次のラウンドで最後
    const i = B.queue.findIndex(u => u.side === 'foe' && u.o === o);
    if (i >= 0 && i < B.queue.length - 1) B.queue.push(...B.queue.splice(i, 1)); else o.late = true;
}

// ----- 行動順バー（画面左端・仮） -----
const foeIconCache = {};
function foeIcon(o) {   // 敵の絵の1コマ目を小さく切り出す
    const key = o.spr || o.imgRef; if (foeIconCache[key]) return foeIconCache[key];
    let im, x = 0, y = 0, w, h;
    if (o.spr) { const s = SPR[o.spr], f = s && s.anims.idle[0]; if (!f || !s.img.complete || !s.img.naturalWidth) return ''; im = s.img; x = f.x; y = f.y; w = f.w; h = f.h * 0.6; }
    else { im = FOE_IMG[o.imgRef]; if (!im || !im.naturalWidth) return ''; w = im.naturalWidth / (FOE_FRAMES[o.imgRef]?.n || 1); h = im.naturalHeight; }
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), k = Math.min(64 / w, 64 / h);
    g.drawImage(im, x, y, w, h, (64 - w * k) / 2, (64 - h * k) / 2, w * k, h * k);
    return foeIconCache[key] = c.toDataURL();
}
const allyIcon = m => FACES[m.id === 'kurodo' ? (flags.done ? 'normal' : 'nb_normal') : m.id + '_normal'];
function updOrderBar() {
    const el = document.getElementById('order-bar');
    const L = B && !B.over && B.now ? forecastTurns(ORDER_SHOW) : [];
    const items = L.map(u => u.side === 'ally' ? { c: 'al', src: allyIcon(u.m), t: u.special ? '必' : '' } : { c: 'fo', src: foeIcon(u.o), t: u.o.tag || '' });
    const key = items.map(i => i.c + i.t + (i.src || '').length + (i.src || '').slice(-12)).join('|');
    if (el._key === key) return; el._key = key;
    el.innerHTML = items.map((i, n) => `<div class="ob ${i.c}${n ? '' : ' now'}">${i.src ? `<img src="${i.src}">` : ''}<b>${i.t}</b></div>`).join('');
}
