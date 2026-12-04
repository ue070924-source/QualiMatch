import { qualifications, type Tag } from './data.ts';

type Option = { label: string; tag?: Tag; profile?: string; preferred?: readonly string[] };
type Question = { title: string; weight: number; options: readonly Option[] };
const option = (label: string, tag?: Tag): Option => ({ label, tag });
const interest = (label: string, profile: string, tag?: Tag, preferred?: readonly string[]): Option => ({ label, profile, tag, preferred });
const question = (title: string, weight: number, ...options: Option[]): Question => ({ title, weight, options });

const intro = question('まずは、どんなことが気になる？', 0,
  option('IT・仕事のツール・デザイン'),
  option('言葉・接客・人を支える仕事'),
  option('お金・契約・建物や設備'),
  option('まだ決まっていない'),
);

const topicGroups = [
  ['tech', 'office', 'design', 'ai'],
  ['english', 'writing', 'hospitality', 'medicine'],
  ['money', 'life', 'law', 'facility'],
  ['tech', 'english', 'money', 'open'],
] as const;

const topics: Record<(typeof topicGroups)[number][number], { entry: Option; next: Question }> = {
  tech: {
    entry: option('ITのしくみ', 'tech'),
    next: question('ITで、身につけたいことは？', 6,
      interest('ITの基本をひと通り知る', 'ITの仕組み', 'tech', ['ip']),
      interest('アプリをつくる仕組みを知る', 'プログラムの仕組み', 'build', ['fe']),
      interest('情報を安全に扱う方法を学ぶ', '情報を守る方法', 'security', ['sg'])),
  },
  office: {
    entry: option('Excelや資料づくり', 'office'),
    next: question('どんな資料を作れるようになりたい？', 6,
      interest('数字を集計してグラフにする', 'データのまとめ方', 'office', ['mos', 'mosex']),
      interest('読みやすい報告書を書く', '伝わる報告書の作り方', 'office', ['mosword']),
      interest('発表用のスライドを作る', '伝わるスライドの作り方', 'office', ['mosppt'])),
  },
  design: {
    entry: option('デザインや配色', 'design'),
    next: question('色やデザインを、どこで使ってみたい？', 6,
      interest('ポスターやSNSの画像を作る', '目を引く配色', 'design', ['color3']),
      interest('服やインテリアの色を組み合わせる', '暮らしに活かせる配色', 'design', ['color3']),
      interest('見やすいスライドに仕上げる', '伝わる資料のデザイン', 'office', ['mosppt'])),
  },
  ai: {
    entry: option('AIのしくみや活用', 'ai'),
    next: question('AIについて、何から学びたい？', 6,
      interest('できることや仕組みを知る', 'AIの仕組み', 'ai', ['gtest']),
      interest('仕事で使う場面や注意点を知る', 'AIを仕事で使う方法', 'ai', ['gtest']),
      interest('AIの前にIT全般の基本を押さえる', 'ITの仕組み', 'tech', ['ip'])),
  },
  english: {
    entry: option('英語', 'english'),
    next: question('英語で、今いちばん伸ばしたい力は？', 6,
      interest('身近な話を聞いて答える', '身近な場面で使う英語', 'english', ['eiken3', 'eikenp2']),
      interest('読んだ内容をまとめ、意見を伝える', '英語で意見を伝える力', 'english', ['eikenp2plus', 'eiken2', 'eikenp1']),
      interest('聞く・読む力をスコアで確かめる', '英語の聞く力・読む力', 'english', ['toeic'])),
  },
  writing: {
    entry: option('漢字や日本語の文章', 'writing'),
    next: question('日本語の読み書きで、何を磨きたい？', 6,
      interest('日常で使う漢字を読み書きする', '日常の漢字の読み書き', 'writing', ['kanji3', 'kanjip2']),
      interest('似た漢字や熟語を使い分ける', '漢字や熟語の使い分け', 'writing', ['kanjip2', 'kanji']),
      interest('見やすい書類を作る', '読みやすい書類の作り方', 'office', ['mosword'])),
  },
  hospitality: {
    entry: option('事務や接客', 'hospitality'),
    next: question('どんな仕事の場面に備えたい？', 6,
      interest('電話や来客に落ち着いて対応する', '電話や来客への対応', 'hospitality', ['secretary3', 'secretary']),
      interest('依頼や予定を整理して伝える', '職場での連絡や段取り', 'hospitality', ['secretary']),
      interest('書類や表を作って仕事を助ける', '事務で使うパソコン操作', 'office', ['mos', 'mosword'])),
  },
  medicine: {
    entry: option('医薬品の販売', 'medicine'),
    next: question('ドラッグストアの仕事で気になることは？', 6,
      interest('医薬品の知識を身につける', '一般用医薬品の知識', 'medicine', ['seller']),
      interest('医薬品を安全に販売するルールを学ぶ', '医薬品販売のルール', 'medicine', ['seller']),
      interest('まず接客のマナーから学ぶ', 'お客さんへの接し方', 'hospitality', ['secretary3', 'secretary'])),
  },
  money: {
    entry: option('会社のお金や経理', 'money'),
    next: question('お金について、何が分かるとうれしい？', 6,
      interest('売上や仕入れの記録をつける', 'お店のお金の記録', 'money', ['bookIntro', 'book3', 'book2']),
      interest('商品の原価や利益を計算する', '原価と利益の計算', 'money', ['costIntro', 'book2']),
      interest('売上データを表で集計する', '売上データのまとめ方', 'office', ['mos', 'mosex'])),
  },
  life: {
    entry: option('家計や生活のお金', 'life'),
    next: question('暮らしのお金で、気になることは？', 6,
      interest('保険や税金の基本を知る', '保険や税金の基礎', 'life', ['fp3']),
      interest('将来の生活費や貯金を計画する', '将来に向けたお金の計画', 'life', ['fp3']),
      interest('住まいの売買や契約を知る', '住まいの契約', 'law', ['takkenshi'])),
  },
  law: {
    entry: option('不動産や契約', 'law'),
    next: question('住まいに関して、何を学びたい？', 6,
      interest('賃貸や売買の契約を読み解く', '不動産の契約', 'law', ['takkenshi']),
      interest('不動産の仕事に必要な法律を知る', '不動産の仕事に関わる法律', 'law', ['takkenshi']),
      interest('住宅費をふくめた家計を考える', '住まいと家計の計画', 'life', ['fp3'])),
  },
  facility: {
    entry: option('建物や設備の安全', 'facility'),
    next: question('建物や設備に関わるなら、どの仕事に興味がある？', 6,
      interest('住宅などの電気工事をする', '電気工事の技術', 'electrical', ['electrician']),
      interest('電気設備の安全を監督する', '電気設備の保安', 'electrical', ['denken3']),
      interest('消火器を点検する', '消火器の点検', 'facility', ['fire6']),
      interest('燃料を安全に扱う', '燃料の安全管理', 'facility', ['otsu4'])),
  },
  open: {
    entry: option('まずは続けられそうな学びを探す', 'intro'),
    next: question('ちょっと試すなら、どれがよさそう？', 6,
      interest('身近なITの用語を知る', 'ITの仕組み', 'tech', ['ip']),
      interest('架空のお店の売上を記録する', 'お店のお金の記録', 'money', ['bookIntro', 'book3']),
      interest('身の回りの英語を聞き取る', '身近な場面で使う英語', 'english', ['eiken3', 'eikenp2']),
      interest('ポスターに使う色を考える', '目を引く配色', 'design', ['color3'])),
  },
};

