// ---- コマンド欄 ----
function showMenu(name) {
    B.menu = name; B.pick = null; B.focus = null;
    const full = !hurtMember(), ally = B.turn === 'ally', noSp = !(B.party[B.ti]?.tp >= SP_COST);
    const items = ally ? {
        main: [['attack', '弓攻撃', '', 'atk'], ['skill', '必殺', '', 'skl', noSp], ['item', 'アイテム', '', 'itm']],
        item: [['herb', 'キュアハーブ', '×' + B.herbs, 'itm', B.herbs <= 0 || full]]
    }[name] : {
        main: [['attack', '攻撃', '', 'atk'], ['skill', '必殺', '', 'skl', noSp], ['magic', '魔法', '', 'mag'], ['item', 'アイテム', '', 'itm']],
        magic: [['fire', 'ファイア', 'MP6', 'atk', B.mp < 6], ['cure', 'ヒール', 'MP5', 'itm', B.mp < 5 || full]],
        item: [['herb', 'キュアハーブ', '×' + B.herbs, 'itm', B.herbs <= 0 || full], ['ether', 'エーテル', '×' + B.ethers, 'mag', B.ethers <= 0 || B.mp >= mpMax()], ['craft', '調合品', craftKeys().length ? '' : 'なし', 'itm', !craftKeys().length]],
        craft: craftKeys().map(k => { const v = craftVal(k); return ['cr:' + k, craftName(k), '×' + craftBag()[k], 'itm', !((v.hp && !full) || (v.mp && B.mp < mpMax()))]; })
    }[name];
    const lock = !!(B.act || B.over);
    cmdList.innerHTML = items.map(([k, label, sub, cls, off]) =>
        `<button data-key="${k}" class="${cls}" ${off || lock ? 'disabled' : ''}>${label}<small>${sub}</small></button>`).join('');
    // 行動中はカーソルを「必殺」に固定（右ドラッグの割り込みが間に合うように）
    B.cur = B.act && !B.over ? items.findIndex(i => i[0] === 'skill') : 0; B._sp = null; lockSkill(); bcmdCur(); pickUi();
}

// 対象選択：敵が2体以上なら、攻撃系コマンドのあとに左右ドラッグで選んでタップで確定
const aliveFoes = () => B.foes.filter(o => !o.dead && o.hp > 0).sort((a, b) => a.ox - b.ox);
const needsTarget = key => key === 'attack' || (key === 'skill' && B.party[B.ti]?.tp >= SP_COST) || (B.turn === 'hero' && key === 'fire' && B.mp >= 6);

// ===== 必殺の割り込み（行動中に右ドラッグ → 停止 → 仲間 → 敵。左手モードは左右反転） =====
const reserved = m => B.queue.some(u => u.special && u.m === m);
// 必殺の合図を出す味方：選択中・予約中・発動中（カードの点滅と足元の輪）
const spCue = m => !B.over && m.hp > 0 && (B.intr ? B.intr.m === m || reserved(m)
    : reserved(m) || ((B.pick === 'skill' || (B.act && (B.act.type === 'skill' || B.act.type === 'ally_skill'))) && B.party[B.ti] === m));
function drawSpCue() {   // 時間が止まる選択中も動くよう、実時間で回す
    const L = layout();
    B.party.filter(spCue).forEach(m => {
        const x = memberPos(m).x, now = performance.now() / 600;
        bctx.save(); bctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
            const k = (now + i / 3) % 1;
            bctx.strokeStyle = `rgba(120,200,255,${0.95 - k * 0.6})`;
            bctx.beginPath(); bctx.ellipse(x, L.hy - k * 80, 62 - 30 * k, 14 - 6 * k, 0, 0, 7); bctx.stroke();
        }
        bctx.restore();
    });
}
const intrAllies = () => B.party.filter(m => SPECIALS[m.id] && m.hp > 0 && m.tp >= SP_COST && !reserved(m));
const canIntr = () => !!(B && B.act && !B.over && !B.intr && B.act.type !== 'flee' && aliveFoes().length && intrAllies().length);
function lockSkill() {   // 行動中の「必殺」は、割り込める仲間がいるときだけ明るく
    if (!B || !B.act || B.over || B.menu !== 'main') return;
    const on = canIntr(); if (B._sp === on) return; B._sp = on;
    const el = cmdList.querySelector('button[data-key="skill"]'); if (el) el.disabled = !on;
    pickUi();
}
function startIntr() {
    if (!canIntr()) return false;
    const foes = aliveFoes(), al = intrAllies();
    // 仲間の初期選択は「戻る」側の端（開いてすぐ逆ドラッグで取消できる）
    B.intr = { step: 'ally', m: al[config.lefty ? al.length - 1 : 0], foe: foes.includes(B.foe) ? B.foe : foes[0] };
    sound.playBlip(880); pickUi(); return true;
}
function endIntr() { B.intr = null; B._sp = null; lockSkill(); pickUi(); }
const intrList = () => B.intr.step === 'ally' ? intrAllies() : aliveFoes();
const intrKey = () => B.intr.step === 'ally' ? 'm' : 'foe';
function intrMove(d) {
    const L = intrList(), k = intrKey(), i = L.indexOf(B.intr[k]), n = Math.max(0, Math.min(L.length - 1, i + d));
    if (n !== i) { B.intr[k] = L[n]; sound.playBlip(620); pickUi(); }
}
function intrBack() {   // 敵選び → 仲間選び → 取消（何も消費しない）
    sound.playBlip(420);
    if (B.intr.step === 'foe') { B.intr.step = 'ally'; pickUi(); } else endIntr();
}
function intrDecide() {
    const c = B.intr;
    if (c.step === 'ally' && aliveFoes().length > 1) { c.step = 'foe'; sound.playBlip(640); return pickUi(); }
    interruptTurn({ side: 'ally', m: c.m, special: true, foe: c.foe }); sound.playBlip(980); B.log.push(c.m.name + 'が 隙を うかがっている！'); endIntr();
}
function intrInfo() {
    const c = B.intr, lefty = config.lefty, back = lefty ? '右' : '左';
    const who = c.step === 'ally' ? `<div class="ti"><b>${c.m.name}：${SPECIALS[c.m.id].name}</b><span>${SPECIALS[c.m.id].note}　TP ${Math.floor(c.m.tp)}</span></div>◀▶ ドラッグで仲間`
        : `<div class="ti"><b>${c.foe.name}</b><i><u style="width:${Math.max(0, c.foe.hp / c.foe.max * 100)}%"></u></i><span>HP ${Math.max(0, Math.ceil(c.foe.hp))}/${c.foe.max}</span></div>◀▶ ドラッグで対象`;
    return who + `<br>タップで決定<br><small>${back}端からさらに${back}で${c.step === 'foe' ? '戻る' : '取消'}</small>`;
}
function useSpecial(m) { const sp = SPECIALS[m.id]; m.tp -= SP_COST; begin(sp.act, m.name + 'の' + sp.name + '！'); }
const addTp = (m, v) => { if (m) m.tp = Math.min(100, m.tp + v); };

function targetInfo() {   // 対象選択中：選んでいる敵のデータ
    const t = B.foe, lefty = config.lefty;
    return `<div class="ti"><b>${t.name}</b><i><u style="width:${Math.max(0, t.hp / t.max * 100)}%"></u></i><span>HP ${Math.max(0, Math.ceil(t.hp))}/${t.max}${t.weak === 'fire' ? '　弱点：炎' : ''}</span></div>`
        + `◀▶ ドラッグで対象<br>タップで決定<br><small>${lefty ? '右' : '左'}端からさらに${lefty ? '右' : '左'}で戻る</small>`;
}
function pickUi() {
    const f = B && B.focus, on = !!(B && !B.act && !B.over && (B.pick || B.menu !== 'main'));
    const ready = focusReady(), wait = what => `${what}<br><i class="hold"><u style="animation-duration:${HOLD_MS}ms"></u></i><small>このまま待つ（離すと取消）</small>`;
    cmdList.classList.toggle('picking', !!(B && B.pick));
    cmdList.classList.toggle('away', !!f);
    const first = cmdList.querySelector('button');   // いちばん上は、AUTO中・指を離せば有効なとき表示が変わる
    if (first && B && B.menu === 'main') {
        const auto = AUTO_ON || (f === 'auto' && ready), log = f === 'log' && ready;
        if (!first.dataset.label) first.dataset.label = first.firstChild.nodeValue;
        first.firstChild.nodeValue = auto ? 'AUTO' : log ? 'LOG' : first.dataset.label;
        first.classList.toggle('hot', auto || log);
        first.classList.toggle('blink', f === 'auto' || f === 'log' ? ready : false);
    }
    const last = cmdList.querySelector('button:last-of-type');   // にげる：いちばん下の表示が切り替わって点滅
    if (last && B && B.menu === 'main') {
        const run = f === 'flee' && ready;
        if (!last.dataset.label) last.dataset.label = last.firstChild.nodeValue;
        last.firstChild.nodeValue = run ? '逃げる' : last.dataset.label;
        last.classList.toggle('hot', run); last.classList.toggle('blink', run);
    }
    const msg = f === 'log' ? (ready ? '指を離すと 詳細ログ' : wait('詳細ログ')) : f === 'flee' ? (ready ? '指を離すと 逃げる<br>（上へ戻すと取消）' : wait('逃げる'))
        : f === 'auto' ? (ready ? '指を離すと AUTO ON<br>（下へ戻すと取消）' : wait('AUTO ON'))
        : B && B.intr ? intrInfo() : B && B.pick ? targetInfo() : '';
    const ph = document.getElementById('pick-hint');
    if (ph._m !== msg) ph.innerHTML = ph._m = msg;
    ph.style.display = msg ? 'flex' : 'none';
    ph.classList.toggle('big', !!f);
    ph.classList.toggle('ready', !!f && ready);
    miniLog.style.display = msg ? 'none' : '';
    cmdList.classList.toggle('sub', !!(B && B.menu !== 'main'));
    const gh = document.getElementById('gesture-hint'), sm = !!(B && B.menu !== 'main');
    if (!gh._main) gh._main = gh.innerHTML;
    const sp = !!(B && B.act && canIntr()), gt = sp ? (config.lefty ? '左' : '右') + 'ドラッグで<br>必殺の割り込み' : sm ? (config.lefty ? '右' : '左') + 'ドラッグで戻る' : gh._main;
    if (gh._t !== gt) gh.innerHTML = gh._t = gt;
    gh.style.display = B && !msg && !B.over && (sp || (!B.act && (sm || (B.hint && !on)))) ? 'block' : 'none';
    document.getElementById('auto-note').style.display = AUTO_ON && B && !B.over && !msg ? 'block' : 'none';
}
function goBack() {
    if (!B || B.over || B.act) return;
    sound.playBlip(420);
    if (!B.pick) return showMenu(B.menu === 'craft' ? 'item' : 'main');
    const i = bcmdEls().findIndex(e => e.dataset.key === B.pick);
    B.pick = null; B.cur = Math.max(0, i); bcmdCur(); pickUi();
}
function pickMove(d) {
    const L = aliveFoes(), i = L.indexOf(B.foe), n = Math.max(0, Math.min(L.length - 1, i + d));
    if (n !== i) { B.foe = L[n]; sound.playBlip(620); pickUi(); }
}
function pickDecide() { const k = B.pick; B.pick = null; pickUi(); command(k, true); }
// AUTO／にげる は「列の先」にある。指を乗せて離すと決定
const canFlee = () => B && !B.over && !B.act && !B.pick && B.menu === 'main' && (B.turn === 'hero' || downed('kurodo'));   // クロドが倒れていても仲間の番で逃げられる
const HOLD_MS = 700;   // にげる／AUTO／詳細ログ は、この時間合わせてから指を離すと実行（暴発よけ）
const focusReady = () => !!(B && B.focus && performance.now() - B.focusAt >= HOLD_MS);
let holdTimer = 0;
function setFocus(f) {
    if (!B) return; if (f && B.focus !== f) sound.playBlip(f === 'flee' ? 300 : 640);
    B.focus = f; B.focusAt = performance.now(); clearTimeout(holdTimer);
    if (f) holdTimer = setTimeout(() => { if (B && B.focus === f) { sound.playBlip(880); pickUi(); } }, HOLD_MS + 20);
    pickUi();
}
function toggleAuto() { AUTO_ON = !AUTO_ON; sound.init(); sound.playBlip(AUTO_ON ? 640 : 420); if (B) { B.autoT = 0; B.autoFrom = 0; pickUi(); } }
function foeAt(e) {
    const r = bCanvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return aliveFoes().filter(o => Math.abs(x - o.x) < 62 * o.size && y < o.y + 14 && y > o.y - 150 * o.size).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
}

