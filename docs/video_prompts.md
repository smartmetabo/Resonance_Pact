# 動画・音声 生成プロンプト集（Firefly / kikivoice）

方針: 最初は**キャラの顔が出ない／出ても一瞬**のカットで試す（顔の一貫性が崩れにくい）。縦長 9:16、5秒前後、720p。

共通スタイル行（毎回プロンプト末尾に付ける）:
`2D anime film style, hand-drawn cel animation look, soft painterly background, muted dark-fantasy palette, cinematic lighting, subtle camera movement, no text, no subtitles, no logos`

## 動画1: 黒い月が昇る（第3章ラスト）
`Wide shot of a small empty border village at midday, doors left open, a warm sky slowly turning dark, a huge pitch-black crescent moon rising over the rooftops, long shadows creeping across the dirt road, dust drifting in a cold wind, slow upward camera tilt, ominous silence.`

## 動画2: 青いバンダナを託す（第4章クライマックス）
`Extreme close-up of a wounded young man's hand untying a faded blue headband and pressing it into another man's calloused hand, the other man's fingers slowly closing around it, soft sunset light through forest leaves, shallow depth of field, gentle trembling hands, quiet and sorrowful mood.`

## 動画3: 逃げる街道と追う黒い影（第4章冒頭）
`Night road through a dark forest, mercenaries running in silhouette away from the camera, a tall black-armored knight standing motionless far behind them under a black crescent moon, mist at ground level, cold blue moonlight, tense slow push-in camera.`

## 動画4: 帝国の旗（オープニング候補）
`A huge red imperial banner with a black crescent moon and a crown flapping above a vast army on a plain at dawn, banner in foreground, soldiers' spears in rows, slow pan across, embers drifting in the air.`

## 修正の出し方（Fireflyの編集）
直したい点だけを1文で指定する。例: `Keep everything the same, but make the moon larger and darker.`

---
# kikivoice 用（ナレーション／キャラ音声）
音声の方向性を指定する文（日本語で可）。台詞本文は `docs/script_ch1-4.md` から。

## ナレーション（地の文）
`落ち着いた低めの男性ナレーター。感情を抑え、一文ごとに少し間を置く。静かで重い語り口。速度はやや遅め。`
読み上げ例: `扉は開いたまま。食卓には冷めた食事。人影は、ない。争った跡も。`

## クロド
`三十歳前後の無口な男性。低めで少しかすれた落ち着いた声。ぶっきらぼうで抑揚が少ない。声を張らず、ため息交じりに話す。若々しさは控えめ。`

## ジミニ
`二十歳前後の明るい青年。軽くて人懐こい声、テンポが良い。真剣な場面では急に静かになる。`

## ロピック（団長）
`四十代の頼れる男性。太く温かい声、豪快だが締める所は低く厳しい。`

## クオン
`二十代後半〜三十代の女性。ハスキーで落ち着いた声、ツンとした言い回し、語尾は「〜わ」「〜ね」。`

## メエタ
`のんびりした優しい青年。柔らかくおっとりした声、少し間延びした話し方。一人称は「ぼく」。`

## ミストラ
`世話焼きな若い女性。明るく少し早口、呆れたようなツッコミ口調。`
