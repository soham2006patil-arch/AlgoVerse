import type { Frame } from '../engine/trace'
import { group, graph } from '../engine/input'

export function question(id: number, now: Frame, next: Frame) {
  // Keep answer order stable when rewinding or switching code languages.
  function ask(prompt: string, answer: string, alternatives: string[]) {
    const choices = [...new Set(alternatives)].filter((s) => s !== answer).slice(0, 2)
    choices.splice((id * 7 + next.id * 13 + answer.length) % (choices.length + 1), 0, answer)
    return { prompt, answer, choices, explanation: next.message }
  }
  function value(prompt: string, v: number, old?: number) {
    const candidates = [old, v === 0 ? 1 : v - 1, v + 1, v + 2, 0].filter(
      (x): x is number => x !== undefined,
    )
    return ask(prompt, String(v), candidates.map(String))
  }
  if (next.mode === 'finish') {
    if (next.result.length === 1) return value('What number will the algorithm return?', next.result[0])
    return value(
      'How many entries will the final output buffer contain?',
      next.result.length,
      now.result.length,
    )
  }
  if (id === 76 && now.mode === 'compare')
    return ask('What happens to this parent and child?', next.mode === 'swap' ? 'Swap them' : 'Keep them in place', ['Swap them','Keep them in place'])
  if (id === 76 && next.mode === 'compare')
    return value('Which parent index will be checked?', next.vars.parent, next.vars.child)
  if (id === 10 && now.mode === 'compare') {
    return ask(
      'Will these neighbors swap on the next step?',
      next.mode === 'swap' ? 'Swap' : 'Keep their order',
      ['Swap', 'Keep their order'],
    )
  }
  if ((id === 6 || id === 32) && now.mode === 'compare') {
    const moves = ['Search left', 'Search right', 'Return mid', 'Return −1']
    const decision =
      next.mode === 'found' || (next.mode === 'return' && next.vars.answer === now.vars.mid)
        ? 2
        : next.vars.low > now.vars.mid
          ? 1
          : 0
    return ask('What should binary search do after this comparison?', moves[decision], moves)
  }
  if (graph(id) && next.active.length) {
    if (next.mode === 'visit')
      return value('Which vertex will be processed next?', next.active[0], now.active[0])
    if (next.vars.v !== undefined)
      return value('Which neighbor is considered at the next step?', next.vars.v, now.vars.v)
  }
  if (id === 17 && next.mode === 'save')
    return value('Which next index will be saved?', next.vars.next, now.vars.next)
  if (id === 17 && next.mode === 'reverse')
    return value(
      'Which index will the current node point to? Use −1 for null.',
      next.vars.previous,
      now.vars.next,
    )
  if (id === 64 && next.vars.col !== undefined) {
    const choices = ['Conflict', 'Place queen', 'Undo placement']
    return ask(
      'What happens at row ' + next.vars.row + ', column ' + next.vars.col + '?',
      choices[next.mode === 'error' ? 0 : next.mode === 'undo' ? 2 : 1],
      choices,
    )
  }
  if (next.stack.length !== now.stack.length && now.stack.length > 0 && next.stack.length > 0) {
    return value(
      'How many recursive calls will be on the stack at the next step?',
      next.stack.length,
      now.stack.length,
    )
  }
  if (group(id) === 2 && next.mode === 'compare' && next.active.length >= 2) {
    const [a, b] = [...next.active].sort((x, y) => x - y)
    if (next.values.length > 2) {
      const pairs = next.values.slice(1).map((_, i) => i + ' and ' + (i + 1))
      return ask('Which two indices will be compared next?', a + ' and ' + b, pairs)
    }
    return ask(
      'Are these two values already in ascending order?',
      now.values[0] <= now.values[1] ? 'Yes' : 'No',
      ['Yes', 'No'],
    )
  }
  if (id === 27)
    return value(
      'How many items will the outgoing stack hold?',
      next.extra.outgoing.length,
      now.extra.outgoing?.length ?? 0,
    )
  if (group(id) === 4 && next.values.length !== now.values.length)
    return value('How many items will the stack hold?', next.values.length, now.values.length)
  if (next.values.length !== now.values.length && [5, 10].includes(group(id))) {
    return value('How many slots will the next diagram display?', next.values.length, now.values.length)
  }
  const vars = Object.keys(next.vars).filter((key) => key !== 'k' && next.vars[key] !== now.vars[key])
  const key =
    [
      'mid',
      'best',
      'water',
      'need',
      'total',
      'result',
      'value',
      'cost',
      'col',
      'low',
      'high',
      'left',
      'right',
      'current',
      'u',
      'v',
      'i',
    ].find((key) => vars.includes(key)) ?? vars[0]
  if (key) return value('What will ' + key + ' equal at the next step?', next.vars[key], now.vars[key])
  const pos = next.values.findIndex((v, i) => v !== now.values[i])
  if (pos >= 0)
    return value('What number will occupy slot ' + pos + ' next?', next.values[pos], now.values[pos])
  if (next.active.length)
    return value(
      'Which index is listed first among the next active positions?',
      next.active[0],
      now.active[0],
    )
  return value(
    'How many entries will be in the output buffer after the next step?',
    next.result.length,
    now.result.length,
  )
}
