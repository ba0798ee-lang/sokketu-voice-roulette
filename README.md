# SOKKETU（声で作るルーレット / sokketu-voice-roulette）

ランチや夕飯の「何にする？」を、候補を声で言うだけでルーレットにして、一瞬で決めてくれる iPhone アプリ。
Produced by Nudge Lab.

- 仕様書: [docs/spec.md](docs/spec.md)
- 技術: Expo（React Native / TypeScript）＋ EAS Build・Submit
- 保存: 端末内のみ / ログインなし / 収益化なし / マイク許可なし（音声入力は iPhone 標準キーボードのマイクを使う）

## iPhoneで動かす（開発中）

準備: PCに Node.js（LTS）と Git、iPhoneに「Expo Go」アプリ。PCとiPhoneは同じWi-Fiにつなぐ。

```powershell
git clone https://github.com/ba0798ee-lang/sokketu-voice-roulette.git
cd sokketu-voice-roulette
npm install
npx expo start
```

表示されたQRコードを iPhone のカメラで読み取ると、Expo Go でアプリが開きます。
同じWi-Fiでつながらない場合は `npx expo start --tunnel` を使います。

## 試作で確かめたいこと（仕様書 要確認①''）

「新しく作る」の「まとめて話して入れる」で、キーボードのマイクを押して「たこ焼きとから揚げとトマト」と話し、「候補に入れる」で3つに分かれるかを見てください。
壊れた単語があれば src/lib/split.ts の守る単語の一覧に追加します。

## フォルダ構成

| パス | 中身 |
|---|---|
| `src/app/` | 画面（index=ホーム, edit=候補を入れる・編集, spin=ルーレット, settings=設定） |
| `src/components/` | 画面の部品（円盤、決定の演出、紙吹雪） |
| `src/lib/` | 自動分割・回転の計算・保存・音と振動 |
| `assets/sounds/` | 効果音（カチッ、決定のファンファーレ） |
| `docs/spec.md` | 仕様書 |
| `tests/` | 自動テスト（`npm test`） |

## 共通部品の候補

`src/components/Confetti.tsx`（紙吹雪）と `src/components/ResultOverlay.tsx`（決定の全画面表示）は、ほかの Nudge Lab. のアプリの「できた感」の演出にも使い回せるように作っています。
