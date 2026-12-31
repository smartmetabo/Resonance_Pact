function buildPixelSprite(rows, palette, scale = 2) {
    const h = rows.length;
    const w = rows[0].length;
    const c = document.createElement('canvas');
    c.width = w * scale;
    c.height = h * scale;
    const pctx = c.getContext('2d');
    pctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const ch = rows[y][x];
            if (ch !== '.' && palette[ch]) {
                pctx.fillStyle = palette[ch];
                pctx.fillRect(x * scale, y * scale, scale, scale);
            }
        }
    }
    return c;
}

// カノープス風主人公スプライト（翼なし・逆立った赤茶髪・白ハチマキ・紺ベスト・紫腰布）
const F={};
for (const [n,v] of Object.entries({"walk_down0": ["@@BLOB:image/png:523f93015f.png@@", 50, 124], "walk_down1": ["@@BLOB:image/png:c7858e8122.png@@", 42, 122], "walk_down2": ["@@BLOB:image/png:2870043bf0.png@@", 41, 126], "walk_down3": ["@@BLOB:image/png:a2c10fff3f.png@@", 40, 120], "walk_left0": ["@@BLOB:image/png:a269168b62.png@@", 38, 122], "walk_left1": ["@@BLOB:image/png:301e19e6b7.png@@", 43, 121], "walk_left2": ["@@BLOB:image/png:1e84ae92ac.png@@", 45, 117], "walk_left3": ["@@BLOB:image/png:36e2da680f.png@@", 40, 118], "walk_right0": ["@@BLOB:image/png:e205c39840.png@@", 48, 122], "walk_right1": ["@@BLOB:image/png:138b18344e.png@@", 35, 119], "walk_right2": ["@@BLOB:image/png:40f3efe02b.png@@", 42, 119], "walk_right3": ["@@BLOB:image/png:3ba7fd5128.png@@", 39, 119], "walk_up0": ["@@BLOB:image/png:9bb224a296.png@@", 38, 123], "walk_up1": ["@@BLOB:image/png:94bb0100c4.png@@", 38, 120], "walk_up2": ["@@BLOB:image/png:fc42e537d4.png@@", 41, 120], "walk_up3": ["@@BLOB:image/png:ad3de4906a.png@@", 41, 120], "idle0": ["@@BLOB:image/png:763f6cbe87.png@@", 57, 160], "idle1": ["@@BLOB:image/png:b97ac27403.png@@", 50, 157], "idle2": ["@@BLOB:image/png:d298c7bf82.png@@", 50, 158], "idle3": ["@@BLOB:image/png:ff43e705d8.png@@", 48, 150], "run0": ["@@BLOB:image/png:1e2ef57a69.png@@", 69, 125], "run1": ["@@BLOB:image/png:bdf95bbe49.png@@", 56, 126], "run2": ["@@BLOB:image/png:45b5e63b06.png@@", 52, 125], "run3": ["@@BLOB:image/png:4f3c879af8.png@@", 92, 123], "atk0": ["@@BLOB:image/png:de69c0c180.png@@", 70, 160], "atk1": ["@@BLOB:image/png:3e3f2fda78.png@@", 54, 180], "atk2": ["@@BLOB:image/png:4df10b4e52.png@@", 50, 138], "atk3": ["@@BLOB:image/png:27abaa17ea.png@@", 68, 177], "dmg0": ["@@BLOB:image/png:05aaa4763c.png@@", 90, 159], "dmg1": ["@@BLOB:image/png:b80e21499f.png@@", 65, 141], "win0": ["@@BLOB:image/png:f40e60ddfd.png@@", 64, 154], "win1": ["@@BLOB:image/png:48a31d936a.png@@", 67, 145], "skill0": ["@@BLOB:image/png:fdbec3f23e.png@@", 51, 120], "skill1": ["@@BLOB:image/png:7b3f75c7d3.png@@", 53, 115], "skill2": ["@@BLOB:image/png:d0fcfd0b4d.png@@", 55, 127], "skill3": ["@@BLOB:image/png:249b55e105.png@@", 57, 116], "skill4": ["@@BLOB:image/png:bbef7a6e48.png@@", 70, 120], "skill5": ["@@BLOB:image/png:12710c53d1.png@@", 74, 119], "down0": ["@@BLOB:image/png:6a17591a42.png@@", 70, 64]})) { const i=new Image(); i.src=v[0]; F[n]={img:i,ax:v[1],ay:v[2]}; }
let heroDir='down';
const W={};
for (const [n,v] of Object.entries({"dr0": ["@@BLOB:image/png:730b8c08a2.png@@", 71.8, 126.0], "dr1": ["@@BLOB:image/png:9ab7843548.png@@", 71.8, 126.0], "dr2": ["@@BLOB:image/png:ae1cc47afb.png@@", 71.8, 126.0], "dr3": ["@@BLOB:image/png:b6b37702c7.png@@", 71.8, 126.0], "dr4": ["@@BLOB:image/png:60b0136390.png@@", 71.8, 126.0], "dr5": ["@@BLOB:image/png:a3508081a5.png@@", 71.8, 126.0], "ur0": ["@@BLOB:image/png:88c7b17922.png@@", 73.8, 124.0], "ur1": ["@@BLOB:image/png:dbaef41384.png@@", 73.8, 124.0], "ur2": ["@@BLOB:image/png:12f1973d4c.png@@", 73.8, 124.0], "ur3": ["@@BLOB:image/png:fdc1c93468.png@@", 73.8, 124.0], "ur4": ["@@BLOB:image/png:fa4ca5517f.png@@", 73.8, 124.0], "ur5": ["@@BLOB:image/png:7e1a3f717d.png@@", 73.8, 124.0], "ul0": ["@@BLOB:image/png:0268e23156.png@@", 45.7, 123.5], "ul1": ["@@BLOB:image/png:d2ec1209f2.png@@", 45.7, 123.5], "ul2": ["@@BLOB:image/png:79411adc63.png@@", 45.7, 123.5], "ul3": ["@@BLOB:image/png:af4abca904.png@@", 45.7, 123.5], "ul4": ["@@BLOB:image/png:396c8a098a.png@@", 45.7, 123.5], "ul5": ["@@BLOB:image/png:f5ee977d1c.png@@", 45.7, 123.5], "dl0": ["@@BLOB:image/png:f2129f94f2.png@@", 58.4, 128.0], "dl1": ["@@BLOB:image/png:feab0a10b1.png@@", 58.4, 128.0], "dl2": ["@@BLOB:image/png:4b0074ad92.png@@", 58.4, 128.0], "dl3": ["@@BLOB:image/png:12eb1ee2a3.png@@", 58.4, 128.0], "dl4": ["@@BLOB:image/png:3596d46eb4.png@@", 58.4, 128.0], "dl5": ["@@BLOB:image/png:ab40adbc9d.png@@", 58.4, 128.0]})) { const i=new Image(); i.src=v[0]; W[n]={img:i,ax:v[1],ay:v[2]}; }
for (const [n,v] of Object.entries({"Rdr0": ["@@BLOB:image/png:d38c810bbe.png@@", 84.8, 123.0], "Rdr1": ["@@BLOB:image/png:411d6618e4.png@@", 84.8, 123.0], "Rdr2": ["@@BLOB:image/png:b7a01db82f.png@@", 84.8, 123.0], "Rdr3": ["@@BLOB:image/png:a96a22acdd.png@@", 84.8, 123.0], "Rdr4": ["@@BLOB:image/png:d431cf836c.png@@", 84.8, 123.0], "Rdr5": ["@@BLOB:image/png:b245960027.png@@", 84.8, 123.0], "Rdr6": ["@@BLOB:image/png:5e1113c7d4.png@@", 84.8, 123.0], "Rdr7": ["@@BLOB:image/png:489e5b38bc.png@@", 84.8, 123.0], "Rur0": ["@@BLOB:image/png:f431aba6b5.png@@", 68.1, 123.5], "Rur1": ["@@BLOB:image/png:bd21cf2bfe.png@@", 68.1, 123.5], "Rur2": ["@@BLOB:image/png:cd5a4885be.png@@", 68.1, 123.5], "Rur3": ["@@BLOB:image/png:9a07126668.png@@", 68.1, 123.5], "Rur4": ["@@BLOB:image/png:bab3c96dc2.png@@", 68.1, 123.5], "Rur5": ["@@BLOB:image/png:85271239e2.png@@", 68.1, 123.5], "Rur6": ["@@BLOB:image/png:d05ba8d35f.png@@", 68.1, 123.5], "Rur7": ["@@BLOB:image/png:a8dfa40ac0.png@@", 68.1, 123.5], "Rul0": ["@@BLOB:image/png:5f216e6fdc.png@@", 54.5, 127.0], "Rul1": ["@@BLOB:image/png:359e38fa67.png@@", 54.5, 127.0], "Rul2": ["@@BLOB:image/png:ee6a0c6932.png@@", 54.5, 127.0], "Rul3": ["@@BLOB:image/png:782b4c143c.png@@", 54.5, 127.0], "Rul4": ["@@BLOB:image/png:bd4788a5da.png@@", 54.5, 127.0], "Rul5": ["@@BLOB:image/png:20617d47eb.png@@", 54.5, 127.0], "Rul6": ["@@BLOB:image/png:97b8cf3807.png@@", 54.5, 127.0], "Rul7": ["@@BLOB:image/png:98b533cfe3.png@@", 54.5, 127.0], "Rdl0": ["@@BLOB:image/png:2cc2c01b1a.png@@", 46.9, 126.0], "Rdl1": ["@@BLOB:image/png:d2233f3037.png@@", 46.9, 126.0], "Rdl2": ["@@BLOB:image/png:3389d337e3.png@@", 46.9, 126.0], "Rdl3": ["@@BLOB:image/png:478b8f6727.png@@", 46.9, 126.0], "Rdl4": ["@@BLOB:image/png:899c3d1364.png@@", 46.9, 126.0], "Rdl5": ["@@BLOB:image/png:9bd192c7bf.png@@", 46.9, 126.0], "Rdl6": ["@@BLOB:image/png:23b96761cb.png@@", 46.9, 126.0], "Rdl7": ["@@BLOB:image/png:235af50463.png@@", 46.9, 126.0]})) { const i=new Image(); i.src=v[0]; W[n]={img:i,ax:v[1],ay:v[2]}; }
let faceH=1, faceV=1;
const ZOOM=1.75;

