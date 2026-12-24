# 引き継ぎメモ（ステージ① 完了）
- フィールドの主人公をチビスプライトに差し替え（バンダナ無し版 kurodo_nb ↔ ジミニ死亡後 kurodo）。
- NPC: ジミニ / 団長ロピック / クオン（仮セリフ）。会話顔グラは jimini_* / ropikku_normal / kuon_normal。
- コード: `SPR`/`SPRD`（アトラス）、`drawSpr(g,who,anim,i,x,y,sc,flip)`、`FIELD_SC=0.45`。
- 次: ② 戦闘をFF風（味方右・敵左）に作り直し（敵アトラス soldier/captain/knight は未組込）、③ 第1〜4章。

## 役割分担（2026-12-25）
- ミュゼ（Muse）：素材制作（肖像・スプライト・敵アニメ等）、表示崩れの下調べ、修正PRの作成。GitHub接続済み。
- Claude：本体実装（src/game.html）、ビルド、公開版の更新。
- ユーザー：素材と案の提供、最終確認。
- 修正はPR経由で行い、Git履歴で戻せるようにする。公開版への反映はClaude側で行う。
- 直近：PR #1（NPC表示崩れ修正、IronFoxで影だけ残る問題）をマージ済み。次回ビルド時に公開版へ反映してほしい。

## ソース構成（2026-12-25 分割済み）
- `src/game.html` は枠だけ（34行）。中身は `@@INCLUDE:...@@` で差し込む。`python3 tools/join.py 出力.html` で従来どおり単体HTMLになる。
- 編集するのは分割後のファイル: `src/js/NN_名前.js`（連番順に連結。順序依存あり）、`src/css/`、`src/html/body.html`、`src/data/*.json`（マップのマスク・スプライト定義。`@@JSON:` で差し込み）。
- 台本 `CHAPTERS` は `src/js/99a_chapters_data.js`（`tools/chapters.py` の出力とは現在ずれがある。台詞は直接このファイルを直す）。
- `tools/split.py`（単体HTML→分解）は旧構成用。使わない。
- ファイル一覧: 10_audio / 20_state_grid / 30_sprites_objects / 40_towns_maps / 50_ground_npcsheets / 55_npc_lines / 60_battle_base_status / 70_battle_commands / 80_title_save_events / 85_screens / 88_render / 90_map_editor / 92_menu / 94_shop_craft / 96_events / 97_cine / 98_sprites_npcs / 99a_chapters_data / 99_chapters

## 顔グラ幅チェック（2026-12-25 ミュゼ確認）
- 荷馬車の商人: 修正版 `assets/characters/npc/wagon_merchant_face_v2.webp`（192×224、背景RGB(202,197,168)）を素材側で確認し、違和感なしでOK。`FACES.caravan` の埋め込みblob `src/blobs/c2c207979f.webp` と同一ファイルであることも確認済み。置換は完了しているので、Claude側の追加作業はなし。次回ビルド・公開反映時にそのまま使ってほしい。
- 木こり: ユーザーが斧頭1.25倍の真ん中案を採用（実物の刃は意外と小さいため1.45倍は大きすぎ、現行v5は少し小さい、という判断）。素材側で `woodcutter_face_v6.webp`（192×224、背景RGB(202,197,168)、9028 bytes、sha256 3c8eb307c4dbb8504667ac2dc4dbef2b90bd08824256a9b48bc3d5cdf9019846）を作成済み。顔・服はv5のまま、斧頭だけ1.25倍で左端余白は96換算x=3を維持。受け渡し用に `docs/woodcutter_face_v6.webp.b64.txt` を置いたので、Claude側でbase64をデコードしてsha256を検証し、`assets/characters/npc/woodcutter_face_v6.webp` に配置、blob化して `FACES.woodcutter`（`src/js/50_ground_npcsheets.js`、現行 `25739b8139.webp`）を差し替え、受け渡し用txtは削除してほしい。
- PR #2（戦闘UI段階2＋顔グラ切れ修正）のマージを確認済み。
