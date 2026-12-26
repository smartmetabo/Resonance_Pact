// ==========================================
// 8. タイトル画面・プロローグ・セーブ
// ==========================================
// ★素材の差し替え口。null の間は仮の背景・仮の音が使われる
const ASSETS = {
    img: { title: null, s1: null, s2: '@@BLOB:image/jpeg:05a70b888f.jpg@@', s3: null, s4: '@@BLOB:image/webp:2e151e9f63.webp@@', s5: null, s6: '@@BLOB:image/jpeg:71956d1429.jpg@@', s7: null },   // 画像（data:URI）
    video: { opening: '@@BLOB:video/mp4:c0e0d28e51.mp4@@' },
    music: { title: null, prologue: '@@RAWMP3:0e411c0681.mp3@@', prologue2: null, journey: '@@RAWMP3:07c140a729.mp3@@', kehai: '@@RAWMP3:f6310deeda.mp3@@', kaimetu: '@@RAWMP3:3d6a37c350.mp3@@', yaei: '@@RAWMP3:675a08371a.mp3@@', last: '@@RAWMP3:b536f34d4b.mp3@@' }                                                       // MP3（base64）
};
const PROLOGUE = [
    { slot: 's1', bg: 'ruins',  tint: 'rgba(0,0,0,.93)',       speaker: '', text: '――遠くで、砲声が鳴っている。', fx: 'boom' },
    { slot: 's3', bg: 'forest', tint: 'rgba(10,10,30,.5)',     speaker: '', text: 'その日も、ただの護衛の依頼のはずだった。', hero: 'run' },
    { slot: 's2', bg: 'ruins',  tint: 'rgba(120,20,0,.55)',    delay: 4, speaker: '', text: 'だが、国境を越えた先は、もう戦場だった。', fx: 'fire' },
    { slot: 's5', bg: 'ruins',  tint: 'rgba(40,0,0,.6)',       speaker: '', text: '俺たちは剣を取った。\n金のためだ。そう言い聞かせて。', fx: 'fire', hero: 'slash' },
    { slot: 's8', bg: 'ruins',  tint: 'rgba(0,0,10,.82)',      speaker: 'ジミニ', text: '……生きろ。\nお前は、自由に。', fx: 'dust' },
    { slot: 's4', bg: 'ruins',  tint: 'rgba(40,0,0,.6)',       speaker: '', text: '感情なんて贅沢だと思っていた。\nあいつの青い布を、額に巻くまでは。', fx: 'fire', bust: true },
    { slot: 's6', bg: 'town',   tint: 'rgba(90,10,10,.55)',    speaker: '', text: '赤い旗の軍勢が、大陸を飲み込もうとしていた。', hero: 'stand' },
    { slot: 's7', bg: 'town',   tint: 'rgba(0,0,0,.9)',        speaker: '', text: '', fx: 'logo' }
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

