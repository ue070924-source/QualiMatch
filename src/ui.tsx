import type { ReactNode } from 'react';
import type { Qualification } from './data';
import { facts, ipaNotice, levelName, levelStep, passText, shortFee } from './facts';
import type { Question } from './diagnosis';
import type { AppState } from './state';

export const href = (q: Qualification) => '#/qualification/' + q.id;

export function External({ to, children, className = 'text-link', label }: {
  to: string; children: ReactNode; className?: string; label?: string;
}) {
  return <a className={className + ' external'} href={to} target="_blank" rel="noreferrer"
    aria-label={label ? label + '（新しいタブで開きます）' : undefined}>{children}</a>;
}

/** 難しさを3段階の塗りつぶしで示す */
export function Level({ q }: { q: Qualification }) {
  const { level } = facts[q.id];
  const step = levelStep(level);
  return <span className="level">
    <span className="level-dots" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= step ? 'on' : ''} />)}</span>
    {levelName(level)}
  </span>;
}

export function Pass({ q }: { q: Qualification }) {
  const { pass } = facts[q.id];
  if ('none' in pass) return <span className="pass-none">{pass.none}</span>;
  return <span className="pass">{pass.rates.map(({ label, value }) =>
    <span key={label ?? ''}>{label && <small>{label}</small>}<b className="num">{value.toFixed(1)}</b>%</span>)}</span>;
}

export function Fee({ q }: { q: Qualification }) {
  const { studentCost } = facts[q.id];
  return <span className="fee">
    {q.cost === undefined ? <span>{shortFee(q)}</span> : <span><b className="num">{q.cost.toLocaleString('ja-JP')}</b>円</span>}
    {studentCost && <small>学生 {studentCost.toLocaleString('ja-JP')}円</small>}
  </span>;
}

export const passSummary = (q: Qualification) => passText(facts[q.id].pass);

export function CompareToggle({ q, state }: { q: Qualification; state: AppState }) {
  const on = state.isCompared(q);
  return <button type="button" className="toggle" aria-pressed={on} disabled={!on && state.compareFull}
    title={!on && state.compareFull ? '比較できるのは3件までです' : undefined}
    onClick={() => state.toggleCompare(q)}>{on ? '比較に追加済み' : state.compareFull ? '比較は3件まで' : '比較に追加'}</button>;
}

export function SaveToggle({ q, state }: { q: Qualification; state: AppState }) {
  const on = state.isSaved(q);
  return <button type="button" className="toggle" aria-pressed={on} onClick={() => state.toggleSaved(q)}>{on ? '保存済み' : '保存する'}</button>;
}

export function IpaNotice() {
  const notice = ipaNotice();
  if (!notice) return null;
  return <aside className="notice" aria-label="試験のお知らせ">
    <strong>{notice.title}</strong>
    <p>{notice.body}</p>
    <External to={notice.source[1]}>{notice.source[0]}</External>
  </aside>;
}

/** マークシート形式の選択肢。選ぶと次の質問へ進む。 */
export function Choices({ question, selected, onChoose, picking, hints }: {
  question: Question; selected?: number; onChoose: (index: number) => void; picking?: number; hints?: string[];
}) {
  return <div className="choices" role="group" aria-label={question.title}>
    {question.options.map(({ label }, index) => {
      const on = picking === undefined ? selected === index : picking === index;
      return <button type="button" className="choice" key={label} aria-pressed={on} onClick={() => onChoose(index)}>
        <span className="bubble num" aria-hidden="true">{index + 1}</span>
        <span>{label}{hints && <small>{hints[index]}</small>}</span>
      </button>;
    })}
  </div>;
}
