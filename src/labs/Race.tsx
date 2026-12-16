import { useLabChoice } from './useLabChoice'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Inputs } from '../components/Workspace'
import { Controls } from '../components/Player'
import { format, lessons, group } from '../engine/input'
import { registry } from '../content/modules'
import { usePlayback } from '../engine/playback'
import { compareRun, matchups } from './compareRun'

function Run({ index }: { index: number }) {
  const config = matchups[index],
    { id, metric } = config,
    lesson = lessons[id]
  const [input, set] = useState(lesson.sample)
  const runs = useMemo(() => [compareRun(id, input, false), compareRun(id, input, true)], [id, input])
  const [slow, fast] = runs.map((r) => r.steps.length)
  const p = usePlayback(Math.max(slow, fast))
  return (
    <>
      <p className="lead">{lesson.goal}</p>
      <Inputs
        id={id}
        apply={(v) => {
          p.seek(0)
          set(v)
        }}
      />
      <section className="card">
        <Controls p={p} countTicks />
      </section>
      <div className="raceGrid">
        {runs.map(({ steps, result }, i) => {
          const count = Math.min(steps.length, p.index),
            step = steps[count - 1],
            finished = count === steps.length
          return (
            <article className="card raceCard" key={i}>
              <div className="labOptions">
                <span className={'badge tier' + (i ? 0 : 1)}>{i ? 'Optimized' : 'Brute force'}</span>
                <small>{finished ? 'Finished' : count ? 'Running trace' : 'Ready'}</small>
              </div>
              <h3>{i ? config.smart : config.simple}</h3>
              <p className="text-sm">
                Time O({i ? 'n' : config.time}){i === 1 && id === 2 ? ' expected' : ''} · Space O(
                {i ? config.space : '1'})
              </p>
              <div className="raceCells">
                {input[0].map((x, j) => (
                  <div key={j}>
                    <b className={step?.active.includes(j) ? 'inspected' : ''}>{x}</b>
                    <small>{j}</small>
                  </div>
                ))}
              </div>
              <div className="labOptions">
                <strong>
                  {count} {metric}
                </strong>
                <small>{steps.length} total</small>
              </div>
              <progress
                value={count}
                max={p.end || 1}
                aria-label={(i ? 'Optimized' : 'Brute force') + ' operations'}
              />
              <p>
                {step?.message ??
                  (finished ? 'No checks needed.' : 'Advance one tick to see the first operation.')}
              </p>
              {step && (
                <div className="raceVars">
                  {Object.entries(step.vars).map(([key, v]) => (
                    <code key={key}>
                      {key} = {v}
                    </code>
                  ))}
                  {step.aux && <code>{step.aux}</code>}
                </div>
              )}
              {finished && <p className="raceResult">Result · {format(id, result)}</p>}
            </article>
          )
        })}
      </div>
      <article className="card labInsight">
        <h3>
          {slow === fast
            ? 'Equal counts'
            : Math.abs(slow - fast) +
              ' fewer ' +
              metric +
              ' with ' +
              (fast < slow ? config.smart : config.simple)}
        </h3>
        <p>{config.insight}</p>
        <p>
          Counts cover {metric} only. Initialization, loop checks and bookkeeping are excluded. Playback
          speed does not measure runtime.
        </p>
        <Link className="accent" to={registry[group(id)].path + '/problem/' + lesson.slug}>
          Study the optimized approach →
        </Link>
      </article>
    </>
  )
}
export function Race() {
  const [index, set] = useLabChoice(matchups.map((m) => lessons[m.id].slug))
  return (
    <>
      <div className="labOptions">
        <label>
          Problem
          <select value={index} onChange={(e) => set(+e.target.value)}>
            {matchups.map((m, i) => (
              <option key={m.id} value={i}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Run index={index} key={index} />
    </>
  )
}
