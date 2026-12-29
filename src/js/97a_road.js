// ---- 街道の護衛シーン: フィールドマップの上を荷馬車の隊列が右へ進む ----
// setEvBg('road_day' / 'road_evening' / 'road_night') で表示、それ以外の名前で隠す。セーブには何も残さない
const ROAD = { kind: null, walk: true, x: 0, t: 0, on: false, cv: null };
const ROAD_IMG = {};
for (const [n, src] of Object.entries({ day: '@@BLOB:image/webp:a09cf345e2.webp@@', evening: '@@BLOB:image/webp:580d98b775.webp@@', night: '@@BLOB:image/webp:09873ca72b.webp@@', wagon: '@@BLOB:image/webp:7d33f73b4a.webp@@' })) { ROAD_IMG[n] = new Image(); ROAD_IMG[n].src = src; }
const WAGON = { W: 424, H: 301, N: 15, MS: 100 };
const ROAD_LINE = [[0, 430], [600, 590], [1000, 680], [1400, 750], [2000, 840]];   // 道のりに沿った足元の高さ（マップ座標）
const ROAD_X0 = 260, ROAD_X1 = 1750, ROAD_SPD = 45;
function roadY(x) {
    for (let i = 1; i < ROAD_LINE.length; i++) {
        const [ax, ay] = ROAD_LINE[i - 1], [bx, by] = ROAD_LINE[i];
        if (x <= bx) return ay + (by - ay) * (x - ax) / (bx - ax);
    }
    return ROAD_LINE[ROAD_LINE.length - 1][1];
}
function roadShow(kind) {
    if (ROAD.kind !== kind) Object.assign(ROAD, { kind, walk: true, x: ROAD_X0, t: 0, looped: false });
    if (!ROAD.cv) {
        const cv = ROAD.cv = document.createElement('canvas');
        cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:27;pointer-events:none';
        evFade.parentElement.insertBefore(cv, evFade);
    }
    ROAD.cv.style.display = 'block';
    if (ROAD.on) return;
    ROAD.on = true;
    let last = performance.now();
    const loop = now => {
        if (!ROAD.on) return;
        const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
        if (ROAD.walk) {
            ROAD.x += ROAD_SPD * dt; ROAD.t += dt * 1000;
            if (ROAD.x >= ROAD_X1) { ROAD.x = ROAD_X0; ROAD.looped = true; }   // 会話を放置しても止まらないようにループ
        }
        roadDraw();
        requestAnimationFrame(loop);
    };
    roadDraw();
    requestAnimationFrame(loop);
}
function roadDraw() {
    const cv = ROAD.cv, W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const map = ROAD_IMG[ROAD.kind], sh = ROAD_IMG.wagon;
    if (!map.complete || !map.naturalWidth) return;
    const s = Math.max(H / map.height, W / map.width), vw = W / s;
    const camX = Math.max(0, Math.min(map.width - vw, ROAD.x - vw / 2)), oy = (H - map.height * s) / 2;
    g.drawImage(map, -camX * s, oy, map.width * s, map.height * s);
    if (!sh.complete || !sh.naturalWidth) return;
    const f = Math.floor(ROAD.t / WAGON.MS) % WAGON.N;
    g.drawImage(sh, f * WAGON.W, 0, WAGON.W, WAGON.H,
        (ROAD.x - WAGON.W / 2 - camX) * s, oy + (roadY(ROAD.x) - WAGON.H) * s, WAGON.W * s, WAGON.H * s);
    // 折り返しの瞬間が目立たないよう、前後を短く暗転する
    const d = Math.min(ROAD_X1 - ROAD.x, ROAD.looped ? ROAD.x - ROAD_X0 : Infinity), fade = ROAD_SPD * 0.6;
    if (ROAD.walk && d < fade) { g.fillStyle = `rgba(0,0,0,${1 - Math.max(0, d) / fade})`; g.fillRect(0, 0, W, H); }
}
function roadHide() { ROAD.on = false; if (ROAD.cv) ROAD.cv.style.display = 'none'; }
