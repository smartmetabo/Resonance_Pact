# 公開ページ用：曲と大きい絵を別ファイルに分ける（pub/index.html + pub/assets/）
import base64, hashlib, pathlib, re, shutil
src=pathlib.Path('rpg_page.html').read_text()
out=pathlib.Path('pub'); shutil.rmtree(out,ignore_errors=True); (out/'assets').mkdir(parents=True)
def save(b64,ext):
    d=base64.b64decode(b64); name=f'assets/{hashlib.sha1(d).hexdigest()[:10]}.{ext}'; (out/name).write_bytes(d); return name
src=re.sub(r"data:image/jpeg;base64,([A-Za-z0-9+/=]{20000,})",lambda m:save(m[1],'jpg'),src)
src=re.sub(r"data:image/webp;base64,([A-Za-z0-9+/=]{20000,})",lambda m:save(m[1],'webp'),src)
src=re.sub(r"data:video/mp4;base64,([A-Za-z0-9+/=]{20000,})",lambda m:save(m[1],'mp4'),src)
src=re.sub(r"'((?:SUQz|//)[A-Za-z0-9+/=]{20000,})'",lambda m:"'"+save(m[1],'mp3')+"'",src)
(out/'index.html').write_text(src)
for f in sorted(out.rglob('*')):
    if f.is_file(): print(f.relative_to(out), f.stat().st_size//1024,'KB')
