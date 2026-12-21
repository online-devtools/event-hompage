import { BRANCHES_KO, BRANCH_EL, STEM_EL, monthPillar, type Saju } from './calc'

// 2027 정미년(丁未): fire stem 丁, earth branch 未 (the red sheep).
// Sections follow the usual layout of Korean new-year fortune pages:
// 총운, 재물, 직장, 애정, 건강, 월별 흐름, 삼재·주의, 행운.

const YEAR_STEM_EL = 1 // 丁 = 火
const YEAR_BRANCH = 7 // 未

type Theme = '비겁' | '식상' | '재성' | '관성' | '인성'
// what the year's element is to the day master (십성)
export function relation(me: number, other: number): Theme {
  if (me === other) return '비겁'
  if ((me + 1) % 5 === other) return '식상' // I produce it
  if ((me + 2) % 5 === other) return '재성' // I control it
  if ((other + 2) % 5 === me) return '관성' // it controls me
  return '인성' // it produces me
}

const TEXT: Record<Theme, { title: string; total: string; money: string; work: string; love: string; health: string }> = {
  비겁: {
    title: '함께 뛰는 해',
    total: '나와 같은 기운이 들어와 자신감과 추진력이 커집니다. 동료·친구와 힘을 합칠 일이 많고, 혼자보다 함께할 때 결과가 좋습니다.',
    money: '들어오는 만큼 나가는 흐름입니다. 모임·경조사 지출이 늘 수 있으니 공동 투자나 보증은 조심하세요.',
    work: '경쟁자가 늘지만 실력을 보여줄 무대도 함께 열립니다. 협업 프로젝트에서 존재감이 커집니다.',
    love: '친구 같은 편안한 인연이 연인으로 이어지기 쉽습니다. 연인이 있다면 고집을 조금 내려놓을 때 관계가 단단해집니다.',
    health: '무리해서 일정을 밀어붙이기 쉬운 해입니다. 과로와 근육 피로에 주의하고 충분히 쉬어 주세요.',
  },
  식상: {
    title: '표현하고 펼치는 해',
    total: '재능과 아이디어가 밖으로 드러나는 해입니다. 말과 글, 창작 활동이 빛나고 새로운 도전을 시작하기 좋습니다.',
    money: '실력이 곧 수입으로 이어지는 흐름입니다. 부업·사이드 프로젝트에서 작은 성과가 꾸준히 쌓입니다.',
    work: '기획·발표·콘텐츠처럼 나를 보여주는 일에서 인정받습니다. 다만 윗사람과의 말 실수는 조심하세요.',
    love: '매력이 잘 드러나 새로운 만남이 많습니다. 솔직한 표현이 관계를 앞으로 나아가게 합니다.',
    health: '에너지를 많이 쓰는 만큼 소화기와 목 건강을 챙기세요. 규칙적인 식사가 중요합니다.',
  },
  재성: {
    title: '결실을 거두는 해',
    total: '노력한 만큼 손에 쥐는 것이 생기는 해입니다. 현실 감각이 좋아져 계획을 실행으로 옮기기 좋습니다.',
    money: '재물운이 좋은 해입니다. 큰돈이 한 번에 들어오기보다 꾸준히 모이는 구조라, 저축과 분산 투자가 잘 맞습니다. 욕심이 과하면 손실이 따를 수 있습니다.',
    work: '성과가 숫자로 드러나 평가가 좋아집니다. 영업·사업·협상에서 유리한 흐름입니다.',
    love: '이성과의 인연이 활발해집니다. 진지한 관계를 원한다면 올해 적극적으로 움직여 보세요.',
    health: '일과 돈에 몰두하다 몸을 소홀히 하기 쉽습니다. 수면 리듬과 혈압·눈 피로를 챙기세요.',
  },
  관성: {
    title: '자리를 굳히는 해',
    total: '책임과 역할이 커지는 해입니다. 부담도 따르지만 그만큼 이름이 알려지고 자리가 단단해집니다.',
    money: '안정적인 수입 흐름입니다. 무리한 투자보다 고정 수입을 지키고 늘리는 쪽이 유리합니다.',
    work: '승진·이직·자격 취득 등 공식적인 변화가 생기기 쉽습니다. 규칙과 절차를 지키면 평판이 올라갑니다.',
    love: '진지하고 책임감 있는 인연이 들어옵니다. 결혼이나 약속을 이야기하기 좋은 시기입니다.',
    health: '스트레스가 쌓이기 쉬운 해입니다. 어깨·호흡기 건강을 챙기고 마음을 쉬게 할 취미를 만들어 보세요.',
  },
  인성: {
    title: '배우고 채우는 해',
    total: '도움의 손길과 배움의 기회가 들어오는 해입니다. 공부·자격·계약 문서운이 좋고 마음이 안정됩니다.',
    money: '큰 수익보다 내실을 다지는 흐름입니다. 부동산·문서 관련 일이나 윗사람의 도움으로 기회가 생깁니다.',
    work: '공부와 준비가 결실을 맺습니다. 시험·자격증·교육 관련 일에 유리하고 좋은 멘토를 만날 수 있습니다.',
    love: '배려받는 따뜻한 관계가 이어집니다. 다만 받기만 하지 않도록 표현을 아끼지 마세요.',
    health: '전반적으로 무난하지만 활동량이 줄기 쉽습니다. 가벼운 운동을 생활 습관으로 만들어 보세요.',
  },
}

