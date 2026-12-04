// 資格を比べる・診断するための追加情報。
// 合格率は実施団体の発表値だけを載せる。受験者の層が試験ごとに違うため、数字だけで難易度は比較できない。
// level は当サイトの区分（出題範囲・受験資格・試験構成・合格率を見て付けたもの）で、公式の指標ではない。
import type { Qualification } from './data.ts';

type Id = Qualification['id'];

/** anytime: 通年・随時 / several: 年に複数回 / yearly: 年1回 */
export type Timing = 'anytime' | 'several' | 'yearly';

export type PassRate =
  | { rates: { label?: string; value: number }[]; period: string; source: string }
  | { none: string };

export type Fact = {
  level: number;
  timing: Timing;
  timingNote: string;
  pass: PassRate;
  /** 仕事をするうえで免状・登録などにつながる */
  license?: boolean;
  /** 就職・転職、進学・授業、暮らし・趣味のうち、特に結びつけやすいもの */
  uses: readonly ('career' | 'study' | 'life')[];
  studentCost?: number;
  /** 受験前に必ず知っておく条件 */
  condition?: string;
  /** 条件を満たさないと受けられないため、おすすめの順位に入れない */
  gated?: boolean;
};

const rate = (value: number, period: string, source: string): PassRate => ({ rates: [{ value }], period, source });
const eikenNone: PassRate = { none: '合格率の掲載なし' };
const mosNone: PassRate = { none: '合格率の掲載なし' };

const boki = 'https://www.kentei.ne.jp/bookkeeping/candidate-data';
const jafp = 'https://www.jafp.or.jp/exam/syutoku/';
const kanken = 'https://www.kanken.or.jp/kanken/investigation/result/past.html';
const hisho = 'https://jitsumu-ginou-kentei.jp/HS/totalize/3050';
const shoubo = 'https://www.shoubo-shiken.or.jp/result/';

