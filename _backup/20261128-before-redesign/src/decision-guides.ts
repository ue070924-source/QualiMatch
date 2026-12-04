import type { Qualification } from './data';

type DecisionGuide = {
  title: string;
  explanation: string;
  ids: [Qualification['id'], Qualification['id']];
};

export const decisionGuides: DecisionGuide[] = [
  {
    title: '英検とTOEIC L&R、どちらを受ける？',
    explanation: '英検は4技能を級で、TOEIC L&Rは聞く・読む力をスコアで確かめる試験です。入試や就活で提出するなら、先に提出先が認める試験と、必要な級やスコアを確認しましょう。',
    ids: ['eiken2', 'toeic'],
  },
  {
    title: '簿記とMOS Excel、どちらを先に学ぶ？',
    explanation: '売上や仕入れをどう記録するか学びたいなら簿記。売上データを集計し、グラフで伝えたいならMOS Excel。直近で使いそうな場面から決めると選びやすくなります。',
    ids: ['book3', 'mos'],
  },
  {
    title: '電工二種と乙4で、担当できる仕事は？',
    explanation: '電工二種は、住宅などの電気工事に関わる資格です。乙4は、ガソリンや灯油など対象となる引火性液体の取扱いや立会いに関わります。どちらも、合格したら免状を申請します。',
    ids: ['electrician', 'otsu4'],
  },
];

