import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpenText, Bookmark, Calculator, Check, ChevronRight, Compass, Cross, GitCompareArrows, Handshake, Globe2, Laptop, Palette, Scale, Search, ShieldCheck, Wallet, X } from 'lucide-react';
import { categories, qualifications, verifiedOn, type Qualification } from './data';
import { getQuestions, lastBranchAnswer, questionCount, recommend, validAnswers } from './diagnosis';
import { guides, type QualificationGuide } from './qualification-guides';
import { learningPlans } from './learning-plans';
import { decisionGuides } from './decision-guides';
import { discoveryPaths } from './discovery';

const diagnosisKey = 'qualimatch:diagnosis:v2';

function loadDiagnosis() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(diagnosisKey) ?? 'null');
    if (saved && validAnswers(saved.answers) &&
        Number.isInteger(saved.step) && saved.step >= 0 && saved.step < questionCount && saved.step <= saved.answers.length) {
      return { answers: saved.answers, step: saved.step as number, completed: saved.completed === true && saved.answers.length === questionCount };
    }
  } catch {
    // Diagnosis remains available when browser session storage is unavailable.
  }
  return { answers: [] as number[], step: 0, completed: false };
}


const icons = [Laptop, Calculator, Globe2, Wallet, Scale, ShieldCheck, Cross, Handshake, BookOpenText, Palette];
const compareLimit = 3;
function useStored(key: string) {
  const [failed, setFailed] = useState(false);
  const [items, setItems] = useState<string[]>(() => {
    try {
      const raw: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(raw) ? raw.filter((value): value is string => typeof value === 'string') : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(items)); }
    catch { setFailed(true); }
  }, [key, items]);
  function toggle(item: string) {
    setItems((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  }
  return { items, toggle, failed };
}

function OfficialLink({ href, children, className = 'source', label }: {
  href: string;
  children: string;
  className?: string;
  label?: string;
}) {
  return <a className={className} href={href} target="_blank" rel="noreferrer" aria-label={label}>{children}<ArrowUpRight size={16} aria-hidden="true" /></a>;
}

function CategoryIcon({ qualification }: { qualification: Qualification }) {
  const index = categories.indexOf(qualification.category);
  const Icon = icons[index];
  return <span className={'category-icon tone-' + index}><Icon size={21} aria-hidden="true" /></span>;
}

export function App() {
  const [route, setRoute] = useState(location.hash.slice(1));
  const [diagnosis, setDiagnosis] = useState(loadDiagnosis);
  const { step, answers, completed } = diagnosis;
  const [showBrief, setShowBrief] = useState(false);
  const [hideShared, setHideShared] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [kind, setKind] = useState('');
  const [sort, setSort] = useState('featured');
  const [comparison, setComparison] = useState<string[]>([]);
  const favorites = useStored('qualimatch:favorites:v1');
  const actions = useStored('qualimatch:actions:v1');
  const content = useRef<HTMLElement>(null);
  const filterStatus = useRef<HTMLParagraphElement>(null);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const questions = getQuestions(answers);
  const results = completed ? recommend(answers) : [];
  const diagnosisHref = results.length ? '#/results' : '#/diagnosis';
  const section = step < 4 ? '興味・目標' : step < 8 ? '学び方' : '資格選び';
  const selected = comparison.flatMap((id) => qualifications.filter((item) => item.id === id));
  const detail = route.startsWith('/qualification/') ? qualifications.find((item) => route === '/qualification/' + item.id) : undefined;

  useEffect(() => {
    const onRoute = () => {
      setRoute(location.hash.slice(1));
      window.scrollTo(0, 0);
      content.current?.focus({ preventScroll: true });
    };
    window.addEventListener('hashchange', onRoute);
    return () => window.removeEventListener('hashchange', onRoute);
  }, []);
  useEffect(() => {
    if (route === '/diagnosis') {
      questionHeading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [route, step]);
  useEffect(() => {
    try {
      sessionStorage.setItem(diagnosisKey, JSON.stringify(diagnosis));
    } catch {
      // The current answers remain available in memory.
    }
  }, [diagnosis]);

  function restart() {
    setDiagnosis({ step: 0, answers: [], completed: false });
    location.hash = '/diagnosis';
  }

  function toggleCompare(id: string) {
    setComparison((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      return current.length < compareLimit ? [...current, id] : current;
    });
  }

  function controls(q: Qualification) {
    const saved = favorites.items.includes(q.id);
    const compared = comparison.includes(q.id);
    return <div className="card-actions">
      <button className="chip" aria-pressed={saved} onClick={() => favorites.toggle(q.id)}><Bookmark size={16} />{saved ? '保存済み' : '保存'}</button>
      <button className="chip" aria-pressed={compared} disabled={!compared && comparison.length >= compareLimit} onClick={() => toggleCompare(q.id)}><GitCompareArrows size={16} />{compared ? '比較中' : '比較に追加'}</button>
    </div>;
  }

  function card(q: Qualification, reason?: string) {
    return <article className="qualification" key={q.id}>
      <div className="card-content">
        <CategoryIcon qualification={q} />
        <div>
          <div className="card-meta"><span>{q.category}</span><span>{q.type}</span></div>
          <h3><a href={'#/qualification/' + q.id}>{q.name}</a></h3>
          <p>{q.summary}</p>
          {reason && <p className="reason">{reason}</p>}
        </div>
      </div>
      <div className="card-fee"><span>受験料</span><strong>{q.fee}</strong></div>
      {reason && <p className="card-next"><strong>まず15分</strong>{q.first}</p>}
      <div className="card-bottom">
        {controls(q)}
        <div className="card-links">
          <OfficialLink href={q.sources[0][1]} label={q.name + 'の公式サイト（新しいタブ）'}>公式サイト</OfficialLink>
          <a className="back" href={'#/qualification/' + q.id} aria-label={q.name + 'の詳細を見る'}>詳細 <ArrowRight size={16} /></a>
        </div>
      </div>
    </article>;
  }

  function clearFilters() {
    setQuery('');
    setCategory('');
    setKind('');
  }

  function catalog() {
    const terms = query.trim().normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
    const kinds = [...new Set(qualifications.map((q) => q.type))];
    const filtered = qualifications.filter((q) => {
      const searchText = [q.name, q.summary, q.category, q.type, q.provider, q.use, guides[q.id].audience, ...guides[q.id].skills].join(' ').normalize('NFKC').toLowerCase();
      return (!category || q.category === category) && (!kind || q.type === kind) && terms.every((term) => searchText.includes(term));
    }).sort((a, b) => {
      if (sort === 'fee') return (a.cost ?? Number.MAX_SAFE_INTEGER) - (b.cost ?? Number.MAX_SAFE_INTEGER);
      if (sort === 'name') return a.name.localeCompare(b.name, 'ja');
      return 0;
    });
    return <section className="catalog" aria-labelledby="catalog-title">
      <div className="page-intro"><h1 id="catalog-title">資格を探す</h1><p>資格名が分からなくても、「英語」や「表計算」など、学びたいことから探せます。</p></div>
      <div className="catalog-layout">
        <aside className="catalog-filters" aria-label="資格の検索条件">
          <label className="search"><Search size={20} aria-hidden="true" /><input type="search" aria-label="資格を検索" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="資格名・キーワード" /></label>
          <div className="filters" role="group" aria-label="分野で絞り込む">
            {['', ...categories].map((item) => <button className="chip" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>
              <span>{item || 'すべて'}</span><small aria-hidden="true">{item ? qualifications.filter((q) => q.category === item).length : qualifications.length}</small>
            </button>)}
          </div>
          <label className="type-filter">資格・試験の区分
            <select value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="">すべての区分</option>
              {kinds.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </aside>
        <div className="catalog-results">
      <div className="catalog-status">
        <p ref={filterStatus} tabIndex={-1} role="status"><strong>{filtered.length}</strong>件の資格</p>
        <label className="type-filter">並び替え
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">掲載順</option>
            <option value="fee">掲載の受験料が安い順</option>
            <option value="name">名前順</option>
          </select>
        </label>
      </div>
      {(query.trim() || category || kind) && <ul className="applied-filters" aria-label="適用中の条件">
        {[
          { value: query.trim(), prefix: '検索', remove: () => setQuery('') },
          { value: category, prefix: '分野', remove: () => setCategory('') },
          { value: kind, prefix: '区分', remove: () => setKind('') },
        ].filter(({ value }) => value).map(({ value, prefix, remove }) =>
          <li key={prefix}><button className="chip" onClick={() => { filterStatus.current?.focus(); remove(); }} aria-label={prefix + '「' + value + '」を解除'}>{prefix} · {value}<X size={14} aria-hidden="true" /></button></li>
        )}
        <li><button className="quiet" onClick={() => { filterStatus.current?.focus(); clearFilters(); }}>絞り込みを解除</button></li>
      </ul>}
      {sort === 'fee' && <p className="footnote">一覧に載せた受験料を基準に並べています。申込方法によっては手数料がかかります。</p>}
      {filtered.length ? <div className="grid">{filtered.map((q) => card(q))}</div> :
        <div className="empty"><Search size={25} aria-hidden="true" /><h2>条件に合う資格が見つかりませんでした</h2><p>「英語」のように短い言葉で探すか、分野や区分の条件を外してみてください。</p><button className="secondary" onClick={clearFilters}>すべての資格を表示</button></div>}
        </div>
      </div>
    </section>;
  }

  function quiz() {
    const question = questions[step];
    return <section className="quiz">
      <div className="quiz-top"><strong>資格診断</strong><span>質問 {step + 1} / {questions.length}</span></div>
      <ol className="quiz-stages" aria-label="診断のテーマ">
        {['興味・目標', '学び方', '資格選び'].map((stage) => <li key={stage} aria-current={stage === section ? 'step' : undefined}>{stage}</li>)}
      </ol>
      <progress value={step + 1} max={questions.length} aria-label="診断の進み具合" />
      <div className="quiz-content"><h1 ref={questionHeading} tabIndex={-1}>{question.title}</h1>
      <p className="quiz-hint">{step === 0 ? '興味を選ぶと、それに合った質問が表示されます。' : '今の自分にいちばん近いものを1つ。'}</p>
      {step <= lastBranchAnswer && answers.length > step + 1 && <p className="quiz-hint">この回答を変えると、ここから先を答え直します。</p>}
      <fieldset key={step}><legend className="sr-only">{question.title}</legend>
        {question.options.map(({ label }, index) => <label className="option" key={label}>
          <input type="radio" name="answer" checked={answers[step] === index} onChange={() => setDiagnosis((previous) => {
            if (previous.answers[step] === index) return previous;
            const changesBranch = step <= lastBranchAnswer;
            const next = changesBranch ? previous.answers.slice(0, step) : [...previous.answers];
            next[step] = index;
            return { ...previous, answers: next, completed: previous.completed && !changesBranch };
          })} /><span>{label}</span>
        </label>)}
      </fieldset>
      <div className="quiz-actions">
        <button className="quiet" disabled={step === 0} onClick={() => setDiagnosis({ ...diagnosis, step: step - 1 })}><ArrowLeft size={18} /> 戻る</button>
        <button className="primary" disabled={answers[step] === undefined} onClick={() => {
          if (completed || step === questions.length - 1) {
            setDiagnosis({ ...diagnosis, completed: true });
            location.hash = '/results';
          } else setDiagnosis({ ...diagnosis, step: step + 1 });
        }}>{completed || step === questions.length - 1 ? '結果を見る' : '次の質問へ'} <ArrowRight size={18} /></button>
      </div></div>
    </section>;
  }

  function qualificationDetail(q: Qualification) {
    const guide: QualificationGuide = guides[q.id];
    const related = qualifications.find((item) => item.id === guide.related);
    const tasks = ['公式サイトで、出題範囲と受験できる条件を確認する。', q.first, '今週、もう一度試す時間を15分取る。'];
    const done = tasks.filter((_, i) => actions.items.includes(q.id + ':' + i)).length;
    const result = results.find((entry) => entry.qualification.id === q.id);
    return <section className="detail">
      <nav className="breadcrumbs" aria-label="パンくず">
        <ol><li><a href="#/">トップ</a></li><li><ChevronRight size={14} aria-hidden="true" /><a href={result ? '#/results' : '#/catalog'}>{result ? '診断結果に戻る' : '資格一覧へ'}</a></li><li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{q.name}</span></li></ol>
      </nav>
      <div className="detail-hero">
        <div className="card-meta"><CategoryIcon qualification={q} /> {q.type} / {q.category}</div>
        <h1>{q.name}</h1><p>{q.summary}</p>{controls(q)}
        <div className="official-actions">
          <OfficialLink href={q.sources[0][1]} className="primary">公式サイト</OfficialLink>
          <OfficialLink href={guide.apply} className="secondary">申込・日程を確認</OfficialLink>
        </div>
        <div className="detail-next">
          <div><span>今日の15分</span><strong>{q.first}</strong></div>
          <OfficialLink href={guide.practice[1]} className="detail-practice">練習ページを開く</OfficialLink>
        </div>
      </div>
      <div className="detail-shortcuts" role="group" aria-label="詳しい情報へ移動">
        {[['plan-heading', '行動プラン'], ['exam-heading', '受験情報'], ['official-heading', '公式情報']].map(([id, label]) =>
          <button className="chip" key={id} onClick={() => document.getElementById(id)?.focus()}>{label} <ArrowRight size={14} /></button>
        )}
      </div>
      {result && <div className="panel"><h2>おすすめした理由</h2><p>{result.reason}</p></div>}
      <div className="detail-grid">
        <aside className="panel plan"><h2 id="plan-heading" tabIndex={-1}>今日からの行動プラン</h2><p>できたことにチェック。次に開いたときも、このブラウザに残ります。</p><progress value={done} max={tasks.length} aria-label="行動プランの進み具合" /><p role="status">{done} / {tasks.length} 完了</p>
          {tasks.map((task, i) => <label className="option" key={task}><input type="checkbox" checked={actions.items.includes(q.id + ':' + i)} onChange={() => actions.toggle(q.id + ':' + i)} /><span>{task}</span></label>)}
          <OfficialLink href={guide.practice[1]}>{guide.practice[0]}</OfficialLink>
          <div className="related">
            <h2>今週の練習</h2>
            <label className="option"><input type="checkbox" checked={actions.items.includes(q.id + ':week')} onChange={() => actions.toggle(q.id + ':week')} /><span>{learningPlans[q.id]}</span></label>
          </div>
        </aside>
        <div className="panel detail-info">
          <h2>学べること</h2><ul className="skills">{guide.skills.map((skill) => <li key={skill}><Check size={17} aria-hidden="true" />{skill}</li>)}</ul>
          <h2>どんな人に向いている？</h2><p>{guide.audience}</p>
          <h2>どんな場面で役に立つ？</h2><p>{q.use}</p><h2 id="exam-heading" tabIndex={-1}>受験情報</h2>
          <dl>{[['実施団体', q.provider], ['受験条件', q.eligibility], ['試験方式', q.format], ['費用', q.fee]].map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
          {guide.after && <><h2>合格後・受験後</h2><p>{guide.after}</p></>}
          <h2 id="official-heading" tabIndex={-1}>公式情報</h2><p className="footnote">確認日 {verifiedOn}。日程や料金が変わることがあります。申し込む前に実施団体の案内を確認してください。</p>
          {q.sources.map(([label, url]) => <OfficialLink href={url} key={url}>{label}</OfficialLink>)}
          {related && <div className="related"><h2>あわせて見たい資格</h2><a className="back" href={'#/qualification/' + related.id}>{related.name} <ArrowRight size={16} /></a><p>{related.summary}</p></div>}
        </div>
      </div>
    </section>;
  }

  function compare() {
    const fields = [['分野', 'category'], ['区分', 'type'], ['学べること', 'summary'], ['活用場面', 'use'], ['受験条件', 'eligibility'], ['費用', 'fee'], ['試験方式', 'format']] as const;
    const briefFields = ['受験条件', '費用', '試験方式'];
    const visibleFields = fields.filter(([label, key]) =>
      (!showBrief || briefFields.includes(label)) &&
      (!hideShared || selected.length < 2 || selected.some((q) => q[key] !== selected[0][key])),
    );
    return <section className="inner comparison-page"><div className="page-intro"><h1>資格を比較</h1><p>候補は3件まで。受験料や条件、学んだ知識の使い道を横に並べて見られます。</p></div>
      {selected.length > 0 && <div className="compare-options">
        <label className="option"><input type="checkbox" checked={showBrief} onChange={(event) => setShowBrief(event.target.checked)} /> 申込みに関わる項目だけ表示</label>
        {selected.length > 1 && <label className="option"><input type="checkbox" checked={hideShared} onChange={(event) => setHideShared(event.target.checked)} /> 同じ内容の行を隠す</label>}
        <p className="footnote compare-hint">スマホでは表を横にスクロールできます。</p>
      </div>}
      {selected.length ? <div className="table-scroll" data-items={selected.length} tabIndex={0} aria-label="資格比較表（横にスクロールできます）"><table><caption className="sr-only">選択した資格の比較</caption>
        <thead><tr><th scope="col">比較項目</th>{selected.map((q) => <th key={q.id} scope="col"><a href={'#/qualification/' + q.id}>{q.name} ↗</a><button className="quiet" aria-label={q.name + 'を比較から外す'} onClick={() => toggleCompare(q.id)}>外す</button></th>)}</tr></thead>
        <tbody>{visibleFields.map(([label, key]) => <tr key={key}><th scope="row">{label}</th>{selected.map((q) => <td key={q.id}>{q[key]}</td>)}</tr>)}
          {!showBrief && <>
            <tr><th scope="row">向いている人</th>{selected.map((q) => <td key={q.id}>{guides[q.id].audience}</td>)}</tr>
            <tr><th scope="row">最初の練習</th>{selected.map((q) => <td key={q.id}>{q.first}</td>)}</tr>
          </>}
          {selected.some((q) => (guides[q.id] as QualificationGuide).after) &&
            <tr><th scope="row">合格後・受験後</th>{selected.map((q) => <td key={q.id}>{(guides[q.id] as QualificationGuide).after ?? '—'}</td>)}</tr>}
          <tr><th scope="row">公式サイト</th>{selected.map((q) => <td key={q.id}><OfficialLink href={q.sources[0][1]} label={q.name + 'の公式サイト（新しいタブ）'}>公式サイト</OfficialLink></td>)}</tr>
        </tbody>
      </table></div> : <p className="empty">比べたい資格を一覧から2〜3件選び、「比較に追加」を押すとここに並びます。</p>}
      <a className="secondary" href="#/catalog">{selected.length < 2 ? '比較する資格を探す' : '資格一覧へ'} <ArrowRight size={16} /></a>
    </section>;
  }

  function home() {
    return <>
      <section className="hero">
        <div className="hero-media"><img src="./library-morning.webp" alt="" fetchPriority="high" width="1536" height="1024" /></div>
        <div className="hero-copy">
          <h1><span>自分に合う資格を、</span><span>見つけよう。</span></h1>
          <p>あなたの興味に合わせて質問が変わります。<br />10問で、自分に合いそうな資格を3つ見つけよう。</p>
          <div className="hero-actions">
            <a className="primary" href={diagnosisHref}>{results.length ? '診断結果を見る' : answers.length ? '診断を再開する' : '無料で資格診断'} <ArrowRight size={20} /></a>
            <a className="secondary" href="#/catalog" onClick={clearFilters}>{qualifications.length}件の資格を見る <ArrowRight size={17} /></a>
          </div>
          <p className="hero-note">全10問・約3分・登録不要</p>
        </div>
      </section>
      <form className="home-search" aria-label="資格の検索" onSubmit={(event) => {
        event.preventDefault();
        setKind('');
        setCategory('');
        location.hash = '/catalog';
      }}>
        <div className="home-search-label"><strong>資格名で探す</strong><span>{categories.length}分野・{qualifications.length}件</span></div>
        <label className="search"><Search size={21} aria-hidden="true" /><input type="search" aria-label="資格名・キーワード" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="例：簿記、英語、Excel" /></label>
        <button className="primary" type="submit">資格を検索</button>
      </form>
      <section className="discovery" aria-labelledby="fields-heading">
        <div className="section-head"><div><h2 id="fields-heading">分野から探す</h2></div><a className="back" href="#/catalog" onClick={clearFilters}>すべて見る <ArrowRight size={16} /></a></div>
        <div className="category-grid">{categories.map((item, index) => {
          const Icon = icons[index];
          const count = qualifications.filter((q) => q.category === item).length;
          return <a href="#/catalog" className="category-tile" key={item} onClick={() => { clearFilters(); setCategory(item); }}>
            <span className={'category-icon tone-' + index}><Icon size={20} aria-hidden="true" /></span>
            <span><strong>{item}</strong><small>{count}件</small></span><ChevronRight size={17} aria-hidden="true" />
          </a>;
        })}</div>
      </section>
      <section className="discovery purpose-section" aria-labelledby="discover-heading">
        <div className="section-head"><div><h2 id="discover-heading">目的から探す</h2><p>進学、就活、やってみたい仕事。資格を何に活かしたいかから探せます。</p></div></div>
        <div className="purpose-list">
          {discoveryPaths.map(({ title, description, ids }) => <article className="path-card" key={title}>
            <div><h3>{title}</h3><p>{description}</p></div>
            <ul>{ids.map((id) => {
              const item = qualifications.find((q) => q.id === id)!;
              return <li key={id}><a href={'#/qualification/' + id}>{item.name}<ArrowRight size={16} aria-hidden="true" /></a></li>;
            })}</ul>
          </article>)}
        </div>
      </section>
      <section className="discovery guide-section" aria-labelledby="choice-heading">
        <div className="section-head"><h2 id="choice-heading">似ている資格、何が違う？</h2></div>
        {decisionGuides.map(({ title, explanation, ids }) => <details className="decision-guide" key={title}>
          <summary>{title}</summary>
          <p>{explanation}</p>
          <div className="guide-links">{ids.map((id) => <a className="back" key={id} href={'#/qualification/' + id}>{qualifications.find((q) => q.id === id)?.name} <ArrowRight size={16} /></a>)}</div>
        </details>)}
      </section>
    </>;
  }

  const isHome = !route || route === '/';
  let screen;
  if (isHome) screen = home();
  else if (route === '/catalog') screen = catalog();
  else if (route === '/diagnosis') screen = quiz();
  else if (route === '/results') {
    const first = results[0]?.qualification;
    screen = <section className="inner results">
      <div className="page-intro"><h1>あなたに合いそうな資格</h1><p>10問の回答から選んだ資格です。学べることや費用を見て、気になる候補を比べましょう。</p></div>
      {first ? <>
        <div className="result-feature">
          <div>
            <span className="result-label">あなたへのおすすめ</span>
            <h2 className="result-recommendation"><span>{results[0].profile}あなたには、</span><strong>{first.name}</strong><span>がお似合いです！</span></h2>
            <p>{results[0].reason}</p>
          </div>
          <div className="result-task"><strong>今日の15分</strong><p>{first.first}</p><a className="primary" href={'#/qualification/' + first.id}>学べることと始め方を見る <ArrowRight size={18} /></a></div>
        </div>
        <h2 className="result-list-title">3つの候補とおすすめの理由</h2>
        <div className="grid">{results.map(({ qualification, reason }) => card(qualification, reason))}</div>
        <details className="decision-guide response-review">
          <summary>回答を見直す</summary>
          <ol>{questions.map(({ title, options }, index) => <li key={title}>
            <div><strong>{title}</strong><span>{options[answers[index]].label}</span></div>
            <button className="quiet" onClick={() => {
              setDiagnosis({ ...diagnosis, step: index });
              location.hash = '/diagnosis';
            }} aria-label={'質問' + (index + 1) + 'の回答を変更'}>変更</button>
          </li>)}</ol>
        </details>
        <button className="secondary" onClick={restart}>もう一度診断する <ArrowRight size={16} /></button>
      </> : <div className="empty"><p>10問に答えると、おすすめの資格と最初に試せることが分かります。</p><a className="primary" href="#/diagnosis">診断へ <ChevronRight size={18} /></a></div>}
    </section>;
  }
  else if (route === '/favorites') {
    const saved = qualifications.filter((q) => favorites.items.includes(q.id));
    screen = <section className="inner"><h1>お気に入り</h1><p>あとで読みたい資格を、このブラウザにまとめておけます。</p>{saved.length ? <div className="grid">{saved.map((q) => card(q))}</div> : <p className="empty">まだ保存した資格はありません。気になる資格の「保存」を押すと、ここで見返せます。</p>}<a className="secondary" href="#/catalog">資格一覧へ <ArrowRight size={16} /></a></section>;
  } else if (route === '/compare') screen = compare();
  else if (detail) screen = qualificationDetail(detail);
  else screen = <section className="inner"><h1>ページが見つかりません</h1><a href="#/">トップに戻る</a></section>;

  return <>
    <a className="skip" href="#main-content" onClick={(event) => { event.preventDefault(); content.current?.focus(); }}>本文へ</a>
    <header><div className="header-inner"><a className="brand" href="#/" aria-label="QualiMatch トップ"><span className="brand-mark"><Compass size={21} aria-hidden="true" /></span><span className="brand-wordmark">QualiMatch<small>資格診断・資格検索</small></span></a>
      <nav aria-label="メインメニュー">
        <a href="#/catalog" aria-current={route === '/catalog' ? 'page' : undefined}>資格一覧</a>
        <a href="#/favorites" aria-current={route === '/favorites' ? 'page' : undefined}><Bookmark size={16} /> お気に入り</a>
        <a href="#/compare" aria-current={route === '/compare' ? 'page' : undefined}><GitCompareArrows size={16} /> 比較{comparison.length ? ' ' + comparison.length : ''}</a>
      </nav>
      <a className="header-cta" href={diagnosisHref}>{results.length ? '診断結果' : '資格診断'} <ArrowRight size={15} /></a>
    </div></header>
    <main id="main-content" className={isHome ? 'home-main' : undefined} ref={content} tabIndex={-1}>{(favorites.failed || actions.failed) && <p role="status" className="notice">このブラウザでは、保存した内容がページを閉じると消える場合があります。</p>}{screen}
      {selected.length > 0 && route !== '/compare' && route !== '/diagnosis' && <div className="compare-tray">
        <div><GitCompareArrows size={20} aria-hidden="true" /><span><strong>{selected.length}件を選択中</strong><small>{selected.map((q) => q.name).join(' ／ ')}</small></span></div>
        <a className="primary" href="#/compare" aria-label="選んだ資格を比較">比較する <ArrowRight size={16} /></a>
      </div>}
    </main>
    <footer><a href="#/" className="footer-brand">QualiMatch</a><span>運営 NextSprings</span><span>診断結果は、資格を選ぶときの参考としてお使いください。</span></footer>
  </>;
}