function setActionButton(text, cls) {
    actionBtn.textContent = text || '';
    actionBtn.className = cls || '';
    actionBtn.style.visibility = text ? 'visible' : 'hidden';
}

function begin(type, msg) {
    B.msg = msg;
    B.act = { type, t: 0, step: 0, tap: null, i: 0, ct: 0, phase: 'dash', actor: B.ti };
    showMenu('main');
}

function command(key, direct) {
    if (!B || B.over || B.act) return;
    if (key === 'magic' || key === 'item' || key === 'craft') return showMenu(key);
    sound.playBlip(520);
    if (!direct && needsTarget(key) && aliveFoes().length > 1) { B.pick = key; B.cur = bcmdEls().findIndex(e => e.dataset.key === key); bcmdCur(); pickUi(); return; }
    B.pick = null; pickUi();
    if (key === 'flee') return flee();
    if (B.turn === 'ally') {
        if (key === 'attack') begin('ally_bow', 'ジミニの弓！');
        else if (key === 'skill' && B.party[B.ti]?.tp >= SP_COST) useSpecial(B.party[B.ti]);
        else if (key === 'herb' && B.herbs > 0) { B.herbs--; begin('ally_herb', 'ジミニがキュアハーブを使った！'); }
        return;
    }
    if (key === 'attack') begin('attack', 'クロドの攻撃！');
    else if (key === 'skill' && B.party[B.ti]?.tp >= SP_COST) useSpecial(B.party[B.ti]);
    else if (key === 'fire' && B.mp >= 6) { B.mp -= 6; begin('fire', 'ファイア！'); }
    else if (key === 'cure' && B.mp >= 5) { B.mp -= 5; begin('cure', 'ヒール！'); }
    else if (key === 'herb' && B.herbs > 0) { B.herbs--; begin('herb', 'キュアハーブを使った！'); }
    else if (key === 'ether' && B.ethers > 0) { B.ethers--; begin('ether', 'エーテルを使った！'); }
    else if (key.startsWith('cr:') && craftBag()[key.slice(3)] > 0) { const k = key.slice(3); craftBag()[k]--; begin('craft', craftName(k) + 'を使った！'); B.act.cv = craftVal(k); }
}

function flee() {
    if (!B || B.over || B.act) return;
    if (B.foe.boss || B.foe.story || B.foe.fboss) { B.warn = 1.8; B.msg = '⚠ この戦いからは逃げられない！'; sound.playBlip(160); return; }
    if (Math.random() < 0.2) begin('fail', '逃げられなかった！');
    else begin('flee', 'うまく逃げ切った！');
}

// タイミング入力（コンボ／防御）
function timingTap() { /* タイミングタップは廃止（良い案が出るまで保留） */ }

function damageFoe(dmg, slash, fire) {
    const f = B.foe;
    if (fire && f.weak === 'fire') dmg = Math.round(dmg * 1.6);
    if (f.scripted) dmg = Math.min(dmg, 1);   // 勝てない戦い：刃も矢もほぼ通らない
    f.hp = Math.max(0, f.hp - dmg);
    f.flash = 0.14;
    B.shake = 0.18;
    B.fx.push({ kind: 'slash', x: f.x, y: f.y - 34 * f.size, a: slash, t: 0 });
    pop(f.x + (Math.random() - 0.5) * 30, f.y - 70 - 20 * f.size, String(dmg), '#fff3a0');
    sound.playHit();
}

const BSC = 1.0;   // 戦闘スプライト倍率（アトラスは待機=高さ約120px）
const HF = (h, anim, i) => { h.anim = anim; h.fi = i; };
const idleAnim = h => { const p = gameState.player; if (p.hp <= 0) return HF(h, 'down', 2); HF(h, p.hp < p.maxHp * 0.3 ? 'lowhp' : 'idle', Math.floor(B.t * 5)); };
const front = L => ({ x: B.foe.x + 62 + 18 * B.foe.size, y: L.fy + 14 });

// その場で攻撃する（近づかない）
function heroAttack(a, L) {
    const h = B.hero, t = a.t;
    const fr = Math.min(4, Math.floor(t / 0.10));
    HF(h, 'attack', fr);
    if (a.step === 0 && fr >= 3) {
        a.step = 1;
        const D = derived(), f = B.foe;
        if (Math.random() * 100 >= Math.min(100, Math.max(40, D.HIT + 7 - (f.eva || 0)))) { pop(f.x, f.y - 70 - 20 * f.size, 'MISS!', '#cfd6ff'); sound.playBlip(260); }
        else { const crit = Math.random() * 100 < D.CRT; let d = Math.round(D.ATK * 1.15 * (0.9 + Math.random() * 0.2)); if (crit) { d = Math.round(d * 1.5); pop(f.x, f.y - 100 - 20 * f.size, 'CRITICAL!', '#ffb347'); } damageFoe(d, -0.8); }
        addTp(memberOf('kurodo'), 15);
    }
    return t >= 0.75;
}

// クロドの必殺「重撃」：ためてから単発の大ダメージ
function heroSkill(a, L) {
    const h = B.hero, t = a.t;
    HF(h, 'special', t < 0.45 ? Math.min(2, Math.floor(t / 0.15)) : Math.min(5, 3 + Math.floor((t - 0.45) / 0.06)));
    if (a.step === 0 && t >= 0.57) {
        a.step = 1;
        const f = B.foe;
        damageFoe(Math.round(derived().ATK * 2.7 * (0.95 + Math.random() * 0.1)), -0.8);
        B.fx.push({ kind: 'slash', x: f.x, y: f.y - 34 * f.size, a: 0.8, t: 0 }); B.shake = 0.45;
    }
    return t >= 1.1;
}

function guestFire(a, L) {
    const g = B.guest, f = B.foe, t = a.t;
    if (t > 0.35 && t < 0.8) {
        const k = (t - 0.35) / 0.45;
        for (let i = 0; i < 3; i++) B.fx.push({ kind: 'ember', x: mix(L.gx, f.x, k) + rand(-8, 8), y: mix(L.gy - 50, f.y - 35 * f.size, k) + rand(-8, 8), t: 0.1 * Math.random() });
    }
    if (a.step === 0 && t >= 0.8) {
        a.step = 1; const keep = B.foe;
        const al = B.foes.filter(o => !o.dead && o.hp > 0); [al[Math.floor(Math.random() * al.length)]].filter(Boolean).forEach(o => {
            B.foe = o; damageFoe(rand(26, 32), 0.5, true);
            for (let i = 0; i < 28; i++) B.fx.push({ kind: 'ember', x: o.x + rand(-40, 40) * o.size, y: o.y - rand(0, 70) * o.size, t: -Math.random() * 0.2 });
        });
        B.foe = keep;
    }
    return t >= 1.3;
}
function heroFire(a, L) {
    const h = B.hero, f = B.foe, t = a.t;
    HF(h, 'ready', t < 0.5 ? 0 : 1);
    if (t > 0.5 && t < 0.95) {
        const k = (t - 0.5) / 0.45;
        for (let i = 0; i < 3; i++) B.fx.push({ kind: 'ember', x: mix(L.hx, f.x, k) + rand(-8, 8), y: mix(L.hy - 70, f.y - 35 * f.size, k) + rand(-8, 8), t: 0.1 * Math.random() });
    }
    if (a.step === 0 && t >= 0.95) {
        a.step = 1;
        damageFoe(Math.round(derived().MTK * 3.3 * (0.9 + Math.random() * 0.2)), 0.5, true);
        for (let i = 0; i < 40; i++) B.fx.push({ kind: 'ember', x: f.x + rand(-40, 40) * f.size, y: f.y - rand(0, 70) * f.size, t: -Math.random() * 0.2 });
    }
    return t >= 1.4;
}

function healMember(amount) {
    const m = hurtMember(); if (!m) return;
    const v = Math.min(amount, m.maxHp - m.hp), at = memberPos(m); m.hp += v; pop(at.x, at.y - 110, '+' + v, '#7dff9a', m.name);
}
function heroSupport(a) {
    const h = B.hero;
    HF(h, 'item', Math.min(2, Math.floor(a.t * 4)));
    if (a.step === 0 && a.t > 0.25) {
        a.step = 1;
        if (a.type === 'ether') {
            const v = Math.min(10, mpMax() - B.mp);
            B.mp += v; pop(layout().hx, layout().hy - 110, 'MP+' + v, '#8fe3ff');
        } else if (a.type === 'craft') {
            const cv = a.cv || { hp: 0, mp: 0 };
            if (cv.hp) healMember(cv.hp);
            if (cv.mp) { const v = Math.min(cv.mp, mpMax() - B.mp); B.mp += v; pop(layout().hx + (cv.hp ? 50 : 0), layout().hy - (cv.hp ? 140 : 110), 'MP+' + v, '#8fe3ff'); }
        } else {
            healMember(a.type === 'herb' ? 30 : 25);
        }
        sound.playBlip(720);
        for (let i = 0; i < 18; i++) B.fx.push({ kind: 'spark', x: layout().hx + (Math.random() - 0.5) * 80, y: layout().hy - 90 - Math.random() * 40, t: -Math.random() * 0.25 });
    }
    return a.t >= 0.9;
}

