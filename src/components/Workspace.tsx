import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Prediction } from '../labs/Prediction'
import { Lightbulb, Shuffle, RotateCcw, CodeXml, BookOpen, ChevronDown } from 'lucide-react'
import {
  lessons,
  parse,
  randomInput,
  graph,
  group,
  fields,
  draft,
  constraints,
  format,
  type Input,
  type Draft,
} from '../engine/input'
import { simulate, type Frame } from '../engine/trace'
import { usePlayback, type Playback } from '../engine/playback'
import { Code } from './Code'
import { Diagram } from './Diagram'
import { checks } from '../content/checks'
import { Controls } from './Player'
function MatrixEditor({ form, set, id }: { form: Draft; set: (form: Draft) => void; id: number }) {
  const k = Number(form[1])
  if (!Number.isInteger(k) || k < 1 || k > 6) return null
  const cells = form[0].trim().split(/\s*,\s*|\s+/)
  function edit(i: number, value: string) {
    const next = Array.from({ length: k * k }, (_, j) => cells[j] || '0')
    next[i] = value
    if (id === 59) next[(i % k) * k + Math.floor(i / k)] = value
    set([next.join(','), form[1], form[2]])
  }
  return (
    <details className="matrixEdit">
      <summary>Edit edge weights</summary>
      <p>
        Rows are starting vertices. Columns are destinations. Zero removes an edge.
        {id === 59 ? ' Edits are mirrored for this undirected graph.' : ''}
      </p>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(' + (k + 1) + ',1fr)' }}>
        {Array.from({ length: (k + 1) ** 2 }, (_, t) => {
          const row = Math.floor(t / (k + 1)) - 1,
            col = (t % (k + 1)) - 1,
            index = row * k + col
          return row < 0 || col < 0 ? (
            <b key={t}>{t === 0 ? '→' : Math.max(row, col)}</b>
          ) : (
            <input
              key={t}
              aria-label={'Edge ' + row + ' to ' + col}
              disabled={row === col}
              value={cells[index] ?? '0'}
              inputMode="numeric"
              onFocus={(e) => e.target.select()}
              onChange={(e) => {
                if (/^\d{0,2}$/.test(e.target.value)) edit(index, e.target.value)
              }}
            />
          )
        })}
      </div>
    </details>
  )
}
const traversalOrders = ['Preorder', 'Inorder', 'Postorder', 'Level order']
const traversalRules = [
  'Root → Left → Right',
  'Left → Root → Right',
  'Left → Right → Root',
  'Top to bottom, left to right',
]

