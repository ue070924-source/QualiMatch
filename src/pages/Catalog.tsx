import { categories, qualifications, type Category, type Qualification } from '../data';
import { facts, levelName, type Timing } from '../facts';
import { guides } from '../qualification-guides';
import type { AppState } from '../state';
import { CompareToggle, Fee, Level, Pass, href } from '../ui';

export type Filters = { query: string; category: Category | ''; fee: string; level: string; timing: Timing | ''; sort: string };
export const noFilters: Filters = { query: '', category: '', fee: '', level: '', timing: '', sort: 'category' };

const normalize = (text: string) => text.normalize('NFKC').toLowerCase()
  // ひらがな入力でもカタカナの資格名・用語に一致させる
  .replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

const aliases: Partial<Record<Qualification['id'], string>> = {
  ip: 'iパス アイパス', fe: 'FE プログラミング', mos: 'エクセル', mosex: 'エクセル', mosword: 'ワード', mosppt: 'パワーポイント パワポ',
  takkenshi: '宅建 不動産', otsu4: '乙四 ガソリン', electrician: '電工', denken3: '電験', seller: 'ドラッグストア 薬',
  fp3: 'ファイナンシャルプランナー', fp2: 'ファイナンシャルプランナー', gtest: 'AI', toeic: 'トーイック', color3: '配色 デザイン',
  stat3: 'データ分析', houmu3: 'ビジ法 法務', chizai3: '知財 特許 著作権', retail3: '小売 店舗', service3: 'サ検 接客',
  eco: 'エコ検定 SDGs', fukushi3: '福住 バリアフリー 介護', mental3: 'ストレス メンタル', heritage3: '世界遺産 歴史 旅行',
};

export function filterQualifications({ query, category, fee, level, timing, sort }: Filters) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const list = qualifications.filter((q) => {
    const fact = facts[q.id];
    const text = normalize([q.name, q.summary, q.category, q.type, q.provider, q.use, aliases[q.id] ?? '', ...guides[q.id].skills].join(' '));
    return (!category || q.category === category) && (!timing || fact.timing === timing) &&
      (!level || levelName(fact.level) === level) && (!fee || (q.cost !== undefined && q.cost <= Number(fee))) &&
      terms.every((term) => text.includes(term));
  });
  const passValue = (q: Qualification) => { const { pass } = facts[q.id]; return 'rates' in pass ? Math.min(...pass.rates.map((r) => r.value)) : -1; };
  return list.sort((a, b) => {
    if (sort === 'fee') return (a.cost ?? Infinity) - (b.cost ?? Infinity);
    if (sort === 'level') return facts[a.id].level - facts[b.id].level;
    if (sort === 'pass') return passValue(b) - passValue(a);
    return categories.indexOf(a.category) - categories.indexOf(b.category) || facts[a.id].level - facts[b.id].level;
  });
}

export function Catalog({ filters, setFilters, state }: { filters: Filters; setFilters: (next: Filters) => void; state: AppState }) {
  const list = filterQualifications(filters);
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => setFilters({ ...filters, [key]: value });
  const filtered = filters.query || filters.category || filters.fee || filters.level || filters.timing;

  return <section className="wrap page">
    <h1>資格を探す</h1>
    <p className="lead">資格名が分からなくても、「エクセル」「不動産」のような言葉で探せます。</p>
    <div className="filters">
      <label className="search">キーワード
        <input type="search" value={filters.query} placeholder="例：簿記、英語、エクセル" onChange={(e) => set('query', e.target.value)} />
      </label>
      <label>分野
        <select value={filters.category} onChange={(e) => set('category', e.target.value as Filters['category'])}>
          <option value="">すべて</option>{categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>難しさ
        <select value={filters.level} onChange={(e) => set('level', e.target.value)}>
          <option value="">すべて</option><option>入門</option><option>標準</option><option>難しめ</option>
        </select>
      </label>
      <label>受験料
        <select value={filters.fee} onChange={(e) => set('fee', e.target.value)}>
          <option value="">指定しない</option><option value="5000">5,000円まで</option><option value="10000">10,000円まで</option>
        </select>
      </label>
      <label>受けられる時期
        <select value={filters.timing} onChange={(e) => set('timing', e.target.value as Filters['timing'])}>
          <option value="">指定しない</option><option value="anytime">通年・随時</option><option value="several">年に複数回</option><option value="yearly">年1回</option>
        </select>
      </label>
      <label>並び順
        <select value={filters.sort} onChange={(e) => set('sort', e.target.value)}>
          <option value="category">分野ごと</option><option value="level">やさしい順</option><option value="fee">受験料が安い順</option><option value="pass">合格率が高い順</option>
        </select>
      </label>
    </div>
    <div className="status">
      <p role="status"><b className="num">{list.length}</b>件</p>
      {filtered && <button type="button" className="text-button" onClick={() => setFilters({ ...noFilters, sort: filters.sort })}>条件をすべて解除</button>}
    </div>
    {filters.sort === 'pass' && <p className="hint">受ける人の層が試験ごとに違うため、合格率の高さはやさしさと同じではありません。合格率の掲載がない資格は最後に並びます。</p>}
    {filters.fee && <p className="hint">一般料金で判定しています。都道府県ごとに受験料が違う資格は除いています。</p>}
    {list.length ? <table className="list wide">
      <thead><tr><th scope="col">資格名</th><th scope="col">難しさ</th><th scope="col">受験料</th><th scope="col">合格率</th><th scope="col">受けられる時期</th><th scope="col"><span className="sr-only">比較</span></th></tr></thead>
      <tbody>{list.map((q) => <tr key={q.id}>
        <th scope="row"><a href={href(q)}>{q.name}</a><span className="summary">{q.summary}</span></th>
        <td data-label="難しさ"><Level q={q} /></td>
        <td data-label="受験料"><Fee q={q} /></td>
        <td data-label="合格率"><Pass q={q} /></td>
        <td data-label="時期">{facts[q.id].timingNote}</td>
        <td className="action"><CompareToggle q={q} state={state} /></td>
      </tr>)}</tbody>
    </table> : <div className="empty">
      <p>条件に合う資格がありません。言葉を短くするか、条件を外してください。</p>
      <button type="button" className="button" onClick={() => setFilters(noFilters)}>すべての資格を表示</button>
    </div>}
  </section>;
}