const purpose = question('学んだことをどこで使いたい？', 2, option('就活や仕事', 'career'),
  option('授業や進学', 'study'), option('日常生活や趣味', 'practical'), option('まだ決めていない'));
const level = question('どこから学び始めたい？', 3, option('基本から少しずつ', 'intro'),
  option('知っていることを広げたい', 'deeper'), option('専門的な内容にも挑戦したい', 'advanced'), option('問題を見てから決めたい'));
const pace = question('勉強時間は、どう作れそう？', 1, option('すき間時間に15分ずつ', 'intro'),
  option('週末などにまとめて', 'deeper'), option('まずは試してから考えたい'));
const approach = question('どんな学び方だと続けやすそう？', 1, option('短い問題をコツコツ解く', 'intro'),
  option('実際の場面に当てはめて考える', 'practical'), option('仕組みを詳しく調べる', 'deeper'));
const budget = question('受験料は、どんな基準で考えたい？', 0, option('5,000円以内を優先したい'),
  option('費用と内容を見て決めたい'), option('まずは無料の練習から試したい'));
const fpIntent = question('資産設計やお金の相談に関わるFPの仕事に興味はある？', 0,
  option('今後その仕事に関わりたい'), option('まだ分からない'), option('今のところ考えていない'));
const priority = question('資格を決める前に、まず確かめたいのは？', 1, option('初心者でも取り組めそうか', 'intro'),
  option('仕事でどう使えるか', 'career'), option('学んだことをすぐ試せるか', 'practical'), option('今は候補を見てから考えたい'));

