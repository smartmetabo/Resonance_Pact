/**
 * ==========================================
 * 1. Web Audio API (効果音・川のせせらぎ・鳥の羽ばたき)
 * ==========================================
 */
const BGM_DATA = '@@RAWMP3:9263d493cb.mp3@@';

const BGM_NORMAL_DATA = '@@RAWMP3:16393f7765.mp3@@';

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.riverGain = null;
        this.isInitialized = false;
    }

    init() {
        if (this.isInitialized) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            this.bgmBus = this.ctx.createGain(); this.bgmBus.connect(this.ctx.destination);
            this.seBus = this.ctx.createGain(); this.seBus.connect(this.ctx.destination);
            this.setupRiverNoise();
            this.isInitialized = true;
            this.loadBgm(); this.loadSe();
        } catch (e) {
            console.warn("AudioContext init failed:", e);
        }
    }

    setupRiverNoise() {
        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            output[i] *= 0.04;
            b6 = white * 0.115926;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 520;
        filter.Q.value = 0.85;

        this.riverGain = this.ctx.createGain();
        this.riverGain.gain.value = 0;

        whiteNoise.connect(filter);
        filter.connect(this.riverGain);
        this.riverGain.connect(this.seBus);
        whiteNoise.start(0);
    }

    // ---- 戦闘BGM（通常戦とボス戦。末尾の無音を飛ばしてループ） ----
    loadBgm() {
        if (this.bgm) return;
        this.bgm = { boss: { data: BGM_DATA, end: 120.7 }, normal: { data: BGM_NORMAL_DATA, end: 114.3 } };
        Object.entries(ASSETS.music).forEach(([n, data]) => { if (data) this.bgm[n] = { data, end: { prologue: 60.1, prologue2: 59.7 }[n] || 1e9 }; });
        Object.entries(this.bgm).forEach(([name, track]) => {
            const decode = data => this.ctx.decodeAudioData(data, buf => {
                track.buffer = buf;
                if (this.bgmWanted === name) this.startBgm(name);
            }, err => console.warn('BGM decode failed', err));
            // 公開ページ版は別ファイル、ダウンロード版は本体に埋め込み
            if (track.data.endsWith('.mp3')) {
                fetch(track.data).then(r => r.arrayBuffer()).then(decode).catch(err => console.warn('BGM load failed', err));
                return;
            }
            const bin = atob(track.data), bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            decode(bytes.buffer);
        });
    }

    startBgm(name) {
        this.bgmWanted = name;
        const track = this.bgm && this.bgm[name];
        if (!track || !track.buffer || this.bgmSource) return;
        const src = this.ctx.createBufferSource(), gain = this.ctx.createGain();
        src.buffer = track.buffer;
        src.loop = true;
        src.loopStart = 0;
        src.loopEnd = Math.min(track.end, track.buffer.duration);
        gain.gain.value = 0.45;
        src.connect(gain); gain.connect(this.bgmBus);
        src.start();
        this.bgmSource = src; this.bgmGain = gain;
    }

    stopBgm(fade = 0.6) {
        this.bgmWanted = null;
        if (!this.bgmSource) return;
        const now = this.ctx.currentTime;
        this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
        this.bgmGain.gain.linearRampToValueAtTime(0, now + fade);
        this.bgmSource.stop(now + fade);
        this.bgmSource = null;
    }

    setRiverVolume(vol) {
        if (!this.isInitialized || !this.riverGain) return;
        this.riverGain.gain.setTargetAtTime(vol * 0.65, this.ctx.currentTime, 0.2);
    }

    playBirdFlap() {
        if (!this.isInitialized) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2400, now);
        osc.frequency.exponentialRampToValueAtTime(3600, now + 0.08);
        osc.frequency.exponentialRampToValueAtTime(2200, now + 0.16);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.seBus);
        osc.start(now);
        osc.stop(now + 0.18);
    }

    playBlip(freq = 660) {
        if (!this.isInitialized) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.setValueAtTime(freq * 1.5, now + 0.05);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.connect(gain);
        gain.connect(this.seBus);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    loadSe() {   // クラフトSE（ループ用）を読み込む
        this.se = this.se || {};
        Object.entries(CRAFT_SE).forEach(([k, uri]) => { if (this.se[k]) return; try {
            const bin = atob(uri.slice(uri.indexOf(',') + 1)), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
            this.ctx.decodeAudioData(b.buffer, buf => { this.se[k] = buf; }, e => console.warn('SE decode failed', e)); } catch (e) { console.warn(e); } });
    }
    startLoop(k) {   // 戻り値: 用意したループ音を鳴らせたか。無ければ合成音の「ベッド」だけ流す
        if (!this.isInitialized) return false;
        this.stopLoop(); const g = this.ctx.createGain(); let s, wav = false;
        if (this.se && this.se[k]) { s = this.ctx.createBufferSource(); s.buffer = this.se[k]; g.gain.value = 0.9; s.connect(g); wav = true; }
        else { s = this.ctx.createBufferSource(); s.buffer = this._noise(); const f = this.ctx.createBiquadFilter();
            if (k === 'mix') { f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0.16; } else { f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = 0.05; }
            s.connect(f); f.connect(g); }
        s.loop = true; g.connect(this.seBus); s.start(); this.loopSrc = s; this.loopGain = g; return wav;
    }
    stopLoop() { if (!this.loopSrc) return; const s = this.loopSrc, g = this.loopGain, now = this.ctx.currentTime; this.loopSrc = null; try { g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + 0.12); s.stop(now + 0.14); } catch (e) {} }
    _noise() { if (!this._nb) { const n = this.ctx.sampleRate * 0.3, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this._nb = b; } return this._nb; }
    playBubble() {   // ボコッ（低めの泡が弾ける音。ピッチと大きさを毎回ランダムに）
        if (!this.isInitialized) return; const now = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(), f = 90 + Math.random() * 190, d = 0.07 + Math.random() * 0.09, v = 0.12 + Math.random() * 0.2;
        o.type = 'sine'; o.frequency.setValueAtTime(f, now); o.frequency.exponentialRampToValueAtTime(f * (1.8 + Math.random()), now + d * 0.6);
        g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(v, now + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, now + d);
        o.connect(g); g.connect(this.seBus); o.start(now); o.stop(now + d + 0.02);
        const n = this.ctx.createBufferSource(), nf = this.ctx.createBiquadFilter(), ng = this.ctx.createGain();   // 弾ける「ぷち」
        n.buffer = this._noise(); nf.type = 'bandpass'; nf.frequency.value = 700 + Math.random() * 900; ng.gain.setValueAtTime(v * 0.35, now + d * 0.5); ng.gain.exponentialRampToValueAtTime(0.0005, now + d * 0.5 + 0.03);
        n.connect(nf); nf.connect(ng); ng.connect(this.seBus); n.start(now + d * 0.5); n.stop(now + d * 0.5 + 0.05);
    }
    playSizzle() {   // ジュワー
        if (!this.isInitialized) return; const now = this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
        s.buffer = this._noise(); f.type = 'highpass'; f.frequency.value = 2500 + Math.random() * 2500;
        g.gain.setValueAtTime(0.07, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.09 + Math.random() * 0.08);
        s.connect(f); f.connect(g); g.connect(this.seBus); s.start(now); s.stop(now + 0.2);
    }
    playHit() {
        if (!this.isInitialized) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.18);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.seBus);
        osc.start(now);
        osc.stop(now + 0.18);
    }
}

const sound = new SoundEngine();
// 画面を閉じたり別アプリに移ったら音を止める
document.addEventListener('visibilitychange', () => {
    if (!sound.ctx) return;
    if (document.hidden) sound.ctx.suspend(); else sound.ctx.resume();
});

/**
 * ==========================================
 * 2. ゲーム状態管理
 * ==========================================
 */
