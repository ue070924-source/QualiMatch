import { useState } from 'react';
import { qualifications, verifiedOn } from '../data';
import { factsCheckedOn } from '../facts';
import { questionCount } from '../diagnosis';
import { site } from '../site';
import type { AppState } from '../state';
import { External } from '../ui';

export function About({ state }: { state: AppState }) {
  const [cleared, setCleared] = useState(false);
  return <section className="wrap page prose">
    <h1>このサイトについて</h1>
    <p>クオリマッチは、受ける資格を選び、最初の行動を決めるためのサイトです。運営は{site.operator}です。</p>

    <h2>診断の仕組み</h2>
    <p>{questionCount}問の回答を、あらかじめ決めたルールで採点します。生成AIは使っていません。1〜3問目でやりたいことに関係する資格にしぼり、残りの質問で、目的・経験・難しさ・受ける時期・受験料に合う順に並べます。</p>
    <p>結果は資格を選ぶための参考です。向き不向きの測定や、合格の予測ではありません。</p>

    <h2>掲載している情報</h2>
    <ul>
      <li>掲載数は{qualifications.length}件です。すべての資格を網羅していません。</li>
      <li>受験料と受験条件は{verifiedOn}、合格率は{factsCheckedOn}に確認した内容です。</li>
      <li>合格率は実施団体の発表に基づきます。掲載がない資格は、数字を推定していません。受ける人の層が違うため、試験どうしの難しさは合格率だけでは比べられません。</li>
      <li>「入門・標準・難しめ」は、出題範囲、受験条件、試験の構成などから当サイトが付けた区分です。</li>
      <li>勉強時間の目安は、根拠をそろえられないため掲載していません。</li>
      <li>制度や日程は変わります。申し込む前に、必ず実施団体の案内を確認してください。</li>
    </ul>

    <h2>あなたの情報の扱い</h2>
    <p>会員登録はありません。名前やメールアドレスの入力欄もありません。このサイトのプログラムは、回答や保存内容を外部に送りません。アクセス解析と広告は入れていません。</p>
    <ul>
      <li>回答の途中経過と比較中の資格：タブを閉じるまで</li>
      <li>保存した資格と行動のチェック：このブラウザに残ります</li>
      <li>共有リンクには回答の番号が含まれます。リンクを送った相手や投稿先は内容を確認できます</li>
      <li>公開先のサーバー会社が、接続の記録を取得する場合があります</li>
    </ul>
    <button type="button" className="button" onClick={() => { state.clearAll(); setCleared(true); }}>このブラウザの保存内容をすべて消す</button>
    <p role="status">{cleared ? '保存内容を消しました。' : ''}</p>

    {site.contactUrl && <><h2>お問い合わせ</h2><p><External to={site.contactUrl}>情報の誤りやご意見を送る</External></p></>}
  </section>;
}
