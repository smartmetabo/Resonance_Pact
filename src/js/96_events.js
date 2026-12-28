// ==========================================
// 9. イベント進行（序章）
// ==========================================
// 台詞・演出・戦闘を「手順の配列」で書く。素材は後から差し替えるだけ。
const flags = {};
let evActive = false, dialogNext = null, battleDone = null;
const DEV = { fast: false };   // 管理用：イベント早送り
const questEl = document.getElementById('hud-quest');
const EVBG = { cur: null };
function setEvBg(name, a, rgb) {
    const el = document.getElementById('ev-bg'); if (!el) return;
    EVBG.cur = name ? { n: name, a, rgb } : null;
    if (name && name.startsWith('road_')) { el.style.opacity = 0; roadShow(name.slice(5)); return; }
    roadHide();
    if (!name) { el.style.opacity = 0; return; }
    const t = 'rgba(' + (rgb || '0,0,24') + ',' + (a || 0) + ')';
    el.style.backgroundImage = 'linear-gradient(' + t + ',' + t + '), url(' + BG[name].src + ')'; el.style.opacity = 1;
}
const evFade = document.getElementById('ev-fade'), evCard = document.getElementById('ev-card');
const E = 'ジミニ', H = 'クロド';

function setGoal(t) { flags.goal = t || ''; questEl.textContent = t ? '目的：' + t : ''; }

function shake(ms) {
    const el = document.getElementById('app-container'), t0 = performance.now();
    const id = setInterval(() => {
        if (performance.now() - t0 >= ms) { el.style.transform = ''; clearInterval(id); return; }
        el.style.transform = `translate(${(Math.random() - 0.5) * 10}px, ${(Math.random() - 0.5) * 10}px)`;
    }, 40);
}

// 手順の種類： { say, t, f }（台詞）／{ fn }／{ wait }／{ fade:'out'|'in'|'cut', ms }／{ card, ms }／{ shake }／{ battle }
function devSkipBattle() { if (B && !B.over) { B.foes.forEach(o => { o.hp = 0; }); endBattle(); } }
const devBtn = document.getElementById('dev-skip');
devBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (gameState.mode === 'BATTLE') devSkipBattle();
    else if (evActive) { DEV.fast = !DEV.fast; if (DEV.fast && gameState.mode === 'DIALOG') closeDialog(); }
});
devBtn.addEventListener('touchstart', e => e.stopPropagation());
devBtn.addEventListener('touchend', e => { e.stopPropagation(); e.preventDefault(); devBtn.click(); });
setInterval(() => {
    const inB = gameState.mode === 'BATTLE';
    devBtn.style.display = (inB || evActive) ? 'block' : 'none';
    devBtn.style.top = inB ? 'calc(8px + env(safe-area-inset-top,0px))' : 'calc(6px + env(safe-area-inset-top,0px))';
    devBtn.textContent = inB ? '⏩ 戦闘スキップ' : (DEV.fast ? '■ 早送り停止' : '⏩ イベント早送り');
}, 150);

