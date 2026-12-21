// Four pillars (사주팔자) from a solar birth date and optional time.

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
export const STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계']
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
export const BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해']
export const ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지']
// five elements: 0 木, 1 火, 2 土, 3 金, 4 水
export const ELEMENTS = ['목(木)', '화(火)', '토(土)', '금(金)', '수(水)']
export const STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]
export const BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]

export type Pillar = { stem: number; branch: number }
export type Saju = {
  year: Pillar
  month: Pillar
  day: Pillar
  hour: Pillar | null
  animal: string
  dayEl: number
  elements: number[] // count of each element across the 6 or 8 characters
}

const mod = (n: number, m: number) => ((n % m) + m) % m

// ponytail: solar terms use fixed approximate dates (±1 day). Only people born on a boundary
// day can get the neighbouring month/year; swap in a table of exact 절기 times if that matters.
const JEOL_DAY = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7] // first day of the saju month, Jan..Dec

export function yearPillar(y: number, m: number, d: number): Pillar {
  const sy = m < 2 || (m === 2 && d < JEOL_DAY[1]) ? y - 1 : y // the saju year starts at 입춘
  return { stem: mod(sy - 4, 10), branch: mod(sy - 4, 12) }
}

export function monthPillar(y: number, m: number, d: number): Pillar {
  const branch = d >= JEOL_DAY[m - 1] ? m % 12 : (m - 1) % 12 // Feb after 입춘 = 寅
  const firstStem = mod((yearPillar(y, m, d).stem % 5) * 2 + 2, 10) // 寅 month stem (오호둔)
  return { stem: mod(firstStem + mod(branch - 2, 12), 10), branch } // months counted from 寅
}

export function dayPillar(y: number, m: number, d: number): Pillar {
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2000, 0, 1)) / 86400000)
  return { stem: mod(4 + days, 10), branch: mod(6 + days, 12) } // 2000-01-01 = 戊午
}

export function hourPillar(dayStem: number, hour: number): Pillar {
  const branch = Math.floor((hour + 1) / 2) % 12
  return { stem: mod((dayStem % 5) * 2 + branch, 10), branch } // 오서둔
}

/** date: "YYYY-MM-DD", time: "HH:MM" or empty. Throws on an invalid date. */
export function calcSaju(date: string, time = ''): Saju {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) throw new Error('생년월일을 입력해 주세요.')
  const [y, m, d] = match.slice(1).map(Number)
  const check = new Date(Date.UTC(y, m - 1, d))
  if (y < 1900 || y > 2100 || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    throw new Error('1900~2100년 사이의 올바른 날짜를 입력해 주세요.')
  }
  const timeMatch = /^(\d{2}):(\d{2})$/.exec(time)

  const year = yearPillar(y, m, d)
  const month = monthPillar(y, m, d)
  const day = dayPillar(y, m, d)
  const hour = timeMatch ? hourPillar(day.stem, Number(timeMatch[1])) : null

  const elements = [0, 0, 0, 0, 0]
  for (const p of [year, month, day, hour]) {
    if (!p) continue
    elements[STEM_EL[p.stem]]++
    elements[BRANCH_EL[p.branch]]++
  }
  return { year, month, day, hour, animal: ANIMALS[year.branch], dayEl: STEM_EL[day.stem], elements }
}

export const pillarName = (p: Pillar) => `${STEMS[p.stem]}${BRANCHES[p.branch]}`
export const pillarNameKo = (p: Pillar) => `${STEMS_KO[p.stem]}${BRANCHES_KO[p.branch]}`