// NPC（騎士＆老賢者）スプライト
const knightSpriteImg = buildPixelSprite([
    ".....SSSSSS.....",
    "....SSSSSSSS....",
    "....FFFFFFFF....",
    "....FEFFFFEF....",
    "...CCCCCCCCCC...",
    "..CCCCCCCCCCCC..",
    "..CC.CCCCCC.CC..",
    ".....BBBBBB.....",
    ".....SS..SS.....",
    "....SSS..SSS...."
], {
    S: '#cbd5e1',
    F: '#fed7aa',
    E: '#0f172a',
    C: '#e2e8f0',
    B: '#1d4ed8'
}, 2.3);

// 宝箱スプライト
const chestClosedImg = buildPixelSprite([
    "................",
    "...OOOOOOOOOO...",
    "..OOOOOOOOOOOO..",
    "..OOYYYYYYYYOO..",
    "..OOOOOOOOOOOO..",
    "..BBBBBBBBBBBB..",
    "..BBBBBYYBBBBB..",
    "..BBBBBBBBBBBB..",
    "..BBBBBBBBBBBB.."
], { O: '#b45309', Y: '#facc15', B: '#451a03' }, 2.2);

const chestOpenImg = buildPixelSprite([
    "..OOOOOOOOOOOO..",
    "..O..........O..",
    "................",
    "................",
    "..BBBBBBBBBBBB..",
    "..B..........B..",
    "..BBBBBBBBBBBB..",
    "..BBBBBBBBBBBB..",
    "..BBBBBBBBBBBB.."
], { O: '#b45309', B: '#451a03' }, 2.2);

