// ---- 描画 ----
function drawCover(img, W, H, zoom, pan) {
    if (!img || !img.complete || !img.width) return;
    const s = Math.max(W / img.width, H / img.height) * zoom;
    const x = -(img.width * s - W) * pan;
    fctx.imageSmoothingEnabled = true;
    fctx.drawImage(img, x, (H - img.height * s) / 2, img.width * s, img.height * s);
}

function frontLoop(now) {
    if (!FR.running) return;
    requestAnimationFrame(frontLoop);
    const dt = Math.min((now - FR.last) / 1000, 0.1);
    FR.last = now; FR.t += dt;
    const W = frontEl.clientWidth, H = frontEl.clientHeight, dpr = window.devicePixelRatio || 1;
    if (fCanvas.width !== Math.round(W * dpr) || fCanvas.height !== Math.round(H * dpr)) { fCanvas.width = Math.round(W * dpr); fCanvas.height = Math.round(H * dpr); }
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.fillStyle = '#05060a'; fctx.fillRect(0, 0, W, H);
    if (FR.screen === 'leaving') return;

    const story = FR.screen === 'story' ? PROLOGUE[FR.i] : null;
    const bust = story && story.bust ? slotImg[story.slot] : null;   // 顔アップは背景の上に重ねる
    const custom = story ? (story.bust ? null : slotImg[story.slot]) : slotImg.title;
    const pan = 0.5 + Math.sin(now / 9000) * 0.18;
    drawCover(custom || BG[story ? story.bg : 'ruins'], W, H, 1 + Math.min(0.12, FR.t * 0.012), story ? Math.min(0.7, 0.35 + FR.t * 0.03) : pan);

    if (story) { if (!custom || !story.text) { fctx.fillStyle = story.tint; fctx.fillRect(0, 0, W, H); } }
    else {
        const g = fctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(4,6,14,.75)'); g.addColorStop(0.45, 'rgba(4,6,14,.25)'); g.addColorStop(1, 'rgba(4,6,14,.92)');
        fctx.fillStyle = g; fctx.fillRect(0, 0, W, H);
    }

    const fx = story ? story.fx : 'dust';
    if (fx === 'fire' || fx === 'dust') {
        const n = fx === 'fire' ? 90 : 35;
        for (let i = 0; i < n; i++) {
            const k = (now / (3000 + (i % 7) * 600) + i * 0.137) % 1;
            const x = (i * 83 + Math.sin(now / 700 + i) * 14) % W, z = 1.5 + (i % 3);
            fctx.fillStyle = fx === 'fire' ? `rgba(255,${90 + (i * 29) % 130},40,${1 - k})` : `rgba(255,230,170,${0.6 * (1 - k)})`;
            fctx.fillRect(x, H * (1.02 - k), z, z);
        }
    }
    if (fx === 'light') {
        fctx.fillStyle = 'rgba(255,250,220,.16)';
        for (let i = 0; i < 4; i++) {
            const x = W * (0.15 + i * 0.25) + Math.sin(now / 1800 + i) * 20;
            fctx.beginPath(); fctx.moveTo(x, 0); fctx.lineTo(x + 34, 0); fctx.lineTo(x - 70, H); fctx.lineTo(x - 150, H); fctx.fill();
        }
    }
    if ((fx === 'boom' && FR.t < 0.5) || (fx === 'fire' && FR.t < 0.25)) {
        fctx.fillStyle = `rgba(255,240,220,${Math.random() * 0.6})`; fctx.fillRect(0, 0, W, H);
    }

    if (bust && bust.complete && bust.width) {
        const size = W * 1.5;
        fctx.imageSmoothingEnabled = true;
        fctx.globalAlpha = Math.min(1, FR.t / 0.8);
        fctx.drawImage(bust, W / 2 - size * 0.47 + Math.max(0, 1 - FR.t) * 30, H - size, size, size);
        fctx.globalAlpha = 1;
    }
    if (story && story.hero && !custom) {
        fctx.imageSmoothingEnabled = false;
        const y = H * 0.66;
        if (story.hero === 'stand') drawHero(fctx, 'skill0', W / 2, y, false, 1.5);
        if (story.hero === 'run') drawHero(fctx, 'run' + Math.floor(FR.t * 11) % 4, -60 + (FR.t * 130) % (W + 120), y, false, 1.3);
        if (story.hero === 'slash') drawHero(fctx, 'atk' + [0, 1, 2, 3, 3, 3][Math.floor(FR.t * 6) % 6], W / 2, y, false, 1.5);
    }

    if (story) {
        if (story.delay && FR.t < story.delay) {
            // まず絵だけを見せる
        } else if (story.text && FR.shown < story.text.length) {
            $('story-box').hidden = false;
            FR.wait += dt * 1000;
            while (FR.wait > SPEEDS[config.speed] && FR.shown < story.text.length) { FR.wait -= SPEEDS[config.speed]; FR.shown++; }
            $('story-text').textContent = story.text.slice(0, FR.shown);
            FR.done = FR.t;
        } else {
            // 読み終える時間を置いて自動で次へ
            const hold = story.text ? (FR.done || 0) + 4.5 + story.text.length * 0.08 : 6;
            if (story.text) $('story-box').hidden = false;
            if (FR.t > hold) { FR.done = 0; setScene(FR.i + 1); }
        }
    }
}

function renderSettings() {
    $('set-bgm').textContent = 'BGM 音量：' + VOL_NAME[config.bgm];
    $('set-se').textContent = '効果音：' + VOL_NAME[config.se];
    $('set-speed').textContent = '文字の速さ：' + SPEED_NAME[config.speed];
    $('set-lefty').textContent = '戦闘の操作：' + (config.lefty ? '左手' : '右手');
    $('set-delete').textContent = 'セーブデータを削除';
    $('set-delete').disabled = !store.get(SAVE_KEY);
    FR.armed = false;
}

const tapOn = (id, fn) => $(id).addEventListener('click', e => { e.stopPropagation(); sound.init(); fn(); });
tapOn('fr-tap', () => { applyConfig(); playTheme('title'); sound.playBlip(660); show('title'); });
tapOn('btn-new', () => { JUMP = false; sound.playBlip(720); store.get(SAVE_KEY) ? show('confirm') : startPrologue(); });
tapOn('btn-new-yes', () => { sound.playBlip(720); startPrologue(); });
tapOn('btn-new-no', () => show('title'));
tapOn('btn-continue', () => { JUMP = false; const s = store.get(SAVE_KEY); if (s) { sound.playBlip(880); enterField(s); } });
tapOn('btn-settings', () => { sound.playBlip(520); show('settings'); });
tapOn('btn-chap', () => { sound.playBlip(520); show('chap'); });
