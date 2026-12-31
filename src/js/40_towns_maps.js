// ===== 町マップ（複数マップ切り替え） =====
// 町は 14x14。壁・水・民家・茂みは通れない。出入口(GATE)に近づくと別マップへ移動する。
let CUR = 'camp';
let HOUSES = [{ gx: 2.2, gy: 1.8, h: 4 }];
const CAMP = { size: 12, grid: mapGrid.map(r => r.slice()), it: interactables.slice(), bushes: bushes.slice(), birds: birds.slice(), houses: HOUSES.slice() };
const CAMP_GATE = { type: 'GATE', name: 'ハルデンの町へ', gx: 5.5, gy: 9.55, h: 2, to: 'haruden', tx: 1000, ty: 720 };
const villagerImg = (cloth, hair, belt) => buildPixelSprite(["....HHHHHH....", "...HHHHHHHH...", "...FFFFFFFF...", "...FEFFFFEF...", "..CCCCCCCCCC..", ".CCCCCCCCCCCC.", ".CC.CCCCCC.CC.", "....BBBBBB....", "....CC..CC....", "...CCC..CCC..."], { H: hair, F: '#fed7aa', E: '#0f172a', C: cloth, B: belt }, 2.3);
const VIL = { a: villagerImg('#9a6b3f', '#4a2f1a', '#3b2a18'), b: villagerImg('#3f7a5a', '#c08a3a', '#1f3b2c'), c: villagerImg('#7b4f8f', '#9ca3af', '#3a2646'), d: villagerImg('#b45353', '#2b2b2b', '#4b1f1f'), e: villagerImg('#d6c7a1', '#e2e8f0', '#6b5b3a') };
const dlg = (who, text) => () => showDialog(who, text);
const gold = n => { gameState.player.gold += n; document.getElementById('hud-gold').textContent = gameState.player.gold; };
const TOWNS = {
    haruden: {
        name: '国境の町ハルデン', size: 14,
        tile: (x, y) => {
            const edge = x === 0 || y === 0 || x === 13 || y === 13;
            if (y === 13 && (x === 6 || x === 7)) return { type: 'stone', h: 2 };
            if (edge) return { type: 'stone', h: 3, block: true };
            if (x >= 1 && x <= 2 && y >= 11 && y <= 12) return { type: 'water', h: 1, block: true };
            if (x === 6 || x === 7 || y === 6 || (x >= 5 && x <= 8 && y >= 5 && y <= 7)) return { type: 'stone', h: 2 };
            return { type: 'grass', h: 2 };
        },
        pic: {
            src: '@@BLOB:image/webp:c77ead7e4f.webp@@', W: 2000, H: 1125, spawn: [1000, 720],
        saved: @@JSON:data/map_haruden.json@@,
            poly: [[610,340],[700,360],[760,395],[1360,395],[1365,470],[1470,480],[1470,600],[1590,620],[1700,690],[1760,740],[1700,795],[1290,795],[1290,705],[1150,705],[1130,790],[880,790],[870,700],[790,715],[650,700],[540,690],[540,610],[455,600],[455,480],[610,420]],
            obst: [[1000,585,95,42],[1515,800,26,16]],
            pos: { '隊商の商人': [1480,720], '街道へ': [1000,790], 'ハルデン2へ': [500,215], '宿屋へ': [1750,610], '門番': [1090,735], '宿屋の主人': [1650,725], 'よろず屋': [520,495], '鍛冶屋': [1020,415], '子ども': [780,560], '老兵': [1340,640], '酔っぱらい': [650,640], hal1: [690,460], hal2: [1350,745], hal3: [520,570] }
        },
        houses: [{ gx: 3.6, gy: 3.6 }, { gx: 10.2, gy: 3.6 }, { gx: 3.6, gy: 9.2 }, { gx: 10.4, gy: 9.4 }],
        bushes: [[2.5, 1.5], [11.5, 1.5], [1.5, 6.5], [12.5, 7.5], [5.5, 11.5], [8.5, 12.5], [12.5, 12.5]],
        spawn: [7.5, 11.6],
        make: () => [
            { type: 'GATE', name: '街道へ', gx: 7.0, gy: 13.55, h: 2, to: 'camp', tx: 1640, ty: 980 },
            { type: 'GATE', name: 'ハルデン2へ', gx: 0, gy: 0, h: 2, to: 'haruden2', tx: 1560, ty: 650, r: 55 },
            { type: 'GATE', name: '宿屋へ', gx: 0, gy: 0, h: 2, to: 'inn', tx: 1000, ty: 720, r: 55 },
            { type: 'NPC', name: '門番', gx: 5.4, gy: 11.6, h: 2, img: VIL.a, sheet: 'gate', talk: () => npcSay('門番', flags.done ? 'after_clear' : 'default') },
            { type: 'NPC', name: 'よろず屋', gx: 8.7, gy: 4.5, h: 2, img: VIL.b, sheet: 'merchant', dir8: 1, talk: () => { meet('goods'); npcSay('よろず屋'); dialogNext = () => openShop('goods'); } },
            { type: 'NPC', name: '鍛冶屋', gx: 9.6, gy: 7.6, h: 2, img: VIL.d, sheet: 'smith', dir8: 0, talk: () => { meet('smith'); npcSay('鍛冶屋'); dialogNext = () => openShop('smith'); } },
            ...(flags.done || flags.ch > 1 ? [{ type: 'NPC', name: '隊商の商人', gx: 6, gy: 6, h: 2, sheet: 'wagon', talk: () => npcSay('隊商の商人', flags.done ? 'after_clear' : 'haruden') }] : []),
            { type: 'NPC', name: '子ども', gx: 7.4, gy: 8.6, h: 2, img: VIL.e, sheet: 'kid', talk: () => npcSay('子ども') },
            { type: 'CHEST', name: '宝箱', key: 'hal1', gx: 1.5, gy: 3.0, h: 2, loot: () => { flags.herbs = (flags.herbs ?? 3) + 3; return '宝箱を開けた。……やくそうを3つ手に入れた。'; } },
            { type: 'CHEST', name: '宝箱', key: 'hal2', gx: 12.4, gy: 11.4, h: 2, loot: () => { gold(300); return '宝箱を開けた。……300ゴート。しばらく食いつなげそうだ。'; } },
            { type: 'CHEST', name: '宝箱', key: 'hal3', gx: 3.0, gy: 12.4, h: 2, loot: () => { const P = PL(); if (!P.inv.includes('c4')) { P.inv.push('c4'); flags.newEq = 1; } return '市場裏の宝箱だ。……商人のお守りを手に入れた！ (そうびできる)'; } }
        ],
        enter: () => { if (!flags.visHal) { flags.visHal = 1; runSteps([{ say: '', t: '国境の町ハルデン。夜風に混じって、遠くで酒場の笑い声がした。' }, { say: 'クロド', t: '……静かな町だ。だが、人の顔が妙に張りついているな。', f: 'normal' }], () => {}); } }
    }
};

