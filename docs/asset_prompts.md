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

---
# 【汎用】表情差分プロンプト（顔グラ・5種）

## 【実績版】Arena Max用 表情5種（ジミニで使用・成功）
使い方: 先に基準の顔絵（ジミニなら `jimini_portrait_ref.png`＝金髪の絵）を画像として添付 → 共通指示を貼る → 表情の1行を足して、5回に分けて生成。
他キャラに流用するときは、共通指示の **髪・服の特徴（括弧内）だけ**そのキャラのものに書き換える（例: ロピック=巻き毛の赤茶髪・赤いマント、クオン=黒髪・黒いローブ・金の三日月刺繍）。

【共通指示（最初に貼る）】
```
Using the attached image as the exact character reference, create a new portrait of the SAME character (same face shape, golden-blond messy hair, blue headband, brown hooded cloak, dark green high-collar tunic, brown leather straps with gold buttons). Keep the exact same art style: detailed retro pixel art portrait, Tactics Ogre / Final Fantasy Tactics style, muted earthy palette, realistic adult proportions (NOT chibi, NOT anime-cute). Same framing: bust-up, head slightly turned three-quarter view, 1:1 square, plain flat olive-gray background. Only change the facial expression as described below.
```
【表情（共通指示のあとに1行ずつ足す）】
```
Expression: NORMAL. Calm and relaxed, a faint gentle smile, eyes looking slightly to the side.
```
```
Expression: SMILE. Bright, cheerful, open grin, eyes crinkled with warmth, friendly and carefree.
```
```
Expression: SAD. Sorrowful and weak, eyebrows raised at the inner ends, eyes downcast and glistening with a few tears, a faint pained half-smile, slightly pale.
```
```
Expression: SURPRISE. Eyes wide open, eyebrows high, mouth slightly open, startled.
```
```
Expression: ANGRY. Determined and fierce, eyebrows furrowed, sharp eyes, teeth slightly clenched.
```
キャラの性格に合わせて表情の説明だけ調整してよい（例: ロピックのANGRYは「stern, commanding」、クオンのSMILEは「a small, composed smile」）。

---
## 簡易版（予備）
※ 下の【実績版】がジミニの顔差分で実際に使って成功したプロンプト（ユーザーが履歴から発見）。**まずこちらを使う**。その下の「簡易版」は、基準絵が1枚しかないときの予備。
使い方: 基準になる顔絵（`assets/characters/<name>/faces/<name>_face_normal.png` など）を**1枚だけ**添付し、`[ ]` を埋めて貼る。表情は1回の依頼で1枚ずつ作ると安定する。

```
Using the attached portrait as the exact reference, redraw the SAME character with a different facial expression.
Keep EXACTLY the same: pixel-art style, line weight, color palette, hairstyle, headband/accessories, clothing, head angle, framing, background color and image size. Do not add scars, extra detail, or change the face shape.
Change ONLY the expression, using the eyes, eyebrows and mouth:
[EXPRESSION]
Output one single portrait image, no text, no border.
```

## [EXPRESSION] に入れる文（コピペ用）
```
SMILE: eyes slightly narrowed and relaxed, eyebrows soft and slightly raised, a gentle open smile showing a little teeth.
```
```
SAD: eyebrows tilted up in the middle, eyes slightly lowered and glossy, mouth small and turned down. Head tilted down a little.
```
```
SURPRISE: eyes wide open with small pupils, eyebrows raised high, mouth open in a small circle.
```
```
ANGRY: eyebrows pulled down and inward, eyes sharp and narrowed, teeth clenched or mouth in a hard frown.
```
```
NORMAL / SERIOUS: eyebrows level, eyes calm and steady, mouth closed in a straight line.
```
ポイント: 目と眉の描き込み量を基準絵と同じにする（盛らない）。髪・服・背景が変わったら「Keep EXACTLY the same」を強めて再生成。

---
# 【フィールド用スプライトシートの作り直し】（方向表現・切り出しの安定化）
問題: 現行は SE/NE の2方向のみ（SW/NW は反転）で、上下左右へ動く操作と見た目が合わない。切り出しも罫線・間隔のばらつきで苦戦した。
方針: **5方向（下・右下・右・右上・上。左系は反転）× 待機2/歩き6/走り6**、**罫線なし・固定サイズのセル**。
使い方: 絵柄見本（`style_sheet_jimini_chibi.png`）と、対象キャラのキャラ参照（クロドなら `character_sheet_kurodo_chibi.png`）を添付。キャラごとに1回ずつ。

