// ==========================================
// 8. タイトル画面・プロローグ・セーブ
// ==========================================
// ★素材の差し替え口。null の間は仮の背景・仮の音が使われる
const ASSETS = {
    img: { title: null, s1: null, s2: '@@BLOB:image/jpeg:05a70b888f.jpg@@', s3: null, s4: '@@BLOB:image/webp:2e151e9f63.webp@@', s5: null, s6: '@@BLOB:image/jpeg:71956d1429.jpg@@', s7: null },   // 画像（data:URI）
    video: { opening: null },   // 新OPの動画ができたら差し込む（旧動画は assets/videos/opening1.mp4）
    music: { title: null, prologue: '@@RAWMP3:0e411c0681.mp3@@', prologue2: null, journey: '@@RAWMP3:07c140a729.mp3@@', kehai: '@@RAWMP3:f6310deeda.mp3@@', kaimetu: '@@RAWMP3:3d6a37c350.mp3@@', yaei: '@@RAWMP3:675a08371a.mp3@@', last: '@@RAWMP3:b536f34d4b.mp3@@' }                                                       // MP3（base64）
};
// OPムービー（2026-12-27の新構成）。動画ができるまでは4場面の静止画面 → タイトルロゴ
const PROLOGUE = [
    { slot: 'op1', bg: 'ruins',   tint: 'rgba(0,0,0,1)',      speaker: '', text: '――これは、笑う男と、笑わない男の話。' },
    { slot: 'op2', bg: 'road',    tint: 'rgba(10,10,30,.35)', speaker: '', text: 'その日も、いつもの護衛依頼のはずだった。', hero: 'run' },
    { slot: 'op3', bg: 'village', tint: 'rgba(0,0,10,.6)',    speaker: '', text: 'だが、北の村は、静かすぎた。' },
    { slot: 'op4', bg: 'village', tint: 'rgba(10,30,90,.82)', speaker: '', text: '青は、約束の色だった。' },
    { slot: 'op5', bg: 'town',    tint: 'rgba(0,0,0,.9)',     speaker: '', text: '', fx: 'logo' }
];

const SAVE_KEY = 'resonance-pact-save', CONF_KEY = 'resonance-pact-config';
const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const config = Object.assign({ bgm: 2, se: 2, speed: 1 }, store.get(CONF_KEY));
const VOL = [0, 0.4, 0.75, 1], VOL_NAME = ['OFF', '小', '中', '大'];
const SPEEDS = [120, 80, 40], SPEED_NAME = ['ゆっくり', 'ふつう', 'はやい'];
const slotImg = {};
Object.entries(ASSETS.img).forEach(([k, src]) => { if (src) { slotImg[k] = new Image(); slotImg[k].src = src; } });

const frontEl = document.getElementById('front');
const fCanvas = document.getElementById('front-canvas');
const fctx = fCanvas.getContext('2d');
const $ = id => document.getElementById(id);
const chest = interactables.find(o => o.type === 'CHEST');
let FR = { screen: 'tap', t: 0, i: 0, shown: 0, wait: 0, last: 0, running: false };

function applyConfig() {
    applyHand();
    if (sound.bgmBus) { sound.bgmBus.gain.value = VOL[config.bgm] / VOL[2]; sound.seBus.gain.value = VOL[config.se] / VOL[2]; }
}

function saveGame() {
    if (JUMP) return;
    if (evActive || (gameState.mode !== 'FIELD' && gameState.mode !== 'DIALOG' && gameState.mode !== 'MENU')) return;
    const p = gameState.player;
    store.set(SAVE_KEY, { hp: p.hp, gold: p.gold, gx: p.gx, gy: p.gy, chest: chest.opened, flags: Object.assign({}, flags) });
}
setInterval(saveGame, 2000);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });

// 仮の曲：低い持続音の和音。曲の素材が入ったらそちらを流す
function playTheme(name) {
    stopTheme();
    if (!sound.isInitialized) return;
    if (ASSETS.music[name]) { sound.startBgm(name); return; }
    const ctx = sound.ctx, gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 700;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 2);
    filter.connect(gain); gain.connect(sound.bgmBus);
    const notes = name === 'title' ? [110, 164.8, 220, 261.6, 329.6] : name === 'prologue2' ? [87.3, 130.8, 174.6, 207.7, 311.1] : [73.4, 110, 146.8, 174.6];
    if (name === 'prologue2') filter.frequency.value = 1400;
    const oscs = notes.map((f, i) => {
        const o = ctx.createOscillator();
        o.type = i < 2 ? 'sawtooth' : 'triangle';
        o.frequency.value = f; o.detune.value = (i - 2) * 4;
        o.connect(filter); o.start();
        return o;
    });
    sound.theme = { oscs, gain };
}
function stopTheme() {
    if (!sound.isInitialized) return;
    sound.stopBgm();
    const th = sound.theme;
    if (!th) return;
    const now = sound.ctx.currentTime;
    th.gain.gain.cancelScheduledValues(now);
    th.gain.gain.setValueAtTime(th.gain.gain.value, now);
    th.gain.gain.linearRampToValueAtTime(0, now + 0.8);
    th.oscs.forEach(o => o.stop(now + 0.85));
    sound.theme = null;
}
function boom() {
    if (!sound.isInitialized) return;
    const ctx = sound.ctx, now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(90, now); o.frequency.exponentialRampToValueAtTime(25, now + 1.1);
    g.gain.setValueAtTime(0.35, now); g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    o.connect(g); g.connect(sound.seBus); o.start(now); o.stop(now + 1.2);
}