function heroFlee(a) {
    const h = B.hero;
    if (a.type === 'fail') { HF(h, 'hit', Math.floor(a.t * 8) % 2); return a.t >= 0.8; }
    h.flip = false;   // クロドの逃走絵は右向き＝反転せず、右へ走り去る
    HF(h, 'flee', Math.floor(a.t * 12) % 4); h.x += 7;
    if (a.t >= 0.8) { endBattle(); }
    return false;
}

// ジミニの行動（コマンド選択式・その場で行う）。矢の絵は bow の4コマ目
function allyBow(a, L) {
    const al = B.ally, f = B.foe, t = a.t;
    HF(al, 'bow', t < 0.6 ? Math.min(2, Math.floor(t / 0.2)) : 4);
    if (a.step === 0 && t >= 0.6) { a.step = 1; sound.playBlip(900); }
    if (a.step === 1) {
        const k = Math.min(1, (t - 0.6) / 0.25);
        al.arrow = { x: mix(L.ax, f.x, k), y: mix(L.ay - 60, f.y - 48 * f.size, k), x0: L.ax, y0: L.ay - 60 };
        if (k >= 1) { a.step = 2; al.arrow = null; damageFoe(rand(12, 16), 0.4); addTp(memberOf('jimini'), 15); }
    }
    return t >= 1.1;
}
function allySkill(a, L) {   // ジミニの必殺「足止めの矢」：小ダメージ＋敵の手番を後ろへ
    const al = B.ally, f = B.foe, t = a.t;
    HF(al, 'bow', t < 0.6 ? Math.min(2, Math.floor(t / 0.2)) : 4);
    if (a.step === 0 && t >= 0.6) { a.step = 1; sound.playBlip(900); }
    if (a.step === 1) {
        const k = Math.min(1, (t - 0.6) / 0.25);
        al.arrow = { x: mix(L.ax, f.x, k), y: mix(L.ay - 60, f.y - 48 * f.size, k), x0: L.ax, y0: L.ay - 60 };
        if (k >= 1) {
            a.step = 2; al.arrow = null; damageFoe(rand(10, 14), 0.4);
            if (f.hp > 0) { delayFoe(f); pop(f.x, f.y - 95 - 20 * f.size, '足止め！', '#8fd0ff'); B.log.push(f.name + 'の手番を 後ろへ送った！'); }
        }
    }
    return t >= 1.2;
}
function allyHerb(a, L) {
    const al = B.ally;
    HF(al, 'item', Math.min(2, Math.floor(a.t * 4)));
    if (a.step === 0 && a.t > 0.25) {
        a.step = 1;
        healMember(30); sound.playBlip(720);
        for (let i = 0; i < 18; i++) B.fx.push({ kind: 'spark', x: layout().hx + (Math.random() - 0.5) * 80, y: layout().hy - 90 - Math.random() * 40, t: -Math.random() * 0.25 });
    }
    return a.t >= 0.9;
}

// 敵の攻撃：命中の瞬間に合わせて「防御」を押すとダメージ軽減
function foeAttack(a, L) {
    const f = B.foe, t = a.t, m = a.target;
    const charge = a.charge, dur = 0.5;
    idleAnim(B.hero);
    if (t < 0) return false;
    const nA = f.spr ? SPR[f.spr].anims.attack.length : 5;
    if (t < charge) { f.state = 'charge'; f.anim = 'attack'; f.fi = 0; }
    else {
        const k = Math.min(1, (t - charge) / dur);
        f.state = 'jump'; f.anim = 'attack'; f.fi = Math.min(nA - 1, 1 + Math.floor(k * (nA - 1)));
        if (!f.spr) f.lift = Math.sin(k * Math.PI) * 40;
        if (a.step === 0 && k >= 0.5) {
            a.step = 1;
            const at = memberPos(m);
            if (Math.random() * 100 < Math.min(25, m.spd * 0.5)) { pop(at.x, at.y - 110, 'MISS!', '#cfd6ff', m.name); sound.playBlip(420); }
            else {
                const v = Math.max(1, Math.round((f.power + rand(0, 3)) * 100 / (100 + (f.magic ? m.mef : m.def) * 3)));
                m.hp = Math.max(0, m.hp - v); a.hit = true;
                pop(at.x, at.y - 110, String(v), '#ff8a80', m.name); B.hurt = 0.3;
                sound.playHit(); B.shake = 0.25; addTp(m, 8);
                if (m.hp <= 0) B.log.push(m.name + 'は 倒れた！');
            }
        }
        if (a.hit && m.hp > 0 && t < charge + dur + 0.3) {
            const who = m.id === 'kurodo' ? B.hero : m.id === 'jimini' ? B.ally : null;
            if (who) HF(who, 'hit', Math.floor((t - charge) * 12) % 2);
        }
    }
    return t >= charge + dur + 0.25;
}

// 次の手番を実行する（順番の計算は 65_turn_order.js）
function nextTurn() {
    const fresh = takeTurn();
    if (fresh && B.round > 1) { const f = B.foes.find(o => o.scripted); if (f && B.round > f.scripted) { endBattle(); return; } }   // 勝てない戦いは規定ラウンドで終了
    const u = B.now;
    if (u.side === 'foe') { B.tgt = B.foe; B.foe = u.o; B.turn = 'hero'; B.ti = -1; return launchFoe(); }
    const m = u.m;
    B.ti = B.party.indexOf(m); B.turn = m.control === 'ally' ? 'ally' : 'hero';
    if (u.special) {   // 割り込み：狙った敵が倒れていたら、残っている敵へ
        B.foe = u.foe && !u.foe.dead && u.foe.hp > 0 ? u.foe : aliveFoes()[0];
        return m.tp >= SP_COST ? useSpecial(m) : nextTurn();
    }
    if (m.control === 'auto') return begin('ally_' + m.id, m.name + 'のファイア！');   // ゲストは今のところ自動
    B.msg = m.name + 'のターン'; showMenu('main');
}
function launchFoe() {
    begin('enemy', B.foe.name + ' の攻撃！');
    const T = living(); B.act.target = T[Math.floor(Math.random() * T.length)];   // 狙いは生きている味方から等確率
    B.act.t = -0.5;
    B.act.charge = 0.35 + Math.random() * (B.foe.boss ? 0.5 : 0.25);
}

function updateBattle(dt) {
    if (!B || B.intr) return;   // 割り込みの選択中は時間を止める
    lockSkill();
    const L = layout(), h = B.hero, f = B.foe, p = gameState.player, al = B.ally;
    B.t += dt; autoPlay(dt); updMiniLog();
    B.shake = Math.max(0, B.shake - dt); B.hurt = Math.max(0, (B.hurt || 0) - dt);
    B.warn = Math.max(0, B.warn - dt);
    B.foes.forEach(o => { o.flash = Math.max(0, o.flash - dt); });
    B.pops.forEach(o => o.t += dt); B.pops = B.pops.filter(o => o.t < 0.9);
    B.fx.forEach(o => o.t += dt); B.fx = B.fx.filter(o => o.t < 0.5);
    h.ghosts.forEach(g => g.t += dt); h.ghosts = h.ghosts.filter(g => g.t < 0.18);
    if (al && !(B.act && B.act.type.startsWith('ally'))) { al.x = L.ax; al.y = L.ay; al.arrow = null; if (downed('jimini')) HF(al, 'down', 2); else HF(al, 'idle', Math.floor(B.t * 5)); }

    if (B.over) {
        B.overT += dt;
        if (B.over === 'win') { if (p.hp > 0) HF(h, 'victory', Math.floor(B.overT * 5) % 3); if (al && !downed('jimini')) HF(al, 'victory', Math.floor(B.overT * 5) % 3); }
        else HF(h, 'down', Math.min(2, Math.floor(B.overT * 4)));
        if (B.overT > 2.2) endBattle();
        return;
    }
    const a = B.act;
    if (!a) { h.x = L.hx; h.y = L.hy; B.foes.forEach(o => { o.x = L.fx + o.ox; o.y = L.fy + o.oy; }); idleAnim(h); return; }

    const px = h.x;
    a.t += dt;
    const fn = { attack: heroAttack, skill: heroSkill, fire: heroFire, cure: heroSupport, herb: heroSupport, ether: heroSupport, craft: heroSupport, flee: heroFlee, fail: heroFlee, enemy: foeAttack, ally_bow: allyBow, ally_skill: allySkill, ally_kuon: guestFire, ally_herb: allyHerb }[a.type];
    const done = a.type === 'cure' || a.type === 'herb' || a.type === 'ether' || a.type === 'craft' || a.type === 'flee' || a.type === 'fail' ? fn(a) : fn(a, L, dt);
    if (!B) return;   // 逃走成功
    if (a.type !== 'enemy' && !a.type.startsWith('ally') && Math.abs(h.x - px) > 3) h.ghosts.push({ x: px, y: h.y, anim: h.anim, fi: h.fi, flip: h.flip, t: 0 });
    if (!done) return;

    B.act = null;
    setActionButton();
    h.x = L.hx; h.y = L.hy; h.flip = true; idleAnim(h);
    B.foes.forEach(o => { o.x = L.fx + o.ox; o.y = L.fy + o.oy; o.lift = 0; o.state = 'walk'; o.anim = 'idle'; if (o.hp <= 0) o.dead = true; });
    const alive = B.foes.filter(o => !o.dead);
    if (alive.length) { const keep = (a.type === 'enemy' ? B.tgt : B.foe); B.foe = (keep && !keep.dead) ? keep : alive[0]; }
    if (!living().length) { B.over = 'lose'; HF(h, 'down', 0); showMenu('main'); }   // 全滅したときだけ敗北
    else if (!alive.length) {
        B.over = 'win';
        B.goldTotal = B.foes.reduce((n, o) => n + (o.gold || 0), 0);
        p.gold += B.goldTotal;
        flags.mats = flags.mats || {}; B.dropN = 0;
        B.foes.forEach(o => { if (Math.random() < 0.7) { const k = /slime/i.test(o.key || o.name || '') || /スライム/.test(o.name || '') ? 'jelly' : /hollow|ドーパー|偽/.test((o.key || '') + (o.name || '')) ? 'crystal' : /soldier|captain|knight|兵|騎士|隊長/.test((o.key || '') + (o.name || '')) ? 'scrap' : 'bone'; flags.mats[k] = (flags.mats[k] || 0) + 1; B.dropN++; if (k === 'jelly' && Math.random() < 0.5) { flags.mats.dew = (flags.mats.dew || 0) + 1; B.dropN++; } } });
        B.expTotal = B.foes.reduce((n, o) => n + (o.exp ?? Math.round(o.max / 5 + o.power * 1.5)), 0);
        B.lvUp = gainExp(B.expTotal); if (B.lvUp) { recalcMax(); B.msg = 'レベルが ' + PL().lv + ' に上がった！ SP+' + (B.lvUp * 5); }
        document.getElementById('hud-gold').textContent = p.gold;
        showMenu('main');
    } else nextTurn();
}

function bar(x, y, w, rate, color) {
    bctx.fillStyle = '#14141a'; bctx.fillRect(x - 1, y - 1, w + 2, 8);
    bctx.fillStyle = color; bctx.fillRect(x, y, w * Math.max(0, Math.min(1, rate)), 6);
}

