import { qualifications, verifiedOn, type Qualification } from '../data';
import { facts, factsCheckedOn, ipaIds, passText } from '../facts';
import { learningPlans } from '../learning-plans';
import { guides, type QualificationGuide } from '../qualification-guides';
import type { AppState } from '../state';
import { CompareToggle, External, Fee, IpaNotice, Level, Pass, SaveToggle, href } from '../ui';

export function Detail({ q, state }: { q: Qualification; state: AppState }) {
  const guide: QualificationGuide = guides[q.id];
  const fact = facts[q.id];
  const related = qualifications.find((item) => item.id === guide.related);
  // 以前の版で保存したチェックを引き継ぐため、キーの形式は変えない
  const tasks = [
    { key: q.id + ':0', text: '公式サイトで、出題範囲と受験できる条件を確認する' },
    { key: q.id + ':1', text: q.first },
    { key: q.id + ':week', text: learningPlans[q.id] },
  ];
  const done = tasks.filter((task) => state.actionDone(task.key)).length;

  return <article className="detail">
    <header className="detail-head">
      <div className="wrap">
        <nav aria-label="パンくず"><a href="#/catalog">資格を探す</a><span aria-hidden="true">/</span><span>{q.category}</span></nav>
        <p className="type">{q.type}</p>
        <h1>{q.name}</h1>
        <p className="lead">{q.summary}</p>
        <dl className="headline-facts">
          <div><dt>難しさ</dt><dd><Level q={q} /></dd></div>
          <div><dt>受験料</dt><dd><Fee q={q} /></dd></div>
          <div><dt>合格率</dt><dd><Pass q={q} />{'period' in fact.pass && <small>{fact.pass.period}</small>}</dd></div>
          <div><dt>受けられる時期</dt><dd>{fact.timingNote}</dd></div>
        </dl>
        <div className="row">
          <External to={q.sources[0][1]} className="button primary">公式サイトを見る</External>
          <External to={guide.apply} className="button">申込みと日程を確認する</External>
          <SaveToggle q={q} state={state} />
          <CompareToggle q={q} state={state} />
        </div>
      </div>
    </header>

    <div className="wrap detail-body">
      <div className="detail-main">
        {ipaIds.includes(q.id) && <IpaNotice />}
        {fact.condition && <p className="warning">{fact.condition}</p>}
        <section>
          <h2>受験の条件と方式</h2>
          <dl className="spec">
            {[['受験できる人', q.eligibility], ['試験の方式', q.format], ['受験料', q.fee], ['実施団体', q.provider]].map(([key, value]) =>
              <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
          </dl>
        </section>
        <section>
          <h2>学べること</h2>
          <ul className="skills">{guide.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
        </section>
        <section><h2>向いている人</h2><p>{guide.audience}</p></section>
        <section><h2>活かし方の例</h2><p>{q.use}</p><p className="source-note">当サイトが作成した例です。就職や収入を保証するものではありません。</p></section>
        {guide.after && <section><h2>合格した後</h2><p>{guide.after}</p></section>}
        <section>
          <h2>情報の出どころ</h2>
          <ul className="sources">
            {q.sources.map(([label, url]) => <li key={url}><External to={url}>{label}</External></li>)}
            {'source' in fact.pass && <li><External to={fact.pass.source}>合格率の出典（{fact.pass.period}：{passText(fact.pass)}）</External></li>}
          </ul>
          <p className="source-note">受験料と条件の確認日は{verifiedOn}、合格率は{factsCheckedOn}です。難しさの区分は当サイトが付けたものです。申し込む前に、実施団体の最新の案内を確認してください。</p>
        </section>
      </div>

      <aside className="detail-side">
        <section className="start" aria-labelledby="start-heading">
          <h2 id="start-heading">始めるための3つ</h2>
          <p role="status">{done} / {tasks.length} 完了</p>
          {tasks.map((task, index) => <label className="check" key={task.key}>
            <input type="checkbox" checked={state.actionDone(task.key)} onChange={() => state.toggleAction(task.key)} />
            <span><small>{['今日', '今日の15分', '今週'][index]}</small>{task.text}</span>
          </label>)}
          <External to={guide.practice[1]} className="button">{guide.practice[0]}</External>
          <p className="source-note">チェックはこのブラウザに保存されます。</p>
        </section>
        {related && <section className="related">
          <h2>あわせて比べたい資格</h2>
          <a className="text-link" href={href(related)}>{related.name}</a>
          <p>{related.summary}</p>
          <button type="button" className="button" onClick={() => { state.setComparison([q.id, related.id]); location.hash = '/compare'; }}>2つを表で比べる</button>
        </section>}
      </aside>
    </div>
  </article>;
}