export const facts: Record<Id, Fact> = {
  ip: { level: 1.2, timing: 'anytime', timingNote: '通年（CBT）', uses: ['career', 'study'],
    pass: rate(48.6, '2025年度', 'https://www.ipa.go.jp/shiken/reports/ip-oubo2025.html') },
  sg: { level: 1.8, timing: 'anytime', timingNote: '通年（CBT）', uses: ['career'],
    pass: rate(70.0, '2025年度', 'https://www.ipa.go.jp/shiken/reports/toukei_sg.html') },
  fe: { level: 2.5, timing: 'anytime', timingNote: '通年（CBT）', uses: ['career', 'study'],
    pass: rate(38.3, '2025年度', 'https://www.ipa.go.jp/shiken/reports/toukei_fe.html') },
  gtest: { level: 1.9, timing: 'several', timingNote: '年に複数回', uses: ['career'], studentCost: 5500,
    pass: rate(77.9, '2026年 第6回', 'https://www.jdla.org/news/20261124001/') },
  mos: { level: 1.3, timing: 'anytime', timingNote: '毎月の一斉試験・随時試験', uses: ['career', 'study'], studentCost: 9680, pass: mosNone },
  mosex: { level: 2.3, timing: 'anytime', timingNote: '毎月の一斉試験・随時試験', uses: ['career'], studentCost: 9680, pass: mosNone },
  mosword: { level: 1.3, timing: 'anytime', timingNote: '毎月の一斉試験・随時試験', uses: ['career', 'study'], studentCost: 9680, pass: mosNone },
  mosppt: { level: 1.3, timing: 'anytime', timingNote: '毎月の一斉試験・随時試験', uses: ['career', 'study'], studentCost: 9680, pass: mosNone },
  color3: { level: 1.1, timing: 'several', timingNote: '夏と冬の年2回', uses: ['life', 'study'],
    pass: rate(75.7, '2025年度', 'https://www.aft.or.jp/pages/feature/data') },

  bookIntro: { level: 0.8, timing: 'anytime', timingNote: '随時（ネット試験）', uses: ['study', 'life'],
    pass: rate(54.8, '2025年度', boki) },
  costIntro: { level: 0.9, timing: 'anytime', timingNote: '随時（ネット試験）', uses: ['study', 'life'],
    pass: rate(84.6, '2025年度', boki) },
  book3: { level: 1.5, timing: 'anytime', timingNote: '随時（ネット試験）または統一試験', uses: ['career', 'study'],
    pass: rate(40.8, '2025年度 ネット試験', boki) },
  book2: { level: 2.5, timing: 'anytime', timingNote: '随時（ネット試験）または統一試験', uses: ['career'],
    pass: rate(32.9, '2025年度 ネット試験', boki) },
  fp3: { level: 1.3, timing: 'anytime', timingNote: '通年（CBT）', uses: ['life', 'career'],
    condition: 'FPの業務に従事している人、または今後従事しようとする人が受検対象です。',
    pass: { rates: [{ label: '学科', value: 86.2 }, { label: '実技', value: 83.3 }], period: '2026年4〜8月 日本FP協会', source: jafp } },
  fp2: { level: 2.4, timing: 'anytime', timingNote: '通年（CBT）', uses: ['career'], gated: true,
    condition: '3級合格、FP実務経験2年以上、AFP認定研修修了などのいずれかが必要です。',
    pass: { rates: [{ label: '学科', value: 50.4 }, { label: '実技', value: 56.7 }], period: '2026年4〜8月 日本FP協会', source: jafp } },

  eiken3: { level: 1.0, timing: 'anytime', timingNote: 'S-CBTは原則毎週土日、従来型は年3回', uses: ['study'], pass: eikenNone },
  eikenp2: { level: 1.5, timing: 'anytime', timingNote: 'S-CBTは原則毎週土日、従来型は年3回', uses: ['study'], pass: eikenNone },
  eikenp2plus: { level: 1.9, timing: 'anytime', timingNote: 'S-CBTは原則毎週土日、従来型は年3回', uses: ['study'], pass: eikenNone },
  eiken2: { level: 2.3, timing: 'anytime', timingNote: 'S-CBTは原則毎週土日、従来型は年3回', uses: ['study', 'career'], pass: eikenNone },
  eikenp1: { level: 3.0, timing: 'anytime', timingNote: 'S-CBTは原則毎週土日、従来型は年3回', uses: ['study', 'career'], pass: eikenNone },
  toeic: { level: 2.0, timing: 'several', timingNote: '年に複数回', uses: ['career', 'study'], pass: { none: '合否ではなくスコア' } },

  kanji3: { level: 1.0, timing: 'anytime', timingNote: '随時（CBT）または年3回', uses: ['study', 'life'],
    pass: rate(46.7, '2026年度 第1回', kanken) },
  kanjip2: { level: 1.6, timing: 'anytime', timingNote: '随時（CBT）または年3回', uses: ['study', 'life'],
    pass: rate(36.7, '2026年度 第1回', kanken) },
  kanji: { level: 2.3, timing: 'anytime', timingNote: '随時（CBT）または年3回', uses: ['career', 'study'],
    pass: rate(29.8, '2026年度 第1回', kanken) },
  secretary3: { level: 1.0, timing: 'anytime', timingNote: '随時（CBT）または年に複数回', uses: ['career'],
    pass: rate(74.8, '第139回（2026年6月）', hisho) },
  secretary: { level: 1.7, timing: 'anytime', timingNote: '随時（CBT）または年に複数回', uses: ['career'],
    pass: rate(56.3, '第139回（2026年6月）', hisho) },

  takkenshi: { level: 2.8, timing: 'yearly', timingNote: '年1回（例年10月）', license: true, uses: ['career'],
    pass: rate(18.6, '2026年度', 'https://www.retio.or.jp/exam/') },
  seller: { level: 2.1, timing: 'yearly', timingNote: '都道府県ごとに年1回程度', license: true, uses: ['career'],
    pass: rate(40.7, '2025年度 全国', 'https://www.mhlw.go.jp/content/001738114.pdf') },
  otsu4: { level: 1.8, timing: 'several', timingNote: '都道府県ごとに年に複数回', license: true, uses: ['career'],
    pass: rate(34.6, '2026年4〜9月', shoubo) },
  fire6: { level: 1.9, timing: 'several', timingNote: '都道府県ごとに実施', license: true, uses: ['career'],
    pass: rate(67.2, '2026年4〜9月', shoubo) },
  electrician: { level: 2.0, timing: 'several', timingNote: '上期・下期の年2回（学科と技能）', license: true, uses: ['career', 'life'],
    pass: { rates: [{ label: '学科', value: 56.6 }, { label: '技能', value: 71.8 }], period: '2025年度（公表人数から算出）', source: 'https://www.shiken.or.jp/construction/second/result/' } },
  denken3: { level: 3.2, timing: 'several', timingNote: '上期・下期の年2回', license: true, uses: ['career'],
    pass: rate(13.1, '2025年度下期', 'https://www.shiken.or.jp/ecee-overview/press/upload/011R7denkenT02kekka.pdf') },

  stat3: { level: 1.5, timing: 'anytime', timingNote: '通年（CBT、日程は会場ごと）', uses: ['study', 'career'], studentCost: 4000,
    pass: rate(54.2, '2025年 CBT', 'https://www.toukei-kentei.jp/info/past_data') },
  houmu3: { level: 1.5, timing: 'several', timingNote: '年2回の試験期間から日を選ぶ', uses: ['career', 'study'],
    pass: rate(56.9, '2026年度 第59回', 'https://kentei.tokyo-cci.or.jp/houmu/about/data.html') },
  chizai3: { level: 1.4, timing: 'several', timingNote: '原則年3回', uses: ['career', 'study'],
    condition: '知的財産に関する業務をしている人、またはこれからしようとする人が受検対象です。',
    pass: { rates: [{ label: '学科', value: 63.6 }, { label: '実技', value: 61.0 }], period: '第54回（2026年7月）申込者数に対する合格者の割合を当サイトで計算', source: 'https://www.kentei-info-ip-edu.org/library/pdf/kekka_data260712.pdf' } },
  retail3: { level: 1.4, timing: 'anytime', timingNote: '随時（ネット試験、日程は会場ごと）', uses: ['career'],
    pass: rate(55.2, '2025年度 ネット試験', 'https://www.kentei.ne.jp/retailsales/candidate_data') },
  service3: { level: 1.0, timing: 'anytime', timingNote: 'CBTは日を選べる。筆記は6月と11月', uses: ['career'],
    pass: rate(81.5, '第67回（2026年6月）筆記', 'https://jitsumu-ginou-kentei.jp/SV/totalize/3052') },
  eco: { level: 1.5, timing: 'several', timingNote: '年2回の試験期間から日を選ぶ', uses: ['study', 'career'],
    pass: rate(56.7, '2026年度 第40回', 'https://kentei.tokyo-cci.or.jp/eco/about/data.html') },
  fukushi3: { level: 1.4, timing: 'several', timingNote: '年2回の試験期間から日を選ぶ', uses: ['life', 'career'],
    pass: rate(52.8, '2026年度 第56回', 'https://kentei.tokyo-cci.or.jp/fukushi/about/data.html') },
  mental3: { level: 1.2, timing: 'several', timingNote: '年2回（11月と3月）', uses: ['life', 'career'],
    pass: rate(69.7, '第40回（2026年3月）', 'https://www.mental-health.ne.jp/data/') },
  heritage3: { level: 1.1, timing: 'several', timingNote: '年4回', uses: ['life', 'study'],
    pass: rate(77.6, '2025年度の認定率', 'https://www.sekaken.jp/about/nintei/') },
};

