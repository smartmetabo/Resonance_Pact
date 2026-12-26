// ===== 店（売買・製造）: メニューと同じ操作で使える =====
// 鍛冶屋 = 武器防具の購入／素材を使った製造／売却。よろず屋 = 回復・便利アイテムと素材の売買
const MAT_DB = { scrap: { name: 'さびた鉄片', price: 12 }, jelly: { name: 'スライムのゼリー', price: 8 }, bone: { name: 'ほねのかけら', price: 10 }, crystal: { name: 'ドーパーの結晶', price: 25 }, leaf: { name: '薬草の葉', price: 10 }, dew: { name: '朝露の雫', price: 14 }, claw: { name: '大熊の爪', price: 60 } };
const MATS = () => (flags.mats = flags.mats || {});
const RECIPES = [{ id: 'w4', gold: 200, mat: { scrap: 4, bone: 2 } }, { id: 'a4', gold: 180, mat: { scrap: 5, jelly: 3 } }, { id: 'c6', gold: 150, mat: { crystal: 3 } }];
const SHOPS = {
    smith: { name: '鍛冶屋', tabs: ['買う', '作る', '売る'], buy: ['w1', 'w3', 'a1', 'a3', 'c1', 'c5'] },
    goods: { name: 'よろず屋', tabs: ['買う', '売る'], buy: ['herb', 'ether'] },
    herb: { name: '薬草屋', tabs: ['買う', '売る', 'レシピ'], buy: ['herb', 'ether', 'leaf', 'dew'] }
};
const ITEM_DB = { leaf: { name: '薬草の葉', price: 10, get: () => MATS().leaf || 0, add: n => { MATS().leaf = (MATS().leaf || 0) + n; } }, dew: { name: '朝露の雫', price: 14, get: () => MATS().dew || 0, add: n => { MATS().dew = (MATS().dew || 0) + n; } }, herb: { name: 'キュアハーブ', price: 20, get: () => flags.herbs ?? 3, add: n => { flags.herbs = (flags.herbs ?? 3) + n; } }, ether: { name: 'エーテル', price: 50, get: () => flags.ethers ?? 2, add: n => { flags.ethers = (flags.ethers ?? 2) + n; } } };