const LIUHE = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]
const SANHE = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]]
const harmonious = (a: number, b: number) =>
  a !== b && (LIUHE.some(([x, y]) => (x === a && y === b) || (x === b && y === a)) ||
    SANHE.some((g) => g.includes(a) && g.includes(b)))
const clash = (a: number, b: number) => Math.abs(a - b) === 6

function yearBranchNote(b: number): string {
  if (b === 6) return '말띠는 未와 육합을 이루어 귀인과 좋은 인연이 따르는 해입니다.'
  if (b === 11 || b === 3) return '亥卯未 삼합이 이루어져 주변의 도움으로 일이 순조롭게 풀립니다.'
  if (b === 1) return '소띠는 丑未 충이 있어 이동·변동이 많습니다. 큰 결정은 한 번 더 확인하세요.'
  if (b === 0) return '쥐띠는 子未 해가 있어 가까운 사이의 오해에 주의하면 좋습니다.'
  if (b === 10) return '개띠는 丑戌未 형의 기운이 있어 서류·계약을 꼼꼼히 챙기세요.'
  if (b === 7) return '양띠는 자기 해(본명년)를 맞아 변화가 큰 만큼 기본을 지키는 것이 중요합니다.'
  return ''
}

const SAMJAE = [11, 3, 7] // 亥卯未 띠: 2025~2027 삼재, 2027 = 날삼재

const MONTH_NOTE = [
  '',
  '속도를 늦추고 지키는 데 집중할 달입니다.',
  '작은 실수를 조심하면 무난히 지나갑니다.',
  '평소처럼 흐름을 유지하면 좋은 달입니다.',
  '기회가 보이니 적극적으로 움직여 보세요.',
  '운이 몰리는 달! 중요한 일을 이때 잡으세요.',
]

const LUCK = [
  { color: '초록', number: '3, 8', direction: '동쪽' },
  { color: '빨강', number: '2, 7', direction: '남쪽' },
  { color: '노랑', number: '5, 10', direction: '중앙' },
  { color: '흰색', number: '4, 9', direction: '서쪽' },
  { color: '검정·파랑', number: '1, 6', direction: '북쪽' },
]
const SCORE_DELTA: Record<Theme, number> = { 인성: 1, 재성: 1, 비겁: 0, 식상: 0, 관성: -1 }

export type Reading = ReturnType<typeof readSaju>

export function readSaju(saju: Saju) {
  const theme = relation(saju.dayEl, YEAR_STEM_EL)
  const t = TEXT[theme]
  const yb = saju.year.branch
  const samjae = SAMJAE.includes(yb)

  // 2027 Jan..Dec: each month's pillar against the day master and the zodiac branch
  const months = Array.from({ length: 12 }, (_, i) => {
    const mp = monthPillar(2027, i + 1, 15)
    let score = 3 + SCORE_DELTA[relation(saju.dayEl, STEM_EL[mp.stem])]
    if (harmonious(yb, mp.branch)) score++
    if (clash(yb, mp.branch)) score--
    if (relation(saju.dayEl, BRANCH_EL[mp.branch]) === '인성') score++
    score = Math.min(5, Math.max(1, score))
    return { month: i + 1, branch: BRANCHES_KO[mp.branch], score, note: MONTH_NOTE[score] }
  })
  const best = months.filter((m) => m.score === Math.max(...months.map((x) => x.score)))

  const weakest = saju.elements.indexOf(Math.min(...saju.elements))

  const cautions = [
    samjae && '올해는 삼재가 끝나는 날삼재입니다. 마무리를 잘하면 오히려 정리와 새 출발의 해가 됩니다.',
    clash(yb, YEAR_BRANCH) && '띠가 올해와 충을 이루니 이사·이직 같은 큰 변화는 충분히 준비한 뒤 움직이세요.',
    theme === '비겁' && '보증·동업 등 돈이 얽힌 약속은 서면으로 남기세요.',
    theme === '관성' && '책임을 혼자 다 지려 하지 말고 도움을 청하세요.',
    theme === '식상' && '말이 앞서기 쉬우니 중요한 자리에서는 한 번 더 생각하고 말하세요.',
    theme === '재성' && '수익이 보일 때 욕심을 줄이는 것이 지키는 비결입니다.',
    theme === '인성' && '생각만 하다 기회를 놓치지 않도록 실행 날짜를 정해 두세요.',
  ].filter(Boolean) as string[]

  return {
    theme,
    title: t.title,
    total: [t.total, yearBranchNote(yb)].filter(Boolean).join(' '),
    money: t.money,
    work: t.work,
    love: t.love,
    health: t.health,
    months,
    bestMonths: best.map((m) => `${m.month}월`).join(', '),
    cautions,
    luck: { element: weakest, ...LUCK[weakest] },
  }
}
