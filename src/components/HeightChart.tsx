import { motion } from 'framer-motion'
import type { Frame } from '../engine/trace'

export function HeightChart({
  values,
  f,
  duration,
  water = false,
}: {
  values: number[]
  f: Frame
  duration: number
  water?: boolean
}) {
  const max = Math.max(...values, 1)
  const depths = f.extra.depths ?? []
  const { i, width, height, best } = f.vars
  const [left, right, h] = f.mode === 'pop' ? [i - width, i, height] : (f.extra.rectangle ?? [])
  return (
    <div className="heightChart">
      <div className="structureSummary">
        <strong>
          {water
            ? 'Trapped water'
            : f.mode === 'pop'
              ? width + ' × ' + height + ' = ' + width * height
              : 'Histogram'}
        </strong>
        <span>
          {water
            ? depths.reduce((a, b) => a + b, 0) + ' units'
            : 'Best area · ' + (best ?? f.result[0] ?? 0)}
        </span>
      </div>
      <div
        className="heightColumns"
        role="img"
        aria-label={water ? 'Water above each wall' : 'Histogram and rectangle'}
      >
        {values.map((v, j) => (
          <div key={j} className={i === j ? 'scanning' : ''}>
            <span>{v}</span>
            <motion.div
              className="waterLayer"
              initial={{ height: 0 }}
              animate={{ height: ((depths[j] ?? 0) * 100) / max + '%' }}
              transition={{ duration }}
            >
              {depths[j] > 0 && depths[j] / max > 0.18 && '+' + depths[j]}
            </motion.div>
            <div className="solidBar" style={{ height: (v * 100) / max + '%' }} />
            <small>{j}</small>
          </div>
        ))}
        {h > 0 && (
          <motion.div
            className="areaBox"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              left: (left * 100) / values.length + '%',
              width: ((right - left) * 100) / values.length + '%',
              height: (h * 100) / max + '%',
            }}
            transition={{ duration }}
          />
        )}
      </div>
      {water && <p>Wall heights in gray · Water in blue</p>}
    </div>
  )
}
