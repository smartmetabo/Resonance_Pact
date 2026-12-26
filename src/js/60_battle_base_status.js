// ==========================================
// 6. ターン制コマンド戦闘（FF風：味方=右 / 敵=左。絵は右向きで、味方だけ左右反転）
// ==========================================
const battleScreen = document.getElementById('battle-screen');
const bCanvas = document.getElementById('battle-canvas');
const bctx = bCanvas.getContext('2d');
const flashOverlay = document.getElementById('flash-overlay');
const battlePad = document.getElementById('battle-pad');
let B = null, lastBattleWin = false;

function drawHero(g, key, x, y, flip, scale) {
    const f = F[key];
    if (!f || !f.img.width) return;
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(f.img, -f.ax * scale, -f.ay * scale, f.img.width * scale, f.img.height * scale);
    g.restore();
}

const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const cmdList = document.getElementById('cmd-list');
const actionBtn = document.getElementById('action-btn');

const HERO_DEF = 10;                       // 主人公の防御力（パリィの軽減率に影響）

// ===== ステータス・装備・成長 =====
// 基本値 STR/INT/VIT/MND/DEX/AGI/LUK → 派生 ATK/MTK/DEF/MEF/HIT/SPD/CRT。レベルUPごとにSP+5を振り分け
const STATS = [['STR', 'ATK', 'ちから'], ['INT', 'MTK', 'ちえ'], ['VIT', 'DEF', 'たいりょく'], ['MND', 'MEF', 'せいしん'], ['DEX', 'HIT', 'きよう'], ['AGI', 'SPD', 'すばやさ'], ['LUK', 'CRT', 'うん']];
const BASE_ST = { STR: 10, INT: 6, VIT: 8, MND: 6, DEX: 8, AGI: 8, LUK: 5 };
const EQUIP_DB = {
    w0: { slot: 'weapon', name: '旅人の剣', atk: 0 },
    w1: { slot: 'weapon', name: '鉄の剣', atk: 6, price: 120 },
    w3: { slot: 'weapon', name: '鋼の剣', atk: 9, price: 300 },
    w2: { slot: 'weapon', name: '風切りの剣', atk: 12, b: { AGI: 2 }, price: 400 },
    a0: { slot: 'armor', name: '旅の服', def: 0 },
    a1: { slot: 'armor', name: '革の鎧', def: 4, price: 100 },
    a3: { slot: 'armor', name: '鎖かたびら', def: 6, price: 220 },
    a2: { slot: 'armor', name: '風のマント', def: 7, mef: 4, price: 350 },
    c1: { slot: 'acc', name: '守りの指輪', def: 3, price: 150 },
    c2: { slot: 'acc', name: '力の腕輪', b: { STR: 3 }, price: 250 },
    c3: { slot: 'acc', name: '韋駄天のお守り', b: { AGI: 4, LUK: 2 }, price: 300 },
    c4: { slot: 'acc', name: '商人のお守り', b: { LUK: 3 }, hit: 3, price: 200 },
    c5: { slot: 'acc', name: '体力の指輪', b: { VIT: 3 }, price: 260 },
    w4: { slot: 'weapon', name: '鍛鉄の大剣', atk: 16, price: 500 },
    a4: { slot: 'armor', name: '鋼の胸当て', def: 10, price: 480 },
    c6: { slot: 'acc', name: '結晶の首飾り', b: { MND: 4, INT: 3 }, price: 450 }
};
const SLOT_NAME = { weapon: '武器', armor: '防具', acc: 'アクセサリ' };
const CH_GRANT = { 2: ['w1', 'c1'], 3: ['a1'], 5: ['c2'], 7: ['w2'], 8: ['a2'], 9: ['c3'] };
function PL() {
    if (!flags.pl) flags.pl = { lv: 1, exp: 0, sp: 0, st: Object.assign({}, BASE_ST), eq: { weapon: 'w0', armor: 'a0', acc: null }, inv: ['w0', 'a0'] };
    return flags.pl;
}
function eqBonus(k) { const q = PL().eq; let v = 0; for (const sl in q) { const it = q[sl] && EQUIP_DB[q[sl]]; if (it && it[k]) v += it[k]; } return v; }
function stTotal(k) { const q = PL().eq; let v = PL().st[k]; for (const sl in q) { const it = q[sl] && EQUIP_DB[q[sl]]; if (it && it.b && it.b[k]) v += it.b[k]; } return v; }
function derived() {
    const t = {}; STATS.forEach(([k]) => t[k] = stTotal(k));
    return { ATK: t.STR * 2 + eqBonus('atk'), MTK: t.INT * 2 + eqBonus('mtk'), DEF: Math.round(t.VIT * 1.5) + eqBonus('def'), MEF: Math.round(t.MND * 1.5) + eqBonus('mef'),
        HIT: t.DEX + 80 + eqBonus('hit'), SPD: t.AGI + eqBonus('spd'), CRT: Math.round(t.LUK / 2 * 10) / 10 + eqBonus('crt'), tot: t };
}
const mpMax = () => 8 + stTotal('INT') * 2;
const hpMax = () => 26 + stTotal('VIT') * 3;
function recalcMax() { const p = gameState.player; p.maxHp = hpMax(); if (p.hp > p.maxHp) p.hp = p.maxHp; if (typeof flags.mp === 'number') flags.mp = Math.min(flags.mp, mpMax()); }
const expNeed = lv => 30 + lv * 20;
function gainExp(n) {
    const P = PL(); let ups = 0; P.exp += n;
    while (P.lv < 30 && P.exp >= expNeed(P.lv)) { P.exp -= expNeed(P.lv); P.lv++; P.sp += 5; ups++; }
    return ups;
}
function grantChapter(n) { (CH_GRANT[n] || []).forEach(id => { const P = PL(); if (!P.inv.includes(id)) { P.inv.push(id); flags.newEq = 1; } }); }
function eqText(it) { const o = []; for (const [k, l] of [['atk', 'ATK'], ['mtk', 'MTK'], ['def', 'DEF'], ['mef', 'MEF'], ['hit', 'HIT'], ['spd', 'SPD'], ['crt', 'CRT']]) if (it[k]) o.push(l + '+' + it[k]); if (it.b) for (const k in it.b) o.push(k + '+' + it.b[k]); return o.join(' ') || '−'; }
const COMBO_TIME = [0.80, 0.70, 0.65];     // 各コンボでリングが重なるまでの秒数
const COMBO_WINDOW = 0.14;                 // タイミング判定の許容（秒）
const COMBO_DMG = [8, 10, 40];             // 途中でミスした合計は、通常攻撃(24〜30)より低くなる
const ACORN_IMG = ['@@BLOB:image/png:64c9d2b88b.png@@', '@@BLOB:image/png:8a31778f2d.png@@', '@@BLOB:image/png:a32ef831d1.png@@'].map(src => Object.assign(new Image(), { src }));   // 迷いの道のどんぐり（assets/objects/）
const FOE_FRAMES = { wolf: { n: 6, fps: 4 }, wasp: { n: 4, fps: 6 }, lava: { n: 6, fps: 2.5 }, bear: { n: 6, fps: 3.125 }, slime: { n: 6, fps: 4 }, boar: { n: 6, fps: 4 }, shroom: { n: 6, fps: 4 }, treasure: { n: 6, fps: 4 } };   // コマ数・速度（横並びシートの敵）
const FOE_IMG = { bear: Object.assign(new Image(), { src: '@@BLOB:image/png:a65ab3a0a8.png@@' }),
    slime: Object.assign(new Image(), { src: '@@BLOB:image/png:fba4296023.png@@' }),
    wolf: Object.assign(new Image(), { src: '@@BLOB:image/png:2f48c7e8b9.png@@' }),   // 6コマ待機アニメ（横並びシート）
    boar: Object.assign(new Image(), { src: '@@BLOB:image/png:25d5a2d673.png@@' }),
    wasp: Object.assign(new Image(), { src: '@@BLOB:image/png:4d94882e57.png@@' }),
    shroom: Object.assign(new Image(), { src: '@@BLOB:image/png:f26e81e860.png@@' }),
    lava: Object.assign(new Image(), { src: '@@BLOB:image/png:cbd0f2584c.png@@' }),
    treasure: Object.assign(new Image(), { src: '@@BLOB:image/png:f2539e6ca3.png@@' }) };   // 敵の絵（どれも待機アニメの横並びシート）
