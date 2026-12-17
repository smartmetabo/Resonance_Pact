# asset_list.md — 素材一覧（GitHub上の実在ファイルのみ）

ルート: `assets/`。生成プロンプトは `docs/asset_prompts.md`。ゲーム内では下記を切り出して `SPRD` 等に埋め込み済み（元ファイルは原本）。

## キャラクター `assets/characters/<name>/`
| キャラ | 顔 `faces/` | スプライト `sprites/` | 状態 |
|---|---|---|---|
| クロド kurodo | `kurodo_face_{normal.jpeg,angry,sad,smile,surprise}.png`（旧・正面系）<br>`kurodo_nb_face_{normal.png,smile,sad,surprise,angry}.webp`（バンダナなし期の顔・傷あり） | **バンダナあり**: `kurodo_field_sheetA.png`（フィールド）, `kurodo_battle_sheetB.png`, `kurodo_battle_sheetC.png`<br>**バンダナなし**: `kurodo_nb_field_sheetA.webp`, `kurodo_nb_battle_sheetB.webp`, `kurodo_nb_battle_sheetC.webp`<br>旧PixelLab GIF: `kurodo_{walking,running}_{north,south}-{east,west}.gif`（未使用） | 全揃い。nb顔の表情対応は推測 |
| ジミニ jimini | `jimini_face_{normal,smile,sad,surprise,angry}.png`, `jimini_portrait_ref.png` | `jimini_field_sheetA.png`, `jimini_battle_sheetB.png`, `jimini_battle_sheetC.png` | 全揃い |
| ロピック ropikku | `ropikku_face_normal.png` | `ropikku_field_idle_sheet.png` | 顔1枚・待機のみ（団長の戦闘絵なし） |
| クオン kuon | `kuon_face_normal.png` | `kuon_field_idle_sheet.png` | 顔1枚・待機のみ |
| エマ（姫） | なし | なし | 未作成（第3幕） |
| メエタ meeta | `meeta_face_normal.png`（予定の置き場） | なし | 顔は生成済み・アップロード待ち |
| ミストラ mistora | `mistora_face_normal.png`（予定の置き場） | なし | 同上 |
| モブ団員 mob | `mob_a_face.png` / `mob_b_face.png` / `mob_c_face.png`（予定） | なし | 同上 |

シート構成: A=フィールド（idle/walk/run×SE・NE）、B=戦闘（idle,ready,advance,return,attack,special）、C=戦闘（guard,hit,down,lowhp,victory,item,flee）。

## 敵 `assets/enemies/`
`imperial_soldier_sheet.png`, `imperial_captain_sheet.png`, `black_moon_knight_sheet.png`（idle/attack/hit/defeat。ゲーム用アトラスは作成済・未組込）

## 見本 `assets/reference/`
`style_sheet_jimini_chibi.png`（絵柄見本・左上の大キャラは使わない）, `character_sheet_kurodo_chibi.png`（クロド見本。ミニキャラに傷は入れない）, `README.md`

## 背景 `assets/backgrounds/`
`forest.png`, `landscape.png`, `ruins.png`, `town.png`, `flames_of_war.jpeg`

## 音声 `assets/bgm/`
| ファイル | 用途（ゲーム内での使用は未確認の項目あり） |
|---|---|
| `opening.mp3` | オープニング/タイトル |
| `battle.mp3` | 通常戦闘 |
| `boss.mp3` | ボス戦 |
| `journey_daytime.mp3` | 旅・昼（第1〜2章。組込済 `journey`） |
| `giminis_last_breath.mp3` | ジミニ死亡場面（第4章。組込済 `last`） |
| `kehai.mp3` | 国境の気配（第3章。組込済） |
| `kaimetu.mp3` | 壊滅戦（第4章・騎士戦。組込済） |
| `yaei.mp3` | 野営地（第2章夜。組込済） |

## 動画 `assets/videos/`
`opening1.mp4`（オープニング。ゲームに組込済）

## ゲーム内埋め込み（作業環境、GitHub外）
`scratchpad/spr/out/spr_{kurodo,kurodo_nb,jimini,ropikku,kuon,soldier,captain,knight}.{webp,json}`（アトラス。ゲームに埋め込み済みの実体は `src/blobs/`）。切り出し・アトラス生成ツールは `tools/slicer.py`・`tools/atlas.py`。
