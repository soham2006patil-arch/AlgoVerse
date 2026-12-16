import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { Frame } from '../engine/trace'
import type { Input } from '../engine/input'
import './maxHeap.css'

function explain(f: Frame, value: number, building: boolean) {
  const { parent, child } = f.vars
  const high = f.values[parent],
    low = f.values[child]
  switch (f.mode) {
    case 'start':
      return building
        ? 'Prepare the starting heap before inserting ' + value + '.'
        : 'Insert ' + value + ' in the dotted slot.'
    case 'insert':
      return f.values.length === 1
        ? value + ' is the first node.'
        : 'Follow ' + value + ' up toward its parent.'
    case 'compare':
      return 'Parent ' + high + (high >= low ? ' ≥ ' : ' < ') + 'child ' + low
    case 'swap':
      return high + ' moves up · ' + low + ' moves down'
    case 'stop':
      return high + ' ≥ ' + low + ' · No swap needed'
    case 'root':
      return value + ' reached the root.'
    default:
      return 'Maximum at the root · ' + f.values[0]
  }
}

export function MaxHeap({
  input: [initial, value],
  f,
  duration,
}: {
  input: Input
  f: Frame
  duration: number
}) {
  const reduce = useReducedMotion()
  // Remember where each item started so stepping backward also follows the swap arcs.
  const [trace, setTrace] = useState({ from: f, to: f })
  if (trace.to !== f) setTrace({ from: trace.to, to: f })
  const slots = initial.length + 1
  const width = slots > 7 ? 456 : 396
  const height = 86 + Math.floor(Math.log2(slots)) * 77
  const positions = Array.from({ length: slots }, (_, i) => {
    const level = Math.floor(Math.log2(i + 1))
    const count = 2 ** level
    return { x: ((i + 1.5 - count) * width) / count, y: 43 + 77 * level }
  })
  const { parent, child } = f.vars
  const pending = f.values.length < slots
  const building =
    pending && (f.mode !== 'start' || initial.some((v, i) => i > 0 && v > initial[(i - 1) >> 1]))
  const complete = ['finish', 'root', 'stop'].includes(f.mode)
  const phase = building
    ? 'Build heap'
    : complete
      ? 'Heap in order'
      : f.mode === 'compare'
        ? 'Compare'
        : f.mode === 'swap'
          ? 'Swap'
          : f.mode === 'start'
            ? 'Ready'
            : 'Insert'
  const transition = { duration: reduce ? 0 : duration, ease: 'easeInOut' as const }
  function tone(i: number) {
    if (complete) return i === 0 ? 'maximum' : ''
    if (f.ids[i] === initial.length || (building && i === (f.mode === 'swap' ? parent : child)))
      return 'rising'
    return f.active.includes(i) ? 'other' : ''
  }
  return (
    <div className="maxHeap">
      <div className="heapRule">Parent ≥ each child</div>
      <div className="heapAction" aria-live="polite">
        <strong>{phase}</strong>
        <span>{explain(f, value, building)}</span>
      </div>
      <svg viewBox={'0 0 ' + width + ' ' + height} role="img" aria-label="Max heap tree">
        {positions.map(({ x, y }, i) => {
          if (!i) return null
          const above = positions[(i - 1) >> 1]
          return (
            <line
              key={i}
              x1={above.x}
              y1={above.y}
              x2={x}
              y2={y}
              className={i === child ? 'heapLink selected' : 'heapLink'}
              strokeDasharray={i === f.values.length ? '5 5' : undefined}
            />
          )
        })}
        <text x={width / 2} y={12} className="heapRoot">
          Root
        </text>
        {pending && (
          <g
            transform={
              'translate(' + positions[initial.length].x + ' ' + positions[initial.length].y + ')'
            }
          >
            <circle r="22" className="heapVacancy" />
            <text y={5} className="heapPlus">
              +
            </text>
          </g>
        )}
        {f.ids.map((key, i) => {
          const { x, y } = positions[i]
          // Separate the two paths so exchanged values never pass through one another.
          const from = trace.from.ids.indexOf(key)
          const trading = from >= 0 && from !== i && Math.abs(trace.from.id - f.id) === 1 && !reduce
          const bend = from > i ? 1 : -1
          return (
            <motion.g
              key={key}
              className={'heapNode ' + tone(i)}
              data-item={key}
              aria-label={'Index ' + i + ', value ' + f.values[i]}
              initial={{ x, y, opacity: 0, scale: 0.6 }}
              animate={{ x, y, opacity: 1, scale: 1 }}
              transition={transition}
            >
              <motion.g
                key={i}
                animate={
                  trading
                    ? {
                        x: [0, 23 * bend, 0],
                        y: [0, Math.sign(x - positions[from].x) * 23, 0],
                      }
                    : { x: 0, y: 0 }
                }
                transition={transition}
              >
                <circle r="22" />
                <text y={5}>{f.values[i]}</text>
              </motion.g>
            </motion.g>
          )
        })}
      </svg>
      <div className="heapCaption">Same heap in array order</div>
      <div className="heapArray" role="group" aria-label="Heap in level order">
        {positions.map((_, i) => (
          <div key={i}>
            {i < f.values.length ? (
              <motion.span
                key={f.ids[i]}
                className={tone(i)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={transition}
              >
                {f.values[i]}
              </motion.span>
            ) : (
              <span className="heapVacancy">+</span>
            )}
            <small>{i}</small>
          </div>
        ))}
      </div>
    </div>
  )
}
