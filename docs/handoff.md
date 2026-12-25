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
- ジミニのHP/MPは固定表示(40/8)。被弾・回復は未実装
- 敵4体以上の2列配置は未実装（現状は最大3体）
- 左手モードはフィールド／メニュー未対応

## デバッグ戦闘テスト統合＋敵待機アニメ4体（2026-12-25、PR #6 マージ済み）
- 戦闘テストは1つに統合。敵選択は `ENEMIES` から自動生成、体数1〜3。テスト後は HP/金/経験値/素材/調合品/MP/消耗品を開始前に戻す。
- 待機アニメ4体（slime/shroom/boar/treasure、各6コマ）は `src/blobs/` と `assets/enemies/` に配置済み（SHA1一致確認）。受け渡し用b64は削除済み。
- 旧静止画（blob f2d6848963 / 4c0197c663 / ad01478031 / 54c60b5fbf と assets/enemies の slime_forest / boar / shroom / slime_treasure.png）は未使用。削除はユーザー判断。
- トレジャースライムは絵に王冠があるので、ボス用の描き足し王冠を出さない。

### 次にやること
- [ ] 実機で敵選択の操作感と、green/shroom/boar/treasure のアニメの大きさ・足元・速さ（ミュゼ／ユーザー）
- [ ] 指1本操作・メニュー「設定」の実機確認（上の未完了リスト）
- [ ] 正式公開の前にデバッグ戦闘テストのUIを隠すか決める

## v0.89 の次にやること（2026-12-25）
- [ ] ユーザー：`unused_candidates/README.md` を見て、消すフォルダ／番号を決める（Claudeが削除）
- [ ] 敵が1体のときの名前・データの出し方を決める
- [ ] 実機で「戻る」ボタンなしの操作感、HPバーの位置
- ミュゼへ：素材の未使用判定は分割後の `src/` 全体を対象にする（分割前の game.html では不足）