const ENEMIES = {
    soldier: { name: '帝国兵', hp: 90, size: 1, spr: 'soldier', story: true, power: 9, agi: 8, gold: 20, msg: '帝国兵が襲いかかってきた！' },
    captain: { name: '帝国の隊長', hp: 170, size: 1, spr: 'captain', story: true, power: 13, agi: 10, gold: 40, msg: '帝国の隊長が立ちはだかる！' },
    knight: { bg: 'nroad', name: '黒い月の騎士', hp: 400, size: 1, spr: 'knight', story: true, power: 9, agi: 16, gold: 0, scripted: 3, bgm: 'kaimetu', msg: '黒い月の騎士が、音もなく立ちはだかる……' },
    hollow2: { bg: 'highway', name: 'ドーパー兵', hp: 60, count: 2, size: 1, spr: 'soldier', story: true, power: 9, agi: 7, gold: 25, msg: 'ドーパー兵が、群れをなして迫ってくる……' },
    elite: { bg: 'church', name: '帝国の精鋭', hp: 300, size: 1.15, spr: 'captain', story: true, power: 12, agi: 14, gold: 0, scripted: 3, bgm: 'boss', msg: '帝国の精鋭が立ちはだかる！ まともに戦える相手ではない……' },
    darkKnight: { bg: 'fort', name: '黒い月の騎士', hp: 160, size: 1.1, spr: 'knight', story: true, power: 12, agi: 14, gold: 50, bgm: 'boss', msg: '黒い月の騎士が、再び道をふさぐ！' },
    fakeJimini: { bg: 'imperial', name: '偽ジミニ', hp: 140, size: 1, spr: 'jimini', flip: true, story: true, power: 12, agi: 14, gold: 0, bgm: 'boss', msg: '……ジミニの姿をした何かが、笑っている。' },
    halusi: { bg: 'throne', name: 'ハルシ（偽りの王冠）', hp: 300, size: 1.35, spr: 'knight', boss: true, story: true, power: 15, agi: 12, gold: 0, bgm: 'boss', msg: '偽りの王冠が、黒い月の光を放つ！' },
    bandit: { name: '野盗', hp: 70, size: 1, spr: 'soldier', story: true, power: 7, agi: 9, gold: 30, msg: '野盗が襲いかかってきた！' },
    hollow: { bg: 'highway', name: 'ドーパー兵', hp: 80, size: 1, spr: 'soldier', story: true, power: 9, agi: 7, gold: 20, msg: '目に光のない帝国兵が、無言で迫ってくる……' },
    slimeQ: { bg: 'forest', name: 'スライム', hp: 46, count: 3, weak: 'fire', guest: 'kuon', size: 1, imgRef: 'slime', imgH: 68, power: 8, agi: 6, gold: 35, story: true, msg: 'スライムが飛び出してきた！' },
    bear: { bg: 'forest', name: '大熊', hp: 260, size: 1.9, imgRef: 'bear', imgH: 59, power: 15, agi: 5, gold: 300, fboss: true, msg: '大熊が、低くうなりながら立ちはだかる！' },
    green: { name: 'スライム', hp: 100, size: 1, imgRef: 'slime', imgH: 68, power: 10, agi: 6, gold: 35 },
    wolf:  { name: 'オオカミ', hp: 90, size: 1, imgRef: 'wolf', imgH: 70, power: 11, agi: 12, gold: 30, pack: 0.4 },
    boar:  { name: '大イノシシ', hp: 150, size: 1, imgRef: 'boar', imgH: 96, power: 14, agi: 7, gold: 45 },
    wasp:  { name: '大蜂', hp: 70, size: 1, imgRef: 'wasp', imgH: 62, power: 10, agi: 16, gold: 28, weak: 'fire', pack: 0.3 },
    shroom: { name: '毒キノコ', hp: 120, size: 1, imgRef: 'shroom', imgH: 79, power: 9, agi: 4, gold: 38, weak: 'fire' },
    lava:  { name: 'ラヴァスライム', hp: 150, size: 1, imgRef: 'lava', imgH: 84, power: 14, agi: 5, gold: 60 },        // 溶岩系マップ用（未配置）
    treasure: { name: 'トレジャースライム', hp: 320, size: 1, imgRef: 'treasure', imgH: 98, power: 20, agi: 9, gold: 200, boss: true },   // 宝・遺跡系マップ用（未配置）
};

