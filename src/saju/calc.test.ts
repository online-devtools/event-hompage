import { describe, expect, it } from 'vitest'
import { calcSaju, pillarName } from './calc'
import { readSaju, relation } from './reading'

const names = (date: string, time = '') => {
  const s = calcSaju(date, time)
  return [s.year, s.month, s.day, s.hour].map((p) => (p ? pillarName(p) : null))
}

describe('calcSaju', () => {
  it('reference day 2000-01-01 is 己卯년 丙子월 戊午일', () => {
    expect(names('2000-01-01')).toEqual(['己卯', '丙子', '戊午', null])
  })

  it('switches year at 입춘', () => {
    expect(names('1990-02-03')[0]).toBe('己巳')
    expect(names('1990-02-05')[0]).toBe('庚午')
  })

  it('2027 is 丁未 and early March is 壬寅 month', () => {
    expect(names('2027-03-01').slice(0, 2)).toEqual(['丁未', '壬寅'])
  })

  it('hour pillar follows 오서둔 (戊 day, noon = 戊午시, midnight = 壬子시)', () => {
    expect(names('2000-01-01', '12:00')[3]).toBe('戊午')
    expect(names('2000-01-01', '00:30')[3]).toBe('壬子')
  })

  it('counts 6 elements without a time, 8 with one', () => {
    expect(calcSaju('1995-07-20').elements.reduce((a, b) => a + b)).toBe(6)
    expect(calcSaju('1995-07-20', '08:15').elements.reduce((a, b) => a + b)).toBe(8)
  })

  it('rejects impossible or missing dates', () => {
    expect(() => calcSaju('2023-02-30')).toThrow()
    expect(() => calcSaju('')).toThrow()
    expect(() => calcSaju('1850-01-01')).toThrow()
  })
})

describe('readSaju', () => {
  it('maps the day master to the 2027 fire year', () => {
    expect(relation(1, 1)).toBe('비겁') // fire
    expect(relation(0, 1)).toBe('식상') // wood feeds fire
    expect(relation(4, 1)).toBe('재성') // water controls fire
    expect(relation(3, 1)).toBe('관성') // fire controls metal
    expect(relation(2, 1)).toBe('인성') // fire feeds earth
  })

  it('gives 12 monthly scores in 1..5 and flags 삼재 for 토끼띠', () => {
    const r = readSaju(calcSaju('1999-06-15')) // 己卯 = 토끼띠
    expect(r.months).toHaveLength(12)
    expect(r.months.every((m) => m.score >= 1 && m.score <= 5)).toBe(true)
    expect(r.cautions.some((c) => c.includes('삼재'))).toBe(true)
  })
})
