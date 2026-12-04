import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeAnswers, diagnose, encodeAnswers, getQuestions, questionCount, validAnswers } from '../src/diagnosis.ts';
import { categories, qualifications } from '../src/data.ts';
import { facts, ipaNotice, passText } from '../src/facts.ts';
import { guides } from '../src/qualification-guides.ts';
import { learningPlans } from '../src/learning-plans.ts';
import { decisionGuides } from '../src/decision-guides.ts';
import { examDetails } from '../src/exam-details.ts';

const now = new Date('2026-11-28T12:00:00+09:00');
const byId = new Map(qualifications.map((q) => [q.id, q]));

function* allPaths(answers = []) {
  if (answers.length === questionCount) { yield answers; return; }
  const { options } = getQuestions(answers)[answers.length];
  for (let i = 0; i < options.length; i++) yield* allPaths([...answers, i]);
}
const paths = [...allPaths()];
const results = new Map(paths.map((a) => [encodeAnswers(a), diagnose(a, now)]));
const key = (a) => results.get(encodeAnswers(a)).results.map((r) => r.qualification.id).join(',');
const labelOf = (a, i) => getQuestions(a)[i].options[a[i]].label;
const find = (labels, rest = [0, 0, 0, 1, 2]) => paths.find((a) =>
  labels.every((label, i) => labelOf(a, i) === label) && rest.every((v, i) => a[i + 3] === v));

test('不正な回答は受け付けない', () => {
  assert.equal(diagnose([]), undefined);
  assert.equal(diagnose(Array(questionCount).fill(9)), undefined);
  assert.equal(validAnswers([0, '__proto__']), false);
  assert.equal(decodeAnswers('99999999'), undefined);
  assert.equal(decodeAnswers('<script>'), undefined);
  assert.deepEqual(decodeAnswers(encodeAnswers(paths[10])), paths[10]);
});

test('すべての回答で、重複のない3件が出る', () => {
  for (const a of paths) {
    const { results: r } = results.get(encodeAnswers(a));
    assert.equal(r.length, 3, a.join(''));
    assert.equal(new Set(r.map((x) => x.qualification.id)).size, 3);
    for (const x of r) {
      assert.ok(x.notes.length);
      assert.equal(new Set(x.notes.map((n) => n.text)).size, x.notes.length);
      assert.ok(!facts[x.qualification.id].gated);
    }
  }
});

test('4問目以降は、どの質問も結果を変える。同じ働きの選択肢はない', () => {
  for (let q = 3; q < questionCount; q++) {
    const options = getQuestions(paths[0])[q].options.length;
    let changedTop = 0;
    for (let a = 0; a < options; a++) for (let b = a + 1; b < options; b++) {
      let differs = 0, total = 0;
      for (const p of paths) {
        if (p[q] !== a) continue;
        const other = [...p]; other[q] = b; total++;
        if (key(p) !== key(other)) differs++;
        if (key(p).split(',')[0] !== key(other).split(',')[0]) changedTop++;
      }
      assert.ok(differs / total > 0.1, `質問${q + 1} 選択肢${a + 1}と${b + 1}の差が小さい: ${(differs / total * 100).toFixed(1)}%`);
    }
    assert.ok(changedTop > 0, `質問${q + 1}は1位を変えない`);
  }
});

test('保険や税金を知りたい人には、条件を示したうえでFP3級を必ず出す', () => {
  for (const label of ['保険や税金の基本を知る', '貯金や将来の生活費を計画する']) {
    for (const a of paths.filter((p) => labelOf(p, 2) === label)) {
      const r = results.get(encodeAnswers(a)).results;
      const fp = r.find((x) => x.qualification.id === 'fp3');
      assert.ok(fp, a.join(''));
      assert.ok(fp.notes.some((n) => n.kind === 'caution' && n.text.includes('受検対象')));
      assert.ok(!r.some((x) => x.qualification.id === 'seller'));
    }
  }
});

test('関係のない分野の資格は出ない', () => {
  for (const a of paths.filter((p) => labelOf(p, 1) === '電気・燃料・設備')) {
    for (const x of results.get(encodeAnswers(a)).results) assert.ok(['electrician', 'denken3', 'fire6', 'otsu4'].includes(x.qualification.id));
  }
  for (const a of paths.filter((p) => labelOf(p, 1) === '英語')) {
    for (const x of results.get(encodeAnswers(a)).results) assert.equal(x.qualification.category, '英語');
  }
});

