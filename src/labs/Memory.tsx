import { useLabChoice } from './useLabChoice'
import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Inputs } from '../components/Workspace'
import { Controls } from '../components/Player'
import { usePlayback } from '../engine/playback'
import { lessons } from '../engine/input'
import { scenarios, hex, frameAddress, memoryTrace } from './memoryTrace'
function Machine({ scenario }: { scenario: (typeof scenarios)[number] }) {
  const { id } = scenario
  const [input, set] = useState(lessons[id].sample)
  const [selected, select] = useState<number>()
  const frames = useMemo(() => memoryTrace(id, input), [id, input])
  const p = usePlayback(frames.length - 1)
  const f = frames[p.index]
  const chosen = f.blocks.find((b) => b.address === selected)
  function inspect(address: number) {
    p.seek(p.index)
    select(address)
  }
  return (
    <>
      <p className="lead">{scenario.guide}</p>
      <Inputs
        id={id}
        apply={(v) => {
          select(undefined)
          p.seek(0)
          set(v)
        }}
      />
      <section className="card machine">
        <div className="memoryColumns">
          <article>
            <div className="labOptions">
              <h3>Call stack</h3>
              <code>{f.stackBytes} B</code>
            </div>
            <div className="frameList">
              {f.calls.map((name, i) => (
                <motion.div
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key={i + name}
                >
                  <div className="labOptions">
                    <code>{name}</code>
                    <small>{frameAddress(i)}</small>
                  </div>
                  {i === f.calls.length - 1 &&
                    f.locals.map((l) => (
                      <div key={l.name} className="local">
                        <span>{l.name}</span>
                        {l.pointer !== undefined ? (
                          <button onClick={() => inspect(l.pointer!)}>→ {l.value}</button>
                        ) : (
                          <code>{l.value}</code>
                        )}
                      </div>
                    ))}
                </motion.div>
              ))}
            </div>
          </article>
          <article>
            <div className="labOptions">
              <h3>Heap allocations</h3>
              <code>{f.heapBytes} B</code>
            </div>
            {f.blocks.length ? (
              <>
                <div className={'allocations ' + (id === 17 ? 'linked' : '')}>
                  {f.blocks.map((b, i) => (
                    <motion.button
                      layout="position"
                      key={b.address}
                      onClick={() => inspect(b.address)}
                      aria-pressed={b === chosen}
                      className={b.active ? 'inspectActive' : ''}
                    >
                      <small>{id === 17 ? 'Node ' + i : 'a[' + i + ']'}</small>
                      <b>{b.value}</b>
                      {b.next !== undefined && <code>→ {b.next === null ? 'null' : hex(b.next)}</code>}
                      <code>{hex(b.address)}</code>
                    </motion.button>
                  ))}
                </div>
                {chosen ? (
                  <div className="memoryDetail">
                    <strong>
                      {hex(chosen.address)} holds {chosen.value}.
                    </strong>
                    {id === 1 ? (
                      <p>
                        {hex(0x1000)} + 4 × {f.blocks.indexOf(chosen)} = {hex(chosen.address)}
                      </p>
                    ) : chosen.next != null ? (
                      <button className="accent" onClick={() => inspect(chosen.next!)}>
                        Follow next → {hex(chosen.next)}
                      </button>
                    ) : (
                      <p>The next pointer is null.</p>
                    )}
                  </div>
                ) : (
                  <p className="labNote">
                    Select an address to inspect it. Selecting a block pauses playback.
                  </p>
                )}
              </>
            ) : (
              <p className="memoryEmpty">
                {id === 30 ? 'These calls use only stack frames in this model.' : 'No live heap blocks.'}
              </p>
            )}
          </article>
        </div>
        <div className="inspector" aria-live="polite">
          <h4>
            Step {p.index + 1} · {f.action}
          </h4>
          <p>{f.explanation}</p>
          {f.output && <code>Output [{f.output.join(', ')}]</code>}
        </div>
        <Controls p={p} />
      </section>
      <p className="labNote">
        The model assumes 4-byte integers, 4-byte pointers and 16 bytes per call frame. It excludes
        allocator overhead and the output display. Actual layouts depend on the language, runtime and
        machine.
      </p>
    </>
  )
}
export function Memory() {
  const [index, set] = useLabChoice(scenarios.map((s) => lessons[s.id].slug))
  return (
    <>
      <div className="segments">
        {scenarios.map((s, i) => (
          <button key={s.id} aria-pressed={index === i} onClick={() => set(i)}>
            {s.name}
          </button>
        ))}
      </div>
      <Machine key={index} scenario={scenarios[index]} />
    </>
  )
}