TOWNS.haruden2 = {
    name: '水路の住宅街', size: 14, tile: () => ({ type: 'grass', h: 2 }), houses: [], bushes: [],
    pic: {
        src: '@@BLOB:image/webp:3b951c5b79.webp@@', W: 2000, H: 1125, spawn: [1560, 650],
        saved: @@JSON:data/map_haruden2.json@@,
        poly: [[60,340],[290,320],[480,340],[560,400],[780,430],[900,425],[1000,455],[1060,500],[1340,505],[1550,535],[1560,595],[1700,610],[1830,625],[1760,700],[1640,745],[1400,700],[1240,680],[1180,635],[1000,600],[880,590],[700,545],[500,510],[300,470],[100,430],[60,400]],
        obst: [],
        pos: { '広場へ': [1740,680], '神父': [1500,570], '洗濯する女': [700,470], '本を読む老人': [250,410] },
        extraDef: [{ key: 'h2a', x: 400, y: 395 }, { key: 'h2b', x: 1200, y: 560 }]
    },
    make: () => [
        { type: 'GATE', name: '広場へ', gx: 0, gy: 0, h: 2, to: 'haruden', tx: 560, ty: 300, r: 70 },
        { type: 'NPC', name: '神父', gx: 0, gy: 0, h: 2, img: VIL.e, sheet: 'priest', talk: () => npcSay('神父', flags.pact1 ? 'after_pact' : 'default') },
        { type: 'NPC', name: '洗濯する女', gx: 0, gy: 0, h: 2, img: VIL.b, sheet: 'laundry', talk: () => npcSay('洗濯する女') },
        { type: 'NPC', name: '本を読む老人', gx: 0, gy: 0, h: 2, img: VIL.c, sheet: 'reader', talk: () => npcSay('本を読む老人') }
    ]
};
TOWNS.inn = {
    name: '宿屋', size: 14, tile: () => ({ type: 'grass', h: 2 }), houses: [], bushes: [],
    pic: {
        src: '@@BLOB:image/webp:16eb56c989.webp@@', W: 2000, H: 1125, spawn: [1000, 720],
        saved: @@JSON:data/map_inn.json@@,
        poly: [[690,345],[1480,345],[1490,480],[1700,490],[1790,560],[1840,640],[1840,850],[1740,870],[260,870],[220,770],[690,725]],
        obst: [[1305,440,95,55],[1565,555,95,55],[1410,690,100,60],[1720,725,100,60]],
        pos: { '外へ': [1000,860], '宿屋の主人': [720,520], '旅の商人': [1120,430], '老兵': [1000,520], '酔っぱらい': [560,790] },
        extraDef: [{ key: 'i1', x: 1250, y: 800 }]
    },
    make: () => [
        { type: 'GATE', name: '外へ', gx: 0, gy: 0, h: 2, to: 'haruden', tx: 1690, ty: 660, r: 60 },
        { type: 'NPC', name: '宿屋の主人', gx: 0, gy: 0, h: 2, img: VIL.d, sheet: 'innkeeper', reach: 260, talk: () => { meet('inn'); runHeal(); npcSay('宿屋の主人'); } },
        { type: 'NPC', name: '旅の商人', gx: 0, gy: 0, h: 2, img: VIL.b, sheet: 'trader', talk: () => npcSay('旅の商人') },
        { type: 'NPC', name: '老兵', gx: 0, gy: 0, h: 2, img: VIL.c, sheet: 'veteran', talk: () => npcSay('老兵', flags.pact1 ? 'after_pact' : 'default') },
        { type: 'NPC', name: '酔っぱらい', gx: 0, gy: 0, h: 2, img: VIL.a, sheet: 'drunk', talk: () => npcSay('酔っぱらい') }
    ]
};

