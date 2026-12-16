import { describe, expect, test } from 'vitest'
import { simulate } from './trace'
import { lessons, draft, parse, randomInput, type Input } from './input'
import { registry } from '../content/modules'
import { sourceFor } from './source'

test('curriculum and route inventory', () => {
  expect(registry).toHaveLength(14)
  expect(new Set(registry.flatMap((m) => m.problems.map((p) => p.slug))).size).toBe(70)
  expect(registry.every((m) => m.concepts.every((c) => !!lessons[c.id]))).toBe(true)
})
describe.each(lessons)('$title', (p) => {
  test('sample, deterministic frames and language maps', () => {
    const frames = simulate(p.id)
    expect(frames.at(-1)!.result).toEqual(p.expected)
    expect(frames).toEqual(simulate(p.id))
    expect(frames.length).toBeGreaterThan(2)
    expect(JSON.stringify(frames)).not.toContain('undefined')
    for (const [lang, code] of Object.entries(p.code)) {
      expect(sourceFor(p, lang, p.sample)).toBe(code.source)
      const lines = code.source.split('\n')
      for (const key of new Set(frames.map((f) => f.key))) {
        expect(lines[code.map[key] - 1]?.trim(), key + ' ' + lang).toBeTruthy()
      }
    }
  })
  test('random inputs stay valid', () => {
    for (let i = 0; i < 5; i++) {
      const sample = randomInput(p.id)
      const frames = simulate(p.id, sample)
      expect(parse(p.id, draft(p.id, sample))).toEqual(sample)
      expect(JSON.stringify(frames)).not.toContain('undefined')
    }
  })
})
const examples: [number, Input, number[]][] = [
  [0, [[-9, -3], 0, []], [-3]],
  [1, [[], 0, []], []],
  [2, [[2, 2], 4, []], [0, 1]],
  [3, [[-9, -1, -3], 0, []], [-1]],
  [4, [[5, 0, 2, 4], 0, []], [6]],
  [6, [[], 4, []], [-1]],
  [7, [[2, 2, 2], 2, []], [0, 2]],
  [8, [[4, 5, 1, 2, 3], 3, []], [4]],
  [9, [[], 0, [2]], [2, 2]],
  [18, [[1], 0, []], [1]],
  [19, [[1, 2, 3, 4, 5], 3, []], [3, 2, 1, 4, 5]],
  [20, [[0, 1, 2, 0], 1, []], [-1, -2, 1]],
  [21, [[40, 93], 0, []], [0]],
  [24, [[2, 2], 0, []], [4]],
  [26, [[0, 5, 0, 0], 1, []], [-1, 5, -1]],
  [28, [[2, 0, 1], 3, []], [-1]],
  [29, [[2, 2, 1], 2, []], [2, 2]],
  [30, [[], 0, []], [1]],
  [32, [[1, 3], 2, []], [-1]],
  [40, [[-5, -3], 1, []], [-3]],
  [45, [[], 1, []], []],
  [46, [[], 0, []], [0]],
  [47, [[3, 1, 5, -100, -100, 2], 0, []], [0]],
  [58, [[0, 1, 0, 1, 0, 0, 0, 0, 0], 3, []], [0, 1, -1]],
  [59, [[0, 0, 0, 0], 2, []], [-1]],
  [64, [[], 3, []], [-1]],
  [68, [[2], 3, []], [-1]],
  [69, [[], 0, [97, 98]], [2]],
]
test.each(examples)('edge case %s', (id, input, expected) => {
  expect(simulate(id, input).at(-1)!.result).toEqual(expected)
})
test('invalid data rejected before simulation', () => {
  for (const [id, values] of [
    [0, ['', '', '']],
    [6, ['2,1', '0', '']],
    [58, ['0,-1,1,0', '2', '']],
    [71, ['2,3', '4', '1']],
    [64, ['', '12', '']],
    [10, ['3,,1', '', '']],
    [62, ['2,0', '3', '']],
  ] as const) {
    expect(() => parse(id, [...values])).toThrow()
  }
})
test('sorts preserve duplicates and snapshots restore identity', () => {
  for (const id of [10, 11, 12, 13, 14]) {
    const input: Input = [[7, 2, 7, -2, 0], 0, []]
    const frames = simulate(id, input)
    expect(frames.at(-1)!.result).toEqual([-2, 0, 2, 7, 7])
    for (const f of frames) expect(f.ids.map((i) => input[0][i])).toEqual(f.values)
  }
  const frames = simulate(10, [[3, 1, 2], 0, []])
  expect(frames[1].done).toEqual([])
  expect(frames[2].ids).toEqual([1, 0, 2])
  expect(frames[1].ids).toEqual([0, 1, 2])
  expect(frames.at(-1)!.comparisons).toBe(3)
})
import { checks } from '../content/checks'
test.each(lessons)('worked edge example · $title', ({ id }) => {
  const example = checks[id]
  expect(simulate(id, parse(id, example.draft)).at(-1)!.result).toEqual(example.expected)
})

test('each module and concept has a distinct definition and example', () => {
  const concepts = registry.flatMap((m) => m.concepts)
  expect(concepts).toHaveLength(89)
  const topics = [...registry, ...concepts]
  expect(new Set(topics.map((t) => t.definition)).size).toBe(topics.length)
  for (const topic of topics) {
    expect(topic.definition.trim().length).toBeGreaterThan(30)
    expect(topic.example.trim().length).toBeGreaterThan(20)
    expect(topic.definition).not.toEqual(topic.example)
  }
})