// ---- 調合システム（第1段階）----
const CRAFT_OPEN = () => true;   // TODO: 薬草の村のイベント後に解放（flags.craftOpen）。制作中は常に開放
const CRAFT_ITEMS = { herb2: { name: '上薬草', hp: 60, mp: 0 }, ether2: { name: '魔力水', hp: 0, mp: 25 }, tonic: { name: '元気ドリンク', hp: 35, mp: 10 } };
const CRAFT_RECIPES = [
    { id: 'herb2', cat: 'mix', cost: { leaf: 3, dew: 1 }, price: 0 },
    { id: 'ether2', cat: 'mix', cost: { dew: 3, jelly: 1 }, price: 150 },
    { id: 'tonic', cat: 'mix', cost: { leaf: 2, dew: 2, jelly: 1 }, price: 300 }
];
const CRAFT_QUAL = { f: { label: '粗悪な', mult: 0.6 }, n: { label: '', mult: 1 }, g: { label: '極上の', mult: 1.5 } };
const CRAFT_STAR_AT = [0, 3, 8, 15, 25];
const craftCount = id => (flags.crafts = flags.crafts || {})[id] || 0;
const craftStars = id => { const n = craftCount(id); let st = 1; CRAFT_STAR_AT.forEach((t, i) => { if (n >= t) st = i + 1; }); return st; };
const starStr = st => '★'.repeat(st) + '☆'.repeat(5 - st);
const craftKnown = r => !r.price || !!(flags.recipes && flags.recipes[r.id]);
const craftBag = () => (flags.crafted = flags.crafted || {});
const craftVal = key => { const [id, q, st] = key.split(':'), it = CRAFT_ITEMS[id], m = CRAFT_QUAL[q].mult * (1 + 0.1 * (+st - 1)); return { hp: Math.round(it.hp * m), mp: Math.round(it.mp * m) }; };
const craftName = key => { const [id, q] = key.split(':'); return CRAFT_QUAL[q].label + CRAFT_ITEMS[id].name; };
const craftEff = key => { const v = craftVal(key); return [v.hp ? 'HP+' + v.hp : '', v.mp ? 'MP+' + v.mp : ''].filter(Boolean).join('　'); };
const craftKeys = () => Object.keys(craftBag()).filter(k => craftBag()[k] > 0).sort();
const craftCan = r => Object.keys(r.cost).every(k => (MATS()[k] || 0) >= r.cost[k]);
function craftRoll(id) { const st = craftStars(id), g = 0.06 + 0.04 * (st - 1), f = Math.max(0.04, 0.24 - 0.05 * (st - 1)), x = Math.random(); return x < g ? 'g' : x < g + f ? 'f' : 'n'; }
function craftMake(r) {   // 素材を消費して結果を確定（演出のあとで表示する）
    Object.keys(r.cost).forEach(k => MATS()[k] -= r.cost[k]);
    const before = craftStars(r.id), q = craftRoll(r.id), key = r.id + ':' + q + ':' + before;
    craftBag()[key] = (craftBag()[key] || 0) + 1; flags.crafts[r.id] = craftCount(r.id) + 1;
    const after = craftStars(r.id), nm = craftName(key);
    return { key, q, nm, eff: craftEff(key), before, after, up: after > before };
}
// 差し替え用の絵と音（スプライトシート: cols×rows のコマ割り、SE: ループ用wav）。無ければコード描画／合成音に切替
// mix_old = 最初のポップ版（戻したいときは mix と入れ替える）
const CRAFT_ART = { mix: { src: '@@BLOB:image/webp:8dd10a1ff6.webp@@', fw: 224, fh: 320, cols: 4, n: 8, fps: 8 } };
const CRAFT_ART_OLD = { src: '@@BLOB:image/webp:7451b8d6eb.webp@@', fw: 224, fh: 280, cols: 4, n: 8, fps: 8 };
const CRAFT_SE = {};   // 用意したループ音を使うときは { mix: '@@BLOB:audio/wav:8fa868c68c.wav@@' }（今は合成音を使用）
Object.values(CRAFT_ART).forEach(a => { a.img = new Image(); a.img.onload = () => { a.ok = true; }; a.img.src = a.src; });
const CRAFT_MENU_NAME = 'クラフト';   // メニュー項目名（変更したいときはここだけ）
const CRAFT_ANIM = { mix: { ms: 2800, title: '調合中……' }, cook: { ms: 2800, title: '料理中……' } };
let craftBusy = false;
function craftAnim(kind, res, done) {
    const pop = document.getElementById('craft-pop'), cv = document.getElementById('cp-cv'), bar = document.getElementById('cp-bar'), tt = document.getElementById('cp-title'), rs = document.getElementById('cp-res'), cx = cv.getContext('2d');
    craftBusy = true; pop.classList.add('on'); pop.classList.remove('res'); rs.innerHTML = ''; tt.textContent = CRAFT_ANIM[kind].title; bar.style.width = '0%';
    const art = CRAFT_ART[kind] && CRAFT_ART[kind].ok ? CRAFT_ART[kind] : null; cv.width = art ? art.fw : 240; cv.height = art ? art.fh : 210; cv.style.width = art ? '78%' : '100%';
    const useLoop = sound.startLoop(kind);
    const T0 = performance.now(), D = CRAFT_ANIM[kind].ms, W = cv.width, H = cv.height; let fin = false, lastS = 0, bub = [], raf = 0;
    const spark = []; for (let i = 0; i < 18; i++) spark.push({ a: Math.random() * 6.28, v: 30 + Math.random() * 70, s: 2 + Math.random() * 3 });
    function draw(t, resT) {
        cx.clearRect(0, 0, W, H); cx.imageSmoothingEnabled = false;
        const ph = t * 14;
        if (art) { const f = Math.floor(t * art.fps) % art.n; cx.drawImage(art.img, (f % art.cols) * art.fw, Math.floor(f / art.cols) * art.fh, art.fw, art.fh, 0, 0, W, H); }
        else if (kind === 'mix') {
            const wob = fin ? 0 : Math.sin(ph) * 2;
            // かまど
            cx.fillStyle = '#3a2a22'; cx.fillRect(W / 2 - 70, H - 38, 140, 22); cx.fillStyle = '#ff8a2a'; for (let i = 0; i < 5; i++) { const fh = 10 + 8 * Math.abs(Math.sin(ph * .7 + i * 1.7)); cx.fillRect(W / 2 - 52 + i * 24, H - 38 - fh, 14, fh); } cx.fillStyle = '#ffd24a'; for (let i = 0; i < 5; i++) cx.fillRect(W / 2 - 48 + i * 24, H - 38 - 6, 6, 6);
            // つぼ
            cx.fillStyle = '#2b2f52'; cx.beginPath(); cx.ellipse(W / 2, H - 72, 62, 46, 0, 0, 6.28); cx.fill(); cx.fillStyle = '#434a82'; cx.beginPath(); cx.ellipse(W / 2 - 14, H - 80, 36, 28, 0, 0, 6.28); cx.fill();
            cx.fillStyle = '#2b2f52'; cx.fillRect(W / 2 - 46, H - 124, 92, 14);
            cx.fillStyle = fin && res.q === 'f' ? '#6a5a3a' : fin && res.q === 'g' ? '#9affc8' : '#5ecf7a'; cx.beginPath(); cx.ellipse(W / 2, H - 118, 44, 9, 0, 0, 6.28); cx.fill();
            // あわ
            if (!fin && Math.random() < .45) bub.push({ x: W / 2 - 34 + Math.random() * 68, y: H - 116, r: 2 + Math.random() * 4, v: 20 + Math.random() * 30, life: 0 });
            bub.forEach(b => { b.y -= b.v * .016; b.life += .016; cx.fillStyle = 'rgba(210,255,220,.85)'; cx.fillRect(b.x | 0, b.y | 0, b.r | 0, b.r | 0); }); bub = bub.filter(b => b.life < 1);
            // かきまぜ棒
            if (!fin) { const a = ph * .55, bx = W / 2 + Math.cos(a) * 26, by = H - 118 + Math.sin(a) * 4; cx.strokeStyle = '#c89a5a'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(bx, by); cx.lineTo(W / 2 + Math.cos(a) * 44 + 28, H - 206); cx.stroke(); }
            // 湯気
            for (let i = 0; i < 3; i++) { const sy = ((t * 40 + i * 28) % 90); cx.fillStyle = 'rgba(255,255,255,' + (.4 - sy / 260) + ')'; cx.fillRect(W / 2 - 24 + i * 24 + Math.sin(sy / 9 + i) * 5, H - 130 - sy, 8, 8); }
        } else {
            cx.fillStyle = '#ff8a2a'; for (let i = 0; i < 6; i++) { const fh = 8 + 8 * Math.abs(Math.sin(ph * .8 + i * 1.3)); cx.fillRect(W / 2 - 56 + i * 20, H - 30 - fh, 12, fh); }
            const sh = fin ? 0 : Math.sin(ph) * 10;
            cx.save(); cx.translate(W / 2, H - 70 + sh * .4); cx.rotate(fin ? 0 : Math.sin(ph) * .12);
            cx.fillStyle = '#2b2f52'; cx.beginPath(); cx.ellipse(0, 0, 56, 14, 0, 0, 6.28); cx.fill(); cx.fillStyle = '#434a82'; cx.beginPath(); cx.ellipse(0, -3, 50, 10, 0, 0, 6.28); cx.fill(); cx.fillStyle = '#2b2f52'; cx.fillRect(52, -4, 56, 8); cx.restore();
            if (!fin) { for (let i = 0; i < 5; i++) { const u = (t * 2.2 + i * .2) % 1, hx = W / 2 - 30 + i * 15, hy = H - 80 - Math.sin(u * 3.14) * 60; cx.fillStyle = ['#e85a4a', '#7acf5a', '#f2c24a', '#d9a0e8', '#e8e0c8'][i]; cx.fillRect(hx | 0, hy | 0, 9, 9); } }
        }
        if (fin) { const k = Math.min(1, resT * 3); spark.forEach(p => { const d = p.v * k; cx.fillStyle = res.q === 'g' ? '#ffd24a' : res.q === 'f' ? '#8a8a98' : '#bfe8ff'; if (res.q !== 'f' || p.s > 3.5) cx.fillRect((W / 2 + Math.cos(p.a) * d) | 0, (H / 2 - 20 + Math.sin(p.a) * d * .8 - (res.q === 'f' ? d * .5 : 0)) | 0, p.s | 0, p.s | 0); }); }
    }
    function tick(now) {
        const t = (now - T0) / 1000, p = Math.min(1, (now - T0) / D);
        if (!fin) {
            bar.style.width = (p * 100) + '%';
            if (!useLoop && now - lastS > (kind === 'mix' ? 85 : 70) + Math.random() * 110) { lastS = now; kind === 'mix' ? sound.playBubble() : sound.playSizzle(); }
            if (p >= 1) { fin = true; craftFinish(); }
            draw(t, 0);
        } else draw(t, (now - T0 - D) / 1000);
        raf = requestAnimationFrame(tick);
    }
    function craftFinish() {
        const c = res.q === 'g' ? '#ffd24a' : res.q === 'f' ? '#9aa0b8' : '#ffffff';
        tt.textContent = res.q === 'g' ? '大成功！' : res.q === 'f' ? '失敗……' : 'できあがり！';
        rs.innerHTML = '<div style="font-size:22px;color:' + c + '">' + res.nm + '</div><div style="font-size:14px;color:#cfd6ff;margin-top:4px">' + res.eff + '　（★' + res.before + '）</div>' + (res.up ? '<div style="color:#ffd24a;margin-top:6px;font-size:14px">熟練度が上がった！　' + starStr(res.after) + '</div>' : '') + '<div style="margin-top:10px;font-size:12px;color:#8b93c9">タップでもどる</div>';
        pop.classList.add('res'); bar.style.width = '100%'; sound.stopLoop(); sound.playBlip(res.q === 'g' ? 1200 : res.q === 'f' ? 220 : 880); if (res.q === 'g') setTimeout(() => sound.playBlip(1500), 140);
        setTimeout(() => { pop.onclick = e => { e.stopPropagation(); cancelAnimationFrame(raf); pop.classList.remove('on'); pop.onclick = null; craftBusy = false; done(); }; }, 350);
    }
    pop.onclick = e => e.stopPropagation(); raf = requestAnimationFrame(tick);
}
const craftRows = () => craftKeys().map(k => ({ key: k, l: craftName(k) + '<br><small style="color:#aeb6e8">★' + k.split(':')[2] + '　' + craftEff(k) + '</small>', r: '×' + craftBag()[k] }));
const matText = m => Object.keys(m).map(k => MAT_DB[k].name + '×' + m[k] + '(' + (MATS()[k] || 0) + ')').join(' ');
function openShop(id) {
    gameState.mode = 'MENU'; FM.sel = 0; FM.shop = id; FM.tab = 0; fmMsg(''); fmEl('fmenu').classList.add('on'); sound.playBlip(660); fmShop(false);
}
function fmShop(keep) {
    const P = PL(), g = gameState.player.gold, S = SHOPS[FM.shop], tabs = S.tabs, tab = tabs[FM.tab];
    const hdr = () => fmEl('fm-sub').firstChild.insertAdjacentHTML('afterend', '<div style="color:#ffd24a;font-size:14px;padding:2px 0">所持金　' + gameState.player.gold + ' G</div>');
    if (tab === '買う') {
        const rows = S.buy.map(id => { const it = ITEM_DB[id], eq = EQUIP_DB[id], price = it ? it.price : eq.price, owned = it ? it.get() : (P.inv.includes(id) ? 1 : 0);
            return { l: (it ? it.name : eq.name) + (it ? '　×' + owned : (owned ? '　(所持)' : '')) + (eq ? '<br><small style="color:#aeb6e8">' + eqText(eq) + '</small>' : ''), r: price + ' G', off: g < price || (!!eq && owned) }; });
        fmSub(S.name, rows, i => {
            const id = S.buy[i], it = ITEM_DB[id], eq = EQUIP_DB[id], price = it ? it.price : eq.price;
            if (gameState.player.gold < price) return fmMsg('ゴートが足りない。');
            if (eq && P.inv.includes(id)) return fmMsg('もう持っている。');
            gold(-price); if (it) it.add(1); else { P.inv.push(id); flags.newEq = 1; }
            sound.playBlip(900); fmMsg((it ? it.name : eq.name) + 'を買った！'); fmShop(true);
        }, tabs, keep);
    } else if (tab === 'レシピ') {
        const rs = CRAFT_RECIPES.filter(r => r.price > 0);
        const rows = rs.map(r => ({ l: CRAFT_ITEMS[r.id].name + '　のレシピ<br><small style="color:#aeb6e8">' + [CRAFT_ITEMS[r.id].hp ? 'HP+' + CRAFT_ITEMS[r.id].hp : '', CRAFT_ITEMS[r.id].mp ? 'MP+' + CRAFT_ITEMS[r.id].mp : ''].filter(Boolean).join('　') + '　素材 ' + matText(r.cost).replace(/\(\d+\)/g, '') + '</small>', r: craftKnown(r) ? '習得済み' : r.price + ' G', off: craftKnown(r) || g < r.price }));
        fmSub(S.name, rows, i => { const r = rs[i]; if (craftKnown(r)) return fmMsg('もう覚えている。'); if (gameState.player.gold < r.price) return fmMsg('ゴートが足りない。'); gold(-r.price); (flags.recipes = flags.recipes || {})[r.id] = 1; sound.playBlip(900); fmMsg(CRAFT_ITEMS[r.id].name + 'のレシピを覚えた！'); fmShop(true); }, tabs, keep);
    } else if (tab === '作る') {
        const rows = RECIPES.map(r => { const eq = EQUIP_DB[r.id], have = P.inv.includes(r.id), ok = Object.keys(r.mat).every(k => (MATS()[k] || 0) >= r.mat[k]) && g >= r.gold;
            return { l: eq.name + (have ? '　(所持)' : '') + '<br><small style="color:#aeb6e8">' + eqText(eq) + '</small><br><small style="color:#cfd6ff">' + matText(r.mat) + '　' + r.gold + 'G</small>', r: '', off: have || !ok }; });
        fmSub(S.name, rows, i => {
            const r = RECIPES[i], eq = EQUIP_DB[r.id];
            if (P.inv.includes(r.id)) return fmMsg('もう持っている。');
            if (!Object.keys(r.mat).every(k => (MATS()[k] || 0) >= r.mat[k])) return fmMsg('材料が足りない。');
            if (gameState.player.gold < r.gold) return fmMsg('ゴートが足りない。');
            Object.keys(r.mat).forEach(k => MATS()[k] -= r.mat[k]); gold(-r.gold); P.inv.push(r.id); flags.newEq = 1;
            sound.playBlip(1000); fmMsg(eq.name + 'ができた！'); fmShop(true);
        }, tabs, keep);
    } else {
        const rows = [];
        if (FM.shop === 'goods' || FM.shop === 'herb') {
            Object.keys(ITEM_DB).forEach(id => { const it = ITEM_DB[id]; if (!MAT_DB[id] && it.get() > 0) rows.push({ l: it.name + '　×' + it.get(), r: Math.floor(it.price / 2) + ' G', id, kind: 'item' }); });
            Object.keys(MAT_DB).forEach(k => { if ((MATS()[k] || 0) > 0) rows.push({ l: MAT_DB[k].name + '　×' + MATS()[k], r: Math.floor(MAT_DB[k].price / 2) + ' G', id: k, kind: 'mat' }); });
        } else P.inv.forEach(id => { const eq = EQUIP_DB[id]; if (eq.price && !Object.values(P.eq).includes(id)) rows.push({ l: eq.name, r: Math.floor(eq.price / 2) + ' G', id, kind: 'eq' }); });
        fmSub(S.name, rows, i => {
            const r = rows[i]; let nm, pr;
            if (r.kind === 'item') { ITEM_DB[r.id].add(-1); nm = ITEM_DB[r.id].name; pr = ITEM_DB[r.id].price; }
            else if (r.kind === 'mat') { MATS()[r.id]--; nm = MAT_DB[r.id].name; pr = MAT_DB[r.id].price; }
            else { P.inv.splice(P.inv.indexOf(r.id), 1); nm = EQUIP_DB[r.id].name; pr = EQUIP_DB[r.id].price; }
            gold(Math.floor(pr / 2)); sound.playBlip(700); fmMsg(nm + 'を売った。'); fmShop(true);
        }, tabs, keep);
    }
    hdr();
}
function openMenu() {
    if (gameState.mode !== 'FIELD' || evActive) return;
    gameState.mode = 'MENU'; FM.sel = 0; fmMsg(''); fmRenderMain(); fmEl('fmenu').classList.add('on'); sound.playBlip(660);
}
function closeMenu() { fmEl('fmenu').classList.remove('on'); gameState.mode = 'FIELD'; saveGame(); }
fmEl('fm-cmds').addEventListener('click', e => { const t = e.target.closest('.fm-c'); if (t) { e.stopPropagation(); fmCmd(+t.dataset.i); } });
// バーチャルパッド式ドラッグ
(() => {
    const M = fmEl('fmenu'); let d = null;
    const STEP = 34, XSTEP = 44;   // XSTEP: タブを1つ進める指の移動量
    M.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, ay: e.clientY, moved: false, fired: false, acted: false, t: e.target, ax: e.clientX, tab: false, axis: '', edge: false };
        const el = fmEls()[FM.cur];   // タブの上で始めた操作は、指を滑らせて連続で切り替える
        if (el && el.classList.contains('fm-tab')) { const n = fmEls().filter(x => x.classList.contains('fm-tab')).length; d.tab = true; d.edge = FM.tab === (fmBackDir() < 0 ? 0 : n - 1); } });
    M.addEventListener('pointermove', e => {
        if (!d) return;
        const dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (!d.moved && Math.hypot(dx, dy) > 12) d.moved = true;
        if (!d.moved) return;
        if (d.tab) {
            if (!d.axis) { d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; try { M.setPointerCapture(e.pointerId); } catch (_) {} }   // 画面を作り直しても指を追い続ける
            if (d.axis === 'x') {
                if (d.fired) return;
                if (d.edge && dx * fmBackDir() > 55) { d.fired = d.acted = true; fmBack(); return; }   // 端のタブからさらに戻る側へ
                while (Math.abs(e.clientX - d.ax) >= XSTEP) {
                    const s = Math.sign(e.clientX - d.ax); d.ax += s * XSTEP;
                    const el = fmEls()[FM.cur]; if (!el || !el.classList.contains('fm-tab')) break;
                    const n = fmEls().filter(x => x.classList.contains('fm-tab')).length, nt = FM.tab + s;
                    if (nt >= 0 && nt < n) { d.edge = false; d.acted = true; fmHoriz(s); }
                }
                return;
            }
        }
        while (e.clientY - d.ay >= STEP) { fmMove(1); d.ay += STEP; d.acted = true; }
        while (e.clientY - d.ay <= -STEP) { fmMove(-1); d.ay -= STEP; d.acted = true; }
        if (!d.fired && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.clientY - d.y) * 1.6) { d.fired = d.acted = true; fmHoriz(dx > 0 ? 1 : -1); }
    });
    const up = e => {
        if (!d) return; const w = d; d = null;
        const HIT = '.fm-c, .fm-row, .fm-tab, .fm-p';
        if (w.moved) {   // ドラッグでなく、指が少しずれただけのタップは決定にする
            if (!w.acted && e.type === 'pointerup' && Math.hypot(e.clientX - w.x, e.clientY - w.y) < 32) { const el = w.t.closest(HIT) || fmEls()[FM.cur]; if (el) el.click(); }
            M.dataset.noclick = '1'; setTimeout(() => delete M.dataset.noclick, 60); return;
        }
        if (!e.target.closest(HIT)) { const el = fmEls()[FM.cur]; if (el) el.click(); }
    };
    M.addEventListener('pointerup', up); M.addEventListener('pointercancel', () => { d = null; });
    M.addEventListener('click', e => { if (M.dataset.noclick) { e.stopPropagation(); e.preventDefault(); } }, true);
    M.style.touchAction = 'none';
})();
tapOn('btn-menu', openMenu);
tapOn('btn-title', () => { if (gameState.mode === 'FIELD') { saveGame(); openFront('title'); playTheme('title'); } });