// ===== 街道の野営地（一枚絵マップ。最初の舞台・自由行動後の戦闘フィールド） =====
TOWNS.camp = {
    name: '街道の野営地', size: 12, tile: () => ({ type: 'grass', h: 2 }), houses: [], bushes: [],
    pic: {
        src: '@@BLOB:image/webp:223a53e7de.webp@@', srcGone: '@@BLOB:image/webp:78238da267.webp@@', W: 2000, H: 1125, spawn: [1250, 650],
        poly: [[160,590],[330,600],[560,570],[620,490],[800,440],[1180,440],[1190,505],[1430,545],[1450,605],[1590,650],[1590,760],[1700,880],[1780,1010],[1850,1110],[1700,1110],[1560,1040],[1300,960],[1000,870],[800,830],[560,760],[330,700],[160,650]],
        obst: [[1040,548,115,40]],
        saved: @@JSON:data/map_camp.json@@,
        pos: { '隊商の商人': [640,530], 'チャッピィ（緑）': [500,600], 'チャッピィ（青）': [345,625], 'ジミニ': [860,615], 'メエタ': [1350,575], 'ミストラ': [1430,600], '団長ロピック': [1010,650], 'クオン': [1230,650], '古びた宝箱': [1480,690], '薬草の村方面へ': [30,560] }
    },
    make: () => CAMP.it.slice()
};
Object.assign(CAMP_GATE, { gx: 1780, gy: 1060, r: 70, tx: 1000, ty: 720 });

// ---- 街道（一本道）：野営地 → 街道1 → 2 → 3 → 薬草の村 ----
const CAMP_GATE2 = { type: 'GATE', name: '薬草の村方面へ', gx: 30, gy: 560, h: 2, r: 50, to: 'road1', tx: 170, ty: 450 };
const ROADS = {
    road1: { name: '街道（野営地の先）', src: '@@BLOB:image/webp:b5e3d60b95.webp@@', spawn: [170, 450],
        poly: [[0,340],[500,450],[1000,520],[1500,590],[1900,670],[2000,700],[2000,980],[1500,900],[1000,780],[500,640],[0,500]],
        L: ['野営地へ', [70,430], 'camp', 160, 585], R: ['次の街道へ', [1930,830], 'road2', 170, 450] },
    road2: { name: '街道（森の入口）', src: '@@BLOB:image/webp:9eadec06f3.webp@@', spawn: [170, 450],
        poly: [[0,340],[600,430],[1210,490],[1230,360],[1310,200],[1390,60],[1470,50],[1520,100],[1470,230],[1430,380],[1450,510],[1800,630],[2000,690],[2000,930],[1600,860],[1200,760],[800,660],[400,620],[0,560]],
        L: ['手前の街道へ', [70,420], 'road1', 1820, 800], R: ['次の街道へ', [1930,830], 'road3', 170, 480],
        X: ['森の小道へ', [1440,110], 'forest1', 1140, 1000] },
    road3: { name: '街道（薬草の村の手前）', src: '@@BLOB:image/webp:dd97249c95.webp@@', spawn: [170, 480],
        poly: [[0,420],[500,470],[1000,540],[1500,590],[2000,650],[2000,930],[1500,850],[1000,770],[500,670],[0,540]],
        L: ['手前の街道へ', [70,480], 'road2', 1820, 800], R: ['薬草の村へ', [1930,790], 'herb', 981, 950] }
};
Object.keys(ROADS).forEach(id => {
    const R = ROADS[id];
    TOWNS[id] = {
        name: R.name, size: 12, tile: () => ({ type: 'grass', h: 2 }), houses: [], bushes: [],
        pic: { src: R.src, W: 2000, H: 1125, spawn: R.spawn, poly: R.poly, obst: [],
            pos: Object.assign({ [R.L[0]]: R.L[1], [R.R[0]]: R.R[1] }, R.X ? { [R.X[0]]: R.X[1] } : {}), extraDef: [] },
        make: () => [
            { type: 'GATE', name: R.L[0], gx: 0, gy: 0, h: 2, to: R.L[2], tx: R.L[3], ty: R.L[4], r: 80 },
            R.R[2] ? { type: 'GATE', name: R.R[0], gx: 0, gy: 0, h: 2, to: R.R[2], tx: R.R[3], ty: R.R[4], r: 80 }
                   : { type: 'GATE', name: R.R[0], gx: 0, gy: 0, h: 2, soon: true, r: 80 }
        ].concat(R.X ? [{ type: 'GATE', name: R.X[0], gx: 0, gy: 0, h: 2, to: R.X[2], tx: R.X[3], ty: R.X[4], r: 70 }] : [])
    };
});

