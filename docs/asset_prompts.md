# 素材生成プロンプト集（Arena Max 用）

## 共通ルール（毎回守る）
1. **見本シートを必ず添付**：`assets/reference/style_sheet_jimini_chibi.png`（左上の大きいキャラは使わない）。
2. キャラ別の見た目の参照（顔絵など）を**もう1枚添付**する。
3. **すべて右向きで描く**。戦闘の配置は味方が右・敵が左(FF風)で、味方は左右反転して使い、敵はそのまま使う。
4. 背景は**単色マゼンタ(#FF00FF)**、等間隔の正方形マス、ラベル・文字・パレット・小物アイコンは入れない。
5. 各マスで**足元の高さと大きさをそろえる**。
6. 1枚に詰め込みすぎない（シートA/B/C に分ける）。

---

## シートA：フィールド（待機・歩行・走行）
```
Using the attached character sheet as the exact style reference (same chibi proportions and pixel style) and the second attached image as the character design reference, create a field movement sprite sheet for an isometric tactical RPG. Use only the small chibi sprites from the style sheet; do NOT use the large character.

Layout: a strict grid of equal-sized cells, 12 columns, no labels, no text, no palette, no equipment icons. Rows (only two diagonal directions: south-east and north-east):
1) IDLE, south-east x2 frames then north-east x2 frames.
2) WALK, south-east x6 frames then north-east x6 frames (a clear leg and arm swing, consistent facing angle in all 6 frames).
3) RUN, south-east x6 frames then north-east x6 frames (leaning forward, cape trailing).

Same character size and the same ground line (feet at the same height) in every cell. Solid flat magenta background (#FF00FF). Clean pixel edges.
```

## シートB：戦闘（通常系）※右向き
`[WEAPON]` はキャラごとに置き換える（ジミニ＝短剣と弓、クロド＝大剣）。
```
Using the attached character sheet as the exact style reference (same chibi proportions and pixel style) and the second attached image as the character design reference, create a side-view battle sprite sheet for a turn-based RPG. The character faces RIGHT in every frame. Use only the small chibi sprites; do NOT use the large character.

Layout: strict grid of equal-sized cells, 12 columns, no labels, no text. Rows:
1) BATTLE IDLE, 4 frames (gentle breathing, weapon held ready).
2) COMMAND READY, 2 frames (a more alert stance while waiting for orders).
3) ADVANCE, 4 frames (running to the right toward the enemy), then RETURN, 4 frames (a quick backward hop, still facing right).
4) ATTACK with [WEAPON], 5 frames (wind-up, strike, follow-through).
5) SPECIAL ATTACK, 6 frames (a stronger, more dramatic version of the attack with a slight motion blur).

Same character size and same ground line in every cell. Solid flat magenta background (#FF00FF). Clean pixel edges.
```

## シートC：戦闘（リアクション系）※右向き
```
Same style reference and character reference as before. Side-view, the character faces RIGHT in every frame. Strict grid of equal-sized cells, 12 columns, no labels, no text. Rows:
1) GUARD / PARRY, 3 frames (raise the weapon or arm to block, brace, recover).
2) HIT, 2 frames (flinch backward).
3) DOWN, 3 frames (collapse and lie on the ground).
4) LOW HP, 2 frames (kneeling and panting, idle loop).
5) VICTORY, 3 frames (a relieved pose, weapon raised or lowered).
6) USE ITEM, 3 frames (drinking a potion).
7) FLEE, 4 frames (running to the LEFT, back turned, looking over the shoulder).

Same character size and same ground line in every cell. Solid flat magenta background (#FF00FF). Clean pixel edges.
```

---

## キャラ別メモ
| キャラ | 参照画像 | 武器/特徴 | 備考 |
|---|---|---|---|
| ジミニ | `assets/characters/jimini/faces/jimini_face_normal.png` | 短剣＋弓、青バンダナ、金髪、茶マント | シートAは完了。B・C未 |
| クロド | `assets/characters/kurodo/faces/kurodo_face_normal.jpeg` ほか | 大剣、トゲ茶髪、頬の傷、黒い鎧＋緑マント | **バンダナ有無は未決**（序盤は無しが理想） |
| ロピック | `assets/characters/ropikku/` | 傭兵団長、叩き上げ | 顔絵作り直し検討中。フィールド待機のみで可 |
| クオン | `assets/characters/kuon/` | 魔法使い、黒衣、東洋人 | 魔法の詠唱モーションが必要なら追加 |
| エマ | 未作成 | 王国の姫 | 第3幕で使用 |

## 敵スプライト（シートD）※右向き、そのまま使う
```
Using the attached character sheet as the exact style reference (same chibi proportions and pixel style), create a side-view enemy sprite sheet for a turn-based RPG. The enemy faces RIGHT in every frame.
Enemy: an imperial soldier: grey steel helmet with a small red plume, red tabard with a black crescent moon emblem, grey shoulder plates, holding a spear.
Layout: strict grid of equal-sized cells, 12 columns, no labels. Rows: 1) IDLE 4 frames, 2) ATTACK (spear thrust) 5 frames, 3) HIT 2 frames, 4) DEFEAT 4 frames.
Same size and ground line in every cell. Solid flat magenta background (#FF00FF).
```
置き換え案：帝国の隊長（指揮官の装飾、マント）、黒い月の騎士（全身黒鎧、刃が通らない超常の存在、顔は見えない）。

---

## クロド用（大剣）：シートBの差し替え
シートA・Cは、参照画像をクロドにするだけで同じプロンプトを使える。シートBは武器と行構成が違うため、下を使う。
```
Using the attached character sheet as the exact style reference (same chibi proportions and pixel style) and the second attached image as the character design reference, create a side-view battle sprite sheet for a turn-based RPG. The character is a mercenary swordsman: messy spiky brown hair, dark armor, a green cloak, and a GREATSWORD. Keep the character exactly as in the reference, with no added scars. He faces RIGHT in every frame. Use only the small chibi sprites; do NOT use the large character.

Layout: strict grid of equal-sized cells, 12 columns, no labels, no text. Rows:
1) BATTLE IDLE, 4 frames (gentle breathing, greatsword held ready).
2) COMMAND READY, 2 frames (a more alert stance).
3) ADVANCE, 4 frames (running to the right), then RETURN, 4 frames (a quick backward hop, still facing right).
4) ATTACK with the greatsword, 5 frames (wind-up, heavy swing, follow-through, with a slash trail).
5) SPECIAL ATTACK, 6 frames (an overhead, two-handed power slash with a dramatic impact effect).

Same character size and same ground line in every cell. Solid flat magenta background (#FF00FF). Clean pixel edges.
```

---

## クロドのシートA（1枚参照版・盛らない）
添付は `assets/reference/character_sheet_kurodo_chibi.png` **1枚だけ**。傷は入れない。バンダナはそのまま（なし版は後から加工）。
```
Using the attached character sheet as the exact reference, redraw ONLY the small chibi sprites of the character (NOT the large character on the left) as a field movement sprite sheet. Reproduce the same chibi proportions, the same simple chunky pixel style, the same armor, green cloak, scarf, headband and greatsword on the back, with exactly the same level of detail. Do NOT add extra detail, extra armor, scars, tattered edges, gold dots or weathering; keep it as clean and simple as the small sprites in the reference.

Layout: a strict grid of equal-sized cells, 12 columns, no labels, no text, no palette, no equipment icons. Rows (only two diagonal directions: south-east and north-east):
1) IDLE, south-east x2 frames then north-east x2 frames.
2) WALK, south-east x6 frames then north-east x6 frames (a clear leg and arm swing, consistent facing angle).
3) RUN, south-east x6 frames then north-east x6 frames (leaning forward, cape trailing).

Same character size and the same ground line in every cell. Solid flat magenta background (#FF00FF). Clean pixel edges.
```

---

## クロドのシートC（リアクション・1枚参照版）
添付は `assets/reference/character_sheet_kurodo_chibi.png` 1枚だけ。
```
Using the attached character sheet as the exact reference, redraw ONLY the small chibi sprites of the character (NOT the large character on the left) as a side-view battle reaction sprite sheet. The character faces RIGHT in every frame. Reproduce the same chibi proportions, the same simple chunky pixel style, the same armor, green cloak, scarf, headband and greatsword, with exactly the same level of detail. Do NOT add extra detail, extra armor, scars, tattered edges, gold dots or weathering; keep it as clean and simple as the small sprites in the reference.

Layout: strict grid of equal-sized cells, 12 columns, every row using the same cell size, no labels, no text. Rows:
1) GUARD / PARRY, 3 frames (raise the greatsword in front of the body to block, brace, recover).
2) HIT, 2 frames (flinch backward).
3) DOWN, 3 frames (collapse and lie on the ground).
4) LOW HP, 2 frames (kneeling on one knee and panting, leaning on the greatsword, idle loop).
5) VICTORY, 3 frames (plant the greatsword in the ground, a relieved pose).
6) USE ITEM, 3 frames (drinking a potion).
7) FLEE, 4 frames (running to the LEFT, looking back over the shoulder).

Same character size and same ground line in every cell. Solid flat magenta background (#FF00FF). Clean pixel edges.
```

---

## NPC用（待機のみ）シートN：ロピック・クオンなど
NPCはフィールドで立っているだけなので、待機4コマで足りる。参照は「ジミニの見本シート」＋「そのNPCの顔絵」の2枚。
```
Using the first attached image as the exact style reference (same chibi proportions and simple chunky pixel style, use only the small chibi sprites, NOT the large character) and the second attached image as the character design reference, create an idle sprite sheet of this character for an isometric RPG. Keep the character's outfit, hair and colors exactly as in the second image. Do NOT add extra detail, scars, tattered edges or weathering.

Layout: a strict grid of equal-sized cells, 12 columns, no labels, no text. One row: IDLE, south-east x2 frames (gentle breathing), then north-east x2 frames (seen from behind and to the right, face not visible).

Same character size and ground line in every cell. Solid flat magenta background (#FF00FF). Clean pixel edges.
```

## 敵：帝国の隊長／黒い月の騎士（シートDの派生）
`[ENEMY]` を次に置き換えて、シートDのプロンプトの Enemy 行を差し替える。
- 帝国の隊長：an imperial captain: a plumed helmet with a larger red crest, a dark red cape with a black crescent moon emblem, polished steel armor with gold trim, holding a longsword.
- 黒い月の騎士：a mysterious black knight: full-body matte black plate armor with a closed helmet, no visible face, a faint crimson glow in the visor slit, a black crescent moon emblem on the chest, holding a huge dark greatsword. Larger than the other sprites (1.5 times the height).

---
# 追加で欲しい素材（BGM・背景）— ステージ③用

## 【BGM-1】国境の気配（第3章・不穏な静けさ）
```
Create an instrumental BGM loop, about 2 minutes, for a dark-fantasy tactical RPG (Tactics Ogre / Final Fantasy Tactics style).
Mood: eerie calm before a disaster; a deserted border village at dusk. Slow tempo (~70 BPM), minor key.
Instruments: low sustained strings, soft solo cello or oboe melody, sparse harp plucks, distant low drum. No vocals.
Dynamics: quiet, tense, gradually building but never loud. Seamless loop.
```

## 【BGM-2】壊滅戦（第4章・勝てない戦い）
```
Create an instrumental BGM loop, about 2 minutes, for a hopeless battle in a dark-fantasy tactical RPG.
Mood: despair and desperate resistance against an overwhelming, supernatural enemy.
Tempo ~150 BPM, minor key. Heavy low brass and driving war drums, urgent strings ostinato, dissonant choir-like pads.
No vocals words. Dark, relentless, not heroic. Seamless loop.
```

## 【BGM-3】解放軍の野営地（第6章・静かな夜）
```
Create an instrumental BGM loop, about 2 minutes, for a night camp scene of a resistance army in a fantasy RPG.
Mood: weary but warm, quiet hope, a sense of fellowship after loss. Slow tempo (~60 BPM), major-minor mix.
Instruments: acoustic guitar, soft flute, gentle strings, light hand percussion. No vocals. Seamless loop.
```

## 【背景-1】傭兵団の野営地（第1〜2章）
```
Pixel art style background, 16:9 landscape, for a tactical RPG (Tactics Ogre / FFT style, rich dithering, muted earthy palette).
Scene: a mercenary band's camp at the edge of a forest at golden afternoon: a campfire, a few canvas tents, a supply wagon, wooden crates, trampled grass.
No characters, no text, no UI. Open space in the lower half for sprites to stand.
```

## 【背景-2】国境の町の街道（第3章）
```
Pixel art style background, 16:9 landscape, same style as the other game backgrounds.
Scene: a dusty border-town road under an overcast evening sky, wooden houses with dark windows, an abandoned cart, a faint red glow on the horizon, signs of recent flight.
No characters, no text. Ominous, quiet. Open ground in the lower half for battle sprites.
```