function panel(x, y, w, h) {
    bctx.fillStyle = 'rgba(22,24,30,.92)'; bctx.fillRect(x, y, w, h);
    bctx.strokeStyle = '#c8b68e'; bctx.lineWidth = 2; bctx.strokeRect(x, y, w, h);
}

function renderBattle() {
    if (!B) return;
    const dpr = window.devicePixelRatio || 1;
    const L = layout(), W = L.W, H = L.H, h = B.hero, f = B.foe;
    if (bCanvas.width !== Math.round(W * dpr) || bCanvas.height !== Math.round(H * dpr)) {
        bCanvas.width = Math.round(W * dpr); bCanvas.height = Math.round(H * dpr);
    }
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (B.shake > 0) bctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);
    // 背景：高さに合わせて拡大し、中央を切り出す
    const bg = BG[B.bg];
    bctx.fillStyle = '#10141c'; bctx.fillRect(-8, -8, W + 16, H + 16);
    if (bg.complete && bg.width) {
        const s = Math.max((W + 16) / bg.width, (H + 16) / bg.height);
        bctx.imageSmoothingEnabled = true;
        bctx.drawImage(bg, (W - bg.width * s) / 2, H + 8 - bg.height * s, bg.width * s, bg.height * s);
    }
    const shadow = (x, y, rx) => { bctx.fillStyle = 'rgba(0,0,0,.3)'; bctx.beginPath(); bctx.ellipse(x, y + 2, rx, 9, 0, 0, 7); bctx.fill(); };
    const foe = f => {
        if (f.dead && (!(f.spr || f.imgRef) || B.foes.length > 1)) return;
        bctx.save(); bctx.translate(0, -f.lift); (f.spr ? drawFoeSpr : drawFoeImg)(f, f.y);
        if (f.boss && f.imgRef !== 'treasure') {   // 王冠つきの絵には描き足さない
            const cy = headY(f) - 10;
            bctx.fillStyle = '#ffd23f'; bctx.beginPath();
            [[-28, 8], [-32, -20], [-14, -6], [0, -28], [14, -6], [32, -20], [28, 8]].forEach(([x, y], i) => bctx[i ? 'lineTo' : 'moveTo'](f.x + x, cy + y));
            bctx.fill(); bctx.strokeStyle = '#6b4a00'; bctx.lineWidth = 3; bctx.closePath(); bctx.stroke();
        }
        bctx.restore();
        if (!f.dead && !B.over) { const by = Math.max(6, headY(f) - (f.boss && f.imgRef !== 'treasure' ? 50 : 10)); bar(f.x - 22, by, 44, f.hp / f.max, '#e5564b'); if (f.tag) { bctx.font = 'bold 13px DotGothic16, sans-serif'; bctx.textAlign = 'right'; bctx.lineWidth = 3; bctx.strokeStyle = '#111'; bctx.strokeText(f.tag, f.x - 27, by + 7); bctx.fillStyle = '#fff'; bctx.fillText(f.tag, f.x - 27, by + 7); } }
    };
    const hero = () => {
        shadow(h.x, L.hy, 40);
        h.ghosts.forEach(g => { bctx.globalAlpha = 0.35 * (1 - g.t / 0.18); drawSpr(bctx, B.who, g.anim, g.fi, g.x, g.y, BSC, g.flip); });
        bctx.globalAlpha = 1;
        if (B.act && B.act.type === 'skill' && B.act.t < 0.4) {
            bctx.strokeStyle = 'rgba(120,200,255,.8)'; bctx.lineWidth = 3;
            for (let i = 0; i < 3; i++) {
                const k = (B.act.t * 3 + i / 3) % 1;
                bctx.beginPath(); bctx.ellipse(h.x, h.y - k * 50, 60 * (1 - k) + 14, 14 * (1 - k) + 4, 0, 0, 7); bctx.stroke();
            }
        }
        drawSpr(bctx, B.who, h.anim, h.fi, h.x, h.y, BSC, h.flip);
    };
    const ally = () => {
        const al = B.ally; if (!al) return;
        shadow(al.x, L.ay, 36);
        bctx.globalAlpha = downed('jimini') ? 0.55 : 1; drawSpr(bctx, 'jimini', al.anim, al.fi, al.x, al.y, BSC, true); bctx.globalAlpha = 1;
        if (al.arrow) {
            const s = SPR.jimini, fr = s && s.anims.bow[3];
            if (fr && s.img.complete) { bctx.save(); bctx.translate(al.arrow.x, al.arrow.y); bctx.scale(-1, 1); bctx.imageSmoothingEnabled = false; bctx.drawImage(s.img, fr.x, fr.y, fr.w, fr.h, -fr.w / 2, -fr.h / 2, fr.w, fr.h); bctx.restore(); }
        }
    };
    const guest = () => {
        const g = B.guest; if (!g) return;
        shadow(g.x, g.y, 30);
        const fi = (B.act && B.act.type === 'ally_kuon' && B.act.t > 0.2 && B.act.t < 0.9) ? 1 : Math.floor(B.t * 2);
        bctx.globalAlpha = downed('kuon') ? 0.35 : 1; drawSpr(bctx, 'kuon', 'idle_se', fi, g.x, g.y, BSC, true); bctx.globalAlpha = 1;
    };
    // ドラクエ方式：味方は背面で画面外。敵だけを描く（味方の絵は後日）
    const SHOW_PARTY = false;
    {   // 仮: クロドの後ろ姿(待機5コマ)
        drawSpCue();
        const im = BACKHERO, fw = 235, fi = Math.floor(B.t * 4) % 5, sc = 0.6, dw = fw * sc, dh = 235 * sc;
        if (im.complete && im.naturalWidth) {
            bctx.save(); bctx.imageSmoothingEnabled = false;
            if (B.over === 'lose' || gameState.player.hp <= 0) bctx.globalAlpha = 0.35;
            const hx = L.hx + (B.hurt > 0 ? (Math.random() - 0.5) * 6 : 0);
            bctx.drawImage(im, fi * fw, 0, fw, 235, hx - dw / 2, L.hy + 8 - dh, dw, dh);
            bctx.restore();
        }
        if (B.ally) ally();
        if (B.guest) guest();
    }
    if (B.pick) { const t = B.foe; bctx.strokeStyle = '#ffd24a'; bctx.lineWidth = 3; bctx.beginPath(); bctx.ellipse(t.x, t.y + 2, 52 * t.size, 12 * t.size, 0, 0, 7); bctx.stroke(); }   // 対象の輪は敵の後ろに描く
    if (B.intr && B.intr.step === 'foe') { const t = B.intr.foe; bctx.strokeStyle = '#7cc8f8'; bctx.lineWidth = 3; bctx.beginPath(); bctx.ellipse(t.x, t.y + 2, 52 * t.size, 12 * t.size, 0, 0, 7); bctx.stroke(); }
    [...B.foes.map(o => [o.y, () => foe(o)]), ...(SHOW_PARTY ? [[h.y, hero], [B.ally ? B.ally.y : -1e9, ally], [B.guest ? B.guest.y : -1e9, guest]] : [])].sort((u, v) => u[0] - v[0]).forEach(o => o[1]());
    if (B.foes.filter(o => !o.dead).length > 1 && !B.over && !B.act) {   // 攻撃対象のしるし
        bctx.fillStyle = '#ffd24a'; const t = B.foe, ty = headY(t) - 14 + Math.sin(B.t * 8) * 3;
        bctx.beginPath(); bctx.moveTo(t.x - 9, ty - 12); bctx.lineTo(t.x + 9, ty - 12); bctx.lineTo(t.x, ty); bctx.fill();
    }
    const arw = B.ally && B.ally.arrow; if (arw) { bctx.strokeStyle = '#f5f0d0'; bctx.lineWidth = 3; bctx.beginPath(); bctx.moveTo(arw.x, arw.y); bctx.lineTo(arw.x + (arw.x0 - arw.x) * 0.06, arw.y + (arw.y0 - arw.y) * 0.06); bctx.stroke(); }

    B.fx.forEach(o => {
        if (o.t < 0) return;
        const k = o.t / 0.5;
        if (o.kind === 'spark') {
            bctx.fillStyle = `rgba(160,255,180,${1 - k})`;
            bctx.fillRect(o.x, o.y - k * 40, 4, 4);
        } else if (o.kind === 'ember') {
            const z = 12 * (1 - k);
            bctx.fillStyle = `rgba(255,${rand(90, 210)},40,${1 - k})`;
            bctx.fillRect(o.x - z / 2, o.y - z / 2 - k * 20, z, z);
        } else if (o.t < 0.22) {
            const r = 62, p = o.t / 0.22;
            bctx.save(); bctx.translate(o.x, o.y); bctx.rotate(o.a);
            bctx.fillStyle = `rgba(255,255,255,${1 - p})`;
            bctx.beginPath(); bctx.moveTo(-r, 0); bctx.quadraticCurveTo(0, -12 * (1 - p), r, 0); bctx.quadraticCurveTo(0, 12 * (1 - p), -r, 0); bctx.fill();
            bctx.restore();
        }
    });

    if (B.hurt > 0) { bctx.fillStyle = `rgba(200,20,20,${Math.min(.45, B.hurt * 1.6)})`; bctx.fillRect(-8, -8, W + 16, H + 16); }
    bctx.textAlign = 'center';
    bctx.font = 'bold 20px DotGothic16, sans-serif';
    B.pops.forEach(o => {
        const y = o.y - ease(o.t / 0.5) * 30;
        bctx.font = `bold ${o.text === 'CRITICAL!' ? 28 : 20}px DotGothic16, sans-serif`;
        bctx.fillStyle = '#111'; bctx.fillText(o.text, o.x + 2, y + 2);
        bctx.fillStyle = o.color; bctx.fillText(o.text, o.x, y);
    });

    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bctx.font = 'bold 13px DotGothic16, sans-serif';
    // 上：メッセージ
    // ログは下の操作パッド右側(#mini-log)に表示
    updCards(); updFoeLine(); updOrderBar();

    if (B.over) {
        bctx.textAlign = 'center';
        bctx.font = 'bold 28px DotGothic16, sans-serif';
        panel(30, H * 0.56 - 34, W - 60, 50);
        bctx.fillStyle = '#fff3c0';
        bctx.fillText(B.over === 'win' ? `勝利！ +${B.goldTotal || 0}G  EXP+${B.expTotal || 0}` + (B.dropN ? `  素材+${B.dropN}` : '') + (B.lvUp ? `  Lv${PL().lv}！` : '') : '力尽きた…', W / 2, H * 0.56);
    }
}

// コマンド操作: メニューと同じ ドラッグ(カーソル移動)＋タップ(決定)
const bcmdEls = () => [...cmdList.querySelectorAll('button')];
function bcmdCur() { const L = bcmdEls(); L.forEach((e, i) => e.classList.toggle('sel', B && i === B.cur));
    const e = B && L[B.cur]; if (e) { const t = e.offsetTop - cmdList.offsetTop, over = t + e.offsetHeight - cmdList.clientHeight; if (t < cmdList.scrollTop) cmdList.scrollTop = t; else if (over > cmdList.scrollTop) cmdList.scrollTop = over; } }
