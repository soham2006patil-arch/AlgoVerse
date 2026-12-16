import { ChevronDown, Play, Pause, RotateCcw, StepBack, StepForward } from 'lucide-react'
import type { Playback } from '../engine/playback'
import { motion } from 'framer-motion'
import type { Frame } from '../engine/trace'
export function Controls({
  p,
  small = false,
  countTicks = false,
}: {
  p: Playback
  small?: boolean
  countTicks?: boolean
}) {
  const { index, end, running, seek, toggle, speed, rate } = p
  return (
    <div className="player">
      {!small && (
        <div className="flex items-center gap-4 mb-3">
          <input
            aria-label="Timeline"
            className="grow min-w-0"
            type="range"
            min="0"
            max={end}
            value={index}
            onChange={(e) => seek(+e.target.value)}
          />
          <span className="counter">
            {countTicks ? index : index + 1} / {countTicks ? end : end + 1}
          </span>
        </div>
      )}
      <div className="flex justify-between items-center">
        <button title="Restart" aria-label="Restart" onClick={() => seek(0)}>
          <RotateCcw size={18} />
        </button>
        <div className="flex items-center gap-3">
          <button aria-label="Previous step" disabled={!index} onClick={() => seek(index - 1)}>
            <StepBack fill="currentColor" size={17} />
          </button>
          <button
            disabled={end === 0}
            aria-label={running ? 'Pause' : 'Play'}
            className="play"
            onClick={toggle}
          >
            {running ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
          </button>
          <button aria-label="Next step" disabled={index === end} onClick={() => seek(index + 1)}>
            <StepForward size={17} fill="currentColor" />
          </button>
        </div>
        <label className="relative">
          <select aria-label="Speed" value={speed} onChange={(e) => rate(+e.target.value)}>
            {[0.25, 0.5, 1, 1.5, 2, 4].map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
          <ChevronDown size={13} />
        </label>
      </div>
    </div>
  )
}
export function Bars({ frame: f, duration }: { frame: Frame; duration: number }) {
  const { values, active, done, mode, ids, vars } = f
  const min = Math.min(0, ...values),
    max = Math.max(...values)
  return (
    <div className="bars">
      {values.map((x, i) => (
        <motion.div className="barSlot" layout="position" transition={{ duration }} key={ids[i] ?? i}>
          <motion.div
            layout="position"
            className={
              'bar ' +
              (vars.pivot != null && i === vars.right
                ? 'cyan'
                : active.includes(i) && mode !== 'fixed'
                  ? 'amber'
                  : done.includes(i)
                    ? 'green'
                    : '')
            }
            style={{ height: 18 + (70 * (x - min)) / (max - min || 1) + '%' }}
          />
          <span>{x}</span>
        </motion.div>
      ))}
      {mode === 'start' && !values.length && 'Empty array'}
    </div>
  )
}
