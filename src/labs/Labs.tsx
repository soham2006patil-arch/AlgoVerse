import { useLabChoice } from './useLabChoice'
import { Link, NavLink, Navigate, useParams } from 'react-router-dom'
import { ChartSpline, Lightbulb, ArrowLeftRight, MemoryStick, Bug } from 'lucide-react'
import { labs } from './catalog'
import { Complexity } from './Complexity'
import { Memory } from './Memory'
import { Race } from './Race'
import { Debug } from './Debug'
import { Workspace } from '../components/Workspace'
import { registry } from '../content/modules'
import { group, lessons } from '../engine/input'
import './labs.css'

const icons = [ChartSpline, Lightbulb, ArrowLeftRight, MemoryStick, Bug]
function Predict() {
  const [id, set] = useLabChoice(
    lessons.map((l) => l.slug),
    6,
  )
  return (
    <>
      <div className="labOptions">
        <label>
          Algorithm
          <select aria-label="Prediction algorithm" value={id} onChange={(e) => set(+e.target.value)}>
            {registry.map((m) => (
              <optgroup key={m.path} label={m.title}>
                {lessons
                  .filter((l) => group(l.id) === m.index)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        {id < 70 && (
          <Link className="accent" to={registry[group(id)].path + '/problem/' + lessons[id].slug}>
            Open lesson →
          </Link>
        )}
      </div>
      <Workspace id={id} key={id} practice />
    </>
  )
}

export function Labs() {
  const { slug } = useParams()
  const current = labs.find((l) => l.slug === slug)
  if (!current) return <Navigate replace to="/labs/complexity" />
  return (
    <main className="wrap labs">
      <div className="labNav" aria-label="Learning labs" role="navigation">
        {labs.map((l, i) => {
          const Icon = icons[i]
          return (
            <NavLink key={l.slug} to={'/labs/' + l.slug} title={l.name}>
              <Icon size={17} />
              {l.tab}
            </NavLink>
          )
        })}
      </div>
      <h2>{current.name}</h2>
      <p className="lead">{current.description}</p>
      {slug === 'complexity' ? (
        <Complexity />
      ) : slug === 'predict' ? (
        <Predict />
      ) : slug === 'brute-force' ? (
        <Race />
      ) : slug === 'memory' ? (
        <Memory />
      ) : (
        <Debug />
      )}
    </main>
  )
}
