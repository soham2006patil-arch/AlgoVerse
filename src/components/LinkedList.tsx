import { useId, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Frame } from '../engine/trace'

type Point = { x: number; y: number }

// Adjacent nodes have direct arrows. Loopbacks and links across rows run outside the nodes.
function route(a: Point, b: Point, backward: boolean, parallel: boolean, width: number, loop: boolean) {
  const { x, y } = a
  const dx = b.x - x
  const offset = loop ? -10 : parallel ? (backward ? 7 : -7) : 0
  if (a === b) return `M${x + 18} ${y + 20} c40 42 -76 42 -36 3`
  const dir = Math.sign(dx)
  if (!loop && y === b.y && Math.abs(dx) <= 108)
    return `M${x + 32 * dir} ${y + offset} H${b.x - 36 * dir}`
  if (y === b.y)
    return `M${x} ${y + 20} v15 Q${x} ${y + 45} ${x + 10 * dir} ${y + 45} H${b.x} V${y + 24}`
  const gutter = backward || loop ? 6 : width - 6
  return `M${x + offset} ${y + 20} V${y + 42 + offset} H${gutter} V${b.y + 42 + offset} H${b.x + offset} V${b.y + 24}`
}

function listAction(id: number, f: Frame) {
  if (f.mode === 'start') return id === 75 ? 'Two-way links' : 'Follow the arrows'
  if (f.mode === 'finish') return id === 18 ? (f.result[0] ? 'Cycle detected' : 'No cycle') : 'Complete'
  if (f.mode === 'initialize') return 'Start both pointers at the head'
  if (id === 18)
    return f.vars.slow == null
      ? 'Set tail link'
      : f.vars.slow === f.vars.fast
        ? 'Pointers meet'
        : 'Slow ×1 · Fast ×2'
  if (f.mode === 'empty') return 'Detach tail'
  if (id === 16)
    return f.mode === 'cut'
      ? 'Detach tail'
      : f.vars.current == null
        ? 'Insert head'
        : 'Find predecessor'
  if (id === 17 || id === 19) return f.mode === 'save' ? 'Save next' : 'Reverse link'
  return f.vars.previous == null ? 'Follow next' : 'Follow previous'
}