const BACKHERO = new Image(); BACKHERO.src = '@@BLOB:image/png:9363b2bd7c.png@@';   // 仮素材: クロド後ろ姿の待機
const BG = {};
for (const [n, src] of Object.entries({"road": "@@BLOB:image/webp:1a77ecc271.webp@@", "town": "@@BLOB:image/jpeg:876b2fbc50.jpg@@", "ruins": "@@BLOB:image/jpeg:e2761c1353.jpg@@", "forest": "@@BLOB:image/jpeg:b941259113.jpg@@", "grass": "@@BLOB:image/jpeg:c0ec9dcc84.jpg@@", "camp": "@@BLOB:image/png:0044b759f1.png@@", "highway": "@@BLOB:image/png:a079672286.png@@", "inn": "@@BLOB:image/png:7b90f16704.png@@", "village": "@@BLOB:image/png:60f9a329f8.png@@", "nroad": "@@BLOB:image/png:f698811183.png@@", "fort": "@@BLOB:image/png:aa13e25eb5.png@@", "church": "@@BLOB:image/png:e48a94f9f2.png@@", "imperial": "@@BLOB:image/png:8644d6c702.png@@", "throne": "@@BLOB:image/png:cf9d7f01ba.png@@"})) { BG[n] = new Image(); BG[n].src = src; }
const NORMAL_BGS = ['grass', 'forest', 'town'];