export const questionCount = 10;
export const lastBranchAnswer = 2;

export function getQuestions(answers: readonly number[]): Question[] {
  const group = topicGroups[answers[0]] ?? topicGroups[0];
  const topic = topics[group[answers[1]] ?? group[0]];
  const focus = topic.next.options[answers[2]] ?? topic.next.options[0];
  const practice = question(`${focus.profile}を学ぶなら、何から試したい？`, 1,
    option('基本の用語を一つ調べる', 'intro'), option('身近な使い道を見つける', 'practical'),
    option('試験問題で力を試す', 'deeper'), option('公式の出題範囲を見る'));
  return [intro, question('その中で、いちばん学んでみたいのは？', 3, ...group.map((key) => topics[key].entry)),
    topic.next, purpose, level, pace, approach, practice, budget, focus.tag === 'life' ? fpIntent : priority];
}

export function validAnswers(answers: unknown): answers is number[] {
  if (!Array.isArray(answers) || answers.length > questionCount) return false;
  if (!Array.from(answers).every((answer) => Number.isInteger(answer) && answer >= 0 && answer < 4)) return false;
  const questions = getQuestions(answers);
  return answers.every((answer, index) => Boolean(questions[index].options[answer]));
}

export function recommend(answers: number[]) {
  if (answers.length !== questionCount || !validAnswers(answers)) return [];
  const questions = getQuestions(answers);
  const chosen = questions.map(({ options }, i) => options[answers[i]]);
  const focus = chosen[2];
  const styles = ['基礎から学びたい', 'もう少し深く知りたい', '専門的に学びたい', '試しながら学び方を決めたい'];
  const profile = `${focus.profile}を${styles[answers[4]]}`;
  const fpEligible = questions[9] === fpIntent && answers[9] === 0;

  return qualifications
    .filter((qualification) => !qualification.catalogOnly && (!qualification.fp || fpEligible))
    .map((qualification) => {
      const preferred = focus.preferred?.includes(qualification.id);
      const matches = questions.flatMap(({ weight }, i) => {
        const choice = chosen[i];
        return weight && choice.tag && qualification.tags.includes(choice.tag) ? [{ label: choice.label, weight }] : [];
      }).sort((a, b) => b.weight - a.weight);
      const budgetPoints = answers[8] === 0 && qualification.cost !== undefined ? (qualification.cost <= 5000 ? 3 : -4) : 0;
      const score = matches.reduce((total, match) => total + match.weight, budgetPoints + (preferred ? 10 : 0));
      const reasons = [
        preferred ? `「${focus.label}」という希望に近い資格です。`
          : matches.length ? `「${matches[0].label}」という回答をもとに選びました。`
          : '別の分野も比べたいときの候補です。',
        budgetPoints > 0 ? '掲載の受験料は5,000円以内です。手数料は公式サイトで確認できます。' : '',
      ];
      return { qualification, score, profile: preferred ? profile : '気になる分野を比べながら選びたい', reason: reasons.filter(Boolean).join(' ') };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

