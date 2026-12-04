import { Fragment, useState, type ReactNode } from 'react';
import type { Qualification } from '../data';
import { examDetails } from '../exam-details';
import { facts, levelName, passText } from '../facts';
import { guides, type QualificationGuide } from '../qualification-guides';
import type { AppState } from '../state';
import { External, Fee, Level, Pass, href } from '../ui';

type Row = { label: string; show: (q: Qualification) => ReactNode; same: (q: Qualification) => string; brief?: boolean };
const text = (label: string, value: (q: Qualification) => string, brief = false): Row => ({ label, show: value, same: value, brief });

const rows: Row[] = [
  { label: '難しさ', brief: true, show: (q) => <Level q={q} />, same: (q) => levelName(facts[q.id].level) },
  { label: '受験料', brief: true, show: (q) => <Fee q={q} />, same: (q) => q.fee },
  { label: '合格率', brief: true, show: (q) => { const { pass } = facts[q.id]; return <><Pass q={q} />{'period' in pass && <small className="period">{pass.period}</small>}</>; }, same: (q) => passText(facts[q.id].pass) },
  text('受けられる時期', (q) => facts[q.id].timingNote, true),
  text('受験できる人', (q) => q.eligibility, true),
  text('試験の方式', (q) => q.format),
  text('試験時間と出題', (q) => examDetails[q.id].parts.map((p) => { const values = [p.time, p.amount].filter(Boolean).join('、'); return values ? p.name + '：' + values : p.name; }).join('\n')),
  text('合格基準', (q) => examDetails[q.id].pass, true),
  text('内容', (q) => q.summary),
  text('向いている人', (q) => guides[q.id].audience),
  text('合格した後', (q) => (guides[q.id] as QualificationGuide).after ?? '記載なし'),
  text('まず15分', (q) => q.first),
];

export function Compare({ state }: { state: AppState }) {
  const [brief, setBrief] = useState(false);
  const [hideSame, setHideSame] = useState(false);
  const selected = state.compared;

  if (!selected.length) return <section className="wrap page">
    <h1>資格を比べる</h1>
    <p>一覧や診断結果で「比較に追加」を押すと、3件まで横に並べて見られます。</p>
    <a className="button primary" href="#/catalog">資格を探す</a>
  </section>;

  const visible = rows.filter((row) => (!brief || row.brief) && selected.some((q) => row.same(q) !== '記載なし') &&
    (!hideSame || selected.length < 2 || selected.some((q) => row.same(q) !== row.same(selected[0]))));

  return <section className="wrap page">
    <h1>資格を比べる</h1>
    <div className="compare-options">
      <label><input type="checkbox" checked={brief} onChange={(e) => setBrief(e.target.checked)} />申込み前に必要な項目だけ</label>
      {selected.length > 1 && <label><input type="checkbox" checked={hideSame} onChange={(e) => setHideSame(e.target.checked)} />同じ内容の項目を隠す</label>}
    </div>
    <table className="compare" data-count={selected.length}>
      <caption className="sr-only">選んだ資格の比較</caption>
      <thead><tr>{selected.map((q) => <th key={q.id} scope="col">
        <a href={href(q)}>{q.name}</a>
        <button type="button" className="text-button" aria-label={q.name + 'を比較から外す'} onClick={() => state.toggleCompare(q)}>外す</button>
      </th>)}</tr></thead>
      <tbody>
        {visible.map((row) => <Fragment key={row.label}>
          <tr className="label"><th colSpan={selected.length} scope="colgroup">{row.label}</th></tr>
          <tr>{selected.map((q) => <td key={q.id}>{row.show(q)}</td>)}</tr>
        </Fragment>)}
        <tr className="label"><th colSpan={selected.length} scope="colgroup">公式サイト</th></tr>
        <tr>{selected.map((q) => <td key={q.id}><External to={q.sources[0][1]} label={q.name + 'の公式サイト'}>開く</External></td>)}</tr>
      </tbody>
    </table>
    <a className="button" href="#/catalog">{selected.length < 3 ? '比べる資格を追加する' : '資格の一覧へ'}</a>
  </section>;
}
