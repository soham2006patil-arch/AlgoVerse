import { test, expect } from 'vitest'
import { curves } from './growth'
import { lessons, parse, randomInput, type Input } from '../engine/input'
import { simulate } from '../engine/trace'
import { checks } from '../content/checks'
import { bugs } from '../content/bugs'
import { compareRun, matchups } from './compareRun'
import { question } from './predict'
import { memoryTrace, scenarios } from './memoryTrace'

test('growth rates remain finite and positive throughout the chart', () => {
  expect(curves.map((c) => c.fn(4))).toEqual([1, 2, 4, 8, 16, 64, 16, 24])
  for (const curve of curves) {
    for (let n = 2; n <= 128; n++) {
      expect(Number.isFinite(curve.fn(n))).toBe(true)
      expect(curve.fn(n)).toBeGreaterThanOrEqual(curve.fn(n - 1))
    }
  }
})
test.each(lessons)('prediction covers every transition in $title', ({ id, sample }) => {
  for (const input of [sample, parse(id, checks[id].draft)]) {
    const frames = simulate(id, input)
    for (let i = 1; i < frames.length; i++) {
      const q = question(id, frames[i - 1], frames[i])
      expect(q.choices.length).toBeGreaterThan(1)
      expect(q.choices).toContain(q.answer)
      expect(new Set(q.choices).size).toBe(q.choices.length)
      expect(q.choices.join(' ')).not.toMatch(/NaN|undefined|Infinity/)
      expect(q.explanation).toEqual(frames[i].message)
    }
  }
})
test('binary search compares with the correct half', () => {
  const steps = simulate(6)
  expect(question(6, steps[0], steps[1]).answer).toBe('3')
  expect(question(6, steps[1], steps[2]).answer).toBe('Search right')
  expect(question(6, steps[3], steps[4]).answer).toBe('Search left')
  expect(question(6, steps[5], steps[6]).answer).toBe('Return mid')
})
test.each(matchups)('both versions of $name agree with the reference simulator', ({ id }) => {
  const cases: Input[] = [
    lessons[id].sample,
    parse(id, checks[id].draft),
    ...Array.from({ length: 12 }, () => randomInput(id)),
  ]
  for (const input of cases) {
    const result = simulate(id, input).at(-1)!.result
    for (const fast of [true, false]) {
      const run = compareRun(id, input, fast)
      expect(run.result).toEqual(result)
      expect(run.steps.every((s) => s.active.every((j) => j >= 0 && j < input[0].length))).toBe(true)
    }
  }
})
test('measures real additions and single-element windows', () => {
  const data: Input = [[-5, 4, 7], 1, []]
  expect(compareRun(3, data, false).steps.length).toBe(6)
  expect(compareRun(3, data, true).steps.length).toBe(3)
  expect(compareRun(40, data, false).steps.length).toBe(3)
  expect(compareRun(40, data, true).steps.length).toBe(5)
})
test.each(scenarios)('$name keeps addresses valid and releases heap allocations', ({ id }) => {
  for (const input of [lessons[id].sample, parse(id, checks[id].draft)]) {
    const frames = memoryTrace(id, input)
    for (const f of frames) {
      const addresses = new Set(f.blocks.map((b) => b.address))
      expect(addresses.size).toBe(f.blocks.length)
      for (const b of f.blocks) if (b.next != null) expect(addresses.has(b.next)).toBe(true)
      for (const l of f.locals) if (l.pointer !== undefined) expect(addresses.has(l.pointer)).toBe(true)
    }
    expect(frames.at(-1)?.heapBytes).toBe(0)
    expect(frames.at(-1)?.output).toEqual(simulate(id, input).at(-1)?.result)
  }
})
test('linked nodes stay put during reversal and stack unwinds', () => {
  const reversed = memoryTrace(17, [[1, 2, 3], 0, []])
  expect(reversed[0].blocks[0].next).toBe(reversed[0].blocks[1].address)
  const saved = reversed.filter((f) => f.action === 'Save next')
  const edits = reversed.filter((f) => f.action === 'Redirect a pointer')
  expect(saved[0].blocks[0].next).toBe(reversed[0].blocks[1].address)
  expect(edits[0].blocks[0].next).toBe(null)
  expect(edits[2].blocks[2].next).toBe(reversed[0].blocks[1].address)
  const calls = memoryTrace(30, [[], 2, []])
  expect(calls.map((f) => f.calls.length)).toEqual([1, 2, 3, 4, 3, 2, 1])
})
test.each(bugs)('$title has one faulty line', (b) => {
  expect(b.lines.filter((l, i) => l !== b.corrected[i])).toHaveLength(1)
  expect(b.corrected[b.fault].trim()).toBe(b.fix)
  expect(new Set([b.actual, b.third, b.expected]).size).toBe(3)
})
