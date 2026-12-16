import runners from '../generated/runners.js'
import { group, lessons, format, graph, parse, draft, type Input } from './input'
type Vars = Record<string, number>
type Buffers = Record<string, number[]>
type Capture = (
  key: string,
  message: string,
  active: number[],
  vars: Vars,
  values: number[],
  done: number[],
  mode: string,
  result: number[],
  buffers: Buffers,
) => void
export type Runner = (
  a: number[],
  k: number,
  b: number[],
  step: Capture,
  enter: (name: string, args: number[]) => void,
  leave: () => void,
  exchange: (i: number, j: number) => void,
) => number[]
export type Frame = {
  id: number
  key: string
  message: string
  active: number[]
  vars: Vars
  values: number[]
  done: number[]
  mode: string
  result: number[]
  extra: Buffers
  stack: string[]
  ids: number[]
  comparisons: number
  swaps: number
}
export function simulate(id: number, input: Input = lessons[id].sample) {
  const [a, k, b] = parse(id, draft(id, input))
  const frames: Frame[] = [],
    stack: string[] = []
  const original = a.slice()
  let ids = a.map((_, i) => i),
    comparisons = 0,
    swaps = 0
  const capture: Capture = (key, message, active, vars, values, done, mode, result, buffers) => {
    if (frames.length >= 2500) throw new Error('This run exceeds 2,500 steps. Try a smaller input.')
    if (mode === 'compare') comparisons++
    if (mode === 'swap' && group(id) === 10) swaps++
    let resolved = done.length ? values.map((_, i) => i).slice(done[0], done[1]) : []
    const extra: Buffers = {}
    const prev = frames.at(-1)
    if (graph(id)) {
      for (const name of ['seen', 'dist', 'parent'])
        if (buffers[name]) extra[name] = buffers[name].slice(0, k)
      if (buffers.queue) extra.queue = buffers.queue.slice(vars.front, vars.rear)
      resolved = extra.seen?.flatMap((v, i) => (v ? [i] : [])) ?? []
    }
    if (id === 4 && vars.i != null) {
      extra.depths = prev?.extra.depths?.slice() ?? a.map(() => 0)
      extra.depths[vars.i] = vars.level - a[vars.i]
    }
    if (id === 22 && buffers.minima) extra.minima = buffers.minima.slice(0, values.length)
    if (id === 24 && prev) {
      extra.rectangle = prev.extra.rectangle ?? []
      if (mode === 'pop' && vars.height * vars.width === vars.best)
        extra.rectangle = [vars.i - vars.width, vars.i, vars.height]
    }
    if (id === 54 && vars.lo != null && buffers.upper) extra.upper = buffers.upper.slice(0, vars.hi)
    if (id === 45 && mode !== 'start') resolved = prev?.done.slice() ?? []
    if (id === 45 && active.length && result.length > (prev?.result.length ?? 0))
      resolved.push(active[0])
    if (id === 13 && mode === 'merge') extra.buffer = buffers.buffer.slice(vars.left, vars.t)
    if (group(id) === 3 && buffers.links) extra.links = buffers.links.slice(0, values.length)
    if (id === 63 && buffers.used)
      resolved = buffers.used.slice(0, a.length).flatMap((x, i) => (x ? [i] : []))
    if (id === 28 && buffers.queue) extra.queue = buffers.queue.slice(vars.front ?? 0, vars.rear ?? 0)
    if (id === 27 && buffers.incoming) {
      extra.incoming = buffers.incoming.slice(0, vars.x)
      extra.outgoing = buffers.outgoing.slice(0, vars.y)
      // Track the originating command even when two items have equal values.
      extra.inIds = prev?.extra.inIds?.slice() ?? []
      extra.outIds = prev?.extra.outIds?.slice() ?? []
      if (mode === 'push') extra.inIds.push(vars.i)
      if (mode === 'transfer') extra.outIds.push(extra.inIds.pop()!)
      if (mode === 'dequeue') extra.outIds.pop()
    }
    if (id === 29 && buffers.queue)
      extra.deque = Array.from(
        { length: vars.rear - vars.front },
        (_, i) => buffers.queue[(vars.front + i) % k],
      )
    if (id === 43 && buffers.freq)
      for (let i = 65; i <= 122; i++)
        if (buffers.freq[i]) vars[String.fromCharCode(i)] = buffers.freq[i]
    if (id === 76) {
      // Keep the same node attached to its value across swaps, including duplicate keys.
      if (mode === 'insert') ids = [...ids, a.length]
      if (mode === 'swap') {
        const { parent, child } = vars
        ids = ids.slice()
        ;[ids[parent], ids[child]] = [ids[child], ids[parent]]
      }
    } else if (id === 20 || id === 22) {
      const old = prev?.ids ?? []
      if (id === 22 && vars.i != null) mode = a[vars.i] ? 'push' : old.length ? 'pop' : 'empty'
      ids = old.slice(0, values.length)
      extra.popped = prev?.extra.popped?.slice() ?? []
      if (values.length > old.length) ids.push(vars.i)
      if (values.length < old.length) extra.popped.push(old[old.length - 1])
    } else if (id === 13 || group(id) === 10 || group(id) === 4 || group(id) === 5 || id >= 71) {
      const old = prev?.values ?? original,
        keys = prev?.ids ?? ids,
        used = new Set<number>()
      ids = values.map((x, i) => {
        if (mode === 'gap' && i === vars.i) return -1
        const index = old.findIndex((v, j) => v === x && !used.has(j) && keys[j] !== -1)
        used.add(index)
        return index === -1 ? 100 + frames.length * 100 + i : keys[index]
      })
    }
    frames.push({
      id: frames.length,
      key,
      message,
      active,
      vars,
      values,
      done: resolved,
      mode,
      result,
      extra,
      stack: [...stack],
      ids: [...ids],
      comparisons,
      swaps,
    })
  }
  const empty = [
    20, 21, 22, 23, 24, 25, 26, 27, 34, 50, 51, 52, 53, 54, 60, 62, 64, 65, 66, 67, 68, 69, 70,
  ].includes(id)
  capture('start', lessons[id].idea, [], {}, empty ? [] : a.slice(), [], 'start', [], {})
  const result = runners[id](
    a,
    k,
    b,
    capture,
    (name, args) => stack.push(name + '(' + args.join(', ') + ')'),
    () => stack.pop(),
    (i, j) => {
      if (i !== j) {
        swaps++
        ;[ids[i], ids[j]] = [ids[j], ids[i]]
      }
    },
  )
  const last = frames.at(-1)!
  const finalValues = [16, 17, 19, 71, 72, 73, 64, 74].includes(id)
    ? result
    : id === 13 || id === 14 || id === 61
      ? a
      : last.values
  const display = format(id, result)
  capture(
    'finish',
    'Result · ' + (display.length > 95 ? display.slice(0, 92) + '…' : display),
    [],
    {},
    finalValues.slice(),
    [0, finalValues.length],
    'finish',
    result,
    {},
  )
  const end = frames.at(-1)!
  end.extra = { ...last.extra }
  if (id === 25) end.vars = { ...last.vars }
  if ([16, 17, 19].includes(id)) {
    end.extra.links = result.map((_, i) => (i === result.length - 1 ? -1 : i + 1))
    end.ids =
      id === 16
        ? [a.length, ...a.slice(1).map((_, i) => i)]
        : id === 17
          ? a.map((_, i) => a.length - i - 1)
          : a.map((_, i) => {
              const start = i - (i % k)
              return start + k <= a.length ? start + k - 1 - (i % k) : i
            })
  }
  if (id === 58 && end.extra.dist) end.extra.dist = result.map((x) => (x < 0 ? 9999 : x))
  if (id === 64 && result[0] === -1) end.values = []
  if (id === 45) end.done = finalValues.map((_, i) => i)
  if (graph(id) || group(id) === 1 || id === 32 || id === 63)
    end.done =
      graph(id) || id === 63
        ? last.done
        : result[0] === -1
          ? []
          : id === 7
            ? a.flatMap((_, i) => (i >= result[0] && i <= result[1] ? [i] : []))
            : id === 9
              ? []
              : [result[0]]
  return frames
}
