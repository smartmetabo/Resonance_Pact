# tools/
- `split.py` / `join.py` … 単体HTML ⇄ `src/`（コード＋blobs）。往復で完全一致を確認済み。
- `slicer.py` … スプライトシート（assets/ の A/B/C・敵・NPC）をマゼンタ背景から切り出して `sliced.pkl` を作る。
- `atlas.py` … 切り出し結果を拡縮・パックして WebP アトラス＋JSON（`out/spr_*.webp/json`）を作る。
- `build_pub.py` … 単体HTMLを公開用（`pub/index.html`＋`pub/assets/`）に分割。Artifact は16MB制限のため。
- 依存: Python3, numpy, scipy, Pillow。slicer/atlas は作業ディレクトリに `spr/` 前提のパスあり（`R=` を確認）。
