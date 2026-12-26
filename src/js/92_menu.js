// ===== FF風メニュー =====
// 操作: タップ=その項目を決定 / 画面のどこでもドラッグ(バーチャルパッド式)でカーソル移動 / 左へドラッグ=戻る（ドラッグでは決定しない） / 空きをタップ=カーソル位置を決定
const FM = { sel: 0, cur: 0, mode: 'main', tab: 0, cmds: [
    ['items','アイテム'],['magic','魔法'],['equip','装備'],['craft','クラフト'],['status','ステータス'],['pact','盟約','準備中'],['form','陣形','準備中'],['config','設定'],['save','セーブ'],['close','閉じる']] };
const KEY_ITEMS = () => [flags.bandana ? { l: '青いバンダナ', d: 'ジミニに託されたバンダナ。' } : null].filter(Boolean);
const MAT_ITEMS = () => Object.keys(MAT_DB).filter(k => (MATS()[k] || 0) > 0).map(k => ({ l: MAT_DB[k].name + '　×' + MATS()[k], d: '鍛冶屋の装備作りや調合に使う素材。' }));
function fmParty() {
    const p = gameState.player, mp = typeof flags.mp === 'number' ? flags.mp : mpMax();
    const L = [{ id: 'kurodo', name: 'クロド', job: '風使いの戦士', lv: PL().lv, face: flags.done ? 'normal' : 'nb_normal', hp: p.hp, mhp: p.maxHp, mp, mmp: mpMax() }];
    if (!flags.done) L.push({ id: 'jimini', name: 'ジミニ', job: '弓使い', lv: 1, face: 'jimini_normal', hp: 40, mhp: 40, mp: 8, mmp: 8, guest: true });
    return L;
}
const fmEl = id => document.getElementById(id);
function fmMsg(t) { fmEl('fm-msg').textContent = t || ''; }
function fmBar(v, m, c) { return '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, v / m * 100)) + '%;background:' + c + '"></i></div>'; }
function fmEls() { return FM.mode === 'main' ? [...document.querySelectorAll('#fm-cmds .fm-c')] : [...document.querySelectorAll('#fm-sub .fm-tab, #fm-sub .fm-row, #fm-sub .fm-btn')]; }
function fmCur() { const L = fmEls(); L.forEach((e, i) => e.classList.toggle('sel', i === FM.cur)); const e = L[FM.cur]; if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); }
function fmMove(d) {
    const n = fmEls().length; if (!n) return;
    const prev = FM.cur, nt = FM.mode === 'main' ? 0 : fmEls().filter(x => x.classList.contains('fm-tab')).length;
    FM.cur = Math.max(0, Math.min(n - 1, FM.cur + d));
    if (nt) { if (prev < nt && d > 0) FM.cur = Math.min(nt, n - 1); else if (prev === nt && d < 0) FM.cur = FM.tab; }   // タブ列は1段扱い（下へ=先頭の行、上へ=今のタブ）
    if (FM.mode === 'main') FM.sel = FM.cur;
    if (FM.cur !== prev) sound.playBlip(500);
    fmCur();
}
function fmRenderMain() {
    fmEl('fm-main').classList.remove('off'); fmEl('fm-sub').classList.remove('on'); FM.mode = 'main'; FM.cur = FM.sel; FM.craft = false;
    fmEl('fm-party').innerHTML = fmParty().map(c => '<div class="fm-p"><img src="' + FACES[c.face] + '"><div style="flex:1;min-width:0"><div class="nm">' + c.name + (c.guest ? ' <small style="font-size:10px;color:#aab3ee">同行中</small>' : '') + '</div><div class="st">' + c.job + '　Lv.' + c.lv + '</div>' +
        '<div class="st">HP ' + c.hp + '/' + c.mhp + '</div>' + fmBar(c.hp, c.mhp, c.hp / c.mhp < .3 ? '#ff6b6b' : '#6bdc6b') + '<div class="st">MP ' + c.mp + '/' + c.mmp + '</div>' + fmBar(c.mp, c.mmp, '#58a8ff') + '</div></div>').join('');
    fmEl('fm-cmds').innerHTML = FM.cmds.map((c, i) => { const off = c[2] && !(c[0] === 'pact' && flags.pact1); return '<div class="fm-c' + (off ? ' off' : '') + '" data-i="' + i + '">' + c[1] + (off ? '<small>' + c[2] + '</small>' : ((c[0] === 'status' && PL().sp > 0) || (c[0] === 'equip' && flags.newEq) ? '<small>●</small>' : '')) + '</div>'; }).join('');
    fmEl('fm-gold').textContent = gameState.player.gold + ' G';
    fmEl('fm-goal').textContent = flags.goal ? '目的：' + flags.goal : '';
    fmCur();
}
function fmSub(title, rows, onRow, tabs, keep) {
    fmEl('fm-main').classList.add('off'); const sb = fmEl('fm-sub'); sb.classList.add('on');
    if (FM.mode === 'main') { FM.mode = 'sub'; FM.cur = 0; } else if (!keep) FM.cur = Math.min(FM.cur, rows.length + (tabs ? tabs.length : 0));
    FM.mode = 'sub';
    sb.innerHTML = '<div style="color:#ffd24a;border-bottom:2px solid #fff;padding-bottom:4px">' + title + '</div>' +
        (tabs ? '<div style="display:flex;gap:8px">' + tabs.map((t, i) => '<div class="fm-tab' + (i === FM.tab ? ' on' : '') + '" data-r="tab' + i + '">' + t + '</div>').join('') + '</div>' : '') +
        (rows.length ? rows.map((r, i) => '<div class="fm-row' + (r.off ? ' off' : '') + '" data-r="' + i + '"><span>' + r.l + '</span><span>' + (r.r || '') + '</span></div>').join('') : '<div style="color:#8b93c9;padding:10px 4px">何もない</div>') +
        '<div class="fw fm-btn" data-r="back">戻る</div>';
    sb.onclick = e => { const t = e.target.closest('[data-r]'); if (!t) return; e.stopPropagation(); sound.playBlip(600);
        const els = fmEls(); FM.cur = Math.max(0, els.indexOf(t)); fmCur();
        if (t.dataset.r === 'back') fmBack(); else if (t.dataset.r.startsWith('tab')) { FM.tab = +t.dataset.r.slice(3); FM.cur = FM.tab; fmMsg(''); fmRefresh(); } else onRow(+t.dataset.r); };
    fmCur();
}
const fmBackDir = () => config.lefty ? 1 : -1;
function fmHoriz(dir) {
    const el = fmEls()[FM.cur]; if (!el) return;
    if (el.classList.contains('fm-tab')) {          // 横に並ぶ列（タブ）: 行ける所まで横移動、行けなければ「もどる」
        const n = fmEls().filter(x => x.classList.contains('fm-tab')).length, nt = (+el.dataset.r.slice(3)) + dir;
        if (nt >= 0 && nt < n) { sound.playBlip(500); FM.tab = nt; FM.cur = nt; fmMsg(''); fmRefresh(); }
        else if (dir === fmBackDir()) fmBack();
        return;
    }
    if (dir === fmBackDir()) fmBack();               // 左（左手は右）=戻る（メイン画面ならメニューを閉じる）。決定はタップのみ
}
function fmBack() { if (FM.shop) { FM.shop = null; return closeMenu(); } if (FM.mode === 'main') return closeMenu(); fmMsg(''); if (FM.up) { const u = FM.up; FM.up = null; return u(false); } fmRenderMain(); }
function fmItems(keep) {
    const p = gameState.player, h = flags.herbs ?? 3, e = flags.ethers ?? 2, mp = flags.mp ?? mpMax(), tabs = ['消耗品', '素材', '大切な物'];
    if (FM.mode === 'main') FM.tab = 0;
    const CR = craftRows();
    if (FM.tab === 0) fmSub('アイテム', [{ l: 'キュアハーブ', r: '×' + h, off: h <= 0 || p.hp >= p.maxHp }, { l: 'エーテル', r: '×' + e, off: e <= 0 || mp >= mpMax() }].concat(CR.map(c => { const v = craftVal(c.key); return { l: c.l, r: c.r, off: !((v.hp && p.hp < p.maxHp) || (v.mp && mp < mpMax())) }; })), i => {
        if (i >= 2) { const c = CR[i - 2], v = craftVal(c.key); if (!((v.hp && p.hp < p.maxHp) || (v.mp && mp < mpMax()))) { fmMsg('いまは使えない。'); return; } craftBag()[c.key]--; if (v.hp) { p.hp = Math.min(p.maxHp, p.hp + v.hp); fmEl('hud-hp').textContent = p.hp; } if (v.mp) flags.mp = Math.min(mpMax(), mp + v.mp); fmMsg(craftName(c.key) + 'を使った！'); }
        else if (i === 0 && h > 0 && p.hp < p.maxHp) { flags.herbs = h - 1; p.hp = Math.min(p.maxHp, p.hp + 30); fmEl('hud-hp').textContent = p.hp; fmMsg('クロドのHPが回復した！'); }
        else if (i === 1 && e > 0 && mp < mpMax()) { flags.ethers = e - 1; flags.mp = Math.min(mpMax(), mp + 10); fmMsg('クロドのMPが回復した！'); }
        else { fmMsg('いまは使えない。'); return; }
        fmItems(true);
    }, tabs, keep);
    else { const K = FM.tab === 1 ? MAT_ITEMS() : KEY_ITEMS(); fmSub('アイテム', K.map(k => ({ l: k.l })), i => fmMsg(K[i].d), tabs, keep); }
}
function craftRecipeRows(known) {
    return known.map(r => ({ l: CRAFT_ITEMS[r.id].name + '　<small style="color:#ffd24a">' + starStr(craftStars(r.id)) + '</small><br><small style="color:#aeb6e8">' + [CRAFT_ITEMS[r.id].hp ? 'HP+' + CRAFT_ITEMS[r.id].hp : '', CRAFT_ITEMS[r.id].mp ? 'MP+' + CRAFT_ITEMS[r.id].mp : ''].filter(Boolean).join('　') + '　作成' + craftCount(r.id) + '回</small><br><small style="color:#cfd6ff">' + matText(r.cost) + '</small>', r: '', off: !craftCan(r) }));
}
function fmCraft(keep) {
    FM.craft = true; const tabs = ['調合', '料理'];
    if (FM.mode === 'main') FM.tab = 0;
    if (FM.tab === 0) {
        const known = CRAFT_RECIPES.filter(craftKnown), lock = CRAFT_RECIPES.length - known.length, rows = craftRecipeRows(known);
        if (lock) rows.push({ l: '<small style="color:#8b93c9">まだ覚えていないレシピ　' + lock + '件（薬草屋で買える）</small>', r: '', off: true });
        fmSub(CRAFT_MENU_NAME, rows, i => { const r = known[i]; if (!r) return; if (craftBusy) return; if (!craftCan(r)) return fmMsg('素材が足りない。');
            const res = craftMake(r); craftAnim('mix', res, () => { fmMsg(''); fmCraft(true); }); }, tabs, keep);
    } else fmSub(CRAFT_MENU_NAME, [{ l: '<small style="color:#8b93c9">料理はまだできない。（準備中）</small>', r: '', off: true }], () => fmMsg('料理はまだできない。'), tabs, keep);
}
const fmRefresh = () => FM.shop ? fmShop(true) : FM.craft ? fmCraft(true) : fmItems(true);
function fmMagic() {
    const p = gameState.player, mp = flags.mp ?? mpMax();
    fmSub('魔法', [{ l: 'ファイア', r: 'MP6', off: true }, { l: 'ヒール', r: 'MP5', off: mp < 5 || p.hp >= p.maxHp }], i => {
        if (i === 1 && mp >= 5 && p.hp < p.maxHp) { flags.mp = mp - 5; p.hp = Math.min(p.maxHp, p.hp + 25); fmEl('hud-hp').textContent = p.hp; fmMsg('ヒール！ クロドのHPが回復した！'); fmMagic(); }
        else fmMsg(i === 0 ? 'ファイアは戦闘中に使える。' : 'いまは使えない。');
    });
}
function fmConfig(keep) {
    const rows = [
        { l: '利き手', r: config.lefty ? '左手' : '右手', f: () => { config.lefty = !config.lefty; applyHand(); } },
        { l: 'AUTOの速さ', r: '×' + (config.autoSpeed || 3), f: () => { config.autoSpeed = (config.autoSpeed || 3) % 3 + 1; } },
        { l: 'BGM 音量', r: VOL_NAME[config.bgm], f: () => { config.bgm = (config.bgm + 1) % 4; applyConfig(); } },
        { l: '効果音', r: VOL_NAME[config.se], f: () => { config.se = (config.se + 1) % 4; applyConfig(); } },
        { l: '文字の速さ', r: SPEED_NAME[config.speed], f: () => { config.speed = (config.speed + 1) % 3; } }
    ];
    fmSub('設定', rows, i => { rows[i].f(); store.set(CONF_KEY, config); fmConfig(true); }, null, keep);
    fmMsg('項目を選ぶと切り替わる。');
}
function fmPact() {
    const P = [flags.pact1 ? { l: '神獣ベクト', d: '約束の欠片。敗北の底で結んだ最初の盟約。装備・習得は準備中。' } : null].filter(Boolean);
    fmSub('盟約', P.map(k => ({ l: k.l })), i => fmMsg(P[i].d));
}
function fmStatus(keep) {
    const c = fmParty()[0], P = PL(), D = derived(), p = gameState.player;
    const rows = STATS.map(([k, d, n]) => ({ l: k + ' ' + D.tot[k] + (P.sp > 0 ? '　＋' : ''), r: d + ' ' + D[d] + (d === 'HIT' || d === 'CRT' ? '%' : ''), off: P.sp <= 0 }));
    fmSub('ステータス', rows, i => {
        if (P.sp <= 0) return fmMsg('SPがない。');
        P.sp--; P.st[STATS[i][0]]++; recalcMax(); sound.playBlip(700);
        fmMsg(STATS[i][0] + 'が上がった！'); fmStatus(true);
    }, null, keep);
    fmEl('fm-sub').firstChild.insertAdjacentHTML('afterend', '<div style="display:flex;gap:10px;align-items:center"><img src="' + FACES[c.face] + '" style="width:72px;height:72px;border:2px solid #fff;image-rendering:pixelated;flex:none"><div style="font-size:14px;line-height:1.5">クロド　Lv.' + P.lv + '<br>EXP ' + P.exp + ' / ' + expNeed(P.lv) + '<br>HP ' + p.hp + '/' + p.maxHp + '　MP ' + (flags.mp ?? mpMax()) + '/' + mpMax() + '<br><span style="color:#ffd24a">SP ' + P.sp + '</span></div></div>');
}
function fmEquip(keep) {
    const P = PL(); FM.up = null; flags.newEq = 0;
    const rows = ['weapon', 'armor', 'acc'].map(sl => { const it = EQUIP_DB[P.eq[sl]]; return { l: SLOT_NAME[sl] + '　' + (it ? it.name : '（なし）'), r: it ? eqText(it) : '' }; });
    fmSub('装備', rows, i => fmEquipPick(['weapon', 'armor', 'acc'][i]), null, keep);
    const D = derived();
    fmEl('fm-sub').firstChild.insertAdjacentHTML('afterend', '<div style="font-size:13px;color:#dfe4ff;line-height:1.5">ATK ' + D.ATK + '　MTK ' + D.MTK + '　DEF ' + D.DEF + '　MEF ' + D.MEF + '<br>HIT ' + D.HIT + '　SPD ' + D.SPD + '　CRT ' + D.CRT + '%</div>');
}
function fmEquipPick(sl) {
    const P = PL(), ids = P.inv.filter(id => EQUIP_DB[id].slot === sl);
    const rows = ids.map(id => ({ l: (P.eq[sl] === id ? '▶ ' : '') + EQUIP_DB[id].name, r: eqText(EQUIP_DB[id]) }));
    if (sl === 'acc') rows.push({ l: '外す', r: '' });
    fmSub(SLOT_NAME[sl], rows, i => {
        P.eq[sl] = ids[i] || null; recalcMax(); sound.playBlip(640);
        fmMsg(ids[i] ? EQUIP_DB[ids[i]].name + 'を装備した！' : '外した。'); fmEquip(true);
    });
    FM.up = fmEquip;
}
function fmCmd(i) {
    const c = FM.cmds[i]; FM.sel = i; sound.playBlip(560); fmMsg('');
    if (c[0] === 'craft' && !CRAFT_OPEN()) { fmMsg('まだ何も作れない。'); return fmRenderMain(); }
    if (c[2] && !(c[0] === 'pact' && flags.pact1)) { fmMsg(c[1] + 'は準備中です。'); return fmRenderMain(); }
    ({ craft: () => fmCraft(false), equip: () => fmEquip(false), pact: fmPact, config: () => fmConfig(false), items: () => fmItems(false), magic: fmMagic, status: fmStatus, close: closeMenu,
       save: () => { saveGame(); fmMsg('セーブしました。'); fmRenderMain(); } })[c[0]]();
}