// agi は行動順の速さ（仮の値）。味方は SPD（クロドは AGI＋装備）
// ===== 味方（最大4人） =====
// control: 'hero'=クロドのコマンド / 'ally'=ジミニのコマンド / 'auto'=自動で行動（ゲスト）。クロド以外の数値は仮。
const PARTY_MAX = 4;
// 必殺（TPはキャラ別）。増やすときはここに足す。stall = 当てた敵の手番を後ろへ送る（将来ディプに引き継ぐ）
const SP_COST = 50, TP_START = 30;
const SPECIALS = {
    kurodo: { name: '重撃', act: 'skill', note: '大ダメージ' },
    jimini: { name: '足止めの矢', act: 'ally_skill', note: '敵の手番を後ろへ' }
};
const KO_RETURN_HP = 1;   // 仮: 戦闘不能のまま勝利・逃走したときに戻るHP（回復アイテム／施設を作るかで決める）
const MEMBERS = {
    jimini: { name: 'ジミニ', control: 'ally', maxHp: 40, maxMp: 8, def: 10, mef: 8, spd: 14 },
    kuon:   { name: 'クオン', control: 'auto', maxHp: 32, maxMp: 20, def: 8, mef: 14, spd: 8 }
};
function makeParty(ids) {
    const p = gameState.player;
    const hero = { id: 'kurodo', name: 'クロド', control: 'hero', tp: TP_START,
        get hp() { return p.hp; }, set hp(v) { p.hp = v; }, get maxHp() { return p.maxHp; },
        get def() { return derived().DEF; }, get mef() { return derived().MEF; }, get spd() { return derived().SPD; } };
    return [hero, ...ids.map(id => Object.assign({ id, tp: TP_START, hp: MEMBERS[id].maxHp, mp: MEMBERS[id].maxMp }, MEMBERS[id]))].slice(0, PARTY_MAX);
}
const living = () => B.party.filter(m => m.hp > 0);
const memberOf = id => B.party.find(m => m.id === id);
const downed = id => { const m = memberOf(id); return !!m && m.hp <= 0; };
const hurtMember = () => living().filter(m => m.hp < m.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];   // 回復の相手：残りHPの割合が一番低い味方
function memberPos(m) { const L = layout(); return { x: L.X(B.party.indexOf(m)), y: L.hy }; }

