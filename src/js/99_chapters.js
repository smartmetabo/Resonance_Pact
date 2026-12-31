// ---- 第1〜4章（台本は docs/script_ch1-4.md。tools/chapters.py から生成） ----

function nextChapter(n) {
    flags.ch = n + 1;
    if (n < 10) runChapter(n + 1);
}
function runChapter(n) {
    const c = CHAPTERS[n];
    flags.ch = n; flags.part = 0; grantChapter(n);
    const steps = c.intro.concat(c.parts[0]);
    runSteps(steps, () => { if (n === 1 && flags.c1a && !flags.c1b) return; nextChapter(n); });
}
function talkMerchant() {
    if (flags.done) return npcSay('隊商の商人', 'after_clear');
    if (flags.ch === 1 && flags.c1a && !flags.c1b) {
        flags.c1b = 1; setGoal('');
        return runSteps(CHAPTERS[1].parts[1], () => nextChapter(1));
    }
    npcSay('隊商の商人');
}
function talkElio() {
    if (flags.c1a && !flags.c1b) return npcSay('ジミニ', 'before_merchant');
    npcSay('ジミニ');
}

// チャッピィ: 初回は安請け合い、2回目以降はクロドの口癖をマネする。ジミニがいない（flags.done）ときはジミニの台詞を抜く
function talkChappy() {
    const C = t => ({ say: 'チャッピィ', t }), J = (t, f) => flags.done ? [] : [{ say: E, t, f }], K = (t, f) => ({ say: H, t, f });
    const steps = !flags.chappy
        ? [C('モチロンデス！'), ...J('まだ何も頼んでないけど？', 'jimini_normal'), K('安請け合いだな。', 'normal')]
        : [K('頼んでない。', 'normal'), C('タノンデナイ！'), ...J('ははっ、そっくりじゃん！', 'jimini_smile'), ...(flags.done ? [] : [K('やめさせろ。', 'angry')])];
    flags.chappy = 1;
    runSteps(steps);
}

// メエタとミストラの掛け合い（どちらに話しかけても同じ会話）
function talkMeeta() {
    const E1 = t => ({ say: 'メエタ', t, f: 'meeta_normal' }), S = t => ({ say: 'ミストラ', t, f: 'mistora_normal' });
    const steps = !flags.meeta
        ? [E1('ねえクロド、チャッピィにおやつあげてもいい？'), { say: H, t: '荷には手をつけるな。', f: 'normal' }, E1('大丈夫だよぉ。ぼくのパンを半分こするから。'),
            S('あんたが半分も残すわけないでしょ。……ほら、チャッピィの分。'), E1('わあ、ありがとうミストラ！ ……これ、おいしいね。'), S('あんたが食べてどうすんのよ！')]
        : [E1('チャッピィって、色んな色の子がいるんだって。見てみたいなぁ。'), S('あんた、味も違うのかなって考えてるでしょ。'), E1('……考えてないよぉ。'), S('今の間はなに。')];
    flags.meeta = 1;
    runSteps(steps);
}

// セーブ内容に合わせて、ワールドの状態を整える
// 商人が出発したら、野営地から荷馬車（背景）・商人・チャッピィを撤収する
const campGone = () => !!(flags.campGone || flags.done || flags.ch > 1);
function applyCamp() {
    const P = TOWNS.camp.pic, gone = campGone() && !MEDIT.on;
    if (!P.imgGone) { P.imgGone = new Image(); P.imgGone.src = P.srcGone; P.imgFull = P.img; }
    const img = gone ? P.imgGone : P.imgFull;
    if (P.img !== img) { P.img = img; P.fgDirty = P.waterDirty = true; }
    P.gone = gone;
    CAMP.it.filter(o => o.name === '隊商の商人' || o.name.startsWith('チャッピィ')).forEach(o => {
        const i = interactables.indexOf(o);
        if (gone && i >= 0) interactables.splice(i, 1);
        if (!gone && i < 0) interactables.push(o);
    });
}
function applyWorld() {
    if (CUR !== 'camp') return;
    applyCamp();
    [ELIO, ROPIKKU, KUON, MEETA, MISTORA].forEach(o => {
        const has = interactables.includes(o);
        if (flags.done && has && !MEDIT.on) interactables.splice(interactables.indexOf(o), 1);
        if ((!flags.done || MEDIT.on) && !has) interactables.push(o);
    });
    if (CUR === 'camp') {   // 自由行動になったら、町への道が開く
        [CAMP_GATE, CAMP_GATE2].forEach(G => {
            const has = interactables.includes(G);
            if ((flags.done || MEDIT.on) && !has) interactables.push(G);
            if (!flags.done && !MEDIT.on && has) interactables.splice(interactables.indexOf(G), 1);
        });
    }
    questEl.textContent = flags.goal ? '目的：' + flags.goal : '';
}

function startStory(data) {
    Object.keys(flags).forEach(k => delete flags[k]);
    if (data && data.flags) Object.assign(flags, data.flags);
    recalcMax(); document.getElementById('hud-hp').textContent = gameState.player.hp;
    if ((flags.map || 'camp') !== CUR || !PICMAP) setMap(flags.map || 'camp');
    townBar(); applyWorld();
    if (flags.done) return;
    if (!flags.ch) flags.ch = 1;
    if (flags.ch === 1 && flags.c1a) { setGoal('商人と話す'); return; }   // 野営地イベント後（商人待ち）から再開
    runChapter(flags.ch);
}

openFront('tap');

// 読み込み完了イベントを待たずに開始（プレビュー環境で止まるのを防ぐ）
requestAnimationFrame(animate);
