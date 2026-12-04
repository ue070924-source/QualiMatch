import { useEffect, useRef } from 'react';
import { encodeAnswers, getQuestions, lastBranchAnswer, questionCount } from '../diagnosis';
import { applyAnswer, type AppState } from '../state';
import { Choices } from '../ui';
import { usePick } from '../usePick';

export function Quiz({ state }: { state: AppState }) {
  const { answers, step } = state.progress;
  const question = getQuestions(answers)[step];
  const heading = useRef<HTMLHeadingElement>(null);
  const goTo = (target: number) => state.setProgress({ answers, step: target });
  const { picking, pick } = usePick((choice) => {
    const { done, ...next } = applyAnswer(state.progress, choice);
    state.setProgress(next);
    if (done) location.hash = '/results/' + encodeAnswers(next.answers);
  });

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  return <section className="quiz">
    <div className="sheet">
      <ol className="marks" aria-label="質問の番号">
        {Array.from({ length: questionCount }, (_, i) => <li key={i}>
          <button type="button" className="mark num" disabled={i > answers.length} onClick={() => goTo(i)}
            data-answered={answers[i] !== undefined} aria-current={i === step ? 'step' : undefined}
            aria-label={`質問${i + 1}${answers[i] !== undefined ? '（回答済み）' : ''}`}>{i + 1}</button>
        </li>)}
      </ol>
      <p className="sheet-count">質問 <b className="num">{step + 1}</b> / {questionCount}</p>
      <h1 ref={heading} tabIndex={-1}>{question.title}</h1>
      {step <= lastBranchAnswer && answers.length > step + 1 && <p className="hint">この回答を変えると、後の質問を答え直します。</p>}
      <Choices key={step} question={question} selected={answers[step]} onChoose={pick} picking={picking} />
      <div className="quiz-actions">
        <button type="button" className="text-button" disabled={step === 0} onClick={() => goTo(step - 1)}>前の質問に戻る</button>
        {answers[step] !== undefined && step < questionCount - 1 &&
          <button type="button" className="text-button" onClick={() => goTo(step + 1)}>回答を変えずに次へ</button>}
        {answers.length === questionCount &&
          <a className="text-link" href={'#/results/' + encodeAnswers(answers)}>結果に戻る</a>}
      </div>
    </div>
  </section>;
}