export const levelName = (level: number) => level < 1.45 ? '入門' : level < 2.25 ? '標準' : '難しめ';
export const levelStep = (level: number) => level < 1.45 ? 1 : level < 2.25 ? 2 : 3;

export const passText = (pass: PassRate) =>
  'none' in pass ? pass.none : pass.rates.map(({ label, value }) => (label ? label + ' ' : '') + value.toFixed(1) + '%').join(' / ');

export const yen = (value: number) => value.toLocaleString('ja-JP') + '円';

/** 一覧や比較で使う短い受験料表記。正式な条件は data.ts の fee を表示する。 */
export const shortFee = (qualification: Qualification) =>
  qualification.cost === undefined ? '都道府県ごと' : yen(qualification.cost);

export const ipaIds: readonly Id[] = ['ip', 'sg', 'fe'];
export const factsCheckedOn = '2026年11月28日';

export type Notice = { title: string; body: string; source: [string, string]; until: string };

/** 期限が過ぎたら自動で表示しなくなるお知らせ。日付は日本時間。 */
export function ipaNotice(now: Date = new Date()): Notice | undefined {
  const notice: Notice = {
    title: 'ITパスポート・情報セキュリティマネジメント・基本情報は、2026年12月28日から一時休止します',
    body: '年内に受けるなら受験日は12月27日まで（会場によってはそれより早く終了）。再開は2027年1月下旬の予定です。また2027年度の春頃に、新しい試験制度へ移る予定が公表されています。',
    source: ['IPAの発表を読む', 'https://www.ipa.go.jp/shiken/2026/cbt-202701-yotei.html'],
    until: '2027-02-01T00:00:00+09:00',
  };
  return now.getTime() < Date.parse(notice.until) ? notice : undefined;
}
