// 診断の質問と採点。ブラウザだけで完結し、同じ回答には同じ結果を返す。
//
// 設計の考え方
// 1. 1〜3問目で「何をしたいか」を決め、関係のある資格だけを候補にする（無関係な資格は出さない）。
// 2. 4〜8問目は候補の順番を変える。どの質問も結果に影響しなければならない（テストで確認）。
// 3. 希望に合わない点（予算超え、受験時期、受験条件）は、理由と一緒に必ず表示する。
import { qualifications, type Qualification } from './data.ts';
import { facts, ipaIds, ipaNotice, levelName, yen } from './facts.ts';

type Id = Qualification['id'];
type Option = { label: string };
export type Question = { id: string; title: string; options: readonly Option[] };

/** main: 希望に直接つながる資格 / near: 近い分野の資格 */
type Focus = { label: string; main: readonly Id[]; near: readonly Id[] };
type Topic = { label: string; question: string; focuses: readonly Focus[] };

const focus = (label: string, main: Id[], near: Id[]): Focus => ({ label, main, near });

const english: Id[] = ['eiken3', 'eikenp2', 'eikenp2plus', 'eiken2', 'eikenp1'];

const topics = {
  it: { label: 'ITのしくみ', question: 'ITで身につけたいのは？', focuses: [
    focus('ITの基本をひと通り知る', ['ip'], ['sg', 'fe', 'gtest', 'mos']),
    focus('プログラムやシステム開発を学ぶ', ['fe'], ['ip', 'sg', 'gtest']),
    focus('情報を安全に扱う方法を学ぶ', ['sg'], ['ip', 'fe', 'gtest']),
    focus('データを読み取って分析する', ['stat3'], ['mos', 'mosex', 'ip']),
  ] },
  office: { label: 'Excel・Word・発表資料', question: 'どの作業をうまくなりたい？', focuses: [
    focus('Excelで数字を集計する', ['mos', 'mosex'], ['mosword', 'bookIntro', 'ip']),
    focus('Wordで読みやすい文書を作る', ['mosword'], ['mos', 'mosppt', 'secretary3', 'kanjip2']),
    focus('PowerPointで発表資料を作る', ['mosppt'], ['mosword', 'mos', 'color3']),
  ] },
  design: { label: '色・デザイン', question: '色やデザインを何に使いたい？', focuses: [
    focus('ポスターやSNS画像を作る', ['color3'], ['mosppt', 'mosword', 'ip']),
    focus('服や部屋の配色を考える', ['color3'], ['mosppt', 'eikenp2', 'kanji3']),
    focus('見やすいスライドを作る', ['mosppt', 'color3'], ['mosword', 'mos']),
  ] },
  ai: { label: 'AI', question: 'AIについて何を学びたい？', focuses: [
    focus('AIの仕組みと技術を知る', ['gtest'], ['ip', 'fe', 'sg']),
    focus('仕事で使うときの注意点を知る', ['gtest', 'sg'], ['ip', 'mos']),
    focus('その前にIT全般の基本を固める', ['ip'], ['gtest', 'sg', 'fe']),
  ] },
  english: { label: '英語', question: '英語で伸ばしたい力は？', focuses: [
    focus('聞く・話すを含めて総合的に', english, ['toeic']),
    focus('読んで、自分の意見を書く', ['eikenp2', 'eikenp2plus', 'eiken2', 'eikenp1'], ['eiken3', 'toeic']),
    focus('聞く・読む力をスコアで示す', ['toeic'], english),
  ] },
  writing: { label: '漢字・日本語の文章', question: '日本語で磨きたいのは？', focuses: [
    focus('漢字の読み書き', ['kanji3', 'kanjip2', 'kanji'], ['secretary3', 'mosword']),
    focus('熟語や言葉の使い分け', ['kanjip2', 'kanji'], ['kanji3', 'secretary', 'secretary3']),
    focus('仕事で通じる文書', ['secretary', 'mosword'], ['secretary3', 'kanjip2', 'kanji']),
  ] },
  service: { label: '事務・接客のマナー', question: 'どんな場面に備えたい？', focuses: [
    focus('電話や来客の対応', ['secretary3', 'secretary'], ['mosword', 'kanjip2']),
    focus('仕事の連絡や段取り', ['secretary', 'secretary3'], ['mosword', 'mos']),
    focus('事務で使うパソコン操作', ['mos', 'mosword'], ['mosex', 'mosppt', 'secretary3']),
    focus('お店やサービス業の接客', ['service3'], ['secretary3', 'retail3', 'secretary']),
  ] },
  medicine: { label: '薬の販売', question: 'ドラッグストアの仕事で気になるのは？', focuses: [
    focus('薬の知識を身につけて販売する', ['seller'], ['secretary3', 'secretary', 'bookIntro']),
    focus('接客の基本から固める', ['secretary3', 'seller'], ['secretary', 'mos']),
    focus('お店の数字も分かるようになる', ['seller', 'bookIntro'], ['book3', 'costIntro', 'secretary3']),
  ] },
  money: { label: '会社やお店のお金', question: 'お金の何が分かるようになりたい？', focuses: [
    focus('売上や仕入れを記録する（簿記）', ['bookIntro', 'book3', 'book2'], ['costIntro', 'mos']),
    focus('原価と利益を計算する', ['costIntro', 'book2'], ['bookIntro', 'book3', 'mos']),
    focus('数字を表にまとめて分析する', ['mos', 'mosex'], ['book3', 'costIntro', 'stat3', 'ip']),
  ] },
  life: { label: '家計や暮らしのお金', question: '暮らしのお金で気になるのは？', focuses: [
    focus('保険や税金の基本を知る', ['fp3'], ['fp2', 'bookIntro', 'book3']),
    focus('貯金や将来の生活費を計画する', ['fp3'], ['fp2', 'bookIntro', 'mos']),
    focus('家を借りる・買うときの知識', ['fp3', 'takkenshi'], ['fp2', 'bookIntro']),
  ] },
  estate: { label: '不動産と契約', question: '不動産の何を学びたい？', focuses: [
    focus('不動産の仕事に就く', ['takkenshi'], ['fp3', 'fp2', 'book3', 'secretary']),
    focus('賃貸や売買の契約を理解する', ['takkenshi', 'fp3'], ['fp2', 'bookIntro']),
    focus('住宅費をふくむ家計を考える', ['fp3'], ['takkenshi', 'fp2', 'bookIntro']),
  ] },
  facility: { label: '電気・燃料・設備', question: 'どの仕事に興味がある？', focuses: [
    focus('住宅などの電気工事', ['electrician'], ['denken3', 'fire6', 'otsu4']),
    focus('電気設備の安全を監督する', ['denken3'], ['electrician', 'fire6', 'otsu4']),
    focus('消火器などの点検', ['fire6'], ['otsu4', 'electrician', 'denken3']),
    focus('ガソリンなど燃料を扱う', ['otsu4'], ['fire6', 'electrician', 'denken3']),
  ] },
  business: { label: '契約・知的財産・お店の仕事', question: '仕事の知識で気になるのは？', focuses: [
    focus('契約や会社で守るルール', ['houmu3'], ['chizai3', 'takkenshi', 'secretary']),
    focus('著作権や特許などの権利', ['chizai3'], ['houmu3', 'ip', 'color3']),
    focus('売り場づくりや商品の仕入れ', ['retail3'], ['service3', 'bookIntro', 'costIntro']),
  ] },
  welfare: { label: '福祉・心の健康', question: 'どちらに関心がある？', focuses: [
    focus('高齢者や障害のある人が暮らしやすい住まい', ['fukushi3'], ['mental3', 'color3', 'takkenshi']),
    focus('ストレスへの気づき方と付き合い方', ['mental3'], ['fukushi3', 'service3', 'secretary3']),
  ] },
  society: { label: '環境・世界遺産', question: 'どんなことを知りたい？', focuses: [
    focus('環境問題とSDGsの基本', ['eco'], ['heritage3', 'stat3', 'fukushi3']),
    focus('世界遺産と、その歴史や自然', ['heritage3'], ['eco', 'kanji3', 'eiken3']),
  ] },
  taste: { label: 'まず試しに何か学んでみたい', question: '少し試すなら、どれがよさそう？', focuses: [
    focus('身近なIT用語', ['ip'], ['mos', 'gtest', 'sg']),
    focus('架空のお店の売上を記録する', ['bookIntro', 'book3'], ['costIntro', 'fp3']),
    focus('身の回りの英語', ['eiken3', 'eikenp2'], ['eikenp2plus', 'toeic', 'eiken2']),
    focus('ポスターの色づかい', ['color3'], ['mosppt', 'mosword', 'kanji3']),
  ] },
} satisfies Record<string, Topic>;

