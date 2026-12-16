# game_spec.md — ゲーム仕様（確認済みの事実のみ）

最終更新: 2026-12-16 / 情報源: GitHub `smartmetabo/Resonance_Pact` の docs・assets、および作業用ゲームファイル（rpg_page.html）の実読。
**ゲーム本体のコードは `src/game.html`（2026-12-16 登録、Version 27 相当）。** 埋め込み素材は `src/blobs/`。詳細は `src/README.md`。以下の行番号は `src/game.html` 基準の目安。

## 1. 基本
| 項目 | 内容 |
|---|---|
| タイトル | レゾナンス・パクト ～偽りの王冠～（「レゾナンス」の意味は未確定） |
| ジャンル | スマホ向けRPG（フィールド探索＋ターン制コマンド戦闘＋ストーリーイベント） |
| 形態 | 単一HTML（Canvas 2D / Vanilla JS / Web Audio / Tailwind CDN / Google Fonts）。Claude Artifact として公開、スマホで遊ぶ |
| 将来目標 | Google Play（実現方法は未定） |
| 絵柄 | タクティクスオウガ/FFT風ドット絵。フィールドはアイソメ（2:1、12x12マップ、ZOOM=1.75）。キャラは新規のチビスプライト |
| 公開版 | https://claude.ai/artifact/1uE1gLkaHqTgEuyjbvPCbw （Version 27 時点） |
| 制約 | 公開ページは16MB以下。そのため公開用は `pub/index.html`＋`pub/assets/*` に分割（`build.py`）。単体ファイルは全素材埋め込み(約11MB) |

## 2. ゲーム本体の構成（src/game.html 内の節。行番号は目安）
| 節 | 行 | 内容 |
|---|---|---|
| 1 | ~361 | Web Audio（効果音・BGM_DATA） |
| 2 | ~536 | ゲーム状態 `gameState`（mode: FIELD/DIALOG/EVENT/BATTLE 等） |
| 3 | ~570 | クォータービューのマップ（`gridToScreen`, `buildMapImage`, `interactables`） |
| 4 | ~1002 | 下部1/4の仮想パッド操作（ドラッグ＝斜め4方向移動、タップ＝会話/宝箱） |
| 5 | ~1089 | 会話（`showDialog(speaker,text,face)`, `FACES`）、`handleActionTap` |
| 6 | ~1154 | ターン制戦闘（`ENEMIES`, `startBattle`, `command`, `heroAttack/Skill`, `foeAttack`, `renderBattle`）。**FF風（味方=右/敵=左）。クロド＋(序章のみ)ジミニ（コマンド選択）。敵=`drawFoeSpr`(soldier/captain/knight)、スライム=`drawSlime`。管理用スキップボタンあり** |
| 7 | ~1703 | メイン描画 `renderField`・ループ `animate` |
| 8 | ~1928 | タイトル・プロローグ(`PROLOGUE`)・セーブ・設定 |
| 9 | ~2224 | イベント進行（序章）`flags`, `runSteps`, `setGoal`, スプライト `SPR/SPRD/drawSpr`, `talk*`, `runWar`, `applyWorld`, `startStory` |

## 3. 実装済み機能（動作確認済み）
- タイトル→ニューゲーム→オープニング動画→プロローグ→フィールド。コンティニュー（セーブ）。設定（BGM/SE音量、文字速度）。
- フィールド移動（歩き/走り、6コマ歩き・6コマ走り・2コマ待機、SE/NE描画＋左右反転）。
- 主人公はチビスプライト。**バンダナなし版（`kurodo_nb`）は `flags.done` まで、以降バンダナあり版（`kurodo`）**。
- NPC: 隊商の商人（旧ドット）、ジミニ、団長ロピック、クオン（ジミニ/ロピック/クオンは `flags.done` 後に消える。ロピック・クオンの台詞は**仮**）。
- 会話は「顔グラ＋文字」のみ。`!flags.done` のクロド顔は `nb_*`（傷あり・緑スカーフ）に自動切替。
- 序章（グレイボックス）: 商人依頼→ジミニ会話→帝国兵2戦（帝国兵・帝国の隊長）→ジミニ死亡→バンダナ→カード表示→フィールドへ。**台詞は暫定。後で書き換える前提。**
- 戦闘: ターン制コマンド。クロド（こうげき/必殺/魔法/アイテム/逃げる）→ジミニ（序章戦のみ。こうげき(弓)/必殺/アイテム）→敵、の順。**タイミングタップ・パリィは廃止**。攻撃は全員その場で行う。MP/TPあり、ストーリー戦は逃走不可。

## 4. データ
| 項目 | 内容 |
|---|---|
| セーブ | localStorage キー `resonance-pact-save`: `{hp,gold,gx,gy,chest,flags}`。設定キー `resonance-pact-config` |
| flags | `intro, m(商人受注), war(戦闘開始), done(序章終了), bandana, goal` |
| スプライト | `SPRD`にアトラス(WebP data URI＋JSON)を埋込: kurodo, kurodo_nb, jimini, ropikku, kuon。`drawSpr(g,who,anim,i,x,y,sc,flip)`、足元(ax,ay)基準。`FIELD_SC=0.45` |
| アニメ名(フィールド) | idle_se/ne, walk_se/ne, run_se/ne |
| アニメ名(戦闘, 組込済) | idle, ready, advance, return, attack, special, guard, hit, down, lowhp, victory, item, flee（ジミニの bow は4コマ目が矢の弾） |

## 5. 設計方針（決定済み）
- 戦闘: **FF風 味方=右、敵=左**。絵は右向き1種類。味方はコードで左右反転、敵は反転しない。クロドのflee絵は右向き（反転せず右へ走り去る）、ジミニのflee絵は左向き（反転して使う）。
- フィールド: アイソメ。SE/NEのみ描画、SW/NWは反転。
- 会話UI: 顔グラ＋文字のみ（全身立ち絵は出さない）。
- 帝国旗=赤地に黒い三日月と王冠、王国旗=青/白地に太陽。
- 他社作品のキャラ・素材は使わない。

## 6. 不明・未確認
- Google Play 公開方法、BGM/効果音の最終構成、戦闘バランス値の最終案、「レゾナンス」の意味、第5章以降の詳細。
- 登録前のコードの変更履歴はGitHubにない（登録はVersion 27時点から）。