test('受験料の上限を超える候補には必ず注意が出る。直接の候補に上限内がなければ全体にも表示する', () => {
  const limits = [5000, 10000];
  for (const a of paths.filter((p) => p[7] < 2)) {
    const limit = limits[a[7]];
    const d = results.get(encodeAnswers(a));
    for (const x of d.results) {
      const over = x.qualification.cost > limit;
      assert.equal(x.notes.some((n) => n.kind === 'caution' && n.text.includes('を超えます')), over);
    }
    if (d.results[0].qualification.cost > limit) {
      assert.ok(d.results[0].notes.some((n) => n.text.includes('を超えます')));
    }
  }
  const it = diagnose(find(['IT・パソコン・デザイン', 'ITのしくみ', 'ITの基本をひと通り知る'], [0, 0, 0, 1, 0]), now);
  assert.ok(it.messages[0].includes('上限の5,000円を超えます'));
});

test('経験と目標を上げると、英語の1位は難しい級になる', () => {
  const base = ['言葉・接客・薬の販売', '英語', '聞く・話すを含めて総合的に'];
  const easy = diagnose(find(base, [1, 0, 0, 1, 2]), now).results[0].qualification.id;
  const hard = diagnose(find(base, [1, 2, 2, 1, 2]), now).results[0].qualification.id;
  assert.equal(easy, 'eiken3');
  assert.equal(hard, 'eikenp1');
});

test('すぐ受けたい人には、年1回の試験の注意が出る', () => {
  const a = find(['お金・不動産・設備', '不動産と契約', '不動産の仕事に就く'], [3, 1, 2, 0, 2]);
  const top = diagnose(a, now).results[0];
  assert.equal(top.qualification.id, 'takkenshi');
  assert.ok(top.notes.some((n) => n.kind === 'caution' && n.text.includes('年1回')));
});

test('IPAの休止のお知らせは期限で消える', () => {
  assert.ok(ipaNotice(now));
  assert.equal(ipaNotice(new Date('2027-02-02T00:00:00+09:00')), undefined);
});

test('受検条件のある資格は順位に入れず、別に示す', () => {
  const a = find(['お金・不動産・設備', '家計や暮らしのお金', '保険や税金の基本を知る']);
  assert.deepEqual(diagnose(a, now).gated.map((q) => q.id), ['fp2']);
});

test('掲載データがそろっている', () => {
  assert.equal(new Set(qualifications.map((q) => q.id)).size, qualifications.length);
  for (const category of categories) assert.ok(qualifications.filter((q) => q.category === category).length >= 4, category);
  for (const q of qualifications) {
    assert.ok(categories.includes(q.category), q.id);
    assert.ok(q.eligibility && q.first && q.sources.length && facts[q.id] && learningPlans[q.id]);
    const exam = examDetails[q.id];
    assert.ok(exam.parts.length && exam.pass && exam.steps.length === 4 && exam.sources.length, q.id);
    assert.ok(exam.sources.every(([, url]) => new URL(url).protocol === 'https:'), q.id);
    const guide = guides[q.id];
    assert.ok(guide.skills.length >= 3 && guide.audience);
    assert.ok(byId.has(guide.related) && guide.related !== q.id);
    const links = [...q.sources.map(([, url]) => url), guide.apply, guide.practice[1]];
    const pass = facts[q.id].pass;
    if ('source' in pass) { links.push(pass.source); assert.ok(pass.period); }
    assert.ok(passText(pass));
    assert.ok(links.every((url) => new URL(url).protocol === 'https:'));
  }
  assert.equal(new Set(Object.values(guides).map((g) => g.audience)).size, qualifications.length);
  for (const g of decisionGuides) for (const id of g.ids) assert.ok(byId.has(id));
  // どの資格も、いずれかの回答で候補になる（受検条件のあるものを除く）
  const seen = new Set([...results.values()].flatMap((d) => d.results.map((r) => r.qualification.id)));
  assert.deepEqual(qualifications.filter((q) => !seen.has(q.id) && !facts[q.id].gated).map((q) => q.id), []);
});

test('1番目は、選んだ内容に直接つながる資格になる', () => {
  for (const answers of allPaths()) {
    const [first] = diagnose(answers, new Date('2026-11-28')).results;
    assert.equal(first.direct, true, answers.join(''));
  }
});
