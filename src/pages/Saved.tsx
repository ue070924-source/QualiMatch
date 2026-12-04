import type { AppState } from '../state';
import { Fee, Level, Pass, SaveToggle, CompareToggle, href } from '../ui';

export function Saved({ state }: { state: AppState }) {
  return <section className="wrap page">
    <h1>保存した資格</h1>
    <p className="lead">このブラウザだけに保存されます。</p>
    {state.saved.length ? <table className="list wide saved">
      <thead><tr><th scope="col">資格名</th><th scope="col">難しさ</th><th scope="col">受験料</th><th scope="col">合格率</th><th scope="col"><span className="sr-only">操作</span></th></tr></thead>
      <tbody>{state.saved.map((q) => <tr key={q.id}>
        <th scope="row"><a href={href(q)}>{q.name}</a><span className="summary">{q.summary}</span></th>
        <td data-label="難しさ"><Level q={q} /></td>
        <td data-label="受験料"><Fee q={q} /></td>
        <td data-label="合格率"><Pass q={q} /></td>
        <td className="action"><SaveToggle q={q} state={state} /><CompareToggle q={q} state={state} /></td>
      </tr>)}</tbody>
    </table> : <div className="empty">
      <p>まだ保存した資格はありません。気になる資格で「保存する」を押すと、ここに並びます。</p>
      <a className="button primary" href="#/catalog">資格を探す</a>
    </div>}
  </section>;
}
