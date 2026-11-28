import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, dueLabel, shortDate, toISODate } from './dateUtils'

describe('dateUtils', () => {
  it('formats local dates as YYYY-MM-DD', () => {
    expect(toISODate(new Date(2026, 10, 26, 23, 59))).toBe('2026-11-26')
    expect(toISODate(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
  })

  it('counts whole days across month and year ends', () => {
    expect(daysBetween('2026-11-26', '2026-11-29')).toBe(3)
    expect(daysBetween('2026-11-26', '2026-11-24')).toBe(-2)
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29')
  })

  it('labels due dates relative to today', () => {
    const today = '2026-11-26'
    expect(dueLabel('2026-11-24', today)).toBe('2 days overdue')
    expect(dueLabel('2026-11-25', today)).toBe('1 day overdue')
    expect(dueLabel('2026-11-26', today)).toBe('Today')
    expect(dueLabel('2026-11-27', today)).toBe('Tomorrow')
    expect(dueLabel('2026-11-29', today)).toBe('Sun 29 Nov')
  })

  it('adds the year only for other years', () => {
    expect(shortDate('2027-01-04', '2026-11-26')).toBe('Mon 4 Jan 2027')
  })
})
