// ブログ名や説明文はここで変えられます
export const SITE = {
  title: 'AI使用記',
  description: 'AIに何を頼んで、どうだったか。うまくいかなかった回も残す記録。',
};

export const MARKS = {
  '◎': 'また頼む',
  '○': '手直しして使えた',
  '△': '自分でやるのと同じ',
  '×': '使えなかった',
  '未': 'まだ判断していない',
} as const;

export const formatDate = (d: Date) =>
  `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
