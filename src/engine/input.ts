import foundations from '../generated/foundations.json'
import advanced from '../generated/advanced.json'
const data = [...foundations, ...advanced]
export type Input = [number[], number, number[]]
export type Lesson = {
  parameter: boolean
  id: number
  title: string
  slug: string
  sample: Input
  expected: number[]
  time: string
  space: string
  goal: string
  idea: string
  mistake: string
  alternative: string
  code: Record<string, { source: string; map: Record<string, number> }>
}
export const lessons = data as unknown as Lesson[]
export const group = (id: number) =>
  id === 76 ? 10 : id === 75 ? 3 : id === 74 ? 9 : id === 70 ? 13 : id > 70 ? 0 : Math.floor(id / 5)
export const isText = (id: number) => [21, 35, 42, 43, 44, 63, 69].includes(id)
export const scalar = (id: number) => [30, 31, 33, 34, 64, 65, 66, 70].includes(id)
export const graph = (id: number) => [55, 56, 58, 59].includes(id)
export const tree = (id: number) => id >= 45 && id <= 49
export const sorted = (id: number) => [6, 7, 9, 32, 37].includes(id)
export const numberList = (x: number[]) => x.join(', ')
const chars = (x: number[]) => String.fromCharCode(...x)
export function format(id: number, x: number[]) {
  if (!x.length) return '∅'
  if ([35, 44].includes(id)) return chars(x)
  if (id === 34) return chars(x).split('\0').join(' ')
  if (id === 41) return x[0] + ' / ' + x[1] + ' = ' + x[0] / x[1]
  if (id === 9) return numberList(x) + ' → ' + (x[0] + x[1]) / 2
  if (id === 54) return x.map((v) => v / 2).join(', ')
  if ([60, 62].includes(id))
    return x
      .join(',')
      .split(/-100,?/)
      .slice(0, -1)
      .map((g) => '[' + g.replace(/,$/, '') + ']')
      .join(' ')
  return numberList(x)
}
export type Draft = [string, string, string]
export function draft(id: number, [a, k, b]: Input): Draft {
  const show = isText(id) ? chars : numberList
  return [show(a), String(k), show(b)]
}
export function fields(id: number) {
  const p = lessons[id]
  const kNames: Record<number, string> = {
    18: 'Tail link',
    19: 'Group size',
    20: 'Capacity',
    26: 'Capacity',
    28: 'Columns',
    29: 'Window',
    30: 'Number',
    31: 'Number',
    33: 'Disks',
    34: 'Pairs',
    40: 'Window',
    41: 'Window',
    43: 'Changes',
    45: 'Traversal order',
    50: 'Insert',
    51: 'Rank',
    52: 'Top k',
    53: 'Lists',
    57: 'Columns',
    63: 'Columns',
    64: 'Queens',
    65: 'Index',
    66: 'Stairs',
    68: 'Amount',
    70: 'Index',
    71: 'Index',
    72: 'Index',
    73: 'Index',
    74: 'Delete index',
    76: 'Insert',
  }
  return [
    scalar(id)
      ? ''
      : graph(id)
        ? 'Matrix (row order)'
        : tree(id)
          ? 'Level order'
          : isText(id)
            ? 'Text A'
            : [20, 22, 25, 26, 27].includes(id)
              ? 'Commands'
              : 'Array A',
    p.parameter ? (graph(id) ? 'Vertices' : kNames[id] || 'Target k') : '',
    p.sample[2].length
      ? id === 48
        ? 'Indices'
        : id >= 71
          ? 'Value B'
          : isText(id)
            ? 'Text B'
            : 'Array B'
      : '',
  ]
}
const maxK: Record<number, number> = {
  19: 16,
  20: 10,
  26: 10,
  30: 12,
  31: 99999999,
  33: 6,
  34: 5,
  43: 16,
  45: 3,
  62: 10,
  64: 7,
  65: 18,
  66: 18,
  68: 18,
  70: 18,
}
const maxN: Record<number, number> = {
  20: 16,
  21: 16,
  28: 25,
  38: 10,
  39: 9,
  44: 18,
  57: 25,
  60: 6,
  61: 5,
  62: 5,
  63: 12,
  69: 8,
}
export function limits(id: number) {
  const max =
    id === 74
      ? 14
      : graph(id)
        ? 36
        : tree(id)
          ? 15
          : (maxN[id] ?? (group(id) === 3 ? 8 : group(id) === 10 ? 12 : 14))
  const min = [0, 3, 28, 29, 40, 41, 51, 52, 53, 57, 61, 62, 63, 68, 72, 73].includes(id) ? 1 : 0
  const positive =
    [20, 26, 19, 29, 40, 41, 51, 52, 53, 28, 57, 63, 64, 62, 34].includes(id) || graph(id)
  const low = positive ? 1 : id === 18 ? -1 : maxK[id] !== undefined || (id >= 71 && id <= 74) ? 0 : -99
  const high = graph(id) ? 6 : (maxK[id] ?? 99)
  return { min, max, low, high }
}
export function constraints(id: number) {
  const { min, max, low, high } = limits(id)
  const [, k, b] = fields(id)
  return [
    !scalar(id) &&
      `${min}–${max} ` +
        (isText(id)
          ? id === 21
            ? 'brackets'
            : 'English letters'
          : graph(id)
            ? 'entries · 0 absent, 1–99 cost · zero diagonal'
            : tree(id)
              ? 'entries · −100 for null · values −99…99'
              : id === 28
                ? 'cells (0–2)'
                : id === 57
                  ? 'cells (0–1)'
                  : [62, 68].includes(id)
                    ? 'values (1–99)'
                    : [4, 20, 22, 24, 25, 26, 27].includes(id)
                      ? 'values (0–99)'
                      : 'integers (−99…99)'),
    k && id !== 45 && k + ' ' + low + '…' + high,
    sorted(id) && 'sorted ascending',
    id === 8 && 'distinct, rotated ascending',
    [60, 61, 62].includes(id) && 'distinct',
    b &&
      (id >= 71
        ? 'one value'
        : id === 48
          ? 'two occupied indices'
          : id === 9
            ? 'B up to 14 values'
            : id === 69
              ? 'B up to 8 letters'
              : 'B nonempty, up to ' + (id === 63 ? 6 : 18) + ' letters'),
  ]
    .filter(Boolean)
    .join(' · ')
}
export function parse(id: number, d: Draft): Input {
  const { min, max, low, high } = limits(id)
  const [f, g, h] = fields(id)
  function requireValid(ok: boolean, error: string) {
    if (!ok) throw new Error(error)
  }
  function list(s: string) {
    if (isText(id)) {
      requireValid(
        (id === 21 ? /^[()[\]{}]*$/ : /^[a-zA-Z]*$/).test(s),
        id === 21 ? 'Use only () [] {}.' : 'Use English letters without spaces.',
      )
      return Array.from(s, (c) => c.charCodeAt(0))
    }
    if (!s.trim()) return []
    requireValid(
      /^\s*-?\d+(?:(?:\s*,\s*|\s+)-?\d+)*\s*$/.test(s),
      'Separate whole numbers with spaces or commas.',
    )
    const values = s
      .trim()
      .split(/[\s,]+/)
      .map(Number)
    requireValid(
      values.every((x) => x >= (tree(id) ? -100 : -99) && x <= 99),
      'Values must be between −99 and 99. Trees also accept −100 for null.',
    )
    return values
  }
  const a = f ? list(d[0]) : [],
    b = h ? list(d[2]) : [],
    k = g ? Number(d[1]) : 0,
    n = a.length
  requireValid(n >= min && n <= max && b.length <= (id === 63 ? 6 : max), constraints(id))
  if (g)
    requireValid(
      /^-?\d+$/.test(d[1].trim()) && k >= low && k <= high,
      g + ' must be an integer between ' + low + ' and ' + high + '.',
    )
  if (sorted(id))
    requireValid(
      [a, b].every((v) => v.every((x, i) => !i || x >= v[i - 1])),
      'Use ascending order for this search.',
    )
  if (id === 9) requireValid(n + b.length > 0, 'Include at least one number across the two arrays.')
  if ([8, 60, 61, 62].includes(id)) requireValid(new Set(a).size === n, 'Enter distinct values.')
  if (id === 8)
    requireValid(
      a.filter((x, i) => x > a[(i + 1) % n]).length <= 1,
      'Enter a rotation of a strictly increasing array.',
    )
  if ([4, 20, 22, 24, 25, 26, 27, 28, 57].includes(id) || graph(id))
    requireValid(
      a.every((x) => x >= 0),
      'Use nonnegative values.',
    )
  if ([62, 68].includes(id))
    requireValid(
      a.every((x) => x > 0),
      'Coin and combination values must be positive.',
    )
  if (id === 18) requireValid(k >= -1 && k < n, 'Choose −1 or an existing node index.')
  if ([29, 40, 41, 51, 52, 71, 72, 73].includes(id))
    requireValid(
      k >= 0 && k <= (id === 52 ? new Set(a).size : id >= 72 ? n - 1 : n),
      'Choose a size, rank or index within the available range.',
    )
  if ([28, 53, 57, 63].includes(id))
    requireValid(
      n % k === 0 && ([28, 57, 63].includes(id) ? k <= 6 && n / k <= 6 : true),
      'Use complete rows of equal length. Grids allow up to 6 rows and 6 columns.',
    )
  if (id === 53)
    requireValid(
      a.every((x, i) => i % (n / k) === 0 || x >= a[i - 1]),
      'Sort each of the k lists separately.',
    )
  if (id === 28 || id === 57)
    requireValid(
      a.every((x) => x <= (id === 28 ? 2 : 1)),
      constraints(id),
    )
  if ([44, 63].includes(id)) requireValid(!!b.length, 'Enter a nonempty second string.')
  if (tree(id))
    requireValid(
      a.every((x, i) => !i || x === -100 || a[(i - 1) >> 1] !== -100),
      'Every node needs a parent.',
    )
  if (id === 48)
    requireValid(
      b.length === 2 && b.every((i) => i >= 0 && i < n && a[i] !== -100),
      'Choose two occupied node indices.',
    )
  if (graph(id)) {
    requireValid(
      n === k * k && a.every((v, i) => i % (k + 1) !== 0 || v === 0),
      'Enter a square matrix of ' + k * k + ' weights with a zero diagonal.',
    )
    if (id === 59)
      requireValid(
        a.every((v, i) => v === a[(i % k) * k + Math.floor(i / k)]),
        'Use symmetric weights for an undirected graph.',
      )
  }
  if (id === 74) requireValid(k <= n, 'Delete index must be between 0 and the original length.')
  if (id >= 71 && id <= 74 && id !== 72) requireValid(b.length === 1, 'Enter one new value.')
  return [a, k, b]
}
export function randomInput(id: number): Input {
  const [a, k, b] = structuredClone(lessons[id].sample)
  const rand = (n: number) => Math.floor(Math.random() * n)
  if (graph(id)) {
    for (let i = 0; i < k; i++)
      for (let j = 0; j < i; j++) a[i * k + j] = a[j * k + i] = rand(3) ? 1 + rand(8) : 0
  } else if (scalar(id)) return [[], 1 + rand(Math.min(maxK[id], 10)), []]
  else if (id === 21) return parse(id, [['([])', '[{}]', '(]', '()()', '([)]'][rand(5)], '', ''])
  else if (isText(id)) a.sort(() => Math.random() - 0.5)
  else if ([8, 60, 61, 62, 53, 48].includes(id)) {
    const offset = rand(5)
    a.forEach((x, i) => (a[i] = x + offset))
  } else {
    a.forEach(
      (x, i) =>
        (a[i] =
          id === 57
            ? rand(2)
            : id === 28
              ? rand(3)
              : [20, 22, 25, 26, 27].includes(id) && !x
                ? 0
                : rand(60) + 1),
    )
    if (sorted(id)) a.sort((x, y) => x - y)
    if (id === 52) a[1] = a[0] + 1
  }
  if (id === 76) return [a.sort((x, y) => y - x), rand(90) + 1, []]
  return [a, [5, 6, 7, 32].includes(id) ? a[rand(a.length)] : k, b]
}
