import type { Input } from '../engine/input'

export const matchups = [
  {
    id: 3,
    name: 'Maximum subarray',
    simple: 'Try every start',
    smart: 'Kadane’s algorithm',
    metric: 'additions',
    time: 'n²',
    space: '1',
    insight:
      'A negative prefix can only lower the next sum. Drop it and extend just one candidate at each position.',
  },
  {
    id: 40,
    name: 'Maximum window sum',
    simple: 'Recompute every sum',
    smart: 'Sliding window',
    metric: 'sum updates',
    time: '(n − k + 1)k',
    space: '1',
    insight:
      'Moving one slot costs one subtraction and one addition. Reuse helps most when many wide windows overlap. For width one a fresh sum is cheaper.',
  },
  {
    id: 4,
    name: 'Trapping rain water',
    simple: 'Rescan both sides',
    smart: 'Two pointers',
    metric: 'height comparisons',
    time: 'n²',
    space: '1',
    insight:
      'A lower boundary can be processed immediately because the opposite boundary is at least as high. Keep the water level instead of rescanning each side.',
  },
  {
    id: 2,
    name: 'Two Sum',
    simple: 'Try previous partners',
    smart: 'Complement lookup',
    metric: 'partner checks',
    time: 'n²',
    space: 'n',
    insight:
      'One map lookup replaces a scan through previous indices. Both methods choose the latest previous match. The map also needs storage and writes.',
  },
  {
    id: 23,
    name: 'Next greater element',
    simple: 'Scan each suffix',
    smart: 'Monotonic stack',
    metric: 'value comparisons',
    time: 'n²',
    space: 'n',
    insight:
      'Scan backward. A closer, larger element hides every smaller candidate behind it. Each element can leave the stack just once.',
  },
]
export type RaceStep = { active: number[]; message: string; vars: Record<string, number>; aux?: string }
export function compareRun(id: number, [a, k]: Input, fast: boolean) {
  const steps: RaceStep[] = []
  function record(active: number[], message: string, vars: RaceStep['vars'], aux?: string) {
    steps.push({ active, message, vars, aux })
  }
  function run(): number[] {
    const n = a.length
    if (id === 3 || id === 40) {
      let best = -Infinity,
        total = 0
      if (!fast) {
        for (let i = 0; i <= (id === 3 ? n - 1 : n - k); i++) {
          total = 0
          for (let j = i; j < (id === 3 ? n : i + k); j++) {
            total += a[j]
            if (id === 3 || j === i + k - 1) best = Math.max(best, total)
            record([j], 'Start at ' + i + ' and add ' + a[j] + ' at index ' + j + '.', {
              start: i,
              total,
              ...(Number.isFinite(best) ? { best } : {}),
            })
          }
        }
      } else {
        for (let i = 0; i < n; i++) {
          const reset = id === 3 && total < 0
          if (reset) total = 0
          if (id === 40 && i >= k) {
            total -= a[i - k]
            record([i - k], 'Subtract the value leaving the window.', { total, best })
          }
          total += a[i]
          if (id === 3 || i >= k - 1) best = Math.max(best, total)
          record(
            [i],
            (reset ? 'Discard the negative prefix. ' : '') + 'Add ' + a[i] + ' to the running sum.',
            { total, ...(Number.isFinite(best) ? { best } : {}) },
          )
        }
      }
      return [best]
    }
    if (id === 2) {
      const previous = new Map<number, number>()
      for (let i = 0; i < n; i++) {
        const need = k - a[i]
        if (fast) {
          const hit = previous.get(need)
          record(
            hit === undefined ? [i] : [hit, i],
            'Look up ' +
              need +
              ' before storing ' +
              a[i] +
              '. ' +
              (hit === undefined ? 'No match.' : 'Found index ' + hit + '.'),
            { i, need },
            'Value → index   ' + ([...previous].map(([v, j]) => v + '→' + j).join('  ') || '∅'),
          )
          if (hit !== undefined) return [hit, i]
          previous.set(a[i], i)
        } else
          for (let j = i - 1; j >= 0; j--) {
            record([j, i], 'Test whether ' + a[j] + ' + ' + a[i] + ' equals ' + k + '.', { i, j, need })
            if (a[j] === need) return [j, i]
          }
      }
      return [-1]
    }
    if (id === 4) {
      let water = 0
      if (fast) {
        let left = 0,
          right = n - 1,
          level = 0
        while (left < right) {
          const takeLeft = a[left] <= a[right]
          record([left, right], 'Choose the lower boundary on the ' + (takeLeft ? 'left.' : 'right.'), {
            left,
            right,
            water,
          })
          const i = takeLeft ? left++ : right--
          level = Math.max(level, a[i])
          water += level - a[i]
          record([i], 'Compare with the current level. This column adds ' + (level - a[i]) + ' units.', {
            level,
            water,
          })
        }
      } else
        for (let i = 0; i < n; i++) {
          let left = a[i],
            right = a[i]
          for (let j = 0; j < i; j++) {
            left = Math.max(left, a[j])
            record([i, j], 'Update the tallest wall on the left.', { i, left, water })
          }
          for (let j = n - 1; j > i; j--) {
            right = Math.max(right, a[j])
            record([i, j], 'Update the tallest wall on the right.', { i, right, water })
          }
          const level = Math.min(left, right)
          water += level - a[i]
          record([i], 'The lower wall limits the water at index ' + i + '.', {
            left,
            right,
            level,
            water,
          })
        }
      return [water]
    }
    if (id !== 23) throw new Error('Unknown comparison')
    const result = a.map(() => -1)
    if (fast) {
      const stack: number[] = []
      for (let i = n - 1; i >= 0; i--) {
        while (stack.length) {
          const j = stack[stack.length - 1]
          record(
            [i, j],
            a[j] > a[i]
              ? 'The top is greater. Keep it as the answer.'
              : 'Discard this candidate. It cannot help an earlier item.',
            { i, j },
            'Stack indices   ' + stack.join(', '),
          )
          if (a[j] > a[i]) {
            result[i] = a[j]
            break
          }
          stack.pop()
        }
        stack.push(i)
      }
    } else
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          record([i, j], 'Is ' + a[j] + ' greater than ' + a[i] + '?', { i, j })
          if (a[j] > a[i]) {
            result[i] = a[j]
            break
          }
        }
      }
    return result
  }
  const result = run()
  return { steps, result }
}
