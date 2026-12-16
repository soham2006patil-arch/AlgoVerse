import { useState } from 'react'
import { curves, concise } from './growth'
export function Complexity() {
  const [n, set] = useState(16),
    [log, scale] = useState(true)
  const [enabled, show] = useState([0, 1, 2, 3, 4, 5, 6])
  const active = curves.filter((_, i) => enabled.includes(i))
  const transform = (v: number) => (log ? Math.log2(v + 1) : v)
  const peak = Math.max(...active.map((c) => transform(c.fn(n))))
  const max = Math.max(4, 4 * Math.ceil(peak / 4))
  const x = (i: number) => 108 + (552 * (i - 1)) / (n - 1)
  const y = (v: number) => 294 - (269 * transform(v)) / max
  const ticks = Array.from(
    new Set(Array.from({ length: 5 }, (_, i) => Math.round(1 + (i * (n - 1)) / 4))),
  )
  return (
    <>
      <div className="growthLayout">
        <section className="card chartCard">
          <div className="labOptions">
            <label>
              Input size <strong>n = {n}</strong>
            </label>
            <div className="segments">
              {['Linear', 'Log scale'].map((s, i) => (
                <button key={s} aria-pressed={log === !!i} onClick={() => scale(!!i)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <input
            type="range"
            aria-label="Input size"
            min={2}
            max={64}
            value={n}
            onChange={(e) => set(+e.target.value)}
          />
          <div className="ticks">
            <span>2</span>
            <span>64</span>
          </div>
          <div className="chartLabel">Growth units {log ? '· log₂(1 + value)' : ''}</div>
          <svg viewBox="0 0 700 347" role="img" aria-label={'Growth comparison up to input size ' + n}>
            {[0, 1, 2, 3, 4].map((i) => {
              const v = (max * i) / 4,
                py = 294 - (269 * i) / 4
              return (
                <g key={i}>
                  <line x1="108" x2="660" y1={py} y2={py} stroke="var(--line)" strokeWidth="1.8" />
                  <text x="96" y={py + 5} textAnchor="end">
                    {concise(log ? 2 ** v - 1 : v)}
                  </text>
                </g>
              )
            })}
            {ticks.map((i) => (
              <text key={i} x={x(i)} y="326" textAnchor="middle">
                {i}
              </text>
            ))}
            {active.map((c) => (
              <g key={c.label}>
                <path
                  stroke={c.color}
                  strokeWidth="3.4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={Array.from(
                    { length: n },
                    (_, j) => (j ? 'L' : 'M') + x(j + 1) + ' ' + y(c.fn(j + 1)),
                  ).join(' ')}
                />
                <circle cx={660} cy={y(c.fn(n))} r={5} fill={c.color}>
                  <title>
                    {c.label} · {concise(c.fn(n))}
                  </title>
                </circle>
              </g>
            ))}
          </svg>
          <div className="chartLabel text-center">Input size (n)</div>
          <p className="labNote">
            Big O describes an upper bound on growth. The curves plot sample functions with constants set
            to one. The values are illustrative units, not measured times. Logarithms use base 2.
          </p>
        </section>
        <section className="card curveList">
          <div className="labOptions">
            <h3>Growth at n = {n}</h3>
            <button
              className="accent"
              onClick={() => {
                show([0, 1, 2, 3, 4, 5, 6])
                set(16)
                scale(true)
              }}
            >
              Reset
            </button>
          </div>
          {curves.map((c, i) => (
            <label key={c.label}>
              <input
                aria-label={c.name}
                type="checkbox"
                checked={enabled.includes(i)}
                disabled={enabled.length === 1 && enabled[0] === i}
                style={{ accentColor: c.color }}
                onChange={(e) =>
                  show(e.target.checked ? [...enabled, i] : enabled.filter((j) => j !== i))
                }
              />
              <span>
                <b>{c.label}</b>
                <small>{c.example}</small>
              </span>
              <code>{enabled.includes(i) ? concise(c.fn(n)) : '—'}</code>
            </label>
          ))}
        </section>
      </div>
      <section className="card doubling">
        <h3>What if the input doubles?</h3>
        <p>
          From {n} to {2 * n} items, linear work doubles and quadratic work quadruples. Binary search
          needs just one more halving.
        </p>
        <div>
          {active.map((c) => (
            <span key={c.label}>
              <b style={{ borderColor: c.color }}>{c.label}</b>
              <code>
                {concise(c.fn(n))} → {concise(c.fn(n * 2))}
              </code>
            </span>
          ))}
        </div>
      </section>
    </>
  )
}
