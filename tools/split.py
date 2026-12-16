# 単体HTML → src/game.html（コードのみ）＋ src/blobs/（埋め込み素材）に分解
import re, sys, base64, hashlib, pathlib
src = pathlib.Path(sys.argv[1]).read_text()
out = pathlib.Path('src'); (out/'blobs').mkdir(parents=True, exist_ok=True)
EXT = {'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','audio/mpeg':'mp3'}
def save(raw, ext):
    name = hashlib.sha1(raw).hexdigest()[:10] + '.' + ext
    (out/'blobs'/name).write_bytes(raw); return name
def d(m):
    mime, b64 = m.group(1), m.group(2)
    return '@@BLOB:%s:%s@@' % (mime, save(base64.b64decode(b64), EXT.get(mime, 'bin')))
src = re.sub(r"data:([a-z0-9]+/[a-z0-9+.-]+);base64,([A-Za-z0-9+/=]{1000,})", d, src)
src = re.sub(r"'((?:SUQz|//)[A-Za-z0-9+/=]{1000,})'", lambda m: "'@@RAWMP3:%s@@'" % save(base64.b64decode(m.group(1)), 'mp3'), src)
(out/'game.html').write_text(src)
print('game.html', len(src)//1024, 'KB')
