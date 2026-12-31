// ---- 地面は最初に1枚の絵として描いておく（ちらつき防止） ----
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
let MAP_LEFT = -MAP_SIZE * 32 - 8; const MAP_TOP = -96;
let mapImage = null;
const waterDots = [];

function buildMapImage() {
    const c = document.createElement('canvas');
    c.width = MAP_SIZE * 64 + 16;
    c.height = MAP_SIZE * 32 + 112;
    const g = c.getContext('2d');
    const dot = (x, y, col) => { g.fillStyle = col; g.fillRect(x - MAP_LEFT, y - MAP_TOP, 1, 1); };
    const rgb = (r, gr, b, k = 0) => `rgb(${r + k | 0},${gr + k | 0},${b + k | 0})`;

    for (const row of mapGrid) for (const t of row) {
        const p = gridToScreen(t.x, t.y, t.h);
        const depth = t.h * ELEV_H;
        // 側面：積み石
        for (let i = -32; i < 32; i++) {
            const edge = 16 - Math.floor((Math.abs(i + 0.5) + 1) / 2);
            const light = i < 0 ? -22 : 4;
            for (let d = 0; d <= depth; d++) {
                const x = p.x + i, y = p.y + edge + d;
                const course = Math.floor((d + t.h * 3) / 8), inY = (d + t.h * 3) % 8;
                const bx = i + 40 + (course % 2) * 6, block = Math.floor(bx / 12), inX = bx % 12;
                const k = light + hash(block + t.x * 9 + t.y * 5, course) * 34 - 17 + hash(x, y) * 14 - 7 - d * 0.35;
                let col = rgb(142, 122, 86, k);
                if (inY === 0 || inX === 0) col = rgb(54, 46, 34, light * 0.4);
                else if (inY === 1 || inX === 1) col = rgb(176, 156, 112, k);
                if (t.type !== 'water' && d < 3 + hash(i, t.x + t.y) * 5 && t.type === 'grass') col = rgb(66, 92, 38, k * 0.6);
                if (t.type === 'water') col = rgb(24, 66, 96, k * 0.4);
                dot(x, y, col);
            }
        }
        // 上面
        for (let j = -16; j < 16; j++) {
            const w = Math.floor((16 - Math.abs(j + 0.5)) * 2) + 1;
            for (let i = -w; i < w; i++) {
                const x = p.x + i, y = p.y + j;
                const u = (i + 0.5) / 64 + (j + 0.5) / 32 + 0.5, v = (j + 0.5) / 32 - (i + 0.5) / 64 + 0.5;
                const noise = hash(x, y), patch = hash(Math.floor(x / 5), Math.floor(y / 3));
                let col;
                if (t.type === 'grass') {
                    const k = patch * 26 - 13 + noise * 22 - 11 + (t.h - 2) * 6;
                    col = rgb(86, 112, 46, k);
                    if (hash(x, Math.floor(y / 2)) > 0.93) col = rgb(150, 166, 74, k);
                    if (hash(x, Math.floor(y / 2) + 9) > 0.93) col = rgb(48, 72, 30, k);
                    if (hash(Math.floor(x / 9), Math.floor(y / 5)) > 0.9 && noise > 0.45) col = rgb(150, 130, 76, k);
                } else if (t.type === 'stone') {
                    const gu = u * 3.2 + t.x * 3.2, gv = v * 3.2 + t.y * 3.2;
                    let d1 = 9, d2 = 9, id = 0, dy = 0;
                    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
                        const cu = Math.floor(gu) + a, cv = Math.floor(gv) + b;
                        const du = cu + 0.2 + hash(cu, cv) * 0.6 - gu, dv = cv + 0.2 + hash(cv, cu + 7) * 0.6 - gv;
                        const dist = Math.hypot(du, dv);
                        if (dist < d1) { d2 = d1; d1 = dist; id = hash(cu + 3, cv + 5); dy = du + dv; }
                        else if (dist < d2) d2 = dist;
                    }
                    const k = id * 46 - 23 + noise * 14 - 7 + dy * 34;
                    col = d2 - d1 < 0.13 ? (noise > 0.8 ? '#5d6b38' : '#5a5140') : rgb(156, 145, 116, k);
                } else {
                    const k = patch * 16 - 8 + noise * 8 - 4;
                    col = rgb(34, 100, 138, k);
                    if (noise > 0.985) waterDots.push({ x, y, s: hash(y, x) * 6.28 });
                }
                // ふちの光と影
                if (t.type !== 'water') {
                    if (j >= 0 && (i <= -w + 1 || i >= w - 2)) col = 'rgb(52,54,30)';
                }
                dot(x, y, col);
            }
        }
    }
    return c;
}

