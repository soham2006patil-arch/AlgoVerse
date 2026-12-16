import { useState, useRef, useEffect } from 'react'
import { Copy, Check, ChevronDown } from 'lucide-react'
import { type Input, type Lesson } from '../engine/input'
import { sourceFor } from '../engine/source'
function tokens(line: string, lang: string) {
  const slashComments = lang !== 'Python' && lang !== 'Pseudocode'
  if (line.trimStart().startsWith(slashComments ? '//' : '#'))
    return <span className="comment">{line}</span>
  return line
    .split(
      /(#.*$|".*?"|'.*?'|\b(?:static|public|class|int|void|def|function|let|const|if|else|while|for|return|break|in|and|or|procedure)\b|\b\d+\b|\b\w+(?=\())/g,
    )
    .map((word, i) =>
      i % 2 ? (
        <span
          key={i}
          className={
            /^(#|\/\/)/.test(word)
              ? 'comment'
              : /^\d/.test(word)
                ? 'num'
                : /^["']/.test(word)
                  ? 'str'
                  : 'keyword'
          }
        >
          {word}
        </span>
      ) : (
        word
      ),
    )
}
export function Code({ p, input, step }: { p: Lesson; input: Input; step: string }) {
  const [lang, select] = useState('C++')
  const [copy, set] = useState('')
  const source = sourceFor(p, lang, input)
  const current = p.code[lang].map[step] ?? 1
  const ref = useRef<HTMLPreElement>(null)
  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTop = (current - 1) * 24 - el.clientHeight * 0.4
  }, [current, lang])
  return (
    <section className="card codePanel">
      <div className="panelHead">
        <label className="relative">
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => {
              select(e.target.value)
              set('')
            }}
          >
            {Object.keys(p.code).map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
        <button
          className="flex gap-2 items-center text-sm"
          aria-label="Copy code"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(source)
              set('Copied')
            } catch {
              set('Select text to copy')
            }
            setTimeout(() => set(''), 1800)
          }}
        >
          {copy ? <Check size={16} /> : <Copy size={16} />}
          {copy || 'Copy'}
        </button>
      </div>
      <pre ref={ref} tabIndex={0}>
        {source.split('\n').map((line, i) => (
          <div data-line={i + 1} className={current === i + 1 ? 'line activeLine' : 'line'} key={i}>
            <i>{i + 1}</i>
            {tokens(line, lang)}
          </div>
        ))}
      </pre>
      <div className="p-4 text-xs muted border-t">
        Reference simulation ·{' '}
        {lang === 'Pseudocode' ? 'Algorithm outline' : 'Copy to run in your own environment'}
      </div>
    </section>
  )
}
