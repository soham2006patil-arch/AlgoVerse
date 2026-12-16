import { motion, AnimatePresence } from 'framer-motion'
import { useId, useState } from 'react'
import { isText, graph, tree, group, type Input } from '../engine/input'
import type { Frame } from '../engine/trace'
import { Bars } from './Player'
type Props = { id: number; input: Input; f: Frame; duration: number }
const letters = (id: number, v: number) => (isText(id) || id === 34 ? String.fromCharCode(v) : v)
function tone(f: Frame, i: number, id: number) {
  if (f.active.includes(i)) {
    if (f.mode === 'error') return 'red'
    if (f.mode === 'found') return 'green'
    if (group(id) === 13 && i !== f.active[0]) return 'purple'
    if (group(id) === 7 && i === f.active[1]) return 'purple'
    return 'amber'
  }
  if ((f.vars.low != null && (i < f.vars.low || i > f.vars.high)) || (id === 5 && f.done.includes(i)))
    return 'gray'
  if (f.done.includes(i)) return 'green'
  return ''
}
function Cells({ id, f, input, duration }: Props) {
  const { values, vars, mode } = f
  const vertical = group(id) === 4 || id === 27
  const grid = [28, 57, 63, 69].includes(id)
  const columns = id === 69 ? input[2].length + 1 : input[1]
  const names =
    group(id) === 7
      ? ['left', 'right', 'read', 'write', 'i', 'j']
      : group(id) === 1 || id === 32
        ? ['low', 'mid', 'high', 'i']
        : group(id) === 8
          ? ['left', 'right']
          : ['i', 'current', 'start', 'end', 'k'].slice(0, id >= 71 ? 5 : 1)
  return (
    <div
      className={'cells ' + (vertical ? 'vertical' : '') + (grid ? ' matrix' : '')}
      style={grid ? { gridTemplateColumns: 'repeat(' + columns + ',minmax(0, 42px))' } : {}}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {values.map((v, i) => {
          const gap = mode === 'gap' && vars.i === i
          const label = vertical
            ? i === values.length - 1
              ? 'top'
              : ''
            : id === 25
              ? [i === 0 ? 'front' : '', i === values.length - 1 ? 'rear' : ''].filter(Boolean).join('/')
              : grid
                ? ''
                : names.filter((name) => vars[name] === i).join('/')
          const windowed = group(id) === 8 && vars.left <= i && i <= vars.right
          return (
            <motion.div
              layout="position"
              key={f.ids[i] ?? i}
              className={'unit ' + (windowed ? 'windowed' : '')}
              initial={{ opacity: 0, y: vertical ? -18 : 0 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: vertical ? -16 : 0 }}
              transition={{ duration }}
            >
              {label && (
                <motion.small layoutId={'pointer-' + label} transition={{ duration }}>
                  {label}
                </motion.small>
              )}
              <div className={'cell ' + tone(f, i, id) + (gap ? ' gap' : '')}>
                {gap ? '' : letters(id, v)}
              </div>
              {!grid && !vertical && <em>{i}</em>}
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
function Nodes({ id, input, f, duration }: Props) {
  const marker = useId()
  const net = graph(id),
    ring = id === 26
  const list = group(id) === 3
  const vals = net ? Array.from({ length: input[1] }, (_, i) => i) : f.values
  const n = vals.length
  const w = list ? Math.max(270, n * 74) : 460,
    h = list ? 174 : net || ring ? 300 : 64 * Math.ceil(Math.log2(n + 1)) + 12
  const pos = vals.map((_, i) => {
    if (list) return [38 + i * 74, 84]
    if (net || ring)
      return [230 + Math.sin((i * 2 * Math.PI) / n) * 156, 150 - Math.cos((i * 2 * Math.PI) / n) * 119]
    const depth = Math.floor(Math.log2(i + 1))
    return [((i - 2 ** depth + 1.5) * w) / 2 ** depth, depth * 64 + 35]
  })
  const edges: [number, number, number][] = []
  vals.forEach((v, i) => {
    if (v === -100) return
    if (net) {
      vals.forEach((_, j) => {
        const cost = input[0][i * n + j]
        if (cost && (i < j || !input[0][j * n + i] || input[0][j * n + i] !== cost))
          edges.push([i, j, cost])
      })
    } else if (list || ring) {
      const to = ring ? (i + 1) % n : (f.extra.links?.[i] ?? i + 1)
      if (to >= 0 && to < n) edges.push([i, to, 0])
    } else if (i > 0) edges.push([(i - 1) >> 1, i, 0])
  })
  return (
    <svg
      viewBox={'0 0 ' + w + ' ' + h}
      className="nodes"
      role="img"
      aria-label={net ? 'Graph' : list ? 'Linked nodes' : ring ? 'Circular queue' : 'Tree'}
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 10 10"
          markerWidth="6"
          markerHeight="6"
          refX="9"
          refY="5"
          orient="auto-start-reverse"
        >
          <path fill="var(--muted)" d="M0 0 10 5 0 10Z" />
        </marker>
      </defs>
      {edges.map(([from, to, cost]) => {
        const [x, y] = pos[from],
          [u, v] = pos[to],
          angle = Math.atan2(v - y, u - x)
        const directed = list || ring || (net && input[0][to * n + from] !== cost)
        const path = list
          ? to === from
            ? `M${x + 16} 67 q30 -52 -28 -52 Q${x - 20} 15 ${x - 16} 66`
            : to === from + 1
              ? `M${x + 22} 84 H${u - 24}`
              : to === from - 1
                ? `M${x - 22} 84 H${u + 24}`
                : `M${x + 14} 101 V142 H${u} V103`
          : `M${x} ${y} L${u - 20 * Math.cos(angle)} ${v - 20 * Math.sin(angle)}`
        const parent = f.extra.parent
        const selected =
          parent &&
          ((parent[to] === from && f.done.includes(to)) ||
            (parent[from] === to && f.done.includes(from)))
        const hot =
          (f.active.includes(from) && f.active.includes(to)) || (f.vars.v === to && f.vars.u === from)
        return (
          <g key={from + '-' + to}>
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration }}
              d={path}
              stroke={hot ? '#e99913' : selected ? '#10b981' : 'var(--muted)'}
              strokeWidth={hot || selected ? 3 : 1.6}
              fill="none"
              markerStart={id === 75 ? 'url(#' + marker + ')' : undefined}
              markerEnd={directed ? 'url(#' + marker + ')' : undefined}
            />
            {net && (
              <text x={x * 0.61 + u * 0.39} y={y * 0.61 + v * 0.39} className="weight">
                {cost}
              </text>
            )}
          </g>
        )
      })}
      {vals.map((val, i) => {
        if (val === -100) return null
        const [x, y] = pos[i],
          name = list
            ? ['current', 'previous', 'next', 'slow', 'fast'].filter((l) => f.vars[l] === i).join('/')
            : ring
              ? f.vars.front === i
                ? 'front'
                : f.vars.rear === i
                  ? 'rear'
                  : ''
              : ''
        const dist = f.extra.dist?.[i]
        return (
          <motion.g
            initial={{ x, y, opacity: 0 }}
            animate={{ x, y, opacity: 1 }}
            transition={{ duration }}
            key={net ? i : (f.ids[i] ?? i)}
            className={tone(f, i, id)}
          >
            {list ? (
              <>
                <rect x={-23} y={-16} width="46" height="32" rx="6" />
                <path d="M8 -16v32" stroke="var(--accent)" />
                <circle cx="15" cy="0" r="2.5" />
              </>
            ) : (
              <circle r="18" />
            )}
            <text x={list ? -7 : 0} y={1}>
              {ring && val === 0 ? '·' : val}
            </text>
            <text className="nodeLabel" y={-30}>
              {name ||
                (group(id) === 10 && i === 0
                  ? 'root'
                  : dist != null
                    ? 'd=' + (dist === 9999 ? '∞' : dist)
                    : list
                      ? i === (f.vars.head ?? 0)
                        ? 'head'
                        : f.extra.links?.[i] === -1 || (!f.extra.links && i === n - 1)
                          ? 'tail'
                          : ''
                      : '')}
            </text>
          </motion.g>
        )
      })}
    </svg>
  )
}
function Queens({ f, input }: Props) {
  const k = input[1]
  const [spot, set] = useState<number | null>(null)
  const conflict = (i: number) =>
    f.values.findIndex(
      (col, row) =>
        row === Math.floor(i / k) ||
        col === i % k ||
        Math.abs(row - Math.floor(i / k)) === Math.abs(col - (i % k)),
    )
  return (
    <>
      <div className="board" style={{ gridTemplateColumns: 'repeat(' + k + ',1fr)' }}>
        {Array.from({ length: k * k }, (_, i) => {
          const row = Math.floor(i / k),
            col = i % k,
            active = f.active.includes(i)
          const selected = spot === i
          return (
            <button
              aria-label={'Test row ' + row + ' column ' + col}
              key={i}
              onClick={() => set(selected ? null : i)}
              className={
                selected
                  ? conflict(i) < 0
                    ? 'green'
                    : 'red'
                  : active
                    ? f.mode === 'error'
                      ? 'red'
                      : 'amber'
                    : (row + col) % 2
                      ? 'shadeCell'
                      : ''
              }
            >
              {f.values[row] === col ? '♛' : selected ? '♕' : active ? '×' : ''}
            </button>
          )
        })}
      </div>
      <small aria-live="polite">
        {spot === null
          ? 'Select a square to test another queen.'
          : conflict(spot) < 0
            ? 'Safe from the current queens.'
            : 'Blocked by the queen in row ' + conflict(spot) + '.'}
      </small>
    </>
  )
}
export function Diagram(props: Props) {
  const { f, id, input, duration } = props
  const isHeap = group(id) === 10,
    sort = group(id) === 2,
    svg = id === 74 || tree(id) || graph(id) || isHeap || group(id) === 3 || id === 26
  const showStack = f.stack.length > 0
  return (
    <div className="diagram">
      {[20, 22, 25, 26, 27].includes(id) && <small>Commands · {input[0].join(' → ') || '∅'}</small>}
      {id === 54 && f.stack.length > 0 && (
        <small>{f.stack[0].includes('High') ? 'Upper half · min heap' : 'Lower half · max heap'}</small>
      )}
      {id === 9 && (
        <small>
          A [{input[0].join(', ')}] · B [{input[2].join(', ')}]
        </small>
      )}
      {sort ? (
        <Bars frame={f} duration={duration} />
      ) : id === 64 ? (
        <Queens key={f.id} {...props} />
      ) : !f.values.length && !graph(id) ? (
        <div className="muted">{showStack ? '' : f.mode === 'start' ? 'Ready to begin' : 'Empty'}</div>
      ) : (
        <>
          {svg && <Nodes {...props} />}
          {(!svg || isHeap) && <Cells {...props} />}
        </>
      )}
      {showStack && (
        <div className="callStack">
          <small>Call stack</small>
          {f.stack.map((name, i) => (
            <motion.code key={i + name} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {name}
            </motion.code>
          ))}
        </div>
      )}
      {Object.entries(f.extra)
        .filter(([key]) => !['seen', 'parent', 'dist', 'links'].includes(key))
        .map(([key, arr]) => (
          <code className="aux" key={key}>
            {key} [{arr.join(', ')}]
          </code>
        ))}
      {id === 69 && (
        <small>
          {String.fromCharCode(...input[0])} ↓ · {String.fromCharCode(...input[2])} →
        </small>
      )}
    </div>
  )
}