export function LinkedList({ id, f, duration }: { id: number; f: Frame; duration: number }) {
  const marker = useId()
  const reduced = useReducedMotion()
  const transition = { duration: reduced ? 0 : duration }
  const root = useRef<HTMLDivElement>(null)
  const [columns, setColumns] = useState(5)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setColumns(Math.max(2, Math.floor(entry.contentRect.width / 95))),
    )
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [])
  const { values, vars, mode } = f
  const n = values.length
  const inserted = id === 16 && n > 0 && mode !== 'start' && mode !== 'finish'
  const head = vars.head ?? 0
  const order = values.map((_, i) => i)
  if (inserted) order.unshift(order.pop()!)
  if (mode === 'cut') order.pop()
  const cols = Math.min(columns, Math.max(2, order.length))
  const width = cols * 108 + 12
  const rows = Math.ceil(order.length / cols)
  const pos: Point[] = []
  order.forEach((i, j) => {
    const row = Math.floor(j / cols)
    const count = Math.min(cols, order.length - row * cols)
    pos[i] = { x: width / 2 + ((j % cols) - (count - 1) / 2) * 108, y: 78 + row * 142 }
  })
  const next = (i: number) => f.extra.links?.[i] ?? i + 1
  const back = id === 75 && vars.previous != null
  const pointers = id === 18 ? ['slow', 'fast'] : ['current', 'previous', 'next']
  const focus = vars.current ?? f.active[0]
  const address = (i: number) => ([16, 17, 19].includes(id) && mode === 'finish' ? (f.ids[i] ?? i) : i)
  const ref = (i: number) => (pos[i] ? '#' + address(i) : 'null')
  const edges = order.flatMap((i) => {
    const destinations = id === 75 ? [next(i), i - 1] : [next(i)]
    return destinations.map((to, direction) => {
      if (!pos[to]) return null
      const hot = (i === focus || (id === 18 && i === vars.fast)) && Boolean(direction) === back
      return (
        <motion.path
          key={address(i) + '-' + address(to) + '-' + direction}
          d={route(pos[i], pos[to], !!direction, id === 75, width, id === 18 && to <= i)}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={transition}
          stroke={hot ? 'var(--accent)' : 'var(--muted)'}
          strokeWidth={hot ? 2.8 : 1.7}
          fill="none"
          strokeLinejoin="round"
          markerEnd={'url(#' + marker + (hot ? 'hot' : '') + ')'}
        />
      )
    })
  })
  return (
    <div className="structureView listView" ref={root}>
      <div className="structureSummary">
        <strong>{listAction(id, f)}</strong>
        <span>
          {order.length} {order.length === 1 ? 'node' : 'nodes'}
        </span>
      </div>
      {!n ? (
        <div className="listEmpty">Head → null</div>
      ) : (
        <svg
          role="img"
          aria-label="Linked nodes"
          viewBox={'0 0 ' + width + ' ' + rows * 142}
          style={{ maxWidth: width + 32 }}
        >
          <defs>
            {['', 'hot'].map((state) => (
              <marker
                key={state}
                id={marker + state}
                markerUnits="userSpaceOnUse"
                markerWidth="8"
                markerHeight="10"
                refX="7"
                refY="5"
                orient="auto"
              >
                <path d="M0 0 L8 5 L0 10Z" fill={state ? 'var(--accent)' : 'var(--muted)'} />
              </marker>
            ))}
          </defs>
          {edges}
          <AnimatePresence initial={false}>
            {order.map((i) => {
              const { x, y } = pos[i]
              const active = f.active.includes(i)
              const visited = (id === 15 || id === 75) && i < f.result.length
              const tone = active
                ? 'var(--accent)'
                : visited || mode === 'finish'
                  ? 'var(--listDone)'
                  : 'var(--muted)'
              const tail = !pos[next(i)]
              const reversing = (id === 17 || id === 19) && mode !== 'start' && mode !== 'finish'
              const role = reversing ? '' : i === head ? 'Head' : tail ? 'Tail' : ''
              return (
                <motion.g
                  key={address(i)}
                  initial={{ x, y: y - 32, opacity: 0 }}
                  animate={{ x, y, opacity: 1 }}
                  exit={{ y: y + 28, opacity: 0 }}
                  transition={transition}
                  aria-label={'Node ' + ref(i) + ', value ' + values[i] + ', next ' + ref(next(i))}
                >
                  <text className="nodeAddress" y={-29}>
                    {role} {ref(i)}
                  </text>
                  <rect
                    x={-32}
                    y={-20}
                    width="64"
                    height="40"
                    rx="9"
                    stroke={tone}
                    fill={
                      active
                        ? '#2563eb'
                        : visited || mode === 'finish'
                          ? 'var(--visitedFill)'
                          : 'var(--card)'
                    }
                    strokeWidth="1.7"
                  />
                  <path
                    d={id === 75 ? 'M-14 -19V19 M14 -19V19' : 'M8 -19V19'}
                    stroke={active ? '#ffffff88' : 'var(--line)'}
                  />
                  {id === 75 && (
                    <text x={-23} y={4} className="nextRef" fill={active ? 'white' : tone}>
                      {i ? ref(i - 1) : '∅'}
                    </text>
                  )}
                  <text
                    fontSize={id === 75 ? 13 : 16}
                    x={id === 75 ? 0 : -12}
                    y={5}
                    fill={active ? 'white' : 'var(--text)'}
                  >
                    {values[i]}
                  </text>
                  <text
                    x={id === 75 ? 23 : 20}
                    y={4}
                    className="nextRef"
                    fill={active ? 'white' : tone}
                  >
                    {tail ? '∅' : ref(next(i))}
                  </text>
                </motion.g>
              )
            })}
          </AnimatePresence>
          {pointers.map((name, j) => {
            const i = vars[name]
            if (!pos[i]) return null
            const overlap = pointers.findIndex((key) => vars[key] === i) < j
            const y = pos[i].y - (overlap ? 68 : 49)
            return (
              <motion.g key={name} initial={false} animate={{ x: pos[i].x, y }} transition={transition}>
                <rect
                  x={-33}
                  y={-10}
                  width="66"
                  height="18"
                  rx="8"
                  fill={j === 0 ? '#2563eb' : '#7444c2'}
                />
                <text y={3} className="pointerName">
                  {name}
                </text>
              </motion.g>
            )
          })}
        </svg>
      )}
      <div className="linkReadout">
        {id === 18 && vars.slow != null ? (
          <>
            Slow {ref(vars.slow)} · Fast {ref(vars.fast)}
          </>
        ) : pos[focus] ? (
          <>
            Node {ref(focus)} · {back ? 'prev' : 'next'} → {ref(back ? focus - 1 : next(focus))}
          </>
        ) : n ? (
          <>
            Head → {ref(head)} · {id === 75 ? 'prev | value | next' : '∅ = null'}
          </>
        ) : (
          'No nodes to visit'
        )}
      </div>
      {(id === 15 || id === 75) && (
        <div className="listHistory">
          <strong>Visited</strong>
          {!f.result.length && 'None yet'}
          {f.result.map((v, j) => (
            <motion.span
              key={j}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={transition}
            >
              {v}
            </motion.span>
          ))}
        </div>
      )}
    </div>
  )
}
