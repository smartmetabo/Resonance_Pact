// ---- シネマ演出（影絵）: ジミニに矢が刺さる / 顔アップ ----
function cine(kind, done) {
    const host = evFade.parentElement, cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:29;pointer-events:none;image-rendering:pixelated';
    host.appendChild(cv); const dpr = Math.min(2, window.devicePixelRatio || 1), W = host.clientWidth, H = host.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const sp = DEV.fast ? 8 : 1, T0 = performance.now(), ease = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
    const finish = () => { cv.remove(); done(); };
    const fadeOut = (t, t0, dur) => { const a = cl((t - t0) / dur); if (a > 0) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, W, H); } return a >= 1; };
    // 影絵用: スプライトを黒一色にして描く
    const sil = document.createElement('canvas'); sil.width = 130; sil.height = 130; const sg = sil.getContext('2d');
    function silhouette(fi) {
        sg.clearRect(0, 0, 130, 130); const S = SPR.jimini, a = S.anims.idle_se, f = a[((fi % a.length) + a.length) % a.length];
        sg.imageSmoothingEnabled = false; sg.drawImage(S.img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
        sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#000'; sg.fillRect(0, 0, 130, 130); sg.globalCompositeOperation = 'source-over';
        return f;
    }
    if (kind === 'arrow') {
        const sc = Math.min(W * 0.62 / 65, H * 0.5 / 120), jx = W * 0.46, gy = H * 0.74, TH = 1.15 / sp, TS = 1.0 * 1;   // 矢が着弾する時刻
        let hitAt = -1, slow = 1, clk = 0, last = performance.now();
        const loop = now => {
            const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)) * sp; last = now; clk += dt * (hitAt >= 0 && clk - hitAt < 0.4 ? 0.3 : 1);
            const t = clk;
            // 背景: 薄灰の周辺→中心白。着弾後に白光が広がる
            const glow = hitAt >= 0 ? ease(cl((t - hitAt) / 1.0)) : 0, cx = jx, cy = gy - 60 * sc * 0.5;
            const gr = g.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * (0.55 + 0.7 * glow));
            const e = Math.round(222 + 33 * glow); gr.addColorStop(0, '#fff'); gr.addColorStop(1, `rgb(${e},${e},${Math.min(255, e + 8)})`);
            g.fillStyle = gr; g.fillRect(0, 0, W, H);
            // ジミニ（左向き）
            const f = silhouette(Math.floor(t * 2.5)), dh = f.h * sc, dw = f.w * sc;
            const st = hitAt >= 0 ? ease(cl((t - hitAt) / 0.5)) : 0;       // よろめき
            g.save(); g.translate(jx - st * 14, gy); g.rotate(-st * 0.10); g.imageSmoothingEnabled = false;
            g.drawImage(sil, 0, 0, f.w, f.h, -f.ax * sc, -f.ay * sc, dw, dh);
            // 矢
            const hy = -dh * 0.5, tip = dw * 0.14;
            const arrow = (x, y) => { g.strokeStyle = '#000'; g.fillStyle = '#000'; g.lineWidth = Math.max(3, sc * 0.9); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 120 * sc / 3, y); g.stroke();
                g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y - 7); g.lineTo(x + 9, y + 7); g.fill();
                g.beginPath(); g.moveTo(x + 120 * sc / 3, y); g.lineTo(x + 120 * sc / 3 + 12, y - 9); g.lineTo(x + 120 * sc / 3 + 4, y); g.lineTo(x + 120 * sc / 3 + 12, y + 9); g.fill(); };
            if (hitAt >= 0) arrow(tip, hy);                                     // 刺さった矢（背中側＝右）
            g.restore();
            if (hitAt < 0) {
                const k = cl((t - 0.7) / (TH - 0.7)), ax = (W + 80) + (jx + tip - (W + 80)) * ease(k) * 0 + ((jx + tip) - (W + 80)) * k;
                if (t > 0.7) { g.save(); g.translate(0, gy); arrow(ax, hy); g.restore(); }
                if (k >= 1) { hitAt = t; sound.playHit(); }
            }
            let end = false;
            if (hitAt >= 0) end = fadeOut(t, hitAt + 1.9, 0.7);
            if (end) return finish();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    } else {
        const img = new Image(); img.src = FACES.jimini_sad;
        const loop = now => {
            const t = Math.max(0, (now - T0) / 1000) * sp;
            g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
            const z = 1 + 0.12 * cl(t / 4), w = Math.min(W * 0.92, H * 0.5) * z, a = ease(cl(t / 0.9));
            if (img.complete && img.naturalWidth) {
                g.save(); g.globalAlpha = a; g.imageSmoothingEnabled = false; g.drawImage(img, W / 2 - w / 2, H * 0.46 - w / 2, w, w); g.restore();
            }
            const gl = g.createRadialGradient(W / 2, H * 0.46, w * 0.25, W / 2, H * 0.46, w * 0.95); gl.addColorStop(0, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,1)');
            g.fillStyle = gl; g.fillRect(0, 0, W, H);
            if (fadeOut(t, 2.8, 0.8)) return finish();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }
}
// 野営地: 画面の外から歩いてくる（カメラは焚き火の近くに固定）
let EVCAM = null;
function placeAt(x, y) { if (CUR !== 'camp') return; Object.assign(gameState.player, { gx: x, gy: y }); EVCAM = { gx: 1040, gy: 640 }; }
function walkIn(w, ms, done) {
    if (CUR !== 'camp') return done();
    const [x0, y0] = w.from, [x1, y1] = w.to, T0 = performance.now(), dur = DEV.fast ? 30 : ms, p = gameState.player, inp = gameState.input;
    placeAt(x0, y0);
    const step = () => {
        const k = Math.min(1, (performance.now() - T0) / dur);
        p.gx = x0 + (x1 - x0) * k; p.gy = y0 + (y1 - y0) * k;
        faceH = Math.sign(x1 - x0) || 1; faceV = 1; inp.moveX = k < 1 ? 0.5 * faceH : 0; inp.moveY = 0;
        if (k < 1) return requestAnimationFrame(step);
        EVCAM = null; done();
    };
    step();
}
function runSteps(steps, done) {
    const q = steps.slice();
    ROAD.kind = null;   // 隊列の位置はイベントごとに最初から
    evActive = true;
    const next = () => {
        const s = q.shift();
        if (!s) { narrEnd(); setEvBg(''); evActive = false; DEV.fast = false; gameState.mode = 'FIELD'; if (done) done(); return; }
        if (s.sub !== undefined) { narrEnd(); dialogNext = next; showDialog('', s.sub); return; }   // 背景を映したままの地の文
        if (s.say === '') { dialogNext = next; showNarration(s.t); return; }
        if (s.say !== undefined) { narrEnd(); dialogNext = next; showDialog(s.say, s.t, s.f); return; }
        gameState.mode = 'EVENT';
        if (s.cine) { cine(s.cine, next); }
        else if (s.walk) walkIn(s.walk, s.ms || 3000, next);
        else if (s.fn) { s.fn(); next(); }
        else if (s.wait) setTimeout(next, DEV.fast ? 20 : s.wait);
        else if (s.fade) {
            NARR.on = false; clearInterval(NARR.timer); evCard.classList.remove('narr'); if (s.fade === 'in') evCard.textContent = '';
            const ms = DEV.fast ? 30 : (s.ms || 800);
            evFade.style.transition = s.fade === 'cut' ? 'none' : `opacity ${ms}ms`;
            evFade.style.opacity = s.fade === 'in' ? 0 : 1;
            setTimeout(next, s.fade === 'cut' ? 30 : ms);
        }
        else if (s.card !== undefined) { NARR.on = false; clearInterval(NARR.timer); evCard.classList.remove('narr'); evCard.textContent = s.card; evCard.style.opacity = s.card ? 1 : 0; setTimeout(next, DEV.fast ? 60 : (s.ms || 2500)); }
        else if (s.shake) { shake(s.shake); boom(); setTimeout(next, DEV.fast ? 30 : s.shake); }
        else if (s.battle) { narrEnd(); const keepBg = EVBG.cur; setEvBg(''); battleDone = () => { if (keepBg) setEvBg(keepBg.n, keepBg.a, keepBg.rgb); next(); }; startBattle(s.battle); if (DEV.fast) setTimeout(devSkipBattle, 150); }
        else next();
    };
    next();
}


