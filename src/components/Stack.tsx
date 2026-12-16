import { useId, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUp, Eye } from 'lucide-react'
import type { Frame } from '../engine/trace'
import type { Input } from '../engine/input'
import { HeightChart } from './HeightChart'

type Props = { id: number; input: Input; f: Frame; duration: number }
const itemId = (index: number) => 'arrival-' + index
const show = (id: number, value: number) => (id === 21 ? String.fromCharCode(value) : value)

function Well({
  values,
  ids,
  duration,
  id,
  capacity,
  label,
  peek,
  minima,
}: {
  values: number[]
  ids: number[]
  duration: number
  id: number
  capacity?: number
  label: string
  peek?: boolean
  minima?: number[]
}) {
  const reduce = useReducedMotion()
  const shared = [20, 22, 27].includes(id)
  const slots = capacity ?? Math.max(3, values.length)
  const dy = reduce || shared ? 0 : -44
  const items = values.map((value, i) => {
    const top = i === values.length - 1
    return (
      <motion.div
        key={ids[i]}
        className={'stackBlock' + (top ? ' isTop' : '') + (top && peek ? ' peeking' : '')}
        layoutId={shared ? itemId(ids[i]) : undefined}
        initial={shared ? false : { y: dy, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={shared ? undefined : { y: dy, opacity: 0 }}
        transition={{ duration, ease: 'easeInOut' }}
      >
        <b>{show(id, value)}</b>
        {minima && <span>min {minima[i]}</span>}
      </motion.div>
    )
  })
  return (
    <div className="stackColumn">
      <strong>{label}</strong>
      <div className="stackWell" role="group" aria-label={label} style={{ minHeight: slots * 36 + 12 }}>
        {capacity !== undefined &&
          Array.from({ length: capacity }, (_, i) => (
            <div className="stackGuide" key={i} style={{ bottom: 7 + i * 36 }}>
              <span>#{i}</span>
            </div>
          ))}
        {!values.length && <span className="emptyWell">Empty</span>}
        {!!values.length && (
          <motion.span
            className="stackTop"
            initial={false}
            animate={{ bottom: 14 + (values.length - 1) * 36 }}
            transition={{ duration: reduce ? 0 : duration }}
          >
            Top <ArrowRight size={12} />
          </motion.span>
        )}
        {shared ? (
          items
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {items}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

function StackDetails({
  id,
  f,
  input: [commands],
  duration,
  peeking,
  toggle,
}: Props & { peeking: boolean; toggle: () => void }) {
  const top = f.values.at(-1)
  if (id === 21)
    return (
      <div className="stackNotes">
        <strong>Expected next</strong>
        <b>{top === undefined ? '—' : show(id, top)}</b>
        <span>
          {f.mode === 'finish'
            ? f.result[0]
              ? 'All pairs match'
              : 'Unbalanced brackets'
            : f.mode === 'error'
              ? 'Unexpected ' + show(id, commands[f.vars.i])
              : f.mode === 'pop'
                ? 'Matched ' + show(id, commands[f.vars.i])
                : 'Openers push the required closer.'}
        </span>
      </div>
    )
  if (id === 23)
    return (
      <div className="stackNotes">
        <strong>Scan right to left</strong>
        <span>Drop smaller or equal values. The top survivor is the next greater value.</span>
      </div>
    )
  if (id === 24) return null
  return (
    <div className="stackNotes">
      <button type="button" className="btn" aria-pressed={peeking} onClick={toggle}>
        <Eye size={15} /> Peek
      </button>
      {peeking && (
        <span role="status">
          {top === undefined ? 'Empty stack' : 'Top = ' + top + ' · Size unchanged'}
        </span>
      )}
      {id === 22 && <strong>Minimum · {f.extra.minima?.at(-1) ?? '—'}</strong>}
      <strong>Popped</strong>
      <div className="stackOutput">
        {f.extra.popped?.length
          ? f.extra.popped.map((index) => (
              <motion.span key={index} layoutId={itemId(index)} transition={{ duration }}>
                {commands[index]}
              </motion.span>
            ))
          : 'None yet'}
      </div>
    </div>
  )
}

function heading(id: number, f: Frame, commands: number[]) {
  const { i } = f.vars
  if (f.mode === 'start') return id === 27 ? 'Queue using two stacks' : 'Last in, first out'
  if (f.mode === 'finish') return 'Complete'
  if (id === 27)
    return f.mode === 'transfer'
      ? 'Transfer ' + f.values.at(-1)
      : f.mode === 'push'
        ? 'Push ' + commands[i]
        : f.result.at(-1) === -1
          ? 'Empty queue'
          : 'Dequeue ' + f.result.at(-1)
  if (id === 20 || id === 22) {
    if (f.mode === 'error')
      return commands[i] ? 'Overflow · rejected ' + commands[i] : 'Underflow · empty stack'
    if (commands[i]) return 'Push ' + commands[i]
    if (id === 22 && f.mode === 'empty') return 'Empty stack'
    return 'Pop ' + commands[f.extra.popped.at(-1)!]
  }
  if (id === 21) return f.mode === 'error' ? 'Mismatch' : 'Read ' + show(id, commands[i])
  if (id === 24) return f.mode === 'pop' ? 'Pop bar' : 'Push index ' + i
  return f.mode === 'pop' ? 'Discard candidate' : 'Push ' + commands[i]
}

export function Stack(props: Props) {
  const {
    id,
    input: [commands, capacity],
    f,
    duration,
  } = props
  const [peekAt, setPeek] = useState<Frame>()
  const peeking = peekAt === f
  const group = useId()
  const two = id === 27
  const operations = [20, 22, 27].includes(id)
  const active = f.mode === 'finish' ? commands.length : (f.vars.i ?? -1)
  const count = two
    ? (f.extra.incoming?.length ?? 0) + (f.extra.outgoing?.length ?? 0)
    : f.values.length
  return (
    <LayoutGroup id={group}>
      <div className="structureView">
        <div className="structureSummary">
          <strong className={f.mode === 'error' ? 'structureError' : ''}>
            {heading(id, f, commands)}
          </strong>
          <span>
            Size · {count}
            {id === 20 && ' / ' + capacity}
          </span>
        </div>
        {id === 24 ? (
          <HeightChart values={commands} f={f} duration={duration} />
        ) : (
          <div
            className="stackCommands"
            role="group"
            aria-label={operations ? 'Operations' : 'Input sequence'}
          >
            {commands.map((value, i) => {
              const future =
                id === 23 ? f.mode === 'start' || (i < active && f.mode !== 'finish') : i > active
              return (
                <span
                  key={i}
                  aria-current={active === i ? 'step' : undefined}
                  className={future ? '' : 'processed'}
                >
                  {operations && (value ? <ArrowDown size={13} /> : <ArrowUp size={13} />)}
                  {operations && value && future ? (
                    <motion.span layoutId={itemId(i)} transition={{ duration }}>
                      {value}
                    </motion.span>
                  ) : operations && !value ? (
                    two ? (
                      'Out'
                    ) : (
                      'Pop'
                    )
                  ) : (
                    show(id, value)
                  )}
                </span>
              )
            })}
          </div>
        )}
        <div className="stackStage">
          {two ? (
            <>
              <Well
                id={id}
                duration={duration}
                label="Incoming"
                values={f.extra.incoming ?? []}
                ids={f.extra.inIds ?? []}
              />
              <ArrowRight size={18} className="accent" />
              <Well
                id={id}
                duration={duration}
                label="Outgoing"
                values={f.extra.outgoing ?? []}
                ids={f.extra.outIds ?? []}
              />
            </>
          ) : (
            <>
              <Well
                id={id}
                duration={duration}
                label={id === 21 ? 'Closers' : id === 24 ? 'Indices' : 'Stack'}
                values={f.values}
                ids={f.ids}
                capacity={id === 20 ? capacity : undefined}
                peek={peeking}
                minima={f.extra.minima}
              />
              <StackDetails
                {...props}
                peeking={peeking}
                toggle={() => setPeek(peeking ? undefined : f)}
              />
            </>
          )}
        </div>
        {two ? (
          <p>Transfer only when outgoing is empty · Dequeue from its top</p>
        ) : (
          operations && <p>Push adds to the top · Pop removes from the top</p>
        )}
      </div>
    </LayoutGroup>
  )
}
