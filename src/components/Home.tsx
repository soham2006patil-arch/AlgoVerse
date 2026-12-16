import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowLeftRight,
  ChartNoAxesColumn,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Definition } from './Definition'
import { registry, levels, dsa } from '../content/modules'
import { simulate } from '../engine/trace'
import { lessons } from '../engine/input'
import { usePlayback } from '../engine/playback'
import { Bars, Controls } from './Player'

function Preview({ id, change }: { id: number; change: (n: number) => void }) {
  const frames = useMemo(() => simulate(id, [[32, 56, 21, 72, 45, 84, 28, 63, 40, 92], 0, []]), [id])
  const p = usePlayback(frames.length - 1, id === 10 ? 19 : 1)
  const f = frames[p.index]
  return (
    <section className="preview card">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 relative">
          <ChartNoAxesColumn className="accent" size={21} strokeWidth={2.7} />
          <select aria-label="Preview algorithm" value={id} onChange={(e) => change(+e.target.value)}>
            {lessons.slice(10, 15).map((x) => (
              <option key={x.id} value={x.id}>
                {x.title.replace(' sort', ' Sort')}
              </option>
            ))}
          </select>
          <ChevronDown size={16} />
        </label>
        <Link
          className="counter"
          title="Open full visualization"
          to={'/modules/sorting/problem/' + lessons[id].slug}
        >
          Step {p.index + 1} of {frames.length}
        </Link>
      </div>
      <Bars frame={f} duration={Math.min(0.38, 0.6 / p.speed)} />
      <Controls p={p} small />
    </section>
  )
}
export function Home() {
  const [id, set] = useState(10)
  return (
    <>
      <div className="hero">
        <div className="wrap heroInside">
          <div className="copy">
            <h1>
              Master DSA,
              <br />
              <span className="accent">step by step.</span>
            </h1>
            <p>
              Learn data structures and algorithms through interactive visualizations, live code, and
              guided dry runs.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link className="btn primary" to="/modules/arrays">
                Start learning <ArrowRight size={17} />
              </Link>
              <Link className="btn" to="/compare">
                <ArrowLeftRight size={17} /> Compare algorithms
              </Link>
            </div>
          </div>
          <Preview id={id} change={set} key={id} />
        </div>
      </div>
      <Modules home />
    </>
  )
}
export function Artwork({ index: i }: { index: number }) {
  const palette = [
    '#2563eb',
    '#8151e7',
    '#0ca47a',
    '#f1872b',
    '#dd528c',
    '#159ebe',
    '#7c66ec',
    '#d88816',
    '#3085e9',
    '#0b9e80',
    '#9172de',
    '#3473dc',
    '#e06e44',
    '#4775cc',
  ]
  const tint = { fill: 'currentColor', fillOpacity: 0.13 }
  const box = (x: number, y: number, w = 16, h = 19, full = false) => (
    <rect
      key={x + '-' + y}
      x={x}
      y={y}
      width={w}
      height={h}
      rx="3.4"
      {...tint}
      fillOpacity={full ? 0.9 : 0.13}
    />
  )
  const dot = (x: number, y: number, full = false) => (
    <circle key={x + '-' + y} cx={x} cy={y} r="6.4" {...tint} fillOpacity={full ? 0.88 : 0.2} />
  )
  const cells = [0, 1, 2, 3].map((n) => box(n * 21 + 2, 13, 16, 20, n === 1))
  return (
    <svg
      className="art"
      style={{ color: palette[i] }}
      width="88"
      height="46"
      viewBox="0 0 88 46"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {i === 0 ? (
        cells
      ) : i === 1 ? (
        <>
          {[0, 1, 2, 3].map((n) => box(2 + n * 18, 13, 13, 17))}
          <circle cx="47" cy="21" r="14" fill="var(--card)" strokeWidth="2.8" />
          {box(41, 13, 12, 16, true)}
          <path d="M57 31L69 42" strokeWidth="4" />
        </>
      ) : i === 2 ? (
        [12, 23, 17, 36, 28, 42].map((h, n) => box(2 + n * 13, 44 - h, 8, h, n === 3 || n === 5))
      ) : i === 3 ? (
        <>
          {[0, 1, 2].map((n) => box(2 + n * 32, 13, 19, 19, n === 1))}
          <path d="M21 22h11m-4-4 4 4-4 4m25-4h11m-4-4 4 4-4 4" />
        </>
      ) : i === 4 ? (
        <>
          {[0, 1, 2].map((n) => box(6, 4 + n * 14, 43, 10, n === 0))}
          <path d="M68 5v22m-6-6 6 6 6-6" />
        </>
      ) : i === 5 ? (
        <>
          {[0, 1, 2].map((n) => box(17 + n * 18, 12, 13, 21, n === 2))}
          <path d="M1 22h12l-4-4m4 4-4 4m62-4h13l-4-4m4 4-4 4" />
        </>
      ) : i === 6 ? (
        <>{[0, 1, 2, 3].map((n) => box(3 + 12 * n, 3 + 9 * n, 33, 14, n === 3))}</>
      ) : i === 7 || i === 8 ? (
        <>
          {cells}
          {i === 7 ? (
            <path d="M10 2v8l-4-4m4 4 4-4m59 38v-8l4 4m-4-4-4 4" />
          ) : (
            <rect x="20" y="8" width="43" height="30" rx="5" />
          )}
        </>
      ) : i === 13 ? (
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) =>
          box(4 + (n % 4) * 17, 2 + Math.floor(n / 4) * 15, 13, 11, n % 5 === 0),
        )
      ) : (
        <>
          <path d="M10 37 24 20 40 7 62 21 77 37M24 20 38 37M62 21 38 37" />
          {i === 11 && <path d="M10 37H77M40 7 38 37" />}
          {dot(40, 7, true)}
          {dot(24, 20)}
          {dot(62, 21)}
          {dot(10, 37)}
          {dot(38, 37, i === 10)}
          {dot(77, 37)}
        </>
      )}
    </svg>
  )
}
export function Modules({ home = false }: { home?: boolean }) {
  const [level, set] = useState(-1)
  return (
    <section className="wrap catalog">
      <div className="flex items-center justify-between mb-6 gap-2">
        <h2>{home ? 'Learning modules' : 'All modules'}</h2>
        <label className="filter relative flex items-center gap-2">
          <SlidersHorizontal size={15} />
          <select value={level} aria-label="Filter by level" onChange={(e) => set(+e.target.value)}>
            <option value={-1}>All levels</option>
            {levels.map((l, i) => (
              <option key={l} value={i}>
                {l}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      {!home && <Definition topic={dsa} heading="What is DSA?" />}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {registry
          .filter((m) => level < 0 || m.level === level)
          .map((m) => (
            <Link key={m.path} className="card moduleCard" to={m.path}>
              <div className="flex items-start justify-between mb-5">
                <Artwork index={m.index} />
                <span className={'badge tier' + m.level}>{levels[m.level]}</span>
              </div>
              <h3>{m.title}</h3>
              <div className="flex items-center justify-between mt-2 muted">
                <span>
                  {m.concepts.length} concepts <b>·</b> 5 problems
                </span>
                <ArrowRight size={17} />
              </div>
            </Link>
          ))}
      </div>
    </section>
  )
}
