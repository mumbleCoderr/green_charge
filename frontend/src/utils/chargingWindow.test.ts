import { describe, expect, it } from 'vitest'
import { lateEveningWindows, windowsFrom } from '../test/chargingWindowData'
import { averageCleanEnergy, dayStartIndexes, findBestWindow, hourTickIndexes, startsInside } from './chargingWindow'

describe('findBestWindow', () => {
  it('picks the window with the highest clean energy share', () => {
    expect(findBestWindow(lateEveningWindows)?.startsAt).toBe('2026-12-08T23:30:00.000Z')
  })

  it('keeps the earliest window when two are equally clean', () => {
    const windows = windowsFrom('2026-12-08T10:00:00Z', 1, [70, 90, 90])

    expect(findBestWindow(windows)?.startsAt).toBe('2026-12-08T10:30:00.000Z')
  })

  it('returns null without windows', () => {
    expect(findBestWindow([])).toBeNull()
  })
})

describe('averageCleanEnergy', () => {
  it('averages the share of all windows', () => {
    expect(averageCleanEnergy(windowsFrom('2026-12-08T10:00:00Z', 1, [40, 60, 80]))).toBe(60)
  })

  it('is zero without windows', () => {
    expect(averageCleanEnergy([])).toBe(0)
  })
})

describe('startsInside', () => {
  it('includes start times from the start of the best window up to its end', () => {
    const best = findBestWindow(lateEveningWindows)!
    const inside = lateEveningWindows.filter((window) => startsInside(window, best)).map((window) => window.startsAt)

    expect(inside).toEqual(['2026-12-08T23:30:00.000Z', '2026-12-09T00:00:00.000Z'])
  })
})

describe('dayStartIndexes', () => {
  it('finds the first window after UK midnight', () => {
    expect(dayStartIndexes(lateEveningWindows)).toEqual([4])
  })

  it('uses UK summer time, not UTC, to split the days', () => {
    const windows = windowsFrom('2026-07-09T22:30:00Z', 1, [50, 50, 50])

    expect(dayStartIndexes(windows)).toEqual([1])
  })
})

describe('hourTickIndexes', () => {
  it('labels only full hours divisible by six', () => {
    const windows = windowsFrom('2026-12-08T11:00:00Z', 1, Array(16).fill(50))

    expect(hourTickIndexes(windows)).toEqual([2, 14])
  })
})