function drawGround(time) {
    if (!mapImage) mapImage = buildMapImage();
    ctx.drawImage(mapImage, MAP_LEFT, MAP_TOP);
    for (const d of waterDots) {
        const a = Math.sin(time * 0.0016 + d.s);
        if (a > 0) { ctx.fillStyle = `rgba(200,236,255,${a * 0.6})`; ctx.fillRect(d.x, d.y, 5, 1); }
    }
}

/**
 * ==========================================
 * 4. 下部1/4 バーチャル操作パッド＆タップ判定
 * ==========================================
 */
const controlPad = document.getElementById('control-pad');
const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');
const maxRadius = 38;

function handleTouchStart(clientX, clientY) {
    sound.init();
    const rect = controlPad.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    gameState.input.active = true;
    gameState.input.startX = x;
    gameState.input.startY = y;
    gameState.input.moveX = 0;
    gameState.input.moveY = 0;
    gameState.input.touchStartTime = performance.now();

    joystickBase.style.left = `${x}px`;
    joystickBase.style.top = `${y}px`;
    joystickBase.style.display = 'block';
    joystickKnob.style.transform = `translate(-50%, -50%)`;
    clearHold(); padMoved = false;
    const canHold = () => gameState.input.active && !padMoved && gameState.mode === 'FIELD' && !evActive && !warping;
    const WAIT = 150;   // 普通のタップではゲージを出さない
    gaugeTimer = setTimeout(() => { if (!canHold()) return; holdMenu.classList.remove('ready'); holdMenu.innerHTML = 'メニュー<i><u style="animation-duration:' + (HOLD_MS - WAIT) + 'ms"></u></i>'; holdMenu.style.display = 'block'; }, WAIT);
    padTimer = setTimeout(() => { if (canHold()) { padArmed = true; holdMenu.classList.add('ready'); holdMenu.textContent = '指を離すと メニュー'; holdMenu.style.display = 'block'; sound.playBlip(880); } }, HOLD_MS);
}
// 動かさずに押し続ける → ゲージが満ちる → 指を離すとメニュー（ずらすと取消）
let gaugeTimer = 0, padTimer = 0, padArmed = false, padMoved = false;
const holdMenu = document.getElementById('hold-menu');
function clearHold() { clearTimeout(gaugeTimer); clearTimeout(padTimer); padArmed = false; holdMenu.style.display = 'none'; }

function handleTouchMove(clientX, clientY) {
    if (!gameState.input.active) return;
    const rect = controlPad.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    let dx = x - gameState.input.startX;
    let dy = y - gameState.input.startY;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius * 0.25) { padMoved = true; clearHold(); }

    if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
    }

    joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    gameState.input.moveX = dx / maxRadius;
    gameState.input.moveY = dy / maxRadius;
}

function handleTouchEnd(cancel) {
    if (!gameState.input.active) return;
    const elapsed = performance.now() - gameState.input.touchStartTime;
    const dragDist = Math.hypot(gameState.input.moveX, gameState.input.moveY);

    gameState.input.active = false;
    gameState.input.moveX = 0;
    gameState.input.moveY = 0;
    joystickBase.style.display = 'none';
    const open = padArmed && !cancel; clearHold();
    if (open) return openMenu();

    if (elapsed < 260 && dragDist < 0.25) {
        handleActionTap();
    }
}

controlPad.addEventListener('touchstart', e => {
    e.preventDefault();
    const t = e.touches[0];
    handleTouchStart(t.clientX, t.clientY);
}, { passive: false });

controlPad.addEventListener('touchmove', e => {
    e.preventDefault();
    const t = e.touches[0];
    handleTouchMove(t.clientX, t.clientY);
}, { passive: false });

