import { useState } from 'react';
import { AnswerSheet } from '../AnswerSheet';
import { categories, qualifications, type Category } from '../data';
import { decisionGuides } from '../decision-guides';
import { encodeAnswers, getQuestions, questionCount } from '../diagnosis';
import { facts } from '../facts';
import { applyAnswer, type AppState } from '../state';
import { Choices, Fee, IpaNotice, Level, Pass, href } from '../ui';
import { usePick } from '../usePick';

// 1問目の選択肢に、どんな資格があるかを添える（並びは diagnosis.ts の1問目と同じ）
const examples = ['ITパスポート、MOS、統計検定など', '英検、秘書検定、登録販売者など', '簿記、FP、宅建、電気工事士など', 'ビジネス実務法務、eco検定など', '迷っていても大丈夫です'];

export function Home({ state, onCatalog }: { state: AppState; onCatalog: (category?: Category) => void }) {
  const { progress } = state;
  const [tab, setTab] = useState<Category>(categories[0]);
  const complete = progress.answers.length === questionCount;
  const started = progress.answers.length > 0;
  const first = getQuestions([])[0];
  const { picking, pick } = usePick((choice) => {
    const { done: _, ...next } = applyAnswer({ answers: progress.answers, step: 0 }, choice);
    state.setProgress(next);
    location.hash = '/diagnosis';
  });
  const rows = qualifications.filter((q) => q.category === tab).sort((a, b) => facts[a.id].level - facts[b.id].level);
  const resumeHref = complete ? '#/results/' + encodeAnswers(progress.answers) : '#/diagnosis';
  const resumeLabel = complete ? '診断結果を見る' : started ? '診断の続きを答える' : '無料で診断する';

  return <>
    <section className="hero">
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <h1><span>あなたに合う資格が</span><span>見つかる無料診断</span></h1>
          <p className="hero-lead"><span>どの資格を取るか迷ったら、{questionCount}つの質問に答えるだけ。</span><span>{qualifications.length}件の中からおすすめの3つを、受験料や合格率と一緒に紹介します。</span></p>
          <p className="hero-meta">登録なし、約2分で終わります。</p>
          <a className="button marker hero-start" href={resumeHref}>{resumeLabel}</a>
        </div>
        <AnswerSheet />
      </div>
    </section>

    <div className="wrap">
      <section className="starter" aria-labelledby="starter-heading">
        {started ? <div className="resume">
          <div>
            <h2 id="starter-heading">{complete ? '診断は完了しています' : '診断の途中です'}</h2>
            <p>{complete ? '前回の結果をもう一度見られます。' : `${progress.answers.length}問まで回答済みです。`}</p>
          </div>
          <a className="button primary" href={resumeHref}>{resumeLabel}</a>
          <button type="button" className="text-button" onClick={state.restart}>最初からやり直す</button>
        </div> : <>
          <div className="starter-head">
            <h2 id="starter-heading">{first.title}</h2>
            <p>選ぶと診断がはじまります（質問 <b className="num">1</b> / {questionCount}）</p>
          </div>
          <Choices question={first} onChoose={pick} picking={picking} hints={examples} />
        </>}
      </section>

      <section className="flow" aria-labelledby="flow-heading">
        <h2 id="flow-heading">クオリマッチでできること</h2>
        <ol>
          <li><b className="num" aria-hidden="true">1</b><h3>合う資格を3つにしぼる</h3><p>やりたいこと、経験、受ける時期、受験料の希望から選びます。合わない点も隠さず表示します。</p></li>
          <li><b className="num" aria-hidden="true">2</b><h3>横に並べて比べる</h3><p>受験料、合格率、受けられる時期、受験の条件を、同じ表で見比べられます。</p></li>
          <li><b className="num" aria-hidden="true">3</b><h3>今日から始める</h3><p>資格ごとに、15分でできる最初の一歩と、公式サイトへのリンクがあります。</p></li>
        </ol>
      </section>

      <IpaNotice />

      <section className="block" aria-labelledby="list-heading">
        <div className="block-head">
          <h2 id="list-heading">分野ごとに見比べる</h2>
          <p>やさしい順に並んでいます。合格率は試験ごとに受ける人が違うため、数字だけで難しさは比べられません。</p>
        </div>
        <div className="tabs" role="group" aria-label="分野">
          {categories.map((item) => <button type="button" key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}
        </div>
        <table className="list">
          <thead><tr><th scope="col">資格名</th><th scope="col">難しさ</th><th scope="col">受験料</th><th scope="col">合格率</th></tr></thead>
          <tbody>{rows.map((q) => <tr key={q.id}>
            <th scope="row"><a href={href(q)}>{q.name}</a></th>
            <td data-label="難しさ"><Level q={q} /></td>
            <td data-label="受験料"><Fee q={q} /></td>
            <td data-label="合格率"><Pass q={q} /></td>
          </tr>)}</tbody>
        </table>
        <p className="after-table">
          <button type="button" className="button" onClick={() => onCatalog()}>条件でしぼり込んで探す</button>
        </p>
      </section>

      <section className="block" aria-labelledby="versus-heading">
        <div className="block-head"><h2 id="versus-heading">迷いやすい組み合わせ</h2></div>
        <div className="versus">
          {decisionGuides.map(({ title, explanation, ids }) => <article key={title}>
            <h3>{title}</h3>
            <p>{explanation}</p>
            <button type="button" className="button" onClick={() => { state.setComparison([...ids]); location.hash = '/compare'; }}>この2つを表で比べる</button>
          </article>)}
        </div>
      </section>

      <section className="closing" aria-labelledby="closing-heading">
        <h2 id="closing-heading">どれを受けるか、{questionCount}問で決めよう</h2>
        <a className="button marker" href={resumeHref}>{resumeLabel}</a>
      </section>
    </div>
  </>;
}