type TopicKey = keyof typeof topics;

const groups: readonly { label: string; topics: readonly TopicKey[] }[] = [
  { label: 'IT・パソコン・デザイン', topics: ['it', 'office', 'design', 'ai'] },
  { label: '言葉・接客・薬の販売', topics: ['english', 'writing', 'service', 'medicine'] },
  { label: 'お金・不動産・設備', topics: ['money', 'life', 'estate', 'facility'] },
  { label: '法律・福祉・環境など', topics: ['business', 'welfare', 'society'] },
  { label: 'まだ決まっていない', topics: ['taste', 'it', 'english', 'money'] },
];

const choose = (id: string, title: string, ...labels: string[]): Question => ({ id, title, options: labels.map((label) => ({ label })) });

const purpose = choose('purpose', '取った資格を、いちばん何に使いたい？', '就職・転職・今の仕事', '授業や進学', '暮らしや趣味', 'その仕事に必要な免状・登録');
const experience = choose('experience', 'その分野は、どのくらい知っている？', 'ほぼ初めて', '授業や独学で少し触れた', 'ある程度勉強したことがある');
const goal = choose('goal', 'どのくらいの試験に挑戦したい？', 'まず1つ合格して自信をつけたい', '数か月かけて取り組みたい', '時間がかかっても難しいものを狙いたい');
const timing = choose('timing', 'いつ頃受けたい？', '1〜2か月のうちに受けたい', '時期にはこだわらない');
const budget = choose('budget', '受験料の上限は？', '5,000円まで', '10,000円まで', '内容がよければ気にしない');