function bcmdMove(d) { if (!B) return false; const n = bcmdEls().length, pv = B.cur; B.cur = Math.max(0, Math.min(n - 1, B.cur + d)); if (B.cur !== pv) sound.playBlip(500); bcmdCur(); return B.cur !== pv; }
function bcmdDecide() { if (!B) return; const e = bcmdEls()[B.cur]; if (e && !e.disabled) { sound.init(); command(e.dataset.key); } }
let FINGER_DOWN = false;   // 操作中は AUTO に先を越させない
(() => {
    let d = null; const STEP = 28, XSTEP = 44;
    const end = () => { d = null; FINGER_DOWN = false; };
    const vstep = dir => {
        if (B.focus) { if ((B.focus === 'flee' && dir < 0) || (B.focus === 'auto' && dir > 0)) { d.over = 0; setFocus(null); } return; }
        if (bcmdMove(dir)) { d.over = 0; return; }
        if (B.menu !== 'main') return;
        if (dir < 0) setFocus('auto');
        else if (++d.over >= 2 && canFlee()) setFocus('flee');   // にげるは少し深めに引く
    };
    // AUTO中はどこを触っても解除（その操作はコマンドには使わない）
    const stopAuto = e => {
        if (!B || e.target.closest('#log-full')) return;
        if (logFull.style.display === 'block') { e.stopPropagation(); e.preventDefault(); logFull.style.display = 'none'; return; }   // 詳細ログはどこを触っても閉じる
        if (!AUTO_ON || B.over) return;
        e.stopPropagation(); e.preventDefault(); toggleAuto();
    };
    const dn = e => {
        if (!B || B.over || e.target.closest('#log-full')) return;
        // pick: この指の動きが対象選択中に始まったか。edge: 開始時点で「戻る」側の端の敵だったか
        if (B.focus) setFocus(null);
        const L = B.intr ? intrList() : B.pick ? aliveFoes() : [], sel = B.intr ? B.intr[intrKey()] : B.foe, choosing = !!(B.pick || B.intr);
        d = { x: e.clientX, y: e.clientY, ax: e.clientX, ay: e.clientY, moved: false, fired: false, over: 0, t: e.target, act: !!B.act, pick: choosing, edge: choosing && L[config.lefty ? L.length - 1 : 0] === sel };
        FINGER_DOWN = true;
    };
    const mv = e => {
        if (!d || !B) return; const dx = e.clientX - d.x, dy = e.clientY - d.y, hand = config.lefty ? -1 : 1;
        if (!d.moved && Math.hypot(dx, dy) > 12) d.moved = true;
        if (!d.moved) return; e.preventDefault();
        if (d.pick) {
            if (!B.pick && !B.intr) return;
            if (d.edge && dx * hand < -55 && Math.abs(dx) > Math.abs(dy) * 1.6) { d.pick = false; d.fired = true; B.intr ? intrBack() : goBack(); return; }
            const step = v => B.intr ? intrMove(v) : pickMove(v);
            while (e.clientX - d.ax >= XSTEP) { if (hand > 0) d.edge = false; step(1); d.ax += XSTEP; }
            while (e.clientX - d.ax <= -XSTEP) { if (hand < 0) d.edge = false; step(-1); d.ax -= XSTEP; }
            return;
        }
        if (B.intr) return;
        if (d.act || B.act) {   // 行動中：右ドラッグで割り込み（この指はここまで。次の操作で仲間を選ぶ）
            if (!d.fired && dx * hand > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) d.fired = startIntr();
            return;
        }
        if (B.pick) return;
        if (B.focus === 'log' && dx * hand > -30) { setFocus(null); d.fired = false; }   // 戻すと取消
        while (e.clientY - d.ay >= STEP) { vstep(1); d.ay += STEP; }
        while (e.clientY - d.ay <= -STEP) { vstep(-1); d.ay -= STEP; }
        if (!d.fired && !B.focus && dx * hand < -55 && Math.abs(dx) > Math.abs(dy) * 1.6) { d.fired = true; if (dx * hand < 0) { if (B.menu !== 'main') goBack(); else if (B.cur === 0) setFocus('log'); } }
    };
    const up = e => {
        if (!d) return; const w = d; end(); if (!B) return;
        if (w.moved) {   // 指を離したときに AUTO／にげる を決定
            const f = B.focus; if (!f) return; const ok = focusReady(); setFocus(null); if (!ok) return;
            if (f === 'auto') toggleAuto(); else if (f === 'log') openLog(); else if (canFlee()) flee();
            return;
        }
        if (w.t.closest && w.t.closest('#cmd-list')) return;   // コマンド列は表示専用（操作はパッド面）
        const pad = w.t.closest && w.t.closest('#battle-pad');
        if (pad) { if (B.intr) intrDecide(); else if (B.pick) pickDecide(); else bcmdDecide(); }
        else if (B.intr) { const hit = B.intr.step === 'foe' && w.t === bCanvas && foeAt(e); if (hit) { B.intr.foe = hit; intrDecide(); } }
        else if (B.pick && w.t === bCanvas) { const hit = foeAt(e); if (hit) { B.foe = hit; pickDecide(); } }
    };
    [battleScreen, battlePad].forEach(el => { el.addEventListener('pointerdown', stopAuto, true); el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { end(); setFocus(null); }); });
})();
let AUTO_ON = false;
const miniLog = document.getElementById('mini-log'), partyCards = document.getElementById('party-cards');
// 味方カード（並びは戦闘画面の味方の左→右と同じ）
function updCards() {
    const list = B.party.map((m, i) => ({ sp: spCue(m), n: m.name, hp: m.hp, mh: m.maxHp, act: (B.intr ? B.intr.m === m : B.ti === i) && m.hp > 0, auto: m.control === 'auto',
        mp: m.control === 'hero' ? B.mp : m.mp, mm: m.control === 'hero' ? mpMax() : m.maxMp, tp: SPECIALS[m.id] ? Math.floor(m.tp) : undefined }));
    const bar = (cls, label, v, m, col) => `<div class="row ${cls}"><span>${label} ${v}/${m}</span><i><u style="width:${Math.max(0, Math.min(100, v / m * 100))}%;background:${col}"></u></i></div>`;
    const html = list.map(m => `<div class="pc${m.act && !B.over ? ' act' : ''}${m.hp < m.mh * 0.3 ? ' low' : ''}${m.hp <= 0 ? ' ko' : ''}${m.sp ? ' sp' : ''}"><b><span>${m.n}</span>${m.hp <= 0 ? '<small>戦闘不能</small>' : m.tp !== undefined ? `<small>TP ${m.tp}</small>` : m.auto ? '<small>自動</small>' : ''}</b>${bar('hp', 'HP', m.hp, m.mh, '#35c96a') + bar('mp', 'MP', m.mp, m.mm, '#6f8cff')}</div>`).join('');
    partyCards.classList.toggle('n4', list.length >= 4);   // 4枚時は詰めた表示（ui.css）
    if (html !== B._cards || !partyCards.firstChild) partyCards.innerHTML = B._cards = html;
}
const battleRate = () => AUTO_ON ? config.autoSpeed || 3 : 1;   // AUTO中だけ早送り（速さはメニューの「設定」）
function updFoeLine() {   // 敵が1体のときは、パッド上端に名前とHPを出す
    const el = document.getElementById('foe-line'), L = B ? aliveFoes() : [], t = L[0];
    const h = B && !B.over && L.length === 1 && miniLog.style.display !== 'none' ? `<b>${t.name}</b><i><u style="width:${Math.max(0, Math.min(100, t.hp / t.max * 100))}%"></u></i><span>${Math.ceil(t.hp)}/${t.max}${t.weak === 'fire' ? ' 弱:炎' : ''}</span>` : '';
    if (el._h !== h) el.innerHTML = el._h = h;
    el.style.display = h ? 'flex' : 'none';
}
function updMiniLog() { if (!B || (B._ll === B.log.length && B._lw === (B.warn > 0))) return; B._ll = B.log.length; B._lw = B.warn > 0; const ls = B.log.slice(-8); miniLog.innerHTML = ls.map((t, i) => { const k = ls.length - 1 - i; return '<div class="' + (k === 0 ? (B.warn > 0 ? 'warn' : 'n0') : k === 1 ? 'n1' : '') + '">' + t + '</div>'; }).join(''); miniLog.scrollTop = miniLog.scrollHeight; }
const logFull = document.getElementById('log-full');
function openLog() { if (!B) return; logFull.innerHTML = B.log.slice(-40).map(t => '<div>' + t + '</div>').join(''); logFull.style.display = 'block'; logFull.scrollTop = 99999; }
logFull.addEventListener('pointerdown', e => e.stopPropagation());
logFull.addEventListener('click', () => { logFull.style.display = 'none'; });
function autoPlay(dt) {   // AUTO：コマンド入力待ちになったら自動で選ぶ（HPが低ければ薬草、必殺はタイミング操作なので使わない）
    if (!AUTO_ON || !B || FINGER_DOWN || B.focus || performance.now() < (B.autoFrom || 0) || B.over || B.act || (B.turn !== 'hero' && B.turn !== 'ally')) { if (B) B.autoT = 0; return; }
    B.autoT = (B.autoT || 0) + dt; if (B.autoT < 0.55) return; B.autoT = 0;
    const low = hurtMember(); if (B.menu !== 'main') showMenu('main');
    if (low && low.hp < low.maxHp * 0.35 && B.herbs > 0) command('herb'); else command('attack', true);
}
actionBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); timingTap(); });
// 必殺中は画面のどこを押してもOK（防御は専用ボタンのみ）
bCanvas.addEventListener('pointerdown', e => {   // コマンド選択中も、敵をタップすると狙いを先に決められる
    if (!B || B.over || B.act || B.pick || aliveFoes().length < 2) return;
    const hit = foeAt(e);
    if (hit && hit !== B.foe) { B.foe = hit; sound.playBlip(620); }
});
[battleScreen, battlePad].forEach(el => {
    el.addEventListener('pointerdown', () => { if (B && B.act && B.act.type === 'skill') timingTap(); });
    el.addEventListener('contextmenu', e => e.preventDefault());
});

