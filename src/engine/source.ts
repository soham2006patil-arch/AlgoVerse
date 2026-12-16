import type { Input, Lesson } from './input'
export function sourceFor(p: Lesson, lang: string, [a, k, b]: Input) {
  const source = p.code[lang].source
  const py = lang === 'Python',
    js = lang === 'JavaScript',
    java = lang === 'Java'
  return source
    .split('\n')
    .map((line) => {
      const matched = line.match(
        /^(\s*(?:static )?(?:int(?:\[\])? |let |const )?([aknbm])(?:\[1024\])? = )(.+)$/,
      )
      if (!matched || (line.startsWith('    ') && !java) || line.startsWith('        ')) return line
      const [, prefix, key] = matched
      const v = key === 'a' ? a : key === 'b' ? b : key === 'n' ? a.length : key === 'm' ? b.length : k
      if (typeof v === 'number') return prefix + v + (py ? '' : ';')
      const items = v.join(', ')
      return (
        prefix +
        (py
          ? '[' + items + '] + [0] * ' + (1024 - v.length)
          : js
            ? '[' + items + '];'
            : java && !v.length
              ? 'new int[1024];'
              : '{' + (items || '0') + '};')
      )
    })
    .join('\n')
}
