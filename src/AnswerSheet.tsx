import { diagnose } from './diagnosis';
import { qualifications } from './data';

// トップの見本。実際の診断で「簿記を学びたい」と答えた場合の3件を使う
const example = diagnose([2, 0, 0, 0, 0, 0, 0, 0])!.results.map((r) => r.qualification.id);
const rows = ['ip', example[1], 'eiken2', example[0], 'takkenshi', 'mos', example[2], 'secretary'] as const;

export function AnswerSheet() {
  const names = example.map((id) => qualifications.find((q) => q.id === id)!.name);
  return <figure className="specimen" role="img"
    aria-label={`診断結果の例。${qualifications.length}件の資格の中から、${names.join('、')}の3件が選ばれています。`}>
    <div className="specimen-paper" aria-hidden="true">
      <p className="specimen-head"><strong>診断結果の例</strong><span>簿記を学びたい場合</span></p>
      <ul>{rows.map((id) => {
        const rank = example.indexOf(id) + 1;
        const q = qualifications.find((item) => item.id === id)!;
        return <li key={id} className={rank ? 'picked rank-' + rank : undefined}>
          <i />
          <span>{q.name.replace(/（.*）| 365/g, '')}</span>
          {rank > 0 && <b>おすすめ<em className="num">{rank}</em></b>}
        </li>;
      })}</ul>
    </div>
  </figure>;
}