// 仮素材：帝国兵のシルエット（絵が来たら差し替え）
function drawSoldier(f, ground) {
    const c = drawSoldier.c || (drawSoldier.c = document.createElement('canvas'));
    c.width = 22; c.height = 32;
    const g = c.getContext('2d'), R = (col, x, y, w, h) => { g.fillStyle = f.flash > 0 ? '#fff' : col; g.fillRect(x, y, w, h); };
    R('#7a5a30', 2, 2, 1, 29);                                  // 槍
    R('#cfd3da', 1, 0, 3, 3);
    R('#2b2b33', 8, 23, 3, 8); R('#2b2b33', 13, 23, 3, 8);     // 脚
    R('#15151a', 7, 29, 4, 3); R('#15151a', 12, 29, 4, 3);
    R('#a82a2a', 7, 12, 10, 12);                                // 赤い陣羽織
    R('#111', 10, 15, 4, 1); R('#111', 9, 16, 2, 3); R('#111', 10, 19, 4, 1);   // 黒い月
    R('#8a8f9a', 5, 11, 4, 4); R('#8a8f9a', 15, 11, 4, 4);     // 肩当て
    R('#6f7480', 8, 3, 8, 9); R('#222228', 8, 7, 8, 2);         // 兜
    R('#a82a2a', 11, 0, 2, 4);                                  // 兜飾り
    if (f.state === 'charge') R('#ffe14d', 9, 7, 2, 2);
    const s = f.size * 2.7, sy = f.state === 'charge' ? 0.92 : 1;
    bctx.fillStyle = 'rgba(0,0,0,.3)';
    bctx.beginPath(); bctx.ellipse(f.x, ground + 2, 22 * s, 6, 0, 0, 7); bctx.fill();
    bctx.imageSmoothingEnabled = false;
    bctx.drawImage(c, f.x - 11 * s, ground - 32 * s * sy, 22 * s, 32 * s * sy);
}

function drawFoeSpr(f, ground) {
    const sc = f.size;
    bctx.fillStyle = 'rgba(0,0,0,.3)'; bctx.beginPath(); bctx.ellipse(f.x, ground + 2, 40 * sc, 9 * sc, 0, 0, 7); bctx.fill();
    let anim = 'idle', fi = Math.floor(B.t * 5);
    if (B.over === 'win') { anim = 'defeat'; fi = Math.min(3, Math.floor(B.overT * 6)); }
    else if (f.flash > 0) { anim = 'hit'; fi = Math.floor(B.t * 20) % 2; }
    else if (f.anim === 'attack' && B.act && B.act.type === 'enemy') { anim = 'attack'; fi = f.fi; }
    if (B.over === 'win' && B.overT > 1.2) bctx.globalAlpha = Math.max(0, 1 - (B.overT - 1.2) / 0.7);
    drawSpr(bctx, f.spr, anim, fi, f.x, ground, sc, !!f.flip);
    bctx.globalAlpha = 1;
}

