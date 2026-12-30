# src/game.html ＋ src/blobs/ → 単体HTML（遊べる1ファイル）。 使い方: python3 tools/join.py 出力先.html
import re, sys, base64, pathlib, json
out = pathlib.Path('src'); s = (out/'game.html').read_text()
while re.search(r'^@@INCLUDE:', s, re.M):   # 分割ファイルを順に差し込む（入れ子OK）
    s = re.sub(r'^@@INCLUDE:([^@]+)@@\n', lambda m: (out/m.group(1)).read_text(), s, flags=re.M)
def b64(n):  # .b64.txt はbase64テキストのまま埋め込む（バイナリをpushできない経路用。デコードすれば通常のblobになる）
    p = out/'blobs'/n
    return p.read_text().strip() if n.endswith('.b64.txt') else base64.b64encode(p.read_bytes()).decode()
s = re.sub(r"@@JSON:([^@]+)@@", lambda m: json.dumps(json.loads((out/m.group(1)).read_text()), ensure_ascii=False), s)
s = re.sub(r"@@BLOB:([^:]+):([^@]+)@@", lambda m: 'data:%s;base64,%s' % (m.group(1), b64(m.group(2))), s)
s = re.sub(r"@@RAWMP3:([^@]+)@@", lambda m: b64(m.group(1)), s)
pathlib.Path(sys.argv[1]).write_text(s); print('wrote', sys.argv[1], len(s)//1024, 'KB')
