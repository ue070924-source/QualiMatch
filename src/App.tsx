import { useEffect, useRef, useState } from 'react';
import { qualifications, type Category } from './data';
import { encodeAnswers, questionCount } from './diagnosis';
import { site } from './site';
import { useAppState } from './state';
import { About } from './pages/About';
import { Catalog, noFilters, type Filters } from './pages/Catalog';
import { Compare } from './pages/Compare';
import { Detail } from './pages/Detail';
import { Home } from './pages/Home';
import { Quiz } from './pages/Quiz';
import { Results } from './pages/Results';
import { Saved } from './pages/Saved';

const currentRoute = () => location.hash.replace(/^#\/?/, '');

export function App() {
  const state = useAppState();
  const [route, setRoute] = useState(currentRoute);
  const [filters, setFilters] = useState<Filters>(noFilters);
  const main = useRef<HTMLElement>(null);
  const [page, argument = ''] = route.split('/');
  const detail = page === 'qualification' ? qualifications.find((q) => q.id === argument) : undefined;

  useEffect(() => {
    const onRoute = () => {
      setRoute(currentRoute());
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    };
    window.addEventListener('hashchange', onRoute);
    return () => window.removeEventListener('hashchange', onRoute);
  }, []);

  const titles: Record<string, string> = { diagnosis: '資格診断', results: '診断結果', catalog: '資格を探す', compare: '資格を比べる', saved: '保存した資格', about: 'このサイトについて' };
  useEffect(() => {
    const title = detail?.name ?? titles[page];
    document.title = title ? `${title}｜クオリマッチ` : 'クオリマッチ｜あなたに合う資格が見つかる無料診断';
  });

  const openCatalog = (category?: Category) => {
    setFilters({ ...noFilters, category: category ?? '' });
    location.hash = '/catalog';
  };

  let screen;
  if (!page) screen = <Home state={state} onCatalog={openCatalog} />;
  else if (page === 'diagnosis') screen = <Quiz state={state} />;
  else if (page === 'results') screen = <Results key={argument} code={argument} state={state} />;
  else if (page === 'catalog') screen = <Catalog filters={filters} setFilters={setFilters} state={state} />;
  else if (page === 'compare') screen = <Compare state={state} />;
  else if (page === 'saved' || page === 'favorites') screen = <Saved state={state} />;
  else if (page === 'about') screen = <About state={state} />;
  else if (detail) screen = <Detail key={detail.id} q={detail} state={state} />;
  else screen = <section className="wrap page"><h1>ページが見つかりません</h1><a className="button primary" href="#/">トップへ戻る</a></section>;

  const nav = [
    ['catalog', '資格を探す', 0],
    ['compare', '比べる', state.compared.length],
    ['saved', '保存', state.saved.length],
  ] as const;
  const complete = state.progress.answers.length === questionCount;
  const tray = state.compared.length > 0 && !['', 'compare', 'diagnosis', 'about'].includes(page);

  return <>
    <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); main.current?.focus(); }}>本文へ移動</a>
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href="#/"><span className="brand-mark" aria-hidden="true" />クオリマッチ<small>資格診断</small></a>
        <nav aria-label="メインメニュー">
          {nav.map(([id, label, count]) => <a key={id} href={'#/' + id} aria-current={page === id ? 'page' : undefined}>
            {label}{count > 0 && <b className="count num">{count}</b>}
          </a>)}
        </nav>
        <a className="button primary header-cta" data-hidden={page === 'diagnosis' || page === 'results'}
          href={complete ? '#/results/' + encodeAnswers(state.progress.answers) : '#/diagnosis'}>{complete ? '診断結果' : '診断する'}</a>
      </div>
    </header>
    <main id="main" ref={main} tabIndex={-1}>
      {state.storageFailed && <p role="status" className="wrap warning">このブラウザでは、保存した内容がページを閉じると消える場合があります。</p>}
      {screen}
    </main>
    {tray && <div className="tray">
      <div className="wrap">
        <p><strong>{state.compared.length}件を選択中</strong><span>{state.compared.map((q) => q.name).join('、')}</span></p>
        <a className="button primary" href="#/compare">比べる</a>
      </div>
    </div>}
    <footer className={tray ? 'site-footer with-tray' : 'site-footer'}>
      <div className="wrap">
        <p><strong>クオリマッチ</strong><span>あなたに合う資格が見つかる無料診断</span></p>
        <a href="#/about">このサイトについて</a>
        <span>運営 {site.operator}</span>
      </div>
    </footer>
  </>;
}