export const questionCount = 8;
/** この番号までの回答を変えると、以降の質問が入れ替わる */
export const lastBranchAnswer = 2;

function path(answers: readonly number[]) {
  const group = groups[answers[0]] ?? groups[0];
  const key = group.topics[answers[1]] ?? group.topics[0];
  const topic: Topic = topics[key];
  return { group, topic, focus: topic.focuses[answers[2]] ?? topic.focuses[0] };
}

export function getQuestions(answers: readonly number[]): Question[] {
  const { group, topic } = path(answers);
  return [
    choose('group', '気になるのは、どのあたり？', ...groups.map(({ label }) => label)),
    choose('topic', 'その中で学んでみたいのは？', ...group.topics.map((key) => topics[key].label)),
    choose('focus', topic.question, ...topic.focuses.map(({ label }) => label)),
    purpose, experience, goal, timing, budget,
  ];
}

export function validAnswers(answers: unknown): answers is number[] {
  if (!Array.isArray(answers) || answers.length > questionCount) return false;
  if (!Array.from(answers).every((answer) => Number.isInteger(answer) && answer >= 0 && answer < 5)) return false;
  const questions = getQuestions(answers);
  return answers.every((answer, index) => Boolean(questions[index].options[answer]));
}

/** 共有用の短い文字列。例: "21001220" */
export const encodeAnswers = (answers: readonly number[]) => answers.join('');
export function decodeAnswers(text: string): number[] | undefined {
  if (!new RegExp('^[0-4]{' + questionCount + '}$').test(text)) return undefined;
  const answers = [...text].map(Number);
  return validAnswers(answers) ? answers : undefined;
}