function fieldBear() {   // 夕暮れの森に合わせて、暗く・彩度を落とし・少し黄色みを足したマップ用の絵
    const im = FOE_IMG.bear; if (!im || !im.naturalWidth) return null;
    if (fieldBear.c) return fieldBear.c;
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]; p[i] = (l + (p[i] - l) * 0.55) * 0.62; p[i + 1] = (l + (p[i + 1] - l) * 0.55) * 0.58; p[i + 2] = (l + (p[i + 2] - l) * 0.55) * 0.5; }
    g.putImageData(d, 0, 0); return fieldBear.c = c;
}
const headY = f => {   // 敵の頭の高さ（HPバー・対象の▼の位置）
    const fr = f.spr && SPR[f.spr] && SPR[f.spr].anims.idle && SPR[f.spr].anims.idle[0];
    return f.y - (f.imgRef ? f.imgH * f.size : (fr ? fr.ay : 100) * f.size);
};
// 影の形 [横ずれ(幅比), 横半径(幅比), 縦半径(幅比)]：接地部分の形に合わせる（蜂は浮いているので小さく）
// 縦半径も表示幅に比例させる。固定値×sizeだと大きい敵ほど縦に厚くなり、浮いて見える（熊で確認）
const FOE_SHADOW = { bear: [0, 0.44, 0.055], wolf: [-0.05, 0.4, 0.05], boar: [-0.01, 0.4, 0.05], wasp: [0, 0.2, 0.025], shroom: [0, 0.32, 0.04], slime: [-0.01, 0.46, 0.045], lava: [0, 0.46, 0.045], treasure: [0, 0.45, 0.045] };
function drawFoeImg(f, ground) {   // 静止画／コマ送りの敵：呼吸・溜め・ジャンプ・被弾フラッシュ・撃破フェード
    const im = FOE_IMG[f.imgRef]; if (!im || !im.naturalWidth) return;
    const FR = FOE_FRAMES[f.imgRef], nf = FR ? FR.n : 1, cw = im.naturalWidth / nf, ch = im.naturalHeight;
    const fi = FR ? Math.floor(B.t * FR.fps + (f.ox || 0) * 0.037 + (f.oy || 0) * 0.1) % nf : 0, sxs = Math.max(0, fi) * cw;
    const ht = f.imgH * f.size, wd = ht * cw / ch;
    let sx = 1 + Math.sin(B.t * 2.2) * (FR ? 0 : 0.012), sy = 1 + Math.sin(B.t * 2.2 + 1.2) * (FR ? 0 : 0.02), lift = 0;
    if (f.state === 'charge') { sx = 1.06; sy = 0.93; }
    if (f.state === 'jump') { sx = 0.96; sy = 1.05; lift = Math.sin(Math.min(1, f.st / 0.45) * Math.PI) * 34; }
    const [ox, rx, ry] = FOE_SHADOW[f.imgRef] || [0, 0.42, 0.045];
    // 接地影: 中心は足元（描画底辺 = ground + ht*0.06）に合わせ、縁はグラデーションでぼかす
    bctx.save(); bctx.translate(f.x + wd * ox, ground + ht * 0.06); bctx.scale(1, (wd * ry) / (wd * rx));
    const sg = bctx.createRadialGradient(0, 0, 0, 0, 0, wd * rx);
    sg.addColorStop(0, 'rgba(0,0,0,.28)'); sg.addColorStop(0.75, 'rgba(0,0,0,.22)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    bctx.fillStyle = sg; bctx.beginPath(); bctx.arc(0, 0, wd * rx, 0, 7); bctx.fill(); bctx.restore();
    if (B.over === 'win' && B.overT > 1.2) bctx.globalAlpha = Math.max(0, 1 - (B.overT - 1.2) / 0.7);
    let src = im, sxr = sxs;
    if (f.flash > 0) { const c = drawFoeImg.c || (drawFoeImg.c = document.createElement('canvas')); c.width = cw; c.height = ch; const g = c.getContext('2d'); g.clearRect(0, 0, cw, ch); g.drawImage(im, sxs, 0, cw, ch, 0, 0, cw, ch); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = 'source-over'; src = c; sxr = 0; }
    bctx.imageSmoothingEnabled = false;
    bctx.drawImage(src, sxr, 0, cw, ch, f.x - wd * sx / 2, ground + ht * 0.06 - ht * sy - lift, wd * sx, ht * sy);
    bctx.imageSmoothingEnabled = true; bctx.globalAlpha = 1;
}

// デバッグ戦闘テスト: 実装済み敵データを現在地によらず試せる空間（旧・通常/ボスの2ボタンを統合）。
// 選択肢はENEMIESから動的生成するので、敵を追加すれば自動で出る。テスト結果は本編に残さない（終了後に復元）。
(function initDebugBattle() {
    const sel = document.getElementById('debug-enemy-sel');
    const groups = [['通常敵', []], ['未配置・ボス', []], ['ストーリー敵', []]];
    for (const [key, e] of Object.entries(ENEMIES)) {
        const g = e.story ? 2 : (e.boss || e.fboss || key === 'lava' || key === 'treasure') ? 1 : 0;
        groups[g][1].push([key, e]);
    }
    sel.innerHTML = '<option value="">🎲 ランダム（現在地）</option>' + groups.map(([label, list]) =>
        '<optgroup label="' + label + '">' + list.map(([key, e]) => '<option value="' + key + '">' + e.name + ' (' + key + ')</option>').join('') + '</optgroup>').join('');
    sel.value = 'green';   // 既定は新規待機アニメ確認用に スライム（ランダムも選択可）
})();
document.getElementById('debug-battle-btn').addEventListener('click', () => {
    sound.init();
    if (gameState.mode !== 'FIELD') return;
    const sel = document.getElementById('debug-enemy-sel');
    const kind = sel.value || pickEncounter();   // ランダム選択時だけ従来どおり現在地のエンカウント表
    const e = ENEMIES[kind]; if (!e) return;
    if (sel.value) ENC_BG = e.bg || ({ green: 'forest', wolf: 'road', boar: 'road', wasp: 'forest', shroom: 'forest', lava: 'ruins', soldier: 'town', captain: 'town', bandit: 'road' }[kind] || 'grass');   // 現在地に引っ張られない背景
    // 隔離: HP/金/経験値・レベル/素材/調合品/MP・消耗品/戦闘回数カウンタを退避し、終了後に戻す
    const p = gameState.player, clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
    const keep = { hp: p.hp, maxHp: p.maxHp, gold: p.gold, win: lastBattleWin, battles: store.get('rp-battles'),
        pl: clone(flags.pl), mats: clone(flags.mats), crafted: clone(flags.crafted), mp: flags.mp, herbs: flags.herbs, ethers: flags.ethers };
    const prevDone = battleDone;
    battleDone = () => {
        p.hp = keep.hp; p.maxHp = keep.maxHp; p.gold = keep.gold; lastBattleWin = keep.win;
        if (keep.battles === null) store.del('rp-battles'); else store.set('rp-battles', keep.battles);
        for (const k of ['pl', 'mats', 'crafted', 'mp', 'herbs', 'ethers']) { if (keep[k] === undefined) delete flags[k]; else flags[k] = keep[k]; }
        document.getElementById('hud-hp').textContent = p.hp; document.getElementById('hud-gold').textContent = p.gold;
        if (prevDone) prevDone();
    };
    // 体数（既定1体）: pack/countを一時的に差し替え、開始直後に戻す（startBattleは同期的に読み取る）
    const count = Math.min(3, Math.max(1, parseInt(document.getElementById('debug-count-sel').value, 10) || 1));
    const keepCount = e.count, keepPack = e.pack; e.count = count; delete e.pack;
    try { startBattle(kind); }
    catch (err) { battleDone = prevDone; throw err; }
    finally { if (keepCount === undefined) delete e.count; else e.count = keepCount; if (keepPack !== undefined) e.pack = keepPack; }
});

/**
 * ==========================================
 * 7. メイン描画＆ゲームループ
 * ==========================================
 */
function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(viewport.clientWidth * dpr);
    canvas.height = Math.round(viewport.clientHeight * dpr);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let lastTime = performance.now();

function renderField(now, dt) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (PICMAP) return renderPic(now);

    // プレイヤーを中心にカメラオフセット計算
    const pScreen = gridToScreen(gameState.player.gx, gameState.player.gy, 2);
    const dpr = window.devicePixelRatio || 1;
    const k = dpr * ZOOM;
    const camX = Math.round((canvas.width / k / 2 - pScreen.x) * k) / k;
    const camY = Math.round((canvas.height / k / 2 - pScreen.y + 16) * k) / k;

    ctx.save();
    ctx.scale(k, k);
    ctx.imageSmoothingEnabled = false;
    ctx.translate(camX, camY);

    // 1. アイソメトリック・タイルマップを奥から手前へ描画（Zソート順）
    drawGround(now);

    // 2. マップ上の全オブジェクトを奥行き（gx + gy）順にソートして描画
    const renderList = [];

    // 石組みの民家（奥側高台に配置）
    HOUSES.forEach(hs => renderList.push({ depth: hs.gx + hs.gy, draw: () => drawTacticsHouse(ctx, hs.gx, hs.gy, hs.h) }));

    // 低木（茂み）
    bushes.forEach(b => {
        renderList.push({
            depth: b.gx + b.gy,
            draw: () => {
                const pos = gridToScreen(b.gx, b.gy, b.h);
                ctx.drawImage(bushImg, pos.x - bushImg.width / 2, pos.y - bushImg.height + 6);
            }
        });
    });

    // NPC・宝箱
    interactables.forEach(obj => {
        renderList.push({
            depth: obj.gx + obj.gy,
            draw: () => {
                const pos = gridToScreen(obj.gx, obj.gy, obj.h);
                // 足元の丸影
                ctx.fillStyle = 'rgba(0,0,0,0.38)';
                ctx.beginPath();
                ctx.ellipse(pos.x, pos.y + 2, 12, 6, 0, 0, Math.PI * 2);
                ctx.fill();

                if (obj.type === 'NPC') {
                    const bob = Math.sin(now * 0.004) * 1.5;
                    if (obj.sheet && NPCSHEET[obj.sheet]) { drawNpcFrame(ctx, obj.sheet, obj.dir8 || 0, pos.x - 40, pos.y + 4 - 80, 80); }
                    else if (obj.spr) drawSpr(ctx, obj.spr, 'idle_' + (obj.dir || 'se'), Math.floor(now / (obj.spr === 'ropikku' ? 220 : 450)), pos.x, pos.y + 4, FIELD_SC, !!obj.flip);
                    else if (obj.img) ctx.drawImage(obj.img, pos.x - obj.img.width / 2, pos.y - obj.img.height + 4 + bob);
                } else if (obj.type === 'CHEST') {
                    const img = obj.opened ? chestOpenImg : chestClosedImg;
                    ctx.drawImage(img, pos.x - img.width / 2, pos.y - img.height + 6);
                } else if (obj.type === 'GATE') {
                    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(pos.x - 2, pos.y - 34, 4, 36); ctx.fillStyle = '#8a6238'; ctx.fillRect(pos.x - 26, pos.y - 44, 52, 16);
                    ctx.fillStyle = '#2b1d0e'; ctx.fillRect(pos.x - 26, pos.y - 44, 52, 2); ctx.fillRect(pos.x - 26, pos.y - 30, 52, 2);
                    ctx.font = '11px DotGothic16, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff3c0'; ctx.fillText(obj.name, pos.x, pos.y - 32);
                    ctx.fillStyle = 'rgba(255,230,120,' + (0.6 + Math.sin(now * 0.006) * 0.3) + ')'; ctx.fillText('▼', pos.x, pos.y - 50);
                }
            }
        });
    });

    // 小鳥たち
    birds.forEach(bird => {
        renderList.push({
            depth: bird.gx + bird.gy + (bird.flying ? 2 : 0),
            draw: () => {
                const pos = gridToScreen(bird.gx, bird.gy, bird.h + bird.alt);
                if (!bird.flying) {
                    ctx.fillStyle = 'rgba(0,0,0,0.28)';
                    ctx.beginPath();
                    ctx.ellipse(pos.x, pos.y + 2, 7, 3.5, 0, 0, Math.PI * 2);
                    ctx.fill();
                }
                const hop = bird.flying ? Math.sin(now * 0.03) * 3 : Math.abs(Math.sin(now * 0.007 + bird.homeGx)) * 2;
                ctx.drawImage(birdImg, pos.x - birdImg.width / 2, pos.y - birdImg.height + 2 - hop);
            }
        });
    });

    // 自キャラクター（カノープス風・翼なし）
    renderList.push({
        depth: gameState.player.gx + gameState.player.gy,
        draw: () => {
            const isMoving = Math.hypot(gameState.input.moveX, gameState.input.moveY) > 0.05;
            const running = Math.hypot(gameState.input.moveX, gameState.input.moveY) > 0.85;

            // 足元の影
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.beginPath();
            ctx.ellipse(pScreen.x, pScreen.y + 3, 13, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // 倒し込みが大きいときは走りモーション（8コマ）、それ以外は歩き（6コマ）
            const run = isMoving && running;
            const dirn = faceV < 0 ? 'ne' : 'se';
            const an = (isMoving ? (run ? 'run_' : 'walk_') : 'idle_') + dirn;
            const step = isMoving ? Math.floor(now / (run ? 75 : 125)) : Math.floor(now / 450);
            drawSpr(ctx, flags.done ? 'kurodo' : 'kurodo_nb', an, step, pScreen.x, pScreen.y + 5, FIELD_SC, faceH < 0);
        }
    });

    // 奥行き順にソートして描画
    renderList.sort((a, b) => a.depth - b.depth);
    renderList.forEach(item => item.draw());

    ctx.restore();
}

const SHOW_NPC_NAMES = false;
function rleEnc(arr, cols, rows) { const R = []; for (let y = 0; y < rows; y++) { const o = []; let cur = arr[y * cols], n = 0; for (let x = 0; x < cols; x++) { const v = arr[y * cols + x]; if (v === cur) n++; else { o.push(cur + ':' + n); cur = v; n = 1; } } o.push(cur + ':' + n); R.push(o.join(',')); } return R; }
function rleDec(R, arr, cols) { R.forEach((row, y) => { let x = 0; row.split(',').forEach(t => { const [v, n] = t.split(':'), L = +n; if (v === '1') arr.fill(1, y * cols + x, y * cols + x + L); x += L; }); }); }
function waterBuild(P) {
    P.waterDirty = false; const nw = P.img.naturalWidth, nh = P.img.naturalHeight, k = nw / P.W, fk = P.fc * k;
    const m = document.createElement('canvas'); m.width = nw; m.height = nh; const mg = m.getContext('2d'); mg.fillStyle = '#fff';
    let minX = 1e9, maxX = -1, minY = 1e9, maxY = -1; const pts = [];
    for (let y = 0; y < P.frows; y++) { let x0 = -1; for (let x = 0; x <= P.fcols; x++) { const on = x < P.fcols && P.water[y * P.fcols + x]; if (on && x0 < 0) x0 = x; if (!on && x0 >= 0) { mg.fillRect(x0 * fk, y * fk, (x - x0) * fk + 1, fk + 1); minX = Math.min(minX, x0 * P.fc); maxX = Math.max(maxX, x * P.fc); minY = Math.min(minY, y * P.fc); maxY = Math.max(maxY, (y + 1) * P.fc); x0 = -1; } } }
    if (maxX < 0) { P.wCv = null; return; }
    for (let i = 0; i < 70; i++) { const x = Math.floor(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * P.fcols), y = Math.floor(((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1 * P.frows); if (P.water[y * P.fcols + x]) pts.push({ x: x * P.fc, y: y * P.fc, ph: i * 1.9, sp: 1.2 + (i % 5) * .35 }); }
    const c = document.createElement('canvas'); c.width = nw; c.height = nh; const g = c.getContext('2d'); g.drawImage(P.img, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0);
    P.wCv = c; P.wBox = [minX, maxX, minY, maxY]; P.wPts = pts;
}
function drawWater(P, now) {
    if (P.waterDirty && P.img && P.img.complete && P.img.naturalWidth) waterBuild(P);
    if (!P.wCv) return; const t = now / 1000, k = P.wCv.width / P.W, [x0, x1, y0, y1] = P.wBox, STR = 6;
    for (let y = Math.floor(y0 / STR) * STR; y < y1; y += STR) { const dx = 1.5 * (Math.sin(y * .045 + t * 1.1) + .6 * Math.sin(y * .021 - t * .7)); ctx.drawImage(P.wCv, x0 * k, y * k, (x1 - x0) * k, STR * k, x0 + dx, y, x1 - x0, STR + .6); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    P.wPts.forEach(q => { const a = Math.pow(Math.max(0, Math.sin(t * q.sp + q.ph)), 10) * .55; if (a > .02) { ctx.fillStyle = 'rgba(255,235,190,' + a + ')'; ctx.fillRect(q.x + Math.sin(t * .6 + q.ph) * 3, q.y, 5, 2); } });
    ctx.restore();
}
const LTYPES = { fire: { n: '炎', c: '255,140,45', r: 190, a: .5, amp: .3, sp: 7, emb: 1 }, lamp: { n: 'ランタン', c: '255,205,120', r: 100, a: .4, amp: .09, sp: 2.2 }, candle: { n: 'ろうそく', c: '255,190,95', r: 62, a: .38, amp: .22, sp: 9 } };
const LSIZES = [['小', .6], ['中', 1], ['大', 1.6]];
function drawLights(P, now) {
    if (!P.lights || !P.lights.length) return; const t = now / 1000;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    P.lights.forEach((l, i) => {
        if (P.gone && l.x < 850 && l.y < 560) return;   // 撤収した荷馬車まわりの灯り
        const T = LTYPES[l.t] || LTYPES.lamp, s = l.s || 1, ph = i * 1.7;
        const f = 1 + T.amp * (0.6 * Math.sin(t * T.sp + ph) + 0.4 * Math.sin(t * T.sp * 2.7 + ph * 2.3) + 0.25 * Math.sin(t * T.sp * 5.1 + ph * 3));
        const r = T.r * s * (0.94 + 0.06 * f), a = Math.min(.8, T.a * f);
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
        g.addColorStop(0, 'rgba(' + T.c + ',' + a + ')'); g.addColorStop(.35, 'rgba(' + T.c + ',' + a * .38 + ')'); g.addColorStop(1, 'rgba(' + T.c + ',0)');
        ctx.fillStyle = g; ctx.fillRect(l.x - r, l.y - r, r * 2, r * 2);
        if (T.emb) for (let k = 0; k < 7; k++) { const q = ((t * .55 + k / 7 + i * .13) % 1), ex = l.x + Math.sin(k * 7.3 + q * 5) * 22 * s, ey = l.y - 10 * s - q * 110 * s; ctx.fillStyle = 'rgba(255,170,70,' + (1 - q) * .9 + ')'; ctx.fillRect(ex, ey, 3, 3); }
    });
    ctx.restore();
}
function renderPic(now) {
    const P = PICMAP, dpr = window.devicePixelRatio || 1, cw = canvas.width, ch = canvas.height, pl = gameState.player;
    const Z = Math.max(ch / P.H, cw / P.W) * 1.18;
    const camX = Math.min(0, Math.max(cw - P.W * Z, cw / 2 - (EVCAM || pl).gx * Z)), camY = Math.min(0, Math.max(ch - P.H * Z, ch * 0.46 - (EVCAM || pl).gy * Z));
    ctx.save(); ctx.translate(camX, camY); ctx.scale(Z, Z);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (P.img && P.img.complete && P.img.naturalWidth) ctx.drawImage(P.img, 0, 0, P.W, P.H);
    drawWater(P, now);
    const list = [], HC = 104;
    const kf = SPR.kurodo && SPR.kurodo.anims.idle_se[0], PSC = kf ? HC / kf.h : 0.5;
    const label = (t, x, y) => { ctx.font = '22px DotGothic16, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,12,4,.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = '#fff3c8'; ctx.fillText(t, x, y); };
    interactables.forEach(o => list.push({ y: o.gy, draw: () => {
        if (!(o.type === 'GATE' && o.hidden && !MEDIT.on)) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(o.gx, o.gy, o.size ? o.size * 0.33 : 30, o.size ? o.size * 0.1 : 11, 0, 0, 7); ctx.fill(); }
        if (o.type === 'NPC') {
            if (o.sheet && NPCSHEET[o.sheet]) {
                const dx = pl.gx - o.gx, dy = pl.gy - o.gy, dist = Math.hypot(dx, dy); o._near = dist < (o._near ? 470 : 400); const ix = o.dir8 !== undefined ? o.dir8 : o._near ? (8 - Math.round(Math.atan2(-dx, dy) / (Math.PI / 4)) + 8) % 8 : 0;
                const s = o.size || 124; drawNpcFrame(ctx, o.sheet, ix, o.gx - s / 2, o.size ? o.gy + 4 - s * 308 / 316 : o.gy + 6 - s, s);
            } else if (o.spr) drawSpr(ctx, o.spr, 'idle_' + (o.dir || 'se'), Math.floor(now / 450), o.gx, o.gy + 4, PSC, !!o.flip);
            else if (o.img) { const h = 96, w = o.img.width * h / o.img.height; ctx.imageSmoothingEnabled = false; ctx.drawImage(o.img, o.gx - w / 2, o.gy - h + 4 + Math.sin(now * 0.004) * 1.5, w, h); ctx.imageSmoothingEnabled = true; }
            const noArt = (o.sheet === 'meeta' || o.sheet === 'mistora') && !hasSheet(o.sheet);
            if (SHOW_NPC_NAMES || noArt) label(o.name, o.gx, noArt ? o.gy - 30 : o.gy - 106);   // 絵がまだ無い人は名札で代用
        } else if (o.type === 'CHEST') {
            const im = o.opened ? chestOpenImg : chestClosedImg, w = 64, h = im.height * w / im.width; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, o.gx - w / 2, o.gy - h + 8, w, h); ctx.imageSmoothingEnabled = true;
        } else if (o.type === 'FBOSS') {   // 戦闘と同じ絵をそのまま置く（呼吸だけ動く）。背景に馴染むよう色を落とす
            const im = fieldBear(); if (im) { const FR = FOE_FRAMES.bear, cw = im.width / FR.n, fi = Math.floor(now / 1000 * FR.fps) % FR.n, h = 150, w = h * cw / im.height;
                ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.ellipse(o.gx, o.gy + 2, w * 0.4, 14, 0, 0, 7); ctx.fill();
                ctx.imageSmoothingEnabled = false; ctx.drawImage(im, fi * cw, 0, cw, im.height, o.gx - w / 2, o.gy + 8 - h, w, h); ctx.imageSmoothingEnabled = true; }
        } else if (o.type === 'GATE') {
            if (o.maze && MAZE_ROUTE[flags.mazeStep || 0] === o.maze) {   // 正しい道には どんぐり
                [[-22, -2, 0], [18, 12, 2]].forEach(([dx, dy, k], j) => { const im = ACORN_IMG[k]; if (!im.complete || !im.naturalWidth) return;   // 地面に落ちているどんぐり（画像・マップに溶け込む）
                    const x = o.mark[0] + dx, y = o.mark[1] + dy; ctx.save(); ctx.translate(x, y); ctx.rotate([0.25, -0.35][j]); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight / 2); ctx.imageSmoothingEnabled = true; ctx.restore(); });
            }
            if (o.hidden && !MEDIT.on) return;
            ctx.fillStyle = 'rgba(255,236,150,' + (0.65 + Math.sin(now * 0.006) * 0.3) + ')'; ctx.font = '30px DotGothic16, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('▼', o.gx, o.gy - 4 + Math.sin(now * 0.006) * 4);
            label(o.name, o.gx, o.gy - 40);
        }
    } }));
    list.push({ y: pl.gy, draw: () => {
        const mv = Math.hypot(gameState.input.moveX, gameState.input.moveY) > 0.05, run = Math.hypot(gameState.input.moveX, gameState.input.moveY) > 0.85;
        ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(pl.gx, pl.gy + 2, 32, 12, 0, 0, 7); ctx.fill();
        const an = (mv ? (run ? 'run_' : 'walk_') : 'idle_') + (faceV < 0 ? 'ne' : 'se');
        drawSpr(ctx, flags.done ? 'kurodo' : 'kurodo_nb', an, mv ? Math.floor(now / (run ? 75 : 125)) : Math.floor(now / 450), pl.gx, pl.gy + 5, PSC, faceH < 0);
    } });
    list.sort((a, b) => a.y - b.y).forEach(i => i.draw());
    if (P.fgDirty && P.img && P.img.complete && P.img.naturalWidth) {
        P.fgDirty = false; const k = P.img.naturalWidth / P.W, c = P.fgCv || (P.fgCv = document.createElement('canvas')); c.width = P.img.naturalWidth; c.height = P.img.naturalHeight;
        const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#000';
        const fk = P.fc * k; for (let y = 0; y < P.frows; y++) { let x0 = -1; for (let x = 0; x <= P.fcols; x++) { const on = x < P.fcols && P.fg[y * P.fcols + x]; if (on && x0 < 0) x0 = x; if (!on && x0 >= 0) { g.fillRect(x0 * fk, y * fk, (x - x0) * fk + .5, fk + .5); x0 = -1; } } }
        g.globalCompositeOperation = 'source-in'; g.drawImage(P.img, 0, 0);
    }
    if (P.fgCv) ctx.drawImage(P.fgCv, 0, 0, P.W, P.H);
    drawLights(P, now);
    ctx.restore();
}

function animate(now) {
    requestAnimationFrame(animate);
    syncCmdPanel();
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (gameState.mode === 'FIELD') {
        let mx = gameState.input.moveX;
        let my = gameState.input.moveY;
        if (PICMAP) {
            const pw = Math.min(1, Math.hypot(mx, my));
            if (pw > 0.05) {
                if (Math.abs(mx) > pw * 0.25) faceH = Math.sign(mx);
                if (Math.abs(my) > pw * 0.25) faceV = Math.sign(my);
                const sp = (pw > 0.85 ? 400 : 270) * dt, ux = mx / Math.hypot(mx, my) * pw, uy = my / Math.hypot(mx, my) * pw, P = gameState.player;
                const ox = P.gx, oy = P.gy;
                if (picWalk(P.gx + ux * sp, P.gy)) P.gx += ux * sp;
                if (picWalk(P.gx, P.gy + uy * sp)) P.gy += uy * sp;
                P.stepDistance += Math.hypot(P.gx - ox, P.gy - oy);
                if (P.stepDistance > 900) { P.stepDistance = 0; if (flags.done && (CUR === 'camp' || CUR.startsWith('road') || CUR.startsWith('forest') && CUR !== 'forest5') && !MEDIT.on && Math.random() < 0.45) startBattle(pickEncounter()); }
            }
            mx = my = 0;
        }
        // 斜め4方向（道の向きと同じ角度）にそろえて移動
        const power = Math.min(1, Math.hypot(mx, my));
        if (power > 0.05) {
            if (Math.abs(mx) > power * 0.25) faceH = Math.sign(mx);
            if (Math.abs(my) > power * 0.25) faceV = Math.sign(my);
            mx = faceH * 0.894 * power;
            my = faceV * 0.447 * power;
        }

        if (Math.hypot(mx, my) > 0.05) {
            if (mx < -0.1) gameState.player.facingLeft = true;
            if (mx > 0.1) gameState.player.facingLeft = false;

            // 画面上のスティック方向をアイソメトリックグリッド移動に変換
            const gVec = screenVecToGridVec(mx, my);
            const speed = Math.hypot(mx, my) > 0.85 ? 3.6 : 2.4;
            const nextGx = gameState.player.gx + gVec.x * speed * dt;
            const nextGy = gameState.player.gy + gVec.y * speed * dt;

            // 移動可能エリア判定（水辺・高台壁・民家を避ける）
            const canWalk = (x, y) => {
                const tx = Math.floor(x), ty = Math.floor(y);
                if (CUR !== 'camp') return townWalk(x, y);
                if (tx < 1 || tx > 9 || ty < 3 || ty > 9) return false;
                const t = mapGrid[ty][tx];
                return t.type !== 'water' && t.h === 2;
            };
            // 縦横を別々に判定して、壁に当たっても沿って滑れるようにする
            if (canWalk(nextGx, gameState.player.gy)) gameState.player.gx = nextGx;
            if (canWalk(gameState.player.gx, nextGy)) gameState.player.gy = nextGy;

            // 歩数エンカウント判定
            gameState.player.stepDistance += Math.hypot(gVec.x, gVec.y) * speed * dt;
            if (gameState.player.stepDistance > 12) {
                gameState.player.stepDistance = 0;
                if (flags.done && CUR === 'camp' && Math.random() < 0.45) {
                    startBattle(pickEncounter());
                }
            }
        }

        // 水辺（左下エリア x<=2, y>=8）との距離に応じたせせらぎ音
        checkGate(); checkBoss();
        const distToWater = CUR === 'camp' && !PICMAP ? Math.hypot(gameState.player.gx - 2.0, gameState.player.gy - 8.5) : 99;
        if (distToWater < 4.5) {
            const vol = Math.max(0, 1 - (distToWater - 1.2) / 3.3);
            sound.setRiverVolume(vol);
            soundBadge.classList.remove('hidden');
        } else {
            sound.setRiverVolume(0);
            soundBadge.classList.add('hidden');
        }

        // 小鳥の挙動（近づくと空へ羽ばたく）
        birds.forEach(bird => {
            if (!bird.flying) {
                const d = Math.hypot(gameState.player.gx - bird.gx, gameState.player.gy - bird.gy);
                if (d < 1.5) {
                    bird.flying = true;
                    bird.vx = (Math.random() - 0.3) * 1.8;
                    bird.vy = -1.6;
                    bird.vz = 2.6;
                    sound.playBirdFlap();
                }
            } else {
                bird.gx += bird.vx * dt;
                bird.gy += bird.vy * dt;
                bird.alt += bird.vz * dt;
                bird.timer += dt;
                if (bird.timer > 7) {
                    bird.flying = false;
                    bird.timer = 0;
                    bird.alt = 0;
                    bird.gx = bird.homeGx;
                    bird.gy = bird.homeGy;
                }
            }
        });

        // 近接インタラクト表示
        const nearby = getNearbyInteractable();
        if (nearby) {
            interactPrompt.classList.remove('hidden');
        } else {
            interactPrompt.classList.add('hidden');
        }

    } else if (gameState.mode === 'BATTLE') {
        updateBattle(dt * battleRate());
        renderBattle();
        return;
    }

    renderField(now, dt);
}

