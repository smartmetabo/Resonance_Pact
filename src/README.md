# src/ — ゲーム本体
- `game.html` … ゲームのコード（約2400行・113KB）。画像/音声/動画の埋め込みは `@@BLOB:…@@` / `@@RAWMP3:…@@` に置換済み。**コードの修正はここだけ**。
- `blobs/` … 埋め込み素材の実体（webp/png/jpg/mp3/mp4。ファイル名は内容のハッシュ）。
- 遊べる1ファイルに戻す: `python3 tools/join.py out.html`
- 公開用に分割: `python3 tools/build_pub.py`（入力は単体HTML）
- 単体HTMLから分解し直す: `python3 tools/split.py 単体.html`（blobsが増える。不要blobは手動で削除）
- 新しい素材を埋め込むときは、dataURIを `@@BLOB:mime:ファイル名@@` にしてblobsへ置く。
