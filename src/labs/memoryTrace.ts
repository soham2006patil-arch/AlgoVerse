import type { Input } from '../engine/input'
import { simulate } from '../engine/trace'
export const scenarios = [
  {
    id: 1,
    name: 'Array addresses',
    guide:
      'A pointer holds the base address of a contiguous block. Element i starts at base + 4 × i. Swapping values leaves each slot at its original address.',
  },
  {
    id: 17,
    name: 'Linked nodes',
    guide:
      'Each separately allocated node holds a 4-byte value and a 4-byte next pointer. Reversing the list changes its links while the nodes stay at their addresses.',
  },
  {
    id: 30,
    name: 'Recursive calls',
    guide:
      'Each call owns a stack frame. Follow a factorial call down to zero, then watch frames leave as results return to their callers.',
  },
]
type Block = { address: number; value: number; next?: number | null; active: boolean }
type Local = { name: string; value: string | number; pointer?: number }
export type MemoryFrame = {
  action: string
  explanation: string
  locals: Local[]
  blocks: Block[]
  calls: string[]
  stackBytes: number
  heapBytes: number
  output?: number[]
}
export const hex = (n: number) => '0x' + n.toString(16).toUpperCase().padStart(4, '0')
export const frameAddress = (i: number) => hex(0x8000 - 16 * (i + 1))
export function memoryTrace(id: number, input: Input) {
  const [a] = input,
    n = a.length
  const frames: MemoryFrame[] = []
  const trace = simulate(id, input)
  if (id === 30) {
    return trace.map((f): MemoryFrame => {
      const calls = ['main', ...f.stack]
      const action =
        f.mode === 'start'
          ? 'Start program'
          : f.mode === 'finish'
            ? 'Return to main'
            : f.mode === 'return'
              ? 'Unwind'
              : 'Enter call'
      return {
        action,
        explanation: f.message,
        locals: Object.entries(f.vars).map(([name, value]) => ({ name, value })),
        blocks: [],
        calls,
        stackBytes: calls.length * 16,
        heapBytes: 0,
        output: f.mode === 'finish' ? f.result : undefined,
      }
    })
  }
  const linked = id === 17
  const address = (index: number) => 0x1000 + (linked ? ((index * 5) % 13) * 32 : index * 4)
  const ref = (name: string, i: number): Local =>
    i < 0 || i >= n ? { name, value: 'null' } : { name, value: hex(address(i)), pointer: address(i) }
  const block = (i: number): Block => ({
    address: address(i),
    value: a[i],
    active: false,
    ...(linked ? { next: null } : {}),
  })
  let blocks = a.map((_, i) => block(i))
  function save(action: string, explanation: string, locals: Local[], output?: number[]) {
    frames.push({
      action,
      explanation,
      locals,
      output,
      blocks: blocks.map((x) => ({ ...x })),
      calls: ['main'],
      stackBytes: 16,
      heapBytes: blocks.length * (linked ? 8 : 4),
    })
  }
  const initial = ref(linked ? 'head' : 'base', 0)
  if (linked) blocks.forEach((b, i) => (b.next = i + 1 < n ? address(i + 1) : null))
  save(
    'Allocate',
    n
      ? linked
        ? 'Allocate ' + n + ' nodes and link them in input order.'
        : 'Reserve ' + n * 4 + ' contiguous bytes and write the input values.'
      : 'The input is empty. No heap allocation is needed.',
    [initial],
  )
  for (const f of trace.slice(1, -1)) {
    if (linked) {
      const { current, previous, next } = f.vars
      blocks.forEach((b, i) => (b.active = i === current))
      const locals = [ref('current', current), ref('previous', previous), ref('saved next', next)]
      if (f.mode === 'save') {
        save('Save next', 'Remember ' + locals[2].value + ' before overwriting the link.', locals)
      } else {
        blocks[current].next = previous === -1 ? null : address(previous)
        save(
          'Redirect a pointer',
          'Set ' + hex(address(current)) + '.next to ' + locals[1].value + '.',
          locals,
        )
      }
    } else {
      blocks.forEach((b, i) => {
        b.active = f.active.includes(i)
        b.value = f.values[i]
      })
      save(f.mode === 'swap' ? 'Write values' : 'Read addresses', f.message, [
        initial,
        ref('left', f.vars.left),
        ref('right', f.vars.right),
      ])
    }
  }
  const output = trace.at(-1)!.result
  blocks.forEach((b) => (b.active = false))
  save(
    'Read result',
    'Read the reversed sequence before releasing the allocation.',
    [linked ? ref('head', n - 1) : initial],
    output,
  )
  if (linked) {
    for (let i = n - 1; i >= 0; i--) {
      blocks.pop()
      save(
        'Release node',
        'Advance head to the saved next node and free ' + hex(address(i)) + '.',
        [ref('head', i - 1)],
        output,
      )
    }
  } else if (n) {
    blocks = []
    save(
      'Release array',
      'Free the entire block and clear the base pointer.',
      [ref('base', -1)],
      output,
    )
  }
  return frames
}