// ---- 森（スライムの森）：4マップ。②が分かれ道のハブ、③と④は隠し通路でもつながる ----
// 歩ける範囲(poly)は目安。ゲーム内マップエディタで調整して貼り付けると上書きされる
const FOREST_GATE = (name, to, tx, ty, extra) => Object.assign({ type: 'GATE', name, gx: 0, gy: 0, h: 2, to, tx, ty, r: 70 }, extra || {});
const FOREST = {
    forest1: { name: '森の入口', src: '@@BLOB:image/webp:cd8f2176d5.webp@@', spawn: [1140, 1000],
        poly: [[880,1125],[950,1020],[920,930],[760,900],[560,810],[420,730],[330,700],[320,640],[420,610],[560,700],[780,790],[990,760],[1060,660],[1090,540],[1100,440],[1150,380],[1200,300],[1230,250],[1300,250],[1320,330],[1290,420],[1340,500],[1360,600],[1350,720],[1320,860],[1380,980],[1400,1125]],
        pos: { '街道へ': [1140, 1100], '分かれ道へ': [1265, 275] }, extraDef: [{ key: 'f1hide', x: 370, y: 655 }],
        make: () => [FOREST_GATE('街道へ', 'road2', 1330, 570), FOREST_GATE('分かれ道へ', 'forest2', 1090, 990)] },
    forest2: { name: '分かれ道の広場', src: '@@BLOB:image/webp:e541dfab2a.webp@@', spawn: [1090, 1000],
        poly: [[1000,1125],[1050,980],[990,860],[930,740],[820,660],[640,630],[500,570],[440,520],[470,470],[560,470],[640,520],[760,560],[900,545],[1050,540],[1230,520],[1330,480],[1470,400],[1620,300],[1730,190],[1790,190],[1790,260],[1700,380],[1620,500],[1500,590],[1380,660],[1230,740],[1180,860],[1190,980],[1160,1125]],
        pos: { '森の入口へ': [1090, 1100], '湿った窪地へ': [470, 462], '迷いの道へ': [1745, 200], '木こり': [780, 600] }, extraDef: [],
        make: () => [FOREST_GATE('森の入口へ', 'forest1', 1265, 400), FOREST_GATE('湿った窪地へ', 'forest3', 1780, 690), FOREST_GATE('迷いの道へ', 'forest6', 1030, 1000, { reset: 'mazeStep' }),
            { type: 'NPC', name: '木こり', gx: 0, gy: 0, h: 2, img: VIL.a, sheet: 'wood', talk: () => npcSay('木こり') }] },
    forest3: { name: '湿った窪地', src: '@@BLOB:image/webp:371e00dbbc.webp@@', spawn: [1780, 690],
        poly: [[388,270],[540,330],[850,400],[1160,460],[1400,580],[1700,620],[1960,640],[1960,740],[1700,730],[1400,690],[1160,560],[850,500],[600,440],[400,360],[340,300]],
        pos: { '分かれ道へ': [1930, 690], '木の洞': [430, 300] }, extraDef: [{ key: 'f3pond', x: 1000, y: 490 }],
        waterDef: [], lightsDef: [],
        make: () => [FOREST_GATE('分かれ道へ', 'forest2', 590, 520), FOREST_GATE('木の洞', 'forest5', 1780, 940, { hidden: true, r: 60, msg: '……木の洞の内側は、上へ続く細い空洞になっていた。登りきると、そこは見知らぬ丘の上だった。' })] },
    forest5: { name: '見晴らしの薬草畑', src: '@@BLOB:image/webp:825feeebc1.webp@@', spawn: [1780, 940],
        poly: [[470,470],[700,440],[900,450],[1150,520],[1400,570],[1700,620],[1990,680],[1990,1110],[760,1110],[700,980],[620,830],[480,640],[430,520]],
        pos: { '木の洞へ': [1930, 1040] }, extraDef: [{ key: 'f5grave', x: 640, y: 480 }],
        make: () => [FOREST_GATE('木の洞へ', 'forest3', 480, 380, { r: 60, msg: '……幹の中を伝って、下へ降りた。' })] },
    forest6: { name: '迷いの道', src: '@@BLOB:image/webp:3a159922a4.webp@@', spawn: [1030, 1000],
        poly: [[920,1125],[950,900],[940,700],[860,590],[700,570],[540,500],[440,380],[420,200],[470,60],[570,60],[560,200],[590,330],[700,430],[860,470],[930,380],[940,200],[960,40],[1090,40],[1090,200],[1090,380],[1160,470],[1300,440],[1480,330],[1590,210],[1620,110],[1740,110],[1730,230],[1660,350],[1540,480],[1380,560],[1180,600],[1140,760],[1170,950],[1180,1125]],
        pos: { '来た道へ': [1030, 1100], '左の道': [520, 90], '中央の道': [1025, 70], '右の道': [1680, 140] }, extraDef: [],
        make: () => [FOREST_GATE('来た道へ', 'forest2', 1680, 310, { reset: 'mazeStep' }), FOREST_GATE('左の道', 'forest6', 0, 0, { maze: 'L', hidden: true, r: 70, mark: [620, 500] }), FOREST_GATE('中央の道', 'forest6', 0, 0, { maze: 'C', hidden: true, r: 70, mark: [1010, 430] }), FOREST_GATE('右の道', 'forest6', 0, 0, { maze: 'R', hidden: true, r: 70, mark: [1360, 500] })] },
    forest4: { name: '熊のねぐら', src: '@@BLOB:image/webp:53c754452a.webp@@', spawn: [1010, 1000],
        poly: [[960,1125],[980,980],[960,880],[850,820],[600,780],[420,700],[380,560],[480,450],[700,420],[800,330],[900,260],[1100,250],[1250,330],[1400,420],[1650,500],[1700,620],[1600,760],[1300,820],[1060,880],[1040,1000],[1060,1125]],
        pos: { '迷いの道へ': [1010, 1100], '大熊': [1000, 430] }, extraDef: [{ key: 'f4altar', x: 1010, y: 290 }],
        make: () => [FOREST_GATE('迷いの道へ', 'forest6', 1030, 1000, { reset: 'mazeStep' })]
            .concat(flags.fbear ? [] : [{ type: 'FBOSS', name: '大熊', gx: 0, gy: 0, h: 2, r: 130, enemy: 'bear' }]) }
};
Object.keys(FOREST).forEach(id => {
    const F = FOREST[id];
    TOWNS[id] = { name: F.name, size: 12, tile: () => ({ type: 'grass', h: 2 }), houses: [], bushes: [],
        pic: { src: F.src, W: 2000, H: 1125, spawn: F.spawn, poly: F.poly, obst: [], pos: F.pos, extraDef: F.extraDef, waterDef: F.waterDef || [], lightsDef: F.lightsDef || [] }, make: F.make };
});
const GATED_CHESTS = { f4altar: 'fbear' };

