// ---- スプライト（チビキャラ・アトラス） ----
const SPR = {};
const SPRD = @@JSON:data/sprd.json@@;
for (const [n, d] of Object.entries(SPRD)) { const img = new Image(); img.src = d.src; SPR[n] = { img, anims: d.anims }; }
const FACES_EXTRA = @@JSON:data/faces_extra.json@@;
Object.assign(FACES, FACES_EXTRA);
// anim=アニメ名, i=コマ, (x,y)=足元, sc=倍率, flip=左右反転
function drawSpr(g, who, anim, i, x, y, sc, flip) {
    const s = SPR[who]; if (!s || !s.img.complete || !s.img.naturalWidth) return;
    const a = s.anims[anim]; if (!a) return;
    const f = a[((i % a.length) + a.length) % a.length];
    g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); if (flip) g.scale(-1, 1);
    g.drawImage(s.img, f.x, f.y, f.w, f.h, -f.ax * sc, -f.ay * sc, f.w * sc, f.h * sc);
    g.restore();
}
const FIELD_SC = 0.45;

// ---- 序章のNPC ----
const MERCHANT = interactables.find(o => o.name === '隊商の商人');
const ELIO = interactables.find(o => o.name === E);
const MEETA = interactables.find(o => o.name === 'メエタ'), MISTORA = interactables.find(o => o.name === 'ミストラ');
const ROPIKKU = interactables.find(o => o.name === '団長ロピック'), KUON = interactables.find(o => o.name === 'クオン');

function bgm(name) { stopTheme(); if (name && sound.isInitialized) playTheme(name); }