controlPad.addEventListener('touchend', e => {
    e.preventDefault();
    handleTouchEnd();
});

controlPad.addEventListener('touchcancel', () => handleTouchEnd(true));

controlPad.addEventListener('mousedown', e => handleTouchStart(e.clientX, e.clientY));
window.addEventListener('mousemove', e => handleTouchMove(e.clientX, e.clientY));
window.addEventListener('mouseup', () => handleTouchEnd());

/**
 * ==========================================
 * 5. フィールド探索・環境ギミック・会話処理
 * ==========================================
 */
const dialogBox = document.getElementById('dialog-box');
const dialogSpeaker = document.getElementById('dialog-speaker');
const dialogText = document.getElementById('dialog-text');
const interactPrompt = document.getElementById('interact-prompt');
const soundBadge = document.getElementById('sound-badge');

// 顔グラ：normal / angry / surprise / sad / smile
const FACES = {};
for (const [n, src] of Object.entries({"normal": "@@BLOB:image/webp:e2a3714072.webp@@", "angry": "@@BLOB:image/webp:e5c641d053.webp@@", "surprise": "@@BLOB:image/webp:12ff314303.webp@@", "sad": "@@BLOB:image/webp:c0ead16821.webp@@", "smile": "@@BLOB:image/webp:35fb3b19dc.webp@@"})) { FACES[n] = src; new Image().src = src; }
FACES.smith = '@@BLOB:image/webp:feba8290c6.webp@@'; FACES.veteran = '@@BLOB:image/webp:351079cd0e.webp@@'; FACES.merchant = '@@BLOB:image/webp:7d6f650694.webp@@'; FACES.innkeeper = '@@BLOB:image/webp:413f3554cb.webp@@'; FACES.trader = '@@BLOB:image/webp:5d1b0f6d9c.webp@@'; FACES.priest = '@@BLOB:image/webp:2cb9b6739c.webp@@'; FACES.laundry = '@@BLOB:image/webp:6c693ffaef.webp@@'; FACES.reader = '@@BLOB:image/webp:3cabcbcfaa.webp@@'; FACES.farmer = '@@BLOB:image/webp:b1b6984e89.webp@@'; FACES.mayor = '@@BLOB:image/webp:f89c354c6a.webp@@'; FACES.herb = '@@BLOB:image/webp:18570d9415.webp@@'; FACES.drunkard = '@@BLOB:image/webp:82ecb102d4.webp@@'; FACES.caravan = '@@BLOB:image/webp:c2c207979f.webp@@'; FACES.kid = '@@BLOB:image/webp:4f733142b1.webp@@'; FACES.gate = '@@BLOB:image/webp:517b44edf2.webp@@'; FACES.woodcutter = '@@BLOB:image/webp:99cf364631.webp@@';
// 画像のデコード結果がスマホのメモリ逼迫で捨てられて点滅するのを避けるため、スプライトは自前のcanvasに固定して描く
function pinImg(im) { if (!im || !im.complete || !im.naturalWidth) return im; if (!im._cv || im._cv.width !== im.naturalWidth || im._cv.height !== im.naturalHeight) { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); im._cv = c; } return im._cv; }
const NPCSHEET = {};
// NPCの1コマずつを専用canvasに切り出して描く（シートの一部を拡大して描くとAndroidのFirefox系で隣のコマや別の絵が混ざることがあるため）。
// 周囲に透明1pxの余白を付け、キーは シート名:向き で完全に分離。読み込み前は null（別の絵で代用しない）
const NPCFR = {};
function npcFrame(key, ix) {
    const im = NPCSHEET[key]; if (!im || !im.complete || !im.naturalWidth || im.naturalHeight < 2) return null;
    const cs = im.naturalHeight, k = key + ':' + ix + ':' + cs + ':' + im.naturalWidth; let c = NPCFR[k]; if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = cs + 2; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(im, ix * cs, 0, cs, cs, 1, 1, cs, cs);
    // Firefox系でデコード結果が捨てられた状態だと空白が焼き付く。空白ならキャッシュせず次フレームで再試行する
    try { const d = g.getImageData(1, 1, cs, cs).data; let any = false; for (let i = 3; i < d.length; i += 64) if (d[i]) { any = true; break; } if (!any) { if (im.decode) im.decode().catch(() => {}); return null; } } catch (e) {}
    c._cs = cs; return (NPCFR[k] = c);
}
function drawNpcFrame(ctx, key, ix, x, y, size) {   // x,y = 左上、size = 表示サイズ
    const c = npcFrame(key, ix); if (!c) return false; const sc = size / c._cs;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(c, x - sc, y - sc, c.width * sc, c.height * sc); ctx.imageSmoothingEnabled = true; return true;
}
NPCSHEET.merchant = new Image(); NPCSHEET.merchant.src = '@@BLOB:image/png:b8d51bac8a.png@@';
NPCSHEET.innkeeper = new Image(); NPCSHEET.innkeeper.src = '@@BLOB:image/png:8bf17c185c.png@@';
NPCSHEET.kid = new Image(); NPCSHEET.kid.src = '@@BLOB:image/png:52a5b3ad80.png@@';
NPCSHEET.gate = new Image(); NPCSHEET.gate.src = '@@BLOB:image/png:73a7129183.png@@';
NPCSHEET.wood = new Image(); NPCSHEET.wood.src = '@@BLOB:image/png:afe08582da.png@@';
NPCSHEET.trader = new Image(); NPCSHEET.trader.src = '@@BLOB:image/png:ad24e45072.png@@';
NPCSHEET.priest = new Image(); NPCSHEET.priest.src = '@@BLOB:image/png:2a511a4ba1.png@@';
NPCSHEET.laundry = new Image(); NPCSHEET.laundry.src = '@@BLOB:image/png:8e9079ad45.png@@';
NPCSHEET.reader = new Image(); NPCSHEET.reader.src = '@@BLOB:image/png:e7423f013f.png@@';
NPCSHEET.farmer = new Image(); NPCSHEET.farmer.src = '@@BLOB:image/png:5688f6dac2.png@@';
NPCSHEET.mayor = new Image(); NPCSHEET.mayor.src = '@@BLOB:image/png:06d77a1abc.png@@';
NPCSHEET.herb = new Image(); NPCSHEET.herb.src = '@@BLOB:image/png:8ab60a9ebf.png@@';
NPCSHEET.jimini = new Image(); NPCSHEET.jimini.src = '@@BLOB:image/png:f936ebbfc5.png@@';
NPCSHEET.ropikku = new Image(); NPCSHEET.ropikku.src = '@@BLOB:image/png:d6c6172abf.png@@';
NPCSHEET.kuon = new Image(); NPCSHEET.kuon.src = '@@BLOB:image/png:b621222c2e.png@@';
// メエタ・ミストラ: 固定名の8方向シート（今は1×1の仮画像。絵が届いたら src/blobs/ の2ファイルを上書きするだけで表示される）
NPCSHEET.meeta = new Image(); NPCSHEET.meeta.src = '@@BLOB:image/png:meeta_field.png.b64.txt@@';
NPCSHEET.mistora = new Image(); NPCSHEET.mistora.src = '@@BLOB:image/png:mistora_field.png.b64.txt@@';
const hasSheet = k => !!(NPCSHEET[k] && NPCSHEET[k].naturalHeight > 1);
NPCSHEET.wagon = new Image(); NPCSHEET.wagon.src = '@@BLOB:image/png:99d78716df.png@@';
NPCSHEET.chappy = new Image(); NPCSHEET.chappy.src = '@@BLOB:image/webp:94fae03806.webp@@';
NPCSHEET.chappy_blue = new Image(); NPCSHEET.chappy_blue.src = '@@BLOB:image/webp:76f1c65336.webp@@';
NPCSHEET.drunk = new Image(); NPCSHEET.drunk.src = '@@BLOB:image/png:8b79e35b11.png@@';
['smith', 'veteran'].forEach(k => { NPCSHEET[k] = new Image(); NPCSHEET[k].src = k === 'smith' ? '@@BLOB:image/png:753ec6793f.png@@' : '@@BLOB:image/png:f9a70531d1.png@@'; });
const dialogFace = document.getElementById('dialog-face');

