const gameState = {
    mode: 'TITLE', // 'TITLE' | 'FIELD' | 'DIALOG' | 'BATTLE'
    player: {
        hp: 50,
        maxHp: 50,
        gold: 0,
        gx: 5.5, // グリッド座標 X
        gy: 6.5, // グリッド座標 Y
        facingLeft: false,
        stepDistance: 0
    },
    input: {
        active: false,
        startX: 0,
        startY: 0,
        moveX: 0,
        moveY: 0,
        touchStartTime: 0
    },
    battle: {
        playerAtb: 0,
        enemyAtb: 0,
        enemyHp: 45,
        enemyMaxHp: 45,
        enemyName: 'スライムナイト',
        isEnding: false
    }
};

/**
 * ==========================================
 * 3. タクティクスオウガ風 クォータービュー2Dマップエンジン
 * ==========================================
 */
const viewport = document.getElementById('game-viewport');
const canvas = document.getElementById('iso-canvas');
const ctx = canvas.getContext('2d');

// アイソメトリック・タイルサイズ（2:1の正統クォータービュー比率）
const TILE_W = 64;
const TILE_H = 32;
const ELEV_H = 16; // 1段の高さ

// マップデータ (12x12)
// type: 'grass' | 'stone' | 'water' | 'cliff'
let MAP_SIZE = 12;
const mapGrid = [];
for (let y = 0; y < MAP_SIZE; y++) {
    const row = [];
    for (let x = 0; x < MAP_SIZE; x++) {
        let type = 'grass';
        let h = 2; // 基本高度

        // 左下側の水辺エリア（スクショ1枚目左下参考）
        if (x <= 2 && y >= 8) {
            type = 'water';
            h = 1;
        } else if ((x === 3 && y >= 7) || (x <= 3 && y === 7)) {
            type = 'stone'; // 水辺の石畳護岸
            h = 2;
        }
        // 奥側の石垣高台（スクショ1枚目上部参考）
        else if (y <= 2 && x <= 6) {
            type = 'grass';
            h = 4;
        } else if (y === 3 && x <= 6) {
            type = 'stone';
            h = 3;
        }
        // 石畳の街道
        else if ((x === 5 && y >= 3 && y <= 9) || (y === 6 && x >= 3 && x <= 9)) {
            type = 'stone';
            h = 2;
        }
        // 右下の崖縁
        else if (x >= 10 || y >= 10) {
            type = 'grass';
            h = 1;
        }

        // テクスチャ用のシード値
        const seed = (x * 37 + y * 91) % 100;
        row.push({ x, y, type, h, seed });
    }
    mapGrid.push(row);
}

// グリッド座標 -> 画面アイソメトリック座標変換
function gridToScreen(gx, gy, gz = 0) {
    const sx = (gx - gy) * (TILE_W / 2);
    const sy = (gx + gy) * (TILE_H / 2) - gz * ELEV_H;
    return { x: sx, y: sy };
}

// 画面移動ベクトル -> グリッド移動ベクトル逆変換（直感的な360°操作のため）
function screenVecToGridVec(dx, dy) {
    const len = Math.hypot(dx, dy);
    if (len === 0) return { x: 0, y: 0 };
    // 画面上の速さを全方向で一定にする（アイソメは縦が潰れるので、従来は上下だけ遅く感じた）
    const ux = dx / len, uy = dy / len, power = Math.min(1, len), C = 36;
    return { x: (ux / (TILE_W / 2) + uy / (TILE_H / 2)) * 0.5 * C * power, y: (uy / (TILE_H / 2) - ux / (TILE_W / 2)) * 0.5 * C * power };
}

// 質感のあるドット絵スプライト生成関数