// ---- 薬草の村（街道③の先） ----
TOWNS.herb = {
    name: '薬草の村', size: 14, tile: () => ({ type: 'grass', h: 2 }), houses: [], bushes: [],
    pic: {
        src: '@@BLOB:image/webp:6762667f00.webp@@', W: 2000, H: 1125, spawn: [981, 950],
        poly: [[287, 706], [359, 670], [550, 532], [837, 508], [1005, 472], [1029, 407], [1112, 371], [1196, 359], [1208, 419], [1148, 478], [1196, 526], [1352, 562], [1555, 574], [1699, 598], [1722, 670], [1651, 718], [1435, 766], [1256, 825], [1196, 909], [1196, 1029], [1136, 1126], [861, 1126], [837, 1041], [766, 957], [622, 861], [455, 766]], obst: [[1453, 562, 90, 45]],
        pos: {'街道へ': [981, 1105], '村長': [837, 535], '薬草屋の店主': [377, 684], '畑仕事の村人': [1268, 592]},
        extraDef: [{ key: 'herb1', x: 718, y: 837 }],
        lightsDef: [[835, 389], [245, 395]].map(([x, y]) => ({ x, y, t: 'lamp', s: 1 })),
        waterDef: [[[1220, 407], [1316, 383], [1543, 377], [1543, 431], [1376, 445], [1232, 433]]]
    },
    make: () => [
        { type: 'GATE', name: '街道へ', gx: 0, gy: 0, h: 2, to: 'road3', tx: 1820, ty: 800, r: 80 },
        { type: 'NPC', name: '村長', gx: 0, gy: 0, h: 2, img: VIL.e, sheet: 'mayor', talk: () => npcSay('村長') },
        { type: 'NPC', name: '薬草屋の店主', gx: 0, gy: 0, h: 2, img: VIL.b, sheet: 'herb', talk: () => { meet('herb'); npcSay('薬草屋の店主'); dialogNext = () => openShop('herb'); } },
        { type: 'NPC', name: '畑仕事の村人', gx: 0, gy: 0, h: 2, img: VIL.a, sheet: 'farmer', talk: () => npcSay('畑仕事の村人') }
    ]
};
const LDEF = {
    camp: [[1040,520,'fire',1.2],[755,372,'lamp'],[1362,472,'lamp'],[1765,828,'lamp']],
    haruden: [[956,281,'fire',1],[1103,231,'lamp'],[844,856,'lamp'],[1159,860,'lamp'],[1484,756,'lamp'],[1731,472,'lamp'],[1850,502,'lamp']],
    haruden2: [[56,328,'lamp'],[691,338,'lamp'],[1083,372,'lamp'],[1188,398,'lamp'],[871,513,'lamp'],[1210,585,'lamp'],[1822,731,'lamp']],
    inn: [[1000,269,'fire',1.4],[909,131,'candle'],[835,156,'candle'],[569,181,'lamp'],[423,231,'lamp'],[303,356,'lamp'],[188,475,'lamp'],[123,638,'lamp'],[773,885,'lamp'],[1219,888,'lamp'],[1719,269,'lamp'],[1828,481,'lamp'],[1504,94,'lamp'],[1331,419,'candle'],[1550,531,'candle'],[1381,669,'candle'],[1696,709,'candle'],[469,481,'candle'],[271,563,'candle'],[443,525,'candle']]
};
const WDEF = {
    haruden2: [[[0,432],[215,440],[290,492],[470,510],[675,548],[690,600],[520,632],[330,600],[0,605]], [[735,560],[860,550],[905,592],[940,640],[920,690],[840,715],[760,700],[700,655],[690,610]]],
    camp: [[[1280,188],[1430,192],[1510,215],[1535,240],[1470,262],[1340,262],[1295,285],[1285,330],[1240,340],[1215,300],[1270,262]]]
};
Object.keys(WDEF).forEach(k => { TOWNS[k].pic.waterDef = WDEF[k].map(poly => poly.map(([x, y]) => [x * 1.25, y * 1.25])); });
Object.keys(LDEF).forEach(k => { TOWNS[k].pic.lightsDef = LDEF[k].map(([x, y, t, s]) => ({ x, y, t, s: s || 1 })); });
// 町のショートカット: 一度話した相手は、画面上部のボタンから直接取引・利用できる
const SHORTCUTS = { smith: { l: '鍛冶屋', go: () => openShop('smith') }, goods: { l: 'よろず屋', go: () => openShop('goods') }, herb: { l: '薬草屋', go: () => openShop('herb') }, inn: { l: '宿屋', go: () => { runHeal(); showDialog('宿屋の主人', 'ゆっくり休んでいきな。……さあ、元気になったろう？'); } } };
const cmdPanel = document.getElementById('cmd-panel');
['touchstart', 'mousedown', 'touchend'].forEach(ev => cmdPanel.addEventListener(ev, e => e.stopPropagation()));
function meet(k) { flags.met = flags.met || {}; flags.met[k] = 1; townBar(); }
const TOWN_CMDS = { haruden: ['smith', 'goods', 'inn'], haruden2: ['smith', 'goods', 'inn'], inn: ['smith', 'goods', 'inn'], herb: ['herb'] };
function townBar() {
    cmdPanel.innerHTML = '';
    const add = (label, sub, on, fn) => { const b = document.createElement('button'); b.innerHTML = label + (sub ? '<small>' + sub + '</small>' : ''); if (!on) b.className = 'off';
        b.onclick = e => { e.stopPropagation(); if (gameState.mode !== 'FIELD' || evActive) return; if (!on) { sound.playBlip(300); return; } sound.playBlip(660); fn(); }; cmdPanel.appendChild(b); };
    add('☰ メニュー', '', true, () => document.getElementById('btn-menu').click());
    (TOWN_CMDS[CUR] || []).forEach(k => { const on = !!(flags.met && flags.met[k]); add(SHORTCUTS[k].l, on ? '直接' : '話すと解放', on, SHORTCUTS[k].go); });
}
let cmdShown = null;
function syncCmdPanel() { const v = gameState.mode === 'FIELD' && !evActive && !warping; if (v !== cmdShown) { cmdShown = v; cmdPanel.style.display = v ? 'grid' : 'none'; } }
function runHeal() { const p = gameState.player; p.hp = p.maxHp; flags.mp = mpMax(); flags.herbs = Math.max(flags.herbs ?? 3, 3); flags.ethers = Math.max(flags.ethers ?? 2, 2); document.getElementById('hud-hp').textContent = p.hp; sound.playBlip(800); }
let PICMAP = null;
const CELL = 20, FS = 4;
const XLOOT = {
    xmxutzs0k: () => { const P = PL(); if (!P.inv.includes('c4')) { P.inv.push('c4'); flags.newEq = 1; } return '宝箱を開けた。……商人のお守りを手に入れた！'; },
    xmxuu0804: () => { gold(300); return '宝箱を開けた。……300ゴート。しばらく食いつなげそうだ。'; }
};
XLOOT.xmxuvld8t = () => { flags.herbs = (flags.herbs ?? 3) + 3; return '宝箱を開けた。……やくそうを3つ手に入れた。'; };
XLOOT.xmxuwl8ie = () => { flags.ethers = (flags.ethers ?? 2) + 1; gold(100); return '宝箱を開けた。……エーテル1つと100ゴートを手に入れた！'; };
XLOOT.herb1 = () => { flags.herbs = (flags.herbs ?? 3) + 5; return '宝箱を開けた。……やくそうを5つ手に入れた。'; };
XLOOT.i1 = () => { gold(200); return '宝箱を開けた。……200ゴート。宿の常連の忘れ物だろうか。'; };
XLOOT.h2a = () => { flags.herbs = (flags.herbs ?? 3) + 3; return '宝箱を開けた。……やくそうを3つ手に入れた。'; };
XLOOT.xmxvn7a5f = () => { flags.ethers = (flags.ethers ?? 2) + 2; gold(150); return '宝箱を開けた。……エーテル2つと150ゴートを手に入れた！'; };
XLOOT.h2b = () => { flags.ethers = (flags.ethers ?? 2) + 2; gold(150); return '宝箱を開けた。……エーテル2つと150ゴートを手に入れた！'; };
XLOOT.f1hide = () => { MATS().dew = (MATS().dew || 0) + 3; flags.ethers = (flags.ethers ?? 2) + 1; return '茂みの奥の宝箱を開けた。……エーテルと、朝露の雫を3つ手に入れた！'; };
XLOOT.f3pond = () => { gold(200); MATS().leaf = (MATS().leaf || 0) + 4; return '宝箱を開けた。……200ゴートと、薬草の葉を4枚手に入れた！'; };
XLOOT.f5grave = () => { (flags.recipes = flags.recipes || {}).tonic = 1; MATS().leaf = (MATS().leaf || 0) + 6; return '墓石の根元に、古い箱があった。……中には色あせたレシピと、薬草の葉が詰まっていた。「元気ドリンク」のレシピを覚えた！'; };
XLOOT.f4altar = () => { flags.herbs = (flags.herbs ?? 3) + 5; flags.ethers = (flags.ethers ?? 2) + 2; return '祠の宝箱を開けた。……やくそう5つと、エーテル2つを手に入れた！'; };
const xloot = key => XLOOT[key] || (() => { gold(120); return '宝箱を開けた。……120ゴート。'; });
function polyHit(q, x, y) {
    let ins = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) ins = !ins;
    return ins;
}
function picInit(P, id) {
    P.cell = CELL; P.cols = Math.ceil(P.W / CELL); P.rows = Math.ceil(P.H / CELL); P.mask = new Uint8Array(P.cols * P.rows);
    const ed = (store.get('rp-medit') || {})[id], src = ed || P.saved;
    if (src && src.mask) src.mask.forEach((row, y) => { for (let x = 0; x < P.cols; x++) P.mask[y * P.cols + x] = row[x] === '1' ? 1 : 0; });
    else for (let y = 0; y < P.rows; y++) for (let x = 0; x < P.cols; x++) {
        const cx = (x + .5) * CELL, cy = (y + .5) * CELL; let ok = polyHit(P.poly, cx, cy);
        if (ok) for (const [ox, oy, rx, ry] of P.obst) if (((cx - ox) / rx) ** 2 + ((cy - oy) / ry) ** 2 < 1) ok = false;
        P.mask[y * P.cols + x] = ok ? 1 : 0;
    }
    P.fc = CELL / FS; P.fcols = P.cols * FS; P.frows = P.rows * FS; P.fg = new Uint8Array(P.fcols * P.frows);
    if (src && src.ff) src.ff.forEach((row, y) => { let x = 0; row.split(',').forEach(t => { const [v, n] = t.split(':'); const L = +n; if (v === '1') P.fg.fill(1, y * P.fcols + x, y * P.fcols + x + L); x += L; }); });
    else if (src && src.fg) src.fg.forEach((row, y) => { for (let x = 0; x < P.cols; x++) if (row[x] === '1') for (let dy = 0; dy < FS; dy++) P.fg.fill(1, (y * FS + dy) * P.fcols + x * FS, (y * FS + dy) * P.fcols + x * FS + FS); });
    P.water = new Uint8Array(P.fcols * P.frows);
    if (src && src.ww) rleDec(src.ww, P.water, P.fcols);
    else (P.waterDef || []).forEach(q => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; q.forEach(([x, y]) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); });
        for (let y = Math.floor(c / P.fc); y <= d / P.fc; y++) for (let x = Math.floor(a / P.fc); x <= b / P.fc; x++) if (x >= 0 && y >= 0 && x < P.fcols && y < P.frows && polyHit(q, (x + .5) * P.fc, (y + .5) * P.fc)) P.water[y * P.fcols + x] = 1; });
    P.waterDirty = true; P.wCv = null;
    P.lights = ((src && src.lights) || P.lightsDef || []).map(l => Object.assign({}, l));
    P.fgDirty = true;
    P.posUse = Object.assign({}, P.pos, src && src.pos); P.extra = ((src && src.extra) || P.extraDef || []).map(e => Object.assign({}, e));
}
function picWalk(x, y) {
    const P = PICMAP, cx = Math.floor(x / P.cell), cy = Math.floor(y / P.cell);
    if (cx < 0 || cy < 0 || cx >= P.cols || cy >= P.rows || !P.mask[cy * P.cols + cx]) return false;
    for (const o of interactables) if (o.type !== 'GATE' && ((x - o.gx) / (o.solid || 30)) ** 2 + ((y - o.gy) / 16) ** 2 < 1) return false;
    return true;
}
function townWalk(x, y) {
    if (PICMAP) return picWalk(x, y);
    const tx = Math.floor(x), ty = Math.floor(y);
    if (tx < 0 || ty < 0 || tx >= MAP_SIZE || ty >= MAP_SIZE) return false;
    if (mapGrid[ty][tx].block) return false;
    for (const hs of HOUSES) if (Math.abs(x - hs.gx) < 1.3 && Math.abs(y - hs.gy) < 1.1) return false;
    return true;
}
function setMap(id, gx, gy) {
    CUR = id; flags.map = id; PICMAP = null;
    mapGrid.length = 0; interactables.length = 0; bushes.length = 0; birds.length = 0;
    {
        const T = TOWNS[id]; PICMAP = T.pic || null; MAP_SIZE = T.size; HOUSES = T.houses.map(h => ({ gx: h.gx, gy: h.gy, h: 2 }));
        if (PICMAP) {
            HOUSES = []; if (!PICMAP.img) { PICMAP.img = new Image(); PICMAP.img.src = PICMAP.src; }
            picInit(PICMAP, id);
            PICMAP.extra.forEach(e => GATED_CHESTS[e.key] && !flags[GATED_CHESTS[e.key]] ? 0 : interactables.push({ type: 'CHEST', name: '宝箱', key: e.key, gx: e.x, gy: e.y, h: 2, opened: !!(flags.chests && flags.chests[e.key]), loot: xloot(e.key) }));
            T.make().forEach(o => { if (o.type === 'CHEST' && id !== 'camp') return; const p = PICMAP.posUse[o.key || o.name]; if (!p) return; o.gx = p[0]; o.gy = p[1]; if (o.type === 'CHEST' && o.key) o.opened = !!(flags.chests && flags.chests[o.key]); interactables.push(o); });
            if (gx === undefined) { gx = gameState.player.gx; gy = gameState.player.gy; }
            if (!picWalk(gx, gy) && !MEDIT.on) {   // 到着点が歩けない場合は、指定位置にいちばん近い歩ける場所へ（編集でマスクが変わっても入口に戻されない）
                let found = null;
                for (let r = 12; r <= 480 && !found; r += 12) for (let a = 0; a < 24; a++) { const x = gx + Math.cos(a * Math.PI / 12) * r, y = gy + Math.sin(a * Math.PI / 12) * r; if (picWalk(x, y)) { found = [x, y]; break; } }
                if (found) { gx = found[0]; gy = found[1]; } else { gx = PICMAP.spawn[0]; gy = PICMAP.spawn[1]; }
            }
        } else {
        for (let y = 0; y < MAP_SIZE; y++) { const row = []; for (let x = 0; x < MAP_SIZE; x++) row.push(Object.assign({ x, y, seed: (x * 37 + y * 91) % 100 }, T.tile(x, y))); mapGrid.push(row); }
        T.bushes.forEach(([bx, by]) => { bushes.push({ gx: bx, gy: by, h: 2 }); mapGrid[Math.floor(by)][Math.floor(bx)].block = true; });
        T.make().forEach(o => { if (o.type === 'CHEST') o.opened = !!(flags.chests && flags.chests[o.key]); interactables.push(o); });
        [[6.3, 8.1], [8.8, 10.4]].forEach(([bx, by]) => birds.push({ gx: bx, gy: by, homeGx: bx, homeGy: by, h: 2, alt: 0, flying: false, vx: 0, vy: 0, vz: 0, timer: 0 }));
        }
    }
    MAP_LEFT = -MAP_SIZE * 32 - 8; mapImage = null; waterDots.length = 0; townBar();
    if (gx !== undefined) { gameState.player.gx = gx; gameState.player.gy = gy; }
    if (id === 'camp') { applyWorld(); [CAMP_GATE, CAMP_GATE2].forEach(G => { const gp = PICMAP.posUse && PICMAP.posUse[G.name]; if (gp) { G.gx = gp[0]; G.gy = gp[1]; } }); }
}
let warping = false;
function warp(id, gx, gy) {
    if (warping || gameState.mode !== 'FIELD') return; warping = true; gameState.mode = 'EVENT';
    gameState.input.moveX = gameState.input.moveY = 0;
    evFade.style.transition = 'opacity .3s'; evFade.style.opacity = 1; sound.playBlip(520);
    setTimeout(() => {
        setMap(id, gx, gy);
        setTimeout(() => {
            evFade.style.opacity = 0; warping = false;
            if (!evActive) gameState.mode = 'FIELD';
            if (TOWNS[id] && TOWNS[id].enter) TOWNS[id].enter();
            saveGame();
        }, 350);
    }, 350);
}
const MAZE_ROUTE = ['L', 'R', 'C'];   // 左 → 右 → 中央
function mazeGo(o) {
    const sp = PICMAP.spawn; let st = flags.mazeStep || 0;
    const go = (to, x, y) => warp(to, x, y);   // テロップなし。木こりのヒントとどんぐりだけが頼り
    if (MAZE_ROUTE[st] === o.maze) {
        st++; flags.mazeStep = st;
        if (st >= MAZE_ROUTE.length) { flags.mazeStep = 0; go('forest4', 1010, 1000); }
        else go('forest6', sp[0], sp[1]);
    } else { flags.mazeStep = 0; go('forest6', sp[0], sp[1]); }
}
function checkBoss() {
    const p = gameState.player;
    for (const o of interactables) if (o.type === 'FBOSS' && gameState.mode === 'FIELD' && !MEDIT.on && Math.hypot(p.gx - o.gx, p.gy - o.gy) < o.r) {
        battleDone = () => {
            if (lastBattleWin) { flags.fbear = 1; MATS().claw = (MATS().claw || 0) + 2; setMap(CUR); showDialog('クロド', '……倒した。奥の祠に、何かありそうだ。（大熊の爪を2つ手に入れた）', 'smile'); }
            else { const sp = PICMAP.spawn; p.gx = sp[0]; p.gy = sp[1]; }
        };
        startBattle(o.enemy); return;
    }
}
function checkGate() {
    if (warping) return;
    const p = gameState.player;
    for (const o of interactables) if (o.type === 'GATE' && (PICMAP ? (o.r ? Math.hypot(p.gx - o.gx, p.gy - o.gy) < o.r : (Math.abs(p.gx - o.gx) < 120 && p.gy > o.gy - 30)) : Math.hypot(p.gx - o.gx, p.gy - o.gy) < 0.85)) { if (o.maze) return mazeGo(o); if (o.reset) flags[o.reset] = 0; if (o.soon) { p.gx = o.gx - 160; showDialog('ジミニ', '薬草の村は、もうすぐそこだ。……この先は、まだ準備中らしい。'); return; } if (o.msg && !(flags.found && flags.found[o.name])) { (flags.found = flags.found || {})[o.name] = 1; sound.playBlip(1000); dialogNext = () => { gameState.mode = 'FIELD'; warp(o.to, o.tx, o.ty); }; showDialog('クロド', o.msg); return; } return warp(o.to, o.tx, o.ty); }
}