export function Inputs({
  id,
  apply,
  initial = lessons[id].sample,
}: {
  id: number
  apply: (input: Input) => void
  initial?: Input
}) {
  const [form, set] = useState(() => draft(id, initial)),
    [error, fail] = useState('')
  const labels = fields(id)
  function preset(values: Draft) {
    run(id === 45 ? [values[0], form[1], values[2]] : values)
  }
  function run(values: Draft) {
    set(values)
    try {
      const input = parse(id, values)
      apply(input)
      fail('')
    } catch (e) {
      fail((e as Error).message)
    }
  }
  return (
    <form
      className="inputForm"
      onSubmit={(e) => {
        e.preventDefault()
        run(form)
      }}
    >
      <div className="flex gap-2 items-end flex-wrap">
        {labels.map((label, i) =>
          id === 45 && i === 1 ? (
            <label key={i}>
              {label}
              <select
                aria-label={label}
                value={form[1]}
                onChange={(e) => run([form[0], e.target.value, form[2]])}
              >
                {traversalOrders.map((order, value) => (
                  <option key={order} value={value}>
                    {order}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            label && (
              <label key={i} className={i === 1 ? 'param' : 'grow'}>
                {label}
                <input
                  aria-label={label}
                  value={form[i]}
                  maxLength={200}
                  onChange={(e) => {
                    const next: Draft = [...form]
                    next[i] = e.target.value
                    if (i === 1 && graph(id) && /^[1-6]$/.test(next[i])) {
                      const size = Number(next[i]),
                        previous = Number(form[1])
                      const matrix = form[0].trim().split(/[, ]+/)
                      next[0] = Array.from({ length: size * size }, (_, pos) => {
                        const row = Math.floor(pos / size),
                          col = pos % size
                        return row < previous && col < previous && row !== col
                          ? matrix[row * previous + col] || 0
                          : 0
                      }).join(', ')
                    }
                    set(next)
                  }}
                />
              </label>
            )
          ),
        )}
        <button className="btn primary">Apply</button>
        <button
          type="button"
          title="Random input"
          aria-label="Random input"
          className="btn icon"
          onClick={() => preset(draft(id, randomInput(id)))}
        >
          <Shuffle size={16} />
        </button>
        <button
          type="button"
          title="Reset example"
          aria-label="Reset example"
          className="btn icon"
          onClick={() => preset(draft(id, lessons[id].sample))}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-between text-xs muted mt-2 gap-2 leading-5">
        <span>{constraints(id)}</span>
        <button type="button" className="accent" onClick={() => preset(checks[id].draft)}>
          Try edge case
        </button>
      </div>
      {graph(id) && <MatrixEditor {...{ id, form, set }} />}
      {error && <div role="alert">{error}</div>}
    </form>
  )
}
function Inspector({ id, f }: { id: number; f: Frame }) {
  return (
    <div className="inspector">
      <h4>
        Step {f.id + 1} <span className="accent">{f.mode}</span>
      </h4>
      <p aria-live="polite">{f.message}</p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(f.vars).map(([key, v]) => (
          <code key={key}>
            {key} = {v}
          </code>
        ))}
      </div>
      {(f.result.length > 0 || f.mode === 'finish') && (
        <div className="result">
          <strong>Output</strong> {format(id, f.result)}
        </div>
      )}
    </div>
  )
}
function Visual({
  id,
  input,
  f,
  p,
  independent = false,
  prediction,
}: {
  id: number
  input: Input
  f: Frame
  p: Playback
  independent?: boolean
  prediction?: Frame[]
}) {
  const data = lessons[id]
  const specialized = [3, 4].includes(group(id)) || [4, 25, 27, 76].includes(id)
  return (
    <section className="card visual">
      <div className="panelHead">
        <h4>{id === 45 ? traversalOrders[input[1]] + ' · ' + traversalRules[input[1]] : data.title}</h4>
        <span className="counter">
          {f.id + 1}
          {!independent ? ' / ' + (p.end + 1) : ''}
        </span>
      </div>
      <Diagram
        key={JSON.stringify(input)}
        id={id}
        input={input}
        f={f}
        duration={specialized ? Math.min(0.62, 0.8 / p.speed) : Math.min(0.34, 0.66 / p.speed)}
      />
      {!specialized && (
        <div className="legend">
          {[
            ['', 'Value'],
            ['amber', 'Active'],
            ['green', 'Done'],
            ['purple', 'Pointer'],
            ...([6, 7, 8, 32].includes(id)
              ? [['gray', 'Excluded']]
              : id === 14
                ? [['cyan', 'Pivot']]
                : id === 64
                  ? [['red', 'Conflict']]
                  : []),
          ].map(([c, label]) => (
            <span key={c}>
              <i className={c} />
              {label}
            </span>
          ))}
        </div>
      )}
      {!independent && !prediction && <Controls p={p} />}
      {prediction && (
        <Prediction key={p.index + JSON.stringify(input)} id={id} frames={prediction} p={p} />
      )}
      <Inspector id={id} f={f} />
      <div className="stats">
        <span>
          {f.id} {f.id === 1 ? 'step' : 'steps'}
        </span>
        <span>
          {f.comparisons} {f.comparisons === 1 ? 'comparison' : 'comparisons'}
        </span>
        <span>
          {f.swaps} {f.swaps === 1 ? 'swap' : 'swaps'}
        </span>
      </div>
    </section>
  )
}
function Example({ id, input }: { id: number; input: Input }) {
  const labels = fields(id)
  return (
    <code>
      {draft(id, input).map(
        (v, i) =>
          labels[i] && (
            <span key={i}>
              {labels[i]} = {id === 45 && i === 1 ? traversalOrders[Number(v)] : v || '∅'}{' '}
            </span>
          ),
      )}
    </code>
  )
}
function Notes({ id, frames, input }: { id: number; frames: Frame[]; input: Input }) {
  const p = lessons[id]
  const check = checks[id]
  const steps = frames.slice(1, -1).filter((x, i, l) => l.findIndex((y) => y.key === x.key) === i)
  return (
    <article className="card notes">
      <h3>
        <BookOpen size={19} /> Solution walkthrough
      </h3>
      <div className="grid md:grid-cols-2 gap-7 mt-4">
        <div>
          <h4>Approach</h4>
          <p>
            {p.idea} {p.alternative}
          </p>
          <h4>Key steps on this input</h4>
          <ol>
            {steps.map((f) => (
              <li key={f.key}>{f.message}</li>
            ))}
            <li>Return {format(id, frames.at(-1)!.result)}.</li>
          </ol>
          <h4>Watch out</h4>
          <p>{p.mistake}</p>
          <h4>In practice</h4>
          <p>{check.use}</p>
        </div>
        <div>
          <h4>Example test</h4>
          <Example id={id} input={p.sample} />
          <p>Expected output · {format(id, p.expected)}</p>
          {[9, 34, 35, 41, 44, 54, 60, 62].includes(id) && (
            <p className="text-xs">
              Program output before formatting · {p.expected.join(', ') || 'empty'}
            </p>
          )}
          <h4>Edge case</h4>
          <Example id={id} input={parse(id, check.draft)} />
          <p>Expected output · {format(id, check.expected)}</p>
          <p>{check.edge}</p>
          <h4>Current input</h4>
          <Example id={id} input={input} />
          <p>Output · {format(id, frames.at(-1)!.result)}</p>
          <h4>Complexity</h4>
          <p>
            Time O({p.time}) · Auxiliary space O({p.space})
          </p>
          <p>
            n and m count input entries. Costs exclude the output and simulation history. Fixed program
            buffers reserve room for the supported inputs.
          </p>
        </div>
      </div>
    </article>
  )
}
export function Workspace({
  id,
  compact = false,
  related = false,
  levelOrder = false,
  practice = false,
}: {
  id: number
  compact?: boolean
  related?: boolean
  levelOrder?: boolean
  practice?: boolean
}) {
  const p = lessons[id]
  const [input, set] = useState<Input>(() => (levelOrder ? [p.sample[0], 3, p.sample[2]] : p.sample))
  const [predict, practiceMode] = useState(practice)
  const [code, toggle] = useState(!compact)
  const frames = useMemo(() => simulate(id, input), [id, input])
  const play = usePlayback(frames.length - 1)
  const f = frames[play.index] ?? frames[0]
  return (
    <div>
      {related && <h3>Related lab · {p.title}</h3>}
      <p className="lead">{p.goal}</p>
      <div className="workspaceTop">
        <span>
          Time{' '}
          <Link className="accent" title="Explore complexity" to="/labs/complexity">
            <b>O({p.time})</b>
          </Link>
        </span>
        <span>
          Space <b>O({p.space})</b>
        </span>
        <button
          aria-pressed={predict}
          onClick={() => {
            play.seek(play.index)
            practiceMode(!predict)
          }}
        >
          <Lightbulb size={16} />
          {predict ? 'Exit prediction' : 'Predict the next step'}
        </button>
        <button onClick={() => toggle(!code)}>
          <CodeXml size={16} />
          {code ? 'Hide' : 'Show'} code
        </button>
      </div>
      <Inputs
        initial={input}
        id={id}
        apply={(v) => {
          simulate(id, v)
          play.seek(0)
          set(v)
        }}
      />
      <div className={'work ' + (code ? 'split' : '')}>
        <Visual {...{ id, f, input }} p={play} prediction={predict ? frames : undefined} />
        {code && <Code p={p} input={input} step={f.key} />}
      </div>
      {!compact && !predict && <Notes {...{ id, frames, input }} />}
    </div>
  )
}
const pairs = [
  [
    'Linear vs binary search',
    [5, 6],
    'Compare on sorted input. Linear search also works without sorting. Binary search halves the remaining interval.',
  ],
  [
    'Bubble vs selection sort',
    [10, 11],
    'Bubble sort can stop early on ordered data. Selection sort usually performs fewer writes.',
  ],
  [
    'Merge vs quick sort',
    [13, 14],
    'Merge sort guarantees O(n log n) time. Quick sort avoids a merge buffer but its last-element pivot can produce deep recursion.',
  ],
  [
    'Three elementary sorts',
    [10, 11, 12],
    'Insertion sort is useful when only a few items are out of order. Compare its exchanges with bubble and selection sort.',
  ],
  [
    'Iterative vs recursive search',
    [6, 32],
    'The decisions are the same. Recursive calls keep earlier intervals on the stack.',
  ],
  [
    'Memoization vs tabulation',
    [70, 65],
    'Memoization requests missing states recursively. Tabulation fills them in order without pending calls.',
  ],
  [
    'BFS vs DFS',
    [55, 56],
    'BFS finds minimum edge counts on unweighted graphs. DFS follows a branch before returning. Both visit only the component reachable from 0.',
  ],
] as const
function Comparison({ index }: { index: number }) {
  const [, ids, hint] = pairs[index]
  const base = ids[0] === 5 ? 6 : ids[0]
  const [input, set] = useState(lessons[base].sample)
  const traces = useMemo(() => ids.map((id) => simulate(id, input)), [ids, input])
  const p = usePlayback(Math.max(...traces.map((t) => t.length)) - 1)
  return (
    <>
      <p className="lead">{hint}</p>
      <Inputs
        id={base}
        apply={(v) => {
          p.seek(0)
          set(v)
        }}
      />
      <div className="card mb-5">
        <Controls p={p} />
      </div>
      <div className={'grid gap-5 ' + (ids.length === 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2')}>
        {ids.map((id, i) => {
          const f = traces[i][Math.min(p.index, traces[i].length - 1)],
            item = lessons[id]
          return (
            <div className="min-w-0" key={id}>
              <Visual {...{ id, input, f, p }} independent />
              <div className="workspaceTop">
                Time O({item.time}) · Space O({item.space})
              </div>
              <p>{item.idea}</p>
            </div>
          )
        })}
      </div>
      <p className="mt-6 text-sm">
        One tick advances one recorded step per algorithm. Finished traces stay at their result.
        Comparisons count marked key tests. Playback speed does not measure runtime.
      </p>
    </>
  )
}
export function Compare() {
  const [index, set] = useState(0)
  return (
    <main className="wrap compare">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2>Compare algorithms</h2>
        <Link className="accent text-sm" to="/labs/brute-force">
          Brute force vs optimized →
        </Link>
        <label className="relative filter">
          <select aria-label="Comparison" value={index} onChange={(e) => set(+e.target.value)}>
            {pairs.map(([name], i) => (
              <option value={i} key={name}>
                {name}
              </option>
            ))}
          </select>
          <ChevronDown size={16} />
        </label>
      </div>
      <Comparison index={index} key={index} />
    </main>
  )
}
