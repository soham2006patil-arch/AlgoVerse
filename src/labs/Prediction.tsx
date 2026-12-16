import { useState } from 'react'
import { ArrowRight, Lightbulb } from 'lucide-react'
import { question } from './predict'
import type { Frame } from '../engine/trace'
import type { Playback } from '../engine/playback'
export function Prediction({ id, frames, p }: { id: number; frames: Frame[]; p: Playback }) {
  const [picked, choose] = useState<string>()
  const next = frames[p.index + 1]
  if (!next)
    return (
      <div className="challenge">
        <h4>End of this run</h4>
        <button className="btn" onClick={() => p.seek(0)}>
          Restart predictions
        </button>
      </div>
    )
  const q = question(id, frames[p.index], next)
  return (
    <div className="challenge">
      <h4>
        <Lightbulb size={17} /> {q.prompt}
      </h4>
      <div className="options">
        {q.choices.map((c) => (
          <button
            key={c}
            disabled={picked !== undefined}
            className={
              picked !== undefined && c === q.answer ? 'correct' : picked === c ? 'incorrect' : ''
            }
            onClick={() => choose(c)}
          >
            {c}
          </button>
        ))}
      </div>
      {picked !== undefined && (
        <div role="status">
          <b>
            {picked === q.answer
              ? 'Correct. '
              : picked
                ? 'The correct answer is ' + q.answer + '. '
                : 'Answer · ' + q.answer + '. '}
          </b>
          {q.explanation}
        </div>
      )}
      <div className="flex justify-between items-center gap-2">
        <button disabled={!p.index} onClick={() => p.seek(p.index - 1)}>
          Previous step
        </button>
        {picked === undefined ? (
          <button className="accent" onClick={() => choose('')}>
            Reveal answer
          </button>
        ) : (
          <button className="btn primary" onClick={() => p.seek(p.index + 1)}>
            Show next step <ArrowRight size={15} />
          </button>
        )}
      </div>
    </div>
  )
}
