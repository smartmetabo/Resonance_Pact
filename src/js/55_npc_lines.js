// ---- NPCのセリフ（src/npc_lines.json が元データ。docs/npc_dialogue.md は tools/npc_md.py で自動生成）----
const NPC_LINES = @@JSON:npc_lines.json@@;
function npcSay(id, key) {
    const n = NPC_LINES[id]; if (!n) return;
    const t = n.lines[key || 'default'] ?? n.lines.default;
    showDialog(n.name || id, t, n.face || undefined);
}

// 384px の顔グラは縮小表示なので、なめらかに縮める（pixelated だとドットが欠ける）
document.addEventListener('load', e => { const i = e.target; if (i.tagName === 'IMG' && i.naturalWidth === 384) i.style.imageRendering = 'auto'; else if (i.id === 'dialog-face') i.style.imageRendering = 'pixelated'; }, true);
function showDialog(speaker, text, face) {
    gameState.mode = 'DIALOG';
    if (face && typeof flags !== 'undefined' && !flags.done && FACES['nb_' + face]) face = 'nb_' + face;
    dialogFace.hidden = !(face && FACES[face]);
    if (!dialogFace.hidden) dialogFace.src = FACES[face];
    if (DEV.fast && evActive) setTimeout(() => { if (gameState.mode === 'DIALOG') closeDialog(); }, 140);
    dialogSpeaker.textContent = speaker;
    dialogBox.classList.remove('hidden');
    dlgPages(text);
    sound.playBlip(580);
}
// 長い会話は枠に収まる分ずつ分割し、タップで続きを表示する
const DLG = { pages: [], i: 0 };
function dlgFits() { return dialogBox.scrollHeight <= dialogBox.clientHeight + 1; }
function dlgShow() {
    dialogText.textContent = DLG.pages[DLG.i];
    const last = DLG.i >= DLG.pages.length - 1, h = document.getElementById('dialog-hint');
    if (h) h.textContent = last ? '▼ 下画面タップで閉じる' : '▼ 続きをタップ (' + (DLG.i + 1) + '/' + DLG.pages.length + ')';
}
function dlgPages(text) {
    DLG.i = 0; DLG.pages = [text]; dialogText.textContent = text;
    const h = document.getElementById('dialog-hint'); if (h) h.textContent = '▼ 続きをタップ (1/9)';
    if (!dlgFits()) {
        const pages = []; let rest = text, guard = 0;
        while (rest && guard++ < 30) {
            dialogText.textContent = rest;
            if (dlgFits()) { pages.push(rest); break; }
            let lo = 1, hi = rest.length;
            while (lo < hi) { const mid = (lo + hi + 1) >> 1; dialogText.textContent = rest.slice(0, mid); if (dlgFits()) lo = mid; else hi = mid - 1; }
            let cut = lo; const seg = rest.slice(0, lo), m = Math.max(seg.lastIndexOf('。'), seg.lastIndexOf('！'), seg.lastIndexOf('？'), seg.lastIndexOf('…'));
            if (m > lo * 0.5) cut = m + 1;
            pages.push(rest.slice(0, cut)); rest = rest.slice(cut);
        }
        DLG.pages = pages.length ? pages : [text];
    }
    dlgShow();
}
function dlgNext() { if (DLG.i < DLG.pages.length - 1) { DLG.i++; dlgShow(); sound.playBlip(500); return true; } return false; }

function closeDialog() {
    dialogBox.classList.add('hidden');
    sound.playBlip(440);
    if (dialogNext) { const n = dialogNext; dialogNext = null; gameState.mode = 'EVENT'; n(); return; }
    gameState.mode = 'FIELD';
}

function getNearbyInteractable() {
    for (const obj of interactables) {
        const d = Math.hypot(gameState.player.gx - obj.gx, gameState.player.gy - obj.gy);
        if (d < (PICMAP ? (obj.reach || 105) : 1.35)) return obj;
    }
    return null;
}

const NARR = { on: false, timer: null, full: '', i: 0, typing: false };
function narrDraw(n) { const e = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); evCard.innerHTML = e(NARR.full.slice(0, n)) + '<span style="visibility:hidden">' + e(NARR.full.slice(n)) + '</span>'; }
function narrFinish() { clearInterval(NARR.timer); NARR.typing = false; narrDraw(NARR.full.length); NARR.doneAt = performance.now(); }
function showNarration(text) {
    gameState.mode = 'DIALOG';
    dialogBox.classList.add('hidden');
    if (!NARR.on) { NARR.on = true; evFade.style.transition = 'opacity .25s'; evFade.style.opacity = 1; }
    NARR.full = text; NARR.i = 0; NARR.typing = true; NARR.t0 = performance.now(); NARR.doneAt = 1e15; evCard.classList.add('narr'); narrDraw(0); evCard.style.opacity = 1;
    clearInterval(NARR.timer);
    if (DEV.fast) { narrFinish(); setTimeout(() => { if (gameState.mode === 'DIALOG') closeDialog(); }, 140); return; }
    NARR.timer = setInterval(() => { NARR.i++; narrDraw(NARR.i); if (NARR.i % 2) sound.playBlip(420); if (NARR.i >= NARR.full.length) narrFinish(); }, 75);
}
function narrEnd() { evCard.classList.remove('narr'); if (!NARR.on) return; NARR.on = false; clearInterval(NARR.timer); NARR.typing = false; evCard.textContent = ''; evCard.style.opacity = 0; evFade.style.transition = 'opacity .4s'; evFade.style.opacity = 0; }

function handleActionTap() {
    if (NARR.on && gameState.mode === 'DIALOG') {
        const now = performance.now();
        if (NARR.typing) { if (now - NARR.t0 > 400) narrFinish(); return; }   // 誤タップで一瞬で全文が出ないように
        if (now - NARR.doneAt < 350) return;
    }
    if (gameState.mode === 'DIALOG') {
        if (dlgNext()) return;
        closeDialog();
        return;
    }
    if (gameState.mode === 'FIELD') {
        const target = getNearbyInteractable();
        if (target) {
            if (target.type === 'NPC') {
                if (target.talk) target.talk(); else showDialog(target.name, target.message);
            } else if (target.type === 'GATE') {
                warp(target.to, target.tx, target.ty);
            } else if (target.type === 'CHEST') {
                if (!target.opened && target.loot) {
                    target.opened = true; if (target.key) { flags.chests = flags.chests || {}; flags.chests[target.key] = 1; }
                    sound.playBlip(900); showDialog('クロド', target.loot(), 'smile');
                } else if (!target.opened) {
                    target.opened = true;
                    gameState.player.gold += 100;
                    document.getElementById('hud-gold').textContent = gameState.player.gold;
                    showDialog('クロド', '宝箱か。……100ゴート。悪くない。', 'smile');
                } else {
                    showDialog('クロド', '空っぽだ。もう何も残っちゃいない。', 'sad');
                }
            }
        }
    }
}

