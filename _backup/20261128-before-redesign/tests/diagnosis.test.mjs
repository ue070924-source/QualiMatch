import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getQuestions, questionCount, recommend, validAnswers } from '../src/diagnosis.ts';
import { qualifications } from '../src/data.ts';
import { guides } from '../src/qualification-guides.ts';

function answerPath(group, topic, focus, overrides = {}) {
  const answers = [group, topic, focus, 0, 0, 0, 0, 0, 1, 0];
  for (const [step, answer] of Object.entries(overrides)) answers[Number(step)] = answer;
  return answers;
}

test('each branch has ten questions with at most four choices', () => {
  assert.deepEqual(recommend([]), []);
  assert.deepEqual(recommend(Array(10).fill(99)), []);
  assert.equal(validAnswers([0, '__proto__']), false);
  assert.equal(validAnswers([0, 0, 3]), false);
  assert.equal(validAnswers([2, 3, 3]), true);
  for (let group = 0; group < 4; group++) {
    for (let topic = 0; topic < 4; topic++) {
      const questions = getQuestions([group, topic]);
      assert.equal(questions.length, questionCount);
      for (const question of questions) assert.ok(question.options.length <= 4);
    }
  }
  assert.notDeepEqual(getQuestions([0])[1].options, getQuestions([1])[1].options);
  assert.notEqual(getQuestions([0, 0])[2].title, getQuestions([1, 0])[2].title);
  assert.notEqual(getQuestions([0, 0, 0])[7].title, getQuestions([0, 0, 1])[7].title);
});

test('the first recommendation and profile reflect the subject and learning preference', () => {
  for (const [answers, id, profile] of [
    [answerPath(0, 0, 0), 'ip', 'ITの仕組みを基礎から学びたい'],
    [answerPath(0, 0, 2), 'sg', '情報を守る方法を基礎から学びたい'],
    [answerPath(0, 1, 1), 'mosword', '伝わる報告書の作り方を基礎から学びたい'],
    [answerPath(0, 2, 0), 'color3', '目を引く配色を基礎から学びたい'],
    [answerPath(0, 3, 0), 'gtest', 'AIの仕組みを基礎から学びたい'],
    [answerPath(1, 0, 2, {4: 1}), 'toeic', '英語の聞く力・読む力をもう少し深く知りたい'],
    [answerPath(1, 3, 0), 'seller', '一般用医薬品の知識を基礎から学びたい'],
    [answerPath(2, 2, 0), 'takkenshi', '不動産の契約を基礎から学びたい'],
    [answerPath(2, 3, 2), 'fire6', '消火器の点検を基礎から学びたい'],
    [answerPath(2, 3, 3), 'otsu4', '燃料の安全管理を基礎から学びたい'],
    [answerPath(3, 3, 0), 'ip', 'ITの仕組みを基礎から学びたい'],
  ]) {
    const results = recommend(answers);
    assert.equal(results[0].qualification.id, id);
    assert.equal(results[0].profile, profile);
    assert.ok(results[0].reason.includes(getQuestions(answers)[2].options[answers[2]].label));
    assert.equal(new Set(results.map(({ qualification }) => qualification.id)).size, 3);
    assert.deepEqual(recommend(answers), results);
  }
});

test('only the finance branch asks about FP work, and an affirmative answer is required', () => {
  const finance = answerPath(2, 1, 0);
  assert.match(getQuestions(finance)[9].title, /FPの仕事/);
  assert.doesNotMatch(getQuestions(answerPath(0, 0, 0))[9].title, /FPの仕事/);
  assert.equal(recommend(finance)[0].qualification.id, 'fp3');
  for (const answer of [1, 2]) {
    finance[9] = answer;
    assert.ok(recommend(finance).every(({ qualification }) => !qualification.fp));
  }
});

test('budget preference increases the lower known fee candidate’s score', () => {
  const answers = answerPath(2, 0, 0);
  const scoreFor = (id) => recommend(answers).find(({ qualification }) => qualification.id === id)?.score;
  const before = scoreFor('bookIntro');
  answers[8] = 0;
  assert.equal(scoreFor('bookIntro'), before + 3);
});

test('catalog records include eligibility, first actions and official HTTPS references', () => {
  assert.equal(new Set(qualifications.map(({ id }) => id)).size, qualifications.length);
  for (const item of qualifications) {
    assert.ok(item.eligibility && item.first && item.sources.length);
    const guide = guides[item.id];
    assert.ok(guide.skills.length >= 3 && guide.audience);
    assert.ok(qualifications.some(({ id }) => id === guide.related && id !== item.id));
    const links = [...item.sources.map(([, url]) => url), guide.apply, guide.practice[1]];
    assert.ok(links.every((url) => new URL(url).protocol === 'https:'));
  }
});
