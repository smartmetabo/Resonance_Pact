# game.html 肥大化対策（案）

## 実施済み（2026-12-25）: 段階A(データJSON化)・段階B(コード分割)。残りは段階C

## 現状（2026-12-25 計測）
- `src/game.html` 4,082行 / 352KB（画像・音は blobs に外出し済み）。内訳: CSS 14KB、JS 303KB。
- うち「データ」が約 45%：マップのマスク(saved.mask)4行で約57KB、`SPRD` 16KB、`CHAPTERS` 約20KB、他に1行400字超が20本(計86KB)。
- 関数は166個。大きいのは runSteps(20KB)・bgm(19KB)・renderBattle(8KB)。ロジックだけなら約150KB。
- 困りごと: AIが全体を読むと約9万トークン。編集は文字列置換のため一意性に苦労。Muse(PR)とClaudeが同じファイルを触ると衝突しやすい。

## 方針: 「分割して、ビルドで1枚に戻す」（挙動は変えない）
既存の `tools/join.py` に `@@INCLUDE:パス@@` を足すだけ。出力は今まで通り単体HTML、通常の `<script>` を順に連結するので動作・スコープは同じ。ES module や bundler は使わない。

### 段階A（低リスク・効果大）データを外へ
- `src/data/maps.json` … マスク・保存済みマップ（約57KB）。`src/data/sprites.json`（SPRD/FACES_EXTRA）。
- `tools/chapters.py` の出力先を `src/js/chapters.js` に変更 → 「貼り込み」手作業を廃止。
- 検証: 分割前後の join 出力が **完全一致**（diff）。

### 段階B コードを節ごとに分割（目安 各400行以下）
`src/js/` に連番で: 00_core / 10_audio_bgm / 20_maps_towns / 30_field_render / 40_battle / 50_menu_shop_craft / 60_map_editor / 70_events_cine / 80_chapters。節の区切りコメントはすでにあるので、その位置で切るだけ。
- 検証: join 出力一致 → ch1〜10 通しテスト1回。

### 段階C（任意）
- 使われていない旧ピクセル絵（knight/bird/bush 等）の掃除、重複処理の整理。
- 公開版 index.html(約7.4MB)の軽量化: 小さめの blob も assets ファイル化（読み込み改善）。

## 効果
- 1回の作業で読むのは該当ファイルだけ（数千トークン）。置換の取り違えが減る。
- Muse の PR と Claude の変更が別ファイルになり衝突しにくい。
- 他AIへの引き継ぎが楽（ファイル名＝役割）。

## 注意
- 順序依存（const の初期化順）があるので、連番を守る。
- 段階Aの前に Muse の未マージPRが無いことを確認する（衝突回避）。
