# src/npc_lines.json → docs/npc_dialogue.md（読む用の一覧を自動生成）。使い方: python3 tools/npc_md.py
import json, pathlib
d = json.loads(pathlib.Path('src/npc_lines.json').read_text())
cond = d['_conditions']; out = ['# NPCセリフ一覧', '', '元データは `src/npc_lines.json`。セリフを直したいときはそのファイルの `lines` を書き換える（このMDは `python3 tools/npc_md.py` で再生成）。', '',
    '条件: ' + ' / '.join('`%s`＝%s' % (k, v) for k, v in cond.items()), '']
places = {}
for k, v in d.items():
    if k.startswith('_'): continue
    places.setdefault(v['place'], []).append((k, v))
for pl, items in places.items():
    out += ['## ' + pl, '']
    for k, v in items:
        out += ['### %s（表示名: %s／顔: %s）' % (k, v.get('name', k), v.get('face') or 'なし'), '', '| 条件 | セリフ |', '|---|---|']
        out += ['| %s | %s |' % (cond.get(ck, ck), t.replace('\n', '<br>')) for ck, t in v['lines'].items()]
        out.append('')
pathlib.Path('docs/npc_dialogue.md').write_text('\n'.join(out))
print('wrote docs/npc_dialogue.md')
