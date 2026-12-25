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

## 現在の状態（2026-12-25 Claude）
- 荷馬車の商人・木こり(v6)の顔グラは反映済み。
- 戦闘UIは `docs/battle_ui_spec.md` の段階1〜3を実装済み（progress.md v0.83〜v0.87）。戦闘UIの担当はClaude、画像はミュゼ＋ユーザー。

### 未完了（ミュゼに手伝ってほしい表示確認）
- [ ] 実機（IronFox等）で戦闘画面：指1本操作(v0.86)、ドラッグ距離(28px)、指を離して決定する にげる/AUTO、AUTO解除、開戦時の猶予1秒、左手モード、メニュー「設定」、AUTO×3の速さ、ログの読みやすさ
- [ ] 背の低い画面(360×640相当)：敵の頭上HPバーが右上の敵情報パネル／左手モードの「にげる」付近と重なる
- [ ] 第1〜10章の通しプレイ（自動テストは戦闘単体のみ）
- [ ] 味方3人の戦闘絵の大きさ・足元が、下端のログ帯と合っているか

### 未完了（素材・仕様）
- キングスライム（ENEMIES.boss）だけ旧ドット描画（drawSlime）のまま。他の敵に合わせた絵が必要
- ジミニのHP/MPは固定表示(40/8)。被弾・回復は未実装
- 敵4体以上の2列配置は未実装（現状は最大3体）
- 左手モードはフィールド／メニュー未対応

## デバッグ戦闘テスト統合＋敵待機アニメ4体（2026-12-25 ミュゼ、PR確認待ち）
- 戦闘テストを1つに統合し、実装済み敵データを現在地によらず試せるデバッグ空間にした（旧「ボス戦テスト」ボタンは削除、キングスライム boss は選択肢内）。
- 敵選択は `ENEMIES` から動的生成（通常敵／未配置・ボス／ストーリー敵、同名はキー併記）。既定は もりスライム green、ランダム（現在地のエンカウント表）も選択可。体数は1〜3体（既定1体、pack/countのランダム化を抑える）。
- 特定敵を選ぶと背景は敵定義の `bg`、なければ敵に合う既定背景（現在マップに依存しない）。
- 隔離: 開始前に HP/maxHp/金/`flags.pl`（経験値・レベル）/`flags.mats`/`flags.crafted`/MP・キュアハーブ・エーテル/`rp-battles` を退避し、`battleDone` で復元する。ストーリー敵・ボスを試しても進行・報酬・消耗は本編に残らない想定（実機未確認）。ボス/ストーリー敵は従来どおり逃走不可。guest/scripted/bgm は敵データどおり再現する。
- 待機アニメ組み込み: 森スライム(slime)/毒キノコ(shroom)/大イノシシ(boar)/トレジャースライム(treasure) を `FOE_FRAMES` 6コマ・fps4 に追加。高さ150pxに最適化済み（wolf/wasp/lava と同程度）。新シートは被写体がコマの約93%のため `imgH` を約7%上げて見た目の大きさを維持（green/slimeQ 64→68、boar 90→96、shroom 74→79、treasure 92→98）。
- ⚠ 画像はコネクタでバイナリを直接pushできないため、受け渡し用 base64 を `docs/*_idle_6f.png.b64.txt` に置いた。マージ前（またはマージ直後）に Claude 側でデコードして配置し、b64ファイルは削除してほしい:
  - `docs/slime_forest_idle_6f.png.b64.txt` → `src/blobs/fba4296023.png` ＋ `assets/enemies/slime_forest_idle_6f.png`（1230×150）
  - `docs/shroom_idle_6f.png.b64.txt` → `src/blobs/f26e81e860.png` ＋ `assets/enemies/shroom_idle_6f.png`（810×150）
  - `docs/boar_idle_6f.png.b64.txt` → `src/blobs/25d5a2d673.png` ＋ `assets/enemies/boar_idle_6f.png`（990×150）
  - `docs/slime_treasure_idle_6f.png.b64.txt` → `src/blobs/f2539e6ca3.png` ＋ `assets/enemies/slime_treasure_idle_6f.png`（1248×150）
  - blob名は内容のSHA1先頭10桁（`tools/split.py` の規則）。デコード後に一致を確認すること。配置前に `tools/join.py` を回すと上記blobが無くて失敗する。
- テスト手順: ビルド/公開反映後、フィールド右上の敵選択で対象を選び体数を決めて「⚔️ 戦闘テスト」。4体のアニメの動き・大きさ・足元、他敵（wolf/wasp/lava/bear/red/boss/ストーリー敵）の表示、戦闘後にHP/金/経験値/素材/消耗品が戻っているかを確認。
- 戦闘UI修正（Claude担当）と並行する場合は、このPRの差分（body.htmlのデバッグUI、`70_battle_commands.js` 末尾のデバッグハンドラ、`60_battle_base_status.js` の FOE_IMG/FOE_FRAMES/imgH）と競合しないか確認してからマージ順を決めること。公開版への反映はClaude側のビルドが必要。
