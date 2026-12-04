import { useState } from 'react';
import { decodeAnswers, diagnose, encodeAnswers, getQuestions, questionCount } from '../diagnosis';
import { facts, ipaIds } from '../facts';
import type { AppState } from '../state';
import { CompareToggle, Fee, IpaNotice, Level, Pass, SaveToggle, href } from '../ui';

function Share({ code, topName }: { code: string; topName: string }) {
  const [copied, setCopied] = useState<'ok' | 'ng'>();
  const url = location.origin + location.pathname + '#/results/' + code;
  const text = `クオリマッチの診断で、1番目の候補は「${topName}」でした。`;
  async function copy() {
    try { await navigator.clipboard.writeText(url); setCopied('ok'); } catch { setCopied('ng'); }
  }
  return <div className="share">
    <h2>結果を共有する</h2>
    <p>リンクを開いた人には、同じ3件が表示されます。</p>
    <div className="row">
      <button type="button" className="button" onClick={copy}>リンクをコピー</button>
      <a className="button external" target="_blank" rel="noreferrer"
        href={'https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(url)}>Xに投稿する</a>
      {'share' in navigator && <button type="button" className="button"
        onClick={() => { navigator.share({ title: 'クオリマッチ', text, url }).catch(() => {}); }}>ほかのアプリで送る</button>}
    </div>
    <p role="status" className="share-status">{copied === 'ok' ? 'リンクをコピーしました。' : copied === 'ng' ? '自動でコピーできませんでした。下のリンクを選んでコピーしてください。' : ''}</p>
    {copied === 'ng' && <input className="share-url" readOnly value={url} aria-label="共有用リンク" onFocus={(event) => event.target.select()} />}
  </div>;
}

export function Results({ code, state }: { code: string; state: AppState }) {
  const { answers: own } = state.progress;
  const ownCode = own.length === questionCount ? encodeAnswers(own) : '';
  const answers = decodeAnswers(code || ownCode);
  const diagnosis = answers && diagnose(answers);

  if (!answers || !diagnosis) return <section className="wrap page">
    <h1>表示できる診断結果がありません</h1>
    <p>{code ? 'リンクが途中で切れているか、以前の形式です。もう一度診断してください。' : `${questionCount}問に答えると、おすすめの3件が表示されます。`}</p>
    <a className="button primary" href="#/diagnosis" onClick={state.restart}>診断する</a>
  </section>;

  const shared = encodeAnswers(answers) !== ownCode;
  const questions = getQuestions(answers);
  const { results, gated, messages, focusLabel } = diagnosis;

  return <section className="wrap page">
    {shared && <div className="shared">
      <p>これは共有された診断結果です。</p>
      <a className="button primary" href="#/diagnosis" onClick={state.restart}>自分も診断する</a>
    </div>}
    <h1>「{focusLabel}」に合わせた3件</h1>
    <p className="lead">1番は、選んだ内容に直接つながる資格です。2番と3番は、回答の条件に合わせた別の選択肢です。合格を予測するものではありません。</p>
    {messages.map((message) => <p className="warning" key={message}>{message}</p>)}

    <ol className="picks">
      {results.map(({ qualification: q, role, direct, notes }, index) => <li key={q.id} className={index === 0 ? 'pick top' : 'pick'}>
        <p className="pick-role"><b className="num">{index + 1}</b>{role}</p>
        <div className="pick-title">
          <h2><a href={href(q)}>{q.name}</a></h2>
          <p>{q.summary}</p>
        </div>
        <dl className="pick-facts">
          <div><dt>難しさ</dt><dd><Level q={q} /></dd></div>
          <div><dt>受験料</dt><dd><Fee q={q} /></dd></div>
          <div><dt>合格率</dt><dd><Pass q={q} />{'period' in facts[q.id].pass && <small>{(facts[q.id].pass as { period: string }).period}</small>}</dd></div>
          <div><dt>受けられる時期</dt><dd>{facts[q.id].timingNote}</dd></div>
        </dl>
        <div className="pick-notes">
          <h3>合っている点</h3>
          <ul className="matches">{notes.filter((n) => n.kind === 'match').map((n, order) =>
            <li key={n.text}>{direct && order === 0 ? <mark>{n.text}</mark> : n.text}</li>)}</ul>
          {notes.some((n) => n.kind === 'caution') && <>
            <h3>確認したい点</h3>
            <ul className="cautions">{notes.filter((n) => n.kind === 'caution').map((n) => <li key={n.text}>{n.text}</li>)}</ul>
          </>}
        </div>
        <div className="pick-first"><h3>まず15分でできること</h3><p>{q.first}</p></div>
        <div className="pick-actions">
          <a className={index === 0 ? 'button primary' : 'button'} href={href(q)}>くわしく見る</a>
          <CompareToggle q={q} state={state} />
          <SaveToggle q={q} state={state} />
        </div>
      </li>)}
    </ol>

    <p><button type="button" className="button primary" onClick={() => { state.setComparison(results.map((r) => r.qualification.id)); location.hash = '/compare'; }}>この3件を表で比べる</button></p>

    {gated.length > 0 && <p className="gated">条件を満たすと受けられる関連資格：
      {gated.map((q) => <a className="text-link" key={q.id} href={href(q)}>{q.name}</a>)}</p>}
    {results.some((r) => ipaIds.includes(r.qualification.id)) && <IpaNotice />}

    {!shared && <details className="answers">
      <summary>回答を見直す</summary>
      <ol>{questions.map((question, index) => <li key={question.id}>
        <div><span>{question.title}</span><strong>{question.options[answers[index]].label}</strong></div>
        <button type="button" className="text-button" aria-label={`質問${index + 1}の回答を変える`}
          onClick={() => { state.setProgress({ answers, step: index }); location.hash = '/diagnosis'; }}>変える</button>
      </li>)}</ol>
      <a className="button" href="#/diagnosis" onClick={state.restart}>最初から診断する</a>
    </details>}

    <Share code={encodeAnswers(answers)} topName={results[0].qualification.name} />
  </section>;
}