export type Note = { kind: 'match' | 'caution'; text: string };
export type Recommendation = {
  qualification: Qualification;
  score: number;
  /** 1位との違いを表す見出し */
  role: string;
  /** 選んだ内容に直接つながる資格 */
  direct: boolean;
  notes: Note[];
};
export type Diagnosis = {
  results: Recommendation[];
  /** 受験条件があるため順位に入れていない関連資格 */
  gated: Qualification[];
  /** 結果全体に関わる注意 */
  messages: string[];
  focusLabel: string;
};

const budgetLimits = [5000, 10000, undefined] as const;
const byId = new Map(qualifications.map((q) => [q.id, q]));

export function diagnose(answers: readonly number[], now: Date = new Date()): Diagnosis | undefined {
  if (answers.length !== questionCount || !validAnswers(answers)) return undefined;
  const { focus: selected } = path(answers);
  const [, , , purposeAnswer, experienceAnswer, goalAnswer, timingAnswer, budgetAnswer] = answers;
  const limit = budgetLimits[budgetAnswer];
  // 目標を重めに見て、経験で上下させる。1=入門 〜 3=難しめ
  const target = (goalAnswer + 1) * 0.65 + (experienceAnswer + 1) * 0.35;

  const candidates = [...selected.main, ...selected.near].map((id, order) => {
    const q = byId.get(id)!;
    const fact = facts[id];
    const main = selected.main.includes(id);
    const notes: Note[] = [];
    let score = (main ? 100 : 62) - order * 0.1;

    if (main) notes.push({ kind: 'match', text: '「' + selected.label + '」に直接つながる内容です' });
    else notes.push({ kind: 'match', text: '「' + selected.label + '」に近い分野の資格です' });

    // 難しさ。スコア試験はどの段階でも受けられるので差を小さくする
    const gap = fact.level - target;
    score -= Math.abs(gap) * (id === 'toeic' ? 6 : 22);
    if (id !== 'toeic') {
      if (Math.abs(gap) <= 0.45) notes.push({ kind: 'match', text: '希望と経験に近い「' + levelName(fact.level) + '」の区分です' });
      else if (gap > 0.7) notes.push({ kind: 'caution', text: '今の希望や経験より難しい区分です。出題範囲を見てから決めてください' });
      else if (gap < -0.9) notes.push({ kind: 'caution', text: '希望よりやさしい区分です。力試しや土台づくり向きです' });
    }

    // 目的
    if (purposeAnswer === 3) {
      if (fact.license) { score += 16; notes.push({ kind: 'match', text: '合格後の免状交付や登録が、仕事に関わります' }); }
    } else {
      const use = (['career', 'study', 'life'] as const)[purposeAnswer];
      if (fact.uses.includes(use)) {
        score += fact.uses[0] === use ? 13 : 8;
        notes.push({ kind: 'match', text: { career: '就職や仕事の場面で内容を説明しやすい資格です', study: '授業や進学に向けた勉強と結びつけやすい資格です', life: '暮らしや趣味に使いやすい内容です' }[use] });
      }
    }

    // 受験時期
    if (timingAnswer === 0) {
      if (fact.timing === 'anytime') { score += 9; notes.push({ kind: 'match', text: '受験日を選びやすい試験です（' + fact.timingNote + '）' }); }
      else if (fact.timing === 'several') { score -= 9; notes.push({ kind: 'caution', text: '受けられる日が限られるため、直近の日程と締切の確認が必要です（' + fact.timingNote + '）' }); }
      else { score -= 22; notes.push({ kind: 'caution', text: fact.timingNote + 'のため、すぐには受けられない可能性が高いです' }); }
    }
    if (ipaIds.includes(id) && ipaNotice(now)) {
      notes.push({ kind: 'caution', text: '2026年12月28日から一時休止（再開は2027年1月下旬予定）' });
    }

    // 受験料
    if (limit !== undefined) {
      if (q.cost === undefined) {
        score -= 8;
        notes.push({ kind: 'caution', text: '受験料は都道府県ごとに違うため、上限内かは確認が必要です' });
      } else if (q.cost <= limit) {
        score += 12;
        notes.push({ kind: 'match', text: '受験料' + yen(q.cost) + 'は、上限の' + yen(limit) + '以内です' });
      } else {
        score -= 18 + Math.min(12, (q.cost - limit) / 700);
        const student = fact.studentCost && fact.studentCost <= limit ? '。学生料金なら' + yen(fact.studentCost) + 'です' : '';
        notes.push({ kind: 'caution', text: '受験料' + yen(q.cost) + 'は、上限の' + yen(limit) + 'を超えます' + student });
      }
    }

    if (fact.condition) notes.push({ kind: 'caution', text: fact.condition });
    return { qualification: q, score, notes, main, level: fact.level };
  });

  const ranked = candidates.filter(({ qualification }) => !facts[qualification.id].gated).sort((a, b) => b.score - a.score);
  // 1番は、選んだ内容に直接つながる資格の中から選ぶ。条件が合わない点は注意として表示する
  const lead = ranked.find(({ main }) => main) ?? ranked[0];
  const picked = [lead, ...ranked.filter((item) => item !== lead).slice(0, 2)];

  // 上限内の候補があるのに上位3件がすべて上限を超える場合は、3件目を上限内の候補に入れ替える
  const withinBudget = (q: Qualification) => limit !== undefined && q.cost !== undefined && q.cost <= limit;
  if (limit !== undefined && !picked.some(({ qualification }) => withinBudget(qualification))) {
    // 1番は直接つながる資格なので、入れ替えるのは3番目
    const affordable = ranked.find(({ qualification }) => withinBudget(qualification));
    if (affordable) picked[picked.length - 1] = affordable;
  }

  const messages: string[] = [];
  if (limit !== undefined) {
    const mains = candidates.filter((c) => c.main && !facts[c.qualification.id].gated);
    if (!mains.some(({ qualification }) => withinBudget(qualification))) {
      const priced = mains.filter(({ qualification }) => qualification.cost !== undefined)
        .sort((a, b) => a.qualification.cost! - b.qualification.cost!)[0]?.qualification;
      const student = mains.map(({ qualification }) => ({ qualification, cost: facts[qualification.id].studentCost }))
        .find(({ cost }) => cost !== undefined && cost <= limit);
      if (mains.length === 1 && priced && !student) {
        messages.push('「' + selected.label + '」に直接つながる資格は' + priced.name + 'で、受験料は' + yen(priced.cost!) + 'です。上限の' + yen(limit) + 'を超えます。');
      } else messages.push('「' + selected.label + '」に直接つながる資格には、受験料が' + yen(limit) + '以内のものがありません。' +
        (student ? 'ただし' + student.qualification.name + 'は、学生料金なら' + yen(student.cost!) + 'です。'
          : priced ? '直接つながる資格でいちばん安いのは' + priced.name + '（' + yen(priced.cost!) + '）です。' : '受験料は公式サイトで確認してください。'));
    }
  }

  const first = picked[0];
  const results = picked.map((item, index): Recommendation => {
    let role = '選んだ内容に直接つながる';
    if (index > 0) {
      if (!item.main) role = '近い分野の選択肢';
      else if (item.level - first.level >= 0.35) role = '次に目指すなら';
      else if (first.level - item.level >= 0.35) role = 'もっと始めやすい';
      else role = '同じ目的の別の選択肢';
    }
    return { qualification: item.qualification, score: item.score, role, direct: item.main, notes: item.notes };
  });

  return {
    results,
    gated: candidates.filter(({ qualification }) => facts[qualification.id].gated).map(({ qualification }) => qualification),
    messages,
    focusLabel: selected.label,
  };
}
