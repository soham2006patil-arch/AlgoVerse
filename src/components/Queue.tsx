import { LayoutGroup, motion } from 'framer-motion'
import { useId } from 'react'
import { ArrowDown, ArrowUp, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react'
import type { Frame } from '../engine/trace'
import './queue.css'

export function Queue({ commands, f, duration }: { commands: number[]; f: Frame; duration: number }) {
  const group = useId()
  const finished = f.mode === 'finish'
  const step = Math.min(f.id, commands.length)
  const current = finished ? -1 : step - 1
  const front = f.vars.front ?? 0
  const size = f.values.length
  const transition = { duration, ease: 'easeInOut' as const }
  const action =
    f.mode === 'error'
      ? 'Underflow · nothing to remove'
      : f.mode === 'enqueue'
        ? 'Enqueue ' + commands[current]
        : f.mode === 'dequeue'
          ? 'Dequeue ' + f.result.at(-1)
          : finished
            ? 'Complete'
            : 'First in, first out'

  // The same tile travels from its command to its buffer slot and then to the removal history.
  // Buffer indices are unique even when two arrivals have the same value.
  function tile(value: number, slot: number) {
    return (
      <motion.span layoutId={'item-' + slot} transition={transition} className="queueTile">
        {value}
      </motion.span>
    )
  }
  const removed = f.result.filter((value) => value !== -1)
  let arrival = 0
  return (
    <LayoutGroup id={group}>
      <div className="queueView">
        <div className="queueSummary">
          <strong className={f.mode === 'error' ? 'queueError' : ''}>{action}</strong>
          <span>{size} waiting</span>
        </div>
        <div className="queueStrip" aria-label="Commands" role="group">
          {commands.map((value, i) => {
            const slot = value ? arrival++ : -1
            return (
              <span
                key={i}
                aria-current={i === current ? 'step' : undefined}
                className={i < step ? 'processed' : ''}
                title={value ? 'Enqueue ' + value : 'Dequeue'}
              >
                {value ? <ArrowDownToLine size={13} /> : <ArrowUpFromLine size={13} />}
                {value && i >= step ? tile(value, slot) : value || 'Out'}
              </span>
            )
          })}
          {!commands.length && 'No commands'}
        </div>
        <div className="queueLane" role="group" aria-label="Queue from front to rear">
          {!size && (
            <span className="queueEmpty">
              {f.mode === 'error' ? 'Empty · returns −1' : 'Empty queue'}
            </span>
          )}
          {f.values.map((value, i) => (
            <motion.div
              layout="position"
              key={front + i}
              transition={transition}
              className={'queueSlot' + (f.active.includes(i) ? ' arriving' : '')}
            >
              {i === 0 && (
                <motion.span layoutId="front" transition={transition} className="queueFront">
                  Front <ArrowDown size={14} />
                </motion.span>
              )}
              {tile(value, front + i)}
              <small>#{front + i}</small>
              {i === size - 1 && (
                <motion.span layoutId="rear" transition={transition} className="queueRear">
                  <ArrowUp size={14} /> Rear
                </motion.span>
              )}
            </motion.div>
          ))}
        </div>
        <div className="queueHistory" role="group" aria-label="Removed items">
          <strong>Removed</strong>
          {removed.length
            ? removed.map((value, i) => <span key={i}>{tile(value, i)}</span>)
            : 'None yet'}
        </div>
        <p>Front leaves first · New items join at the rear</p>
      </div>
    </LayoutGroup>
  )
}