let PP = { n: 1, a: -1, g: -1 };   // パーティ並び: 人数 / ジミニの枠 / ゲストの枠
function layout() {
    const W = battleScreen.clientWidth, H = battleScreen.clientHeight, X = i => W * (i + 1) / (PP.n + 1), y = H - 66;
    return { W, H, X, hx: X(0), hy: y, ax: X(Math.max(0, PP.a)), ay: y, gx: X(Math.max(0, PP.g)), gy: y, fx: W * 0.50, fy: H * 0.37 };   // 上=敵、下=味方を横並び
}

// 歩数エンカウントで出る敵（マップ別）。街道・野営地=獣、森=スライム/蜂/キノコ/狼
let ENC_BG = null;
function pickEncounter() {
    const m = (typeof CUR === 'string' && CUR) || '';
    const T = (m === 'camp' || m.startsWith('road')) ? [['wolf', 3], ['boar', 2]]
        : m.startsWith('forest') ? [['green', 3], ['wasp', 2], ['shroom', 2], ['wolf', 1]] : [['green', 1]];
    ENC_BG = m.startsWith('forest') ? 'forest' : (m === 'camp' || m.startsWith('road')) ? 'road' : null;
    let r = Math.random() * T.reduce((t, x) => t + x[1], 0);
    for (const [k, w] of T) { if ((r -= w) < 0) return k; }
    return T[0][0];
}
function startBattle(kind) {
    gameState.mode = 'BATTLE';
    gameState.input.active = false;
    gameState.input.moveX = gameState.input.moveY = 0;
    joystickBase.style.display = 'none';
    sound.setRiverVolume(0);
    sound.playBlip(300);
    flashOverlay.style.opacity = '0.9';
    setTimeout(() => { flashOverlay.style.opacity = '0'; }, 150);
    battleScreen.style.display = 'block';
    battlePad.style.display = 'flex';
    const e0 = ENEMIES[kind] || ENEMIES.green, e = (e0.pack && !e0.count && Math.random() < e0.pack) ? Object.assign({}, e0, { count: 2 }) : e0;   // 群れで出る敵は一定確率で2体
    sound.stopBgm(0.2);
    sound.startBgm(e.bgm || (e.boss ? 'boss' : 'normal'));
    { const ha = !(typeof flags !== 'undefined' && flags.done), hg = !!e.guest; PP = { n: 1 + (ha ? 1 : 0) + (hg ? 1 : 0), a: ha ? 1 : -1, g: hg ? (ha ? 2 : 1) : -1 }; }
    const party = makeParty([...(PP.a > 0 ? ['jimini'] : []), ...(PP.g > 0 ? [e.guest] : [])]);
    const L = layout();
    B = {
        t: 0, over: null, overT: 0, party, ti: 0, now: null, queue: [], round: 0, intr: null, mp: (typeof flags.mp === 'number' ? flags.mp : mpMax()), herbs: (typeof flags.herbs === 'number' ? flags.herbs : 3), ethers: (typeof flags.ethers === 'number' ? flags.ethers : 2), pops: [], fx: [], act: null, shake: 0,
        msg: e.msg || (e.name + ' があらわれた！'), warn: 0, menu: 'main', turn: 'hero',
        bg: e.bg || (e.boss ? 'ruins' : (ENC_BG || NORMAL_BGS[Math.floor(Math.random() * NORMAL_BGS.length)])),
        who: (typeof flags !== 'undefined' && flags.done) ? 'kurodo' : 'kurodo_nb',
        hero: { x: L.hx, y: L.hy, anim: 'idle', fi: 0, flip: true, ghosts: [] },
        ally: (typeof flags !== 'undefined' && !flags.done) ? { x: L.ax, y: L.ay, anim: 'idle', fi: 0, arrow: null } : null,
        guest: e.guest ? { x: L.gx, y: L.gy, anim: 'idle_se', fi: 0 } : null,
        foe: Object.assign({ x: L.fx, y: L.fy, ox: 0, oy: 0, dir: 1, anim: 'idle', fi: 0, state: 'walk', st: 0, flash: 0, lift: 0, max: e.hp }, e)
    };
    { let _m = B.msg; B.log = []; Object.defineProperty(B, 'msg', { get: () => _m, set: v => { _m = v; if (v && B.log[B.log.length - 1] !== v) B.log.push(v); } }); B.log.push(_m); }
    document.getElementById('log-full').style.display = 'none';
    B.foes = [B.foe]; ENC_BG = null;
    const n = e.count || 1, XS = { 1: [0], 2: [-72, 72], 3: [-108, 0, 108] }[Math.min(3, n)], YS = { 1: [0], 2: [0, 0], 3: [10, -8, 10] }[Math.min(3, n)];
    B.foe.size = (e.size || 1) * (n > 1 ? 0.85 : 1.25); B.foe.ox = XS[0]; B.foe.oy = YS[0];
    for (let i = 1; i < n; i++) B.foes.push(Object.assign({}, B.foe, { ox: XS[i], oy: YS[i], st: i * 0.7 }));
    B.foes.forEach(o => { o.x = L.fx + o.ox; o.y = L.fy + o.oy; });
    B.foes.forEach(o => { const fr = o.spr && SPR[o.spr] && SPR[o.spr].anims.idle[0]; if (fr) o.size = Math.min(o.size, (o.y - (o.boss ? 80 : 56)) / fr.ay); });
    if (n > 1) B.foes.forEach((o, i) => { o.tag = 'ABC'[i]; o.name = e.name + ' ' + o.tag; });
    B.msg = (e.count > 1) ? (e.name + ' たちがあらわれた！') : B.msg;
    B.log = [B.msg];
    applyHand();
    { const n = store.get('rp-battles') || 0; B.hint = n < 3; store.set('rp-battles', n + 1); }
    B.autoFrom = AUTO_ON ? performance.now() + 1500 : 0;   // AUTO継続中でも、敵を見て解除できる時間をおく
    const intro = B.msg;
    showMenu('main'); nextTurn();   // 最初の手番も速さ順
    if (B.act && B.act.type === 'enemy') { B.msg = intro; B.act.t = -1.2; }   // 敵が先手のときは、登場の一言を見せてから
    else if (!B.act) B.msg = intro;
}