/**
 * タクティクスオウガ風の重厚な石組み民家を描画する関数（スクショ1枚目右上・2枚目中央参考）
 */
function drawTacticsHouse(ctx, gx, gy, h) {
    const base = gridToScreen(gx, gy, h);
    const x = base.x;
    const y = base.y;

    // 影
    ctx.fillStyle = 'rgba(15, 20, 15, 0.45)';
    ctx.beginPath();
    ctx.moveTo(x - 68, y + 10);
    ctx.lineTo(x, y + 46);
    ctx.lineTo(x + 74, y + 8);
    ctx.lineTo(x, y - 26);
    ctx.closePath();
    ctx.fill();

    // 左壁（木組み＆漆喰壁）
    ctx.fillStyle = '#7c6f5b';
    ctx.beginPath();
    ctx.moveTo(x - 60, y - 34);
    ctx.lineTo(x, y - 4);
    ctx.lineTo(x, y + 36);
    ctx.lineTo(x - 60, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2d261e';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 木組みの柱・梁（左壁）
    ctx.strokeStyle = '#3b2e21';
    ctx.lineWidth = 2.5;
    for (let i = 1; i <= 3; i++) {
        const px = x - 60 + i * 15;
        const py = y - 34 + i * 7.5;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, py + 40);
        ctx.stroke();
    }
    // 窓（暖色の灯り）
    ctx.fillStyle = '#eab308';
    ctx.fillRect(x - 42, y - 8, 8, 10);
    ctx.fillRect(x - 22, y + 2, 8, 10);

    // 右壁（石造り＆扉）
    ctx.fillStyle = '#5c5346';
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x + 60, y - 34);
    ctx.lineTo(x + 60, y + 6);
    ctx.lineTo(x, y + 36);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2d261e';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 木の扉
    ctx.fillStyle = '#452715';
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 8);
    ctx.lineTo(x + 32, y + 1);
    ctx.lineTo(x + 32, y + 20);
    ctx.lineTo(x + 18, y + 27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 切妻屋根（スレート瓦の質感・青灰色の格子模様）
    // 左側屋根面
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(x - 66, y - 32);
    ctx.lineTo(x - 32, y - 74);
    ctx.lineTo(x + 32, y - 42);
    ctx.lineTo(x - 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // スレート瓦の質感ライン
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    for (let r = 1; r <= 4; r++) {
        const t = r / 5;
        ctx.beginPath();
        ctx.moveTo(x - 66 + 34 * t, y - 32 - 42 * t);
        ctx.lineTo(x - 2 + 34 * t, y - 42 * t);
        ctx.stroke();
    }

    // 右側切妻壁
    ctx.fillStyle = '#6b5e4c';
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x + 32, y - 42);
    ctx.lineTo(x + 64, y - 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2d261e';
    ctx.stroke();
}