```
Using the attached character sheet as the exact style reference (same chibi proportions and pixel style) and the character reference, create a top-down 3/4 view field-walking sprite sheet for an isometric RPG. Use only the small chibi sprites; do NOT use the large character. Do not add scars or extra detail.

Canvas: flat solid magenta (#FF00FF) background, NO grid lines, NO labels, NO text, NO shadows.
Layout: a strict grid of equal-sized square cells, 14 columns x 5 rows. Each sprite is centered horizontally in its cell, and the FEET of every sprite sit on exactly the same baseline (about 85% down the cell). Leave generous empty magenta margin so that no sprite touches the cell edge or another sprite.

Each row is one facing direction (the character is shown in the same chibi size in every cell):
Row 1: facing DOWN (toward the viewer).
Row 2: facing DOWN-RIGHT.
Row 3: facing RIGHT (side view).
Row 4: facing UP-RIGHT (seen from behind and to the right).
Row 5: facing UP (back view).

Columns in each row: columns 1-2 = IDLE (2 frames, gentle breathing); columns 3-8 = WALK cycle (6 frames); columns 9-14 = RUN cycle (6 frames, leaning forward).
Keep the character design identical in every frame.
```
実装側の対応（次回）: `tools/slicer.py` を「固定グリッド切り出し」に簡素化し、`drawSpr` の方向を5方向（+左右反転）に拡張する。

---
# 【注意】戦闘シートに斬撃エフェクトを焼き込まない
クロド/ジミニ/敵の戦闘シート（B・C）を再生成するときは、プロンプトの末尾に次の1行を足す。エフェクトが絵に入っていると、左右反転したときに「自分の後ろ」に出てしまうため。エフェクトはゲーム側で描く。
```
Do NOT draw any slash arcs, motion trails, sparkles, dust or impact effects. Draw only the character and weapon.
```

---
# 【顔グラ】モブ団員・メエタ・ミストラ（Arena Max・実績版の書式）
使い方: 先に**絵柄見本としてクロドかジミニの顔絵を1枚添付**（`kurodo_nb_face_normal.png` など）→ 共通指示を貼る → 下のキャラの1行を足す。「固有キャラに見えない、よくいる団員」にするため、目元は影で隠し、特徴を絞っている。

【共通指示】
```
Using the attached portrait only as a STYLE reference (do NOT copy its character), create a new portrait of a different, generic background character. Keep the exact same art style: detailed retro pixel art portrait, Tactics Ogre / Final Fantasy Tactics style, muted earthy palette, realistic adult proportions (NOT chibi, NOT anime-cute). Same framing: bust-up, head slightly turned three-quarter view, 1:1 square, plain flat olive-gray background. The character should look like an ordinary, forgettable mercenary extra, not a hero: weathered, plain, no distinctive accessories, no scars, no dramatic features.
```
【モブ団員A（兜）】
```
Character: a middle-aged male mercenary wearing a plain dented iron helmet whose brim casts a deep shadow over his eyes (eyes barely visible), stubble, worn leather armor with a dull blue cloth tied at the shoulder. Neutral expression, mouth in a flat line.
```
【モブ団員B（フード）】
```
Character: a young mercenary wearing a plain dark-brown hood that casts a deep shadow over the upper half of his face (eyes in shadow), thin short beard, simple leather jerkin with a dull blue cloth around the neck. Neutral expression.
```
【モブ団員C（バンダナ）】
```
Character: a lean mercenary with short dark hair and a faded blue cloth wrapped across his forehead that casts a shadow over his eyes, sun-weathered skin, plain gray tunic and leather straps. Neutral expression.
```
【メエタ（固有）】
```
Character: a big, round-faced, heavy-set male mercenary around 30 with a thick neck, short brown hair, a light stubble and a big good-natured face, cheeks full as if he is always eating, plain leather vest over a stained shirt, a small blue cloth tied at his arm. Cheerful, slightly sheepish look. Eyes clearly visible and friendly.
```
【ミストラ（固有）】
```
Character: a young woman mercenary around 25, brown hair tied back in a short ponytail, a few freckles, a practical scolding-big-sister look (eyebrows slightly raised, a small exasperated smile), plain leather vest over a gray shirt, a small blue cloth tied at her wrist. Eyes clearly visible and warm.
```
表情差分は上の【実績版】（表情の1行を足す方式）を使う。

---
# 背景プロンプト（Pixler・縦長 360x640・Pixel 2px・Main）追加分 2026-12-18
共通の末尾: `pixel art, 2D, dark fantasy, portrait composition, painterly lighting, no characters, no text`
- 夜の街道（第4章）: `A dark forest road at night under a huge pitch-black crescent moon with a faint white rim, cold blue moonlight, mist along the ground, winding dirt path leading deeper into the trees`
- 薬草の村（第2章）: `A small peaceful herb village in a green valley, wooden houses with thatched roofs, herb gardens and drying racks, morning sunlight, a dirt path in the foreground`
- ハルデンの宿・夜（第1章）: `Interior of a cozy medieval inn at night, wooden tables, warm lantern light, a fireplace, barrels along the wall, empty seats`
- 解放軍の砦（第6章）: `A mountain fortress used as a rebel base at dawn, stone walls with patched repairs, banners of a blue emblem, supply crates and training dummies in the courtyard`
- 廃教会（第7章）: `A ruined church interior, broken stained-glass windows casting colored light beams, fallen pews, dust floating in the air, quiet and sacred`
- 帝都（第9章）: `A silent imperial capital street, tall dark stone buildings with red banners bearing a black crescent moon, a faint red sky, abandoned market stalls`
- 玉座の間（終章）: `A vast throne room with a black crescent moon visible through a huge ceiling window, a dark throne at the end of a long red carpet, white light at the edge of the moon`
