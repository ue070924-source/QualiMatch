# QualiMatch

高校生、大学生、若手社会人が、興味に合う資格を見つけて最初の行動を選ぶための日本語Webアプリです。

## ローカル起動

Node.js 22.12以降（22系以降のLTSを推奨）が必要です。VS CodeでQualiMatchフォルダを開き、ターミナルで実行します。

```sh
npm ci
npm run dev
```

表示されたURL（通常は http://localhost:5173 ）を開きます。

## チェックと本番ビルド

```sh
npm test
npm run build
npm run test:e2e
npm run preview
```

トップの見出しには同梱の Noto Serif JP（SIL Open Font License）を使います。ブラウザはフォントをサイト内から読み込みます。

ブラウザテストにはGoogle Chromeを使用します。Microsoft Edgeを使用する場合は `BROWSER_CHANNEL=msedge npm run test:e2e` を実行します。ブラウザテストはビルド済みの `dist/` を配信し、スマホとPCの画面を `test-results/` に保存します。

## 実装済み

- 10問の分岐型診断。選んだ分野や学びたいことに応じて質問を切り替え、選択肢は最大4つです。上位3件と、興味や希望に合わせた推薦文を表示します。
- 10分野・32件の資格一覧。資格名・説明・学習内容などの検索、分野と資格区分での絞り込み、掲載受験料による並べ替えができます。
- 資格詳細、学習内容、向いている人、活用例、受験条件、費用、公式情報と確認日。一覧・比較・詳細から直接公式サイトを開けます。詳細には申込・日程、練習用の資料、関連する資格、必要に応じて合格後の手続きも掲載します。活用場面はQualiMatchが作成した例です。
- 最大3件の比較、お気に入り、資格別の行動プランと今週の練習。お気に入りとプランの進捗は同じブラウザ内に保存されます。診断の途中経過と結果は同じタブで再読込しても復元されます。比較候補はページを再読込するまで保持されます。
- スマホ・PC向けの画面と、キーボードで操作できる診断・比較。

- 目的別・分野別の入口、選択中の候補を確認できる比較バー、申込前の確認項目と異なる項目に絞れる比較表示。トップからの検索、条件の個別解除、資格選びガイド、診断回答の見直しも利用できます。

## UI設計の参考

| 確認したサイト・資料 | QualiMatchへの反映 |
|---|---|
| [厚生労働省 job tag](https://shigoto.mhlw.go.jp/User/personaluse) | 興味に沿う候補を表示し、回答を見直せる |
| [文部科学省 マナパス](https://manapass.mext.go.jp/portal/course/qualifications/) | 分野から資格を探す入口 |
| [旺文社 パスナビ](https://passnavi.obunsha.co.jp/shinro/license-job/) | キーワード検索と資格区分を探す画面に用意 |
| [スタディサプリ進路](https://shingakunet.com/shikaku-search/) | 分野名に件数を添え、どこに候補があるか一覧で示す |
| [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages/) | 1画面1問。質問が変わったら画面先頭と見出しに移動 |
| [Baymard Institute](https://baymard.com/research-articles/how-to-design-applied-filters) | 適用中の条件を一覧上部に表示し、個別解除できる |
| [デジタル庁デザインシステム](https://design.digital.go.jp/dads/components/radio/usage/) | 診断の単一選択にラジオボタンを使い、ラベルからも選べる |
| [Nielsen Norman Group](https://www.nngroup.com/articles/comparison-tables/) | 同じ行に同じ項目を並べ、共通項目や申込前に不要な項目を隠せる |
| [U.S. Web Design System](https://designsystem.digital.gov/components/breadcrumb/) | 資格詳細のパンくずに現在地と戻り先を示す |
| [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details) | 資格選びガイドと診断の回答確認をキーボードでも開閉できる |
| [W3C WAI](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | 画面下に比較バーがある場合もフォーカス先を見つけられるよう、スクロール余白を設ける |

## 未実装・未実施

- 生成AI・チャット相談、API、データベース、アカウント、端末間同期。
- 診断結果の共有、フィードバック送信、学習履歴の管理、通知、広告・収益化。
- 資格カタログの追加整備（原案では開発検証約30件、公開時100件）。網羅的な難易度や学習時間の掲載。
- 公開デプロイ、正式なユーザー検証、アクセシビリティ基準への適合評価。

## 設計と運用

[統合設計書 Ver.1.0（前の会話の原案）](docs/integrated-design.md)。本MVPはReact・TypeScript・Viteで構成し、採点と画面表示はブラウザで完結します。診断結果は合格可能性を示す数値ではありません。FP技能検定には受検条件があり、診断の回答だけで受検資格は確定しません。2級は条件があるため、一覧と関連資格から確認できます。

ローカルでの稼働に有料契約、APIキー、サーバー契約、独自ドメインは不要です。公開する場合は `dist/` を無料の静的ホスティングで配信できます。候補は[Cloudflare Pagesの無料枠](https://developers.cloudflare.com/pages/platform/limits/)です。公開前に最新の利用条件を確認してください。資格試験を受験する場合は、各実施団体の費用がかかります。

資格データの更新は `src/data.ts` と `src/qualification-guides.ts`、質問と採点の更新は `src/diagnosis.ts` で行います。更新時は試験範囲・受験資格・費用・方式を公式情報と照合し、確認日を更新します。生成AIの接続は規約、無料枠、未成年利用、データ取り扱いを確認してから判断します。