// 小鳥スプライト
const birdImg = buildPixelSprite([
    "..........",
    "..WW......",
    ".WWWW.....",
    "WWWWWW.Y..",
    ".WWWWWW...",
    "..WWWW....",
    "...L.L...."
], { W: '#f8fafc', Y: '#facc15', L: '#ea580c' }, 2);

// 茂み（低木）スプライト（スクショの丸みのある質感豊かな低木）
const bushImg = buildPixelSprite([
    ".....GGGG.....",
    "...GGGGGGGG...",
    "..GLLGGGGLLG..",
    ".GGLLGGGGLLGG.",
    ".GGGGGGGGGGGG.",
    "DGGGGGGGGGGGGD",
    "DDGGGGGGGGGGDD",
    ".DDDDDDDDDDDD.",
    "..DDDDDDDDDD.."
], { L: '#84a955', G: '#4f772d', D: '#283d16' }, 2.4);

// インタラクト対象（NPC・宝箱）
const interactables = [
    {
        type: 'NPC',
        name: '隊商の商人',
        gx: 4.5,
        gy: 4.5,
        h: 2,
        sheet: 'wagon',
        talk: () => talkMerchant()
    },
    // チャッピィ: size = 1コマの表示サイズ（足元はコマの下から8/316）。solid = 当たり判定の横半径
    ...[['チャッピィ（緑）', 'chappy'], ['チャッピィ（青）', 'chappy_blue']].map(([name, sheet], i) =>
        ({ type: 'NPC', name, gx: 4.5 - i, gy: 5.5, h: 2, sheet, size: 168, solid: 45, talk: () => talkChappy() })),
    { type: 'NPC', name: 'メエタ', gx: 3.5, gy: 7.5, h: 2, sheet: 'meeta', talk: () => talkMeeta() },
    { type: 'NPC', name: 'ミストラ', gx: 4.5, gy: 7.5, h: 2, sheet: 'mistora', talk: () => talkMeeta() },
    {
        type: 'NPC',
        name: 'ジミニ',
        gx: 6.2,
        gy: 5.6,
        h: 2,
        sheet: 'jimini',
        talk: () => talkElio()
    },
    {
        type: 'NPC',
        name: '団長ロピック',
        gx: 5.2,
        gy: 7.0,
        h: 2,
        sheet: 'ropikku',
        talk: () => npcSay('団長ロピック', flags.c1a && !flags.c1b ? 'before_merchant' : 'default')
    },
    {
        type: 'NPC',
        name: 'クオン',
        gx: 7.4,
        gy: 7.2,
        h: 2,
        sheet: 'kuon',
        talk: () => npcSay('クオン')
    },
    {
        type: 'CHEST',
        name: '古びた宝箱',
        gx: 8.5,
        gy: 4.5,
        h: 2,
        opened: false
    }
];

// フィールドの小鳥たち
const birds = [
    { gx: 6.2, gy: 7.5, homeGx: 6.2, homeGy: 7.5, h: 2, alt: 0, flying: false, vx: 0, vy: 0, vz: 0, timer: 0 },
    { gx: 7.1, gy: 8.1, homeGx: 7.1, homeGy: 8.1, h: 2, alt: 0, flying: false, vx: 0, vy: 0, vz: 0, timer: 0 },
    { gx: 4.2, gy: 6.8, homeGx: 4.2, homeGy: 6.8, h: 2, alt: 0, flying: false, vx: 0, vy: 0, vz: 0, timer: 0 }
];

// 茂み配置
const bushes = [
    { gx: 2.3, gy: 4.3, h: 2 },
    { gx: 8.3, gy: 7.3, h: 2 },
    { gx: 9.2, gy: 6.2, h: 2 },
    { gx: 1.5, gy: 2.2, h: 4 }
];


