import { useLabChoice } from './useLabChoice'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb, RotateCcw, ArrowRight } from 'lucide-react'
import { bugs } from '../content/bugs'
import { registry } from '../content/modules'
function rotate(items: string[], by: number) {
  return items.slice(by % items.length).concat(items.slice(0, by % items.length))
}
function Challenge({ index, next }: { index: number; next: () => void }) {
  const task = bugs[index]
  const [line, setLine] = useState<number>()
  const [prediction, guess] = useState('')
  const [patch, repair] = useState('')
  const [hint, toggle] = useState(false)
  const [original, view] = useState(false)
  const solved = task.fix === patch
  const found = line === task.fault
  const visible = solved && !original ? task.corrected : task.lines
  function reset() {
    setLine(undefined)
    guess('')
    repair('')
    toggle(false)
    view(false)
  }
  function reveal() {
    setLine(task.fault)
    guess('Revealed')
    repair(task.fix)
    view(false)
  }
  return (
    <div className="debugLayout">
      <section className="card snippet">
        <div className="panelHead">
          <h4>Python · {solved && !original ? 'Corrected' : 'Buggy'} code</h4>
          {solved && (
            <button className="accent" onClick={() => view(!original)}>
              {original ? 'View correction' : 'View original'}
            </button>
          )}
        </div>
        <div className="snippetLines">
          {visible.map((s, i) => (
            <button
              key={i}
              className={i === line ? (solved && !original ? 'goodLine' : 'badLine') : ''}
              aria-label={'Line ' + (i + 1) + ' ' + s.trim()}
              aria-pressed={line === i}
              disabled={found}
              onClick={() => setLine(i)}
            >
              <span>{i + 1}</span>
              <code>{s}</code>
            </button>
          ))}
        </div>
        <div className="inspector">
          <h4>Test case</h4>
          <code>{task.call}</code>
          {prediction && (
            <p>
              Original output · <code>{task.actual}</code>
            </p>
          )}
          {solved && (
            <p className="raceResult">
              Corrected output · <code>{task.expected}</code>
            </p>
          )}
        </div>
      </section>
      <section className="card debugSteps">
        <div className="labOptions">
          <h3>{task.title}</h3>
          <button aria-label="Reset challenge" onClick={reset}>
            <RotateCcw size={16} />
          </button>
        </div>
        <p>{task.goal}</p>
        <h4>1. Select the faulty line</h4>
        <div role="status">
          {found
            ? 'Line ' + (line + 1) + ' contains the bug.'
            : line === undefined
              ? 'Choose a statement in the code.'
              : 'Check another line. This statement can stay as written.'}
        </div>
        {!found && (
          <>
            <button className="accent flex gap-2 items-center" onClick={() => toggle(!hint)}>
              <Lightbulb size={16} />
              {hint ? 'Hide hint' : 'Show hint'}
            </button>
            {hint && <p>{task.hint}</p>}
          </>
        )}
        {found && (
          <>
            <h4>2. What does the original code return?</h4>
            {prediction ? (
              <p>
                {prediction === 'Revealed'
                  ? 'Answer revealed.'
                  : prediction === task.actual
                    ? 'Correct prediction.'
                    : 'You chose ' + prediction + '.'}{' '}
                The original returns <code>{task.actual}</code>.
              </p>
            ) : (
              <div className="options">
                {rotate([task.expected, task.actual, task.third], index).map((c) => (
                  <button key={c} onClick={() => guess(c)}>
                    <code>{c}</code>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {prediction && (
          <>
            <h4>3. Replace line {task.fault + 1}</h4>
            {solved ? (
              <>
                <p className="success">
                  {prediction === 'Revealed' ? 'Solution' : 'Correct repair'} · {task.why}
                </p>
                <button className="btn primary" onClick={next}>
                  Next challenge <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <>
                <div className="options patches">
                  {rotate([task.fix, ...task.other], index + 1).map((c) => (
                    <button key={c} className={patch === c ? 'incorrect' : ''} onClick={() => repair(c)}>
                      <code>{c}</code>
                    </button>
                  ))}
                </div>
                {patch && <p role="status">Try another repair. {task.hint}</p>}
              </>
            )}
          </>
        )}
        <div className="labOptions">
          {!solved && (
            <button className="accent" onClick={reveal}>
              Reveal solution
            </button>
          )}
          <Link to={registry[index].path} className="accent">
            Review {registry[index].title} →
          </Link>
        </div>
      </section>
    </div>
  )
}
export function Debug() {
  const [index, set] = useLabChoice(registry.map((m) => m.path.split('/').pop()!))
  return (
    <>
      <div className="labOptions">
        <label>
          Challenge
          <select aria-label="Challenge" value={index} onChange={(e) => set(+e.target.value)}>
            {bugs.map((b, i) => (
              <option key={b.title} value={i}>
                {registry[i].title} · {b.title}
              </option>
            ))}
          </select>
        </label>
        <small>Python examples with preverified outputs</small>
      </div>
      <Challenge index={index} next={() => set((index + 1) % bugs.length)} key={index} />
    </>
  )
}