function applyHand() { document.body.classList.toggle('lefty', !!config.lefty); [battleScreen, battlePad].forEach(el => el.classList.toggle('lefty', !!config.lefty)); }

function endBattle() {
    sound.stopBgm();
    battleScreen.style.display = 'none';
    battlePad.style.display = 'none';
    if (gameState.player.hp <= 0) gameState.player.hp = B && B.over === 'lose' ? gameState.player.maxHp : KO_RETURN_HP;   // 全滅は従来どおり全快
    document.getElementById('hud-hp').textContent = gameState.player.hp;
    gameState.player.stepDistance = 0;
    gameState.mode = 'FIELD';
    lastBattleWin = !!(B && B.over === 'win');
    if (B) { flags.mp = B.mp; flags.herbs = B.herbs; flags.ethers = B.ethers; }
    B = null;
    const cb = battleDone; battleDone = null;
    if (cb) cb();
}

function pop(x, y, text, color, who) { B.pops.push({ x, y, text, color, t: 0 }); logPop(String(text), color, who || 'クロド'); }
function logPop(t, c, who) {   // ダメージ・回復などをログにも残す
    if (!B || !B.log) return; let m = null;
    if (c === '#fff3a0') m = (B.foe ? B.foe.name : '敵') + 'に ' + t + ' のダメージ！';
    else if (c === '#ff8a80') m = who + 'は ' + t + ' のダメージ！';
    else if (c === '#7dff9a') m = who + 'のHPが ' + t.replace('+', '') + ' かいふく！';
    else if (c === '#8fe3ff') m = 'MPが ' + t.replace('MP+', '') + ' かいふく！';
    else if (t === 'MISS') m = 'こうげきは はずれた！';
    else if (t === 'かわした！') m = who + 'は こうげきを かわした！';
    else if (t === 'CRITICAL!') m = '会心の一撃！';
    if (m) B.log.push(m);
}

