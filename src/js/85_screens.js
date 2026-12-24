// ---- 画面の切り替え ----
function show(screen) {
    FR.screen = screen; FR.t = 0;
    ['tap', 'title', 'confirm', 'settings', 'movie', 'story', 'chap'].forEach(n => $('fr-' + n).hidden = n !== screen);
    $('fr-logo').hidden = !(screen === 'tap' || screen === 'title');
    if (screen === 'title') {
        const s = store.get(SAVE_KEY);
        $('btn-continue').disabled = !s;
        $('save-info').textContent = s ? `セーブ：HP ${s.hp} ／ ${s.gold}ゴート` : 'セーブデータなし';
    }
    if (screen === 'settings') renderSettings();
    if (screen === 'chap') renderChapSelect();
}
// 調整用: 指定の章から開始。前章までの成長・装備・フラグをそれらしく整える(セーブは書き換えない)
let JUMP = false;
function chapterState(n) {
    const lv = Math.min(30, 1 + (n - 1) * 2), P = { lv, exp: 0, sp: 0, st: Object.assign({}, BASE_ST), eq: { weapon: 'w0', armor: 'a0', acc: null }, inv: ['w0', 'a0'] };
    const pts = 5 * (lv - 1), W = { STR: .35, VIT: .25, DEX: .1, AGI: .1, INT: .1, LUK: .05, MND: .05 }; let used = 0;
    for (const k in W) { const v = Math.floor(pts * W[k]); P.st[k] += v; used += v; }
    P.st.STR += pts - used;
    for (let c = 2; c < n; c++) (CH_GRANT[c] || []).forEach(id => { P.inv.push(id); P.eq[EQUIP_DB[id].slot] = id; });
    const fl = { ch: n, pl: P, herbs: 3, ethers: 2, mp: 99, mats: { scrap: 6, jelly: 4, bone: 4, crystal: 3, leaf: 9, dew: 6 } };
    if (n >= 5) { fl.bandana = 1; fl.done = 1; }
    if (n >= 6) fl.bandanaOn = 1;
    if (n >= 8) fl.pact1 = 1;
    return { hp: 9999, gold: 150 * (n - 1), gx: 5.5, gy: 6.5, flags: fl };
}
function renderChapSelect() {
    const box = $('fr-chap'); box.innerHTML = '<p>はじめたい章を選んでね。<br><small>※調整用。この状態ではセーブされません。</small></p>';
    Object.keys(CHAPTERS).map(Number).sort((a, b) => a - b).forEach(n => {
        const b = document.createElement('button'); b.textContent = (n === 10 ? '終章' : '第' + n + '章') + '　' + (CHAPTERS[n].title || '').replace(/^.*?　/, ''); b.onclick = () => { sound.init(); sound.playBlip(720); JUMP = true; enterField(chapterState(n)); }; box.appendChild(b);
    });
    const back = document.createElement('button'); back.textContent = 'もどる'; back.onclick = () => { sound.playBlip(520); show('title'); }; box.appendChild(back);
}

function openFront(screen) {
    gameState.mode = 'TITLE';
    gameState.input.active = false;
    gameState.input.moveX = gameState.input.moveY = 0;
    joystickBase.style.display = 'none';
    sound.setRiverVolume(0);
    frontEl.hidden = false;
    frontEl.style.opacity = 1;
    show(screen);
    if (!FR.running) { FR.running = true; FR.last = performance.now(); requestAnimationFrame(frontLoop); }
}

function enterField(data) {
    const p = gameState.player;
    Object.assign(p, { hp: 50, gold: 0, gx: 5.5, gy: 6.5, stepDistance: 0 }, data && { hp: data.hp, gold: data.gold, gx: data.gx, gy: data.gy });
    chest.opened = !!(data && data.chest);
    startStory(data);
    faceH = faceV = 1;
    $('hud-hp').textContent = p.hp;
    $('hud-gold').textContent = p.gold;
    stopTheme();
    frontEl.style.opacity = 0;
    setTimeout(() => {
        frontEl.hidden = true;
        FR.running = false;
        if (!evActive) gameState.mode = 'FIELD';
        saveGame();
    }, 600);
    FR.screen = 'leaving';
}

function startPrologue() {
    playTheme('prologue');
    const vid = $('fr-video');
    if (!ASSETS.video.opening) return goStory();
    // 冒頭にオープニング動画。終わる・失敗する・スキップで絵のシーンへ
    show('movie');
    if (!vid.src) vid.src = ASSETS.video.opening;
    vid.currentTime = 0;
    const p = vid.play();
    if (p) p.catch(goStory);
}
function goStory() {
    if (FR.screen === 'story') return;
    $('fr-video').pause();
    show('story');
    setScene(0);
}
$('fr-video').addEventListener('ended', goStory);
$('fr-video').addEventListener('error', goStory);

function setScene(i) {
    if (i >= PROLOGUE.length) return enterField(null);
    FR.i = i; FR.t = 0; FR.shown = 0; FR.wait = 0;
    const s = PROLOGUE[i];
    $('story-box').hidden = !s.text || !!s.delay;
    $('story-speaker').textContent = s.speaker;
    $('story-text').textContent = '';
    if (s.fx === 'boom') boom();
    if (s.slot === 's2') boom();
    $('fr-logo').hidden = s.fx !== 'logo';
}

function advance() {
    if (FR.screen !== 'story') return;
    const text = PROLOGUE[FR.i].text, delay = PROLOGUE[FR.i].delay || 0;
    if (FR.t < delay) { FR.t = delay; return; }   // 絵だけの間は、タップで文章へ
    if (FR.shown < text.length) { FR.shown = text.length; $('story-text').textContent = text; }
    else setScene(FR.i + 1);
}

