import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
const dest = 'src/generated'
mkdirSync(dest, { recursive: true })
const lessons = [],
  runners = []
const names = ['C++', 'Python', 'Java', 'JavaScript', 'C', 'Pseudocode']
const capacity = 1024
// Each level of indentation opens a block. Trace annotations point to the preceding statement.
function compile(p, lang) {
  const cpp = lang === 'C++',
    pseudo = lang === 'Pseudocode',
    py = lang === 'Python',
    j = lang === 'Java',
    c = lang === 'C',
    run = lang === 'trace',
    js = lang === 'JavaScript' || run
  const flat = py || pseudo,
    stat = j ? 'static ' : '',
    int = js ? 'let ' : 'int ',
    indent = j ? 1 : 0
  const lines = [],
    map = {},
    prefix = py || pseudo ? '# ' : '// '
  function add(s, d = 0) {
    lines.push('    '.repeat(d) + s)
  }
  const end = flat ? '' : ';'
  const arr = (name, vs) => {
    const vals = vs?.join(', ')
    if (py)
      return (
        name + ' = ' + (vs ? '[' + vals + '] + [0] * ' + (capacity - vs.length) : '[0] * ' + capacity)
      )
    if (js) return 'const ' + name + ' = ' + (vs ? '[' + vals + ']' : 'Array(1024).fill(0)') + ';'
    if (j)
      return 'static int[] ' + name + ' = ' + (vs?.length ? '{' + vals + '}' : 'new int[1024]') + ';'
    return 'int ' + name + '[1024] = {' + (vals || '0') + '};'
  }
  if (run) add('function run' + p.id + '(a,k,b,step,enter,leave,exchange){')
  else if (!pseudo) {
    if (cpp) add('#include <iostream>')
    if (c) add('#include <stdio.h>')
    if (j) add('class Main {')
    add(prefix + p.title + ' — ' + p.idea, indent)
    const [a, k, b] = p.sample
    add(arr('a', a), indent)
    if (p.body.includes('b[') || /\bm\b/.test(p.body)) add(arr('b', b), indent)
    for (const [key, val] of Object.entries({ n: a.length, k, m: b.length })) {
      if (key === 'n' || new RegExp('\\b' + key + '\\b').test(p.body))
        add((py ? '' : stat + int) + key + ' = ' + val + end, indent)
    }
  }
  if (run) add('const n=a.length,m=b.length;')
  if (!pseudo) {
    for (const name of [...p.buffers, 'output']) add(arr(name), indent)
    add((py ? '' : stat + int) + 'count = 0' + end, indent)
    add(
      py
        ? 'def emit(value):'
        : (js ? 'function ' : stat + 'void ') + 'emit(' + (js ? '' : 'int ') + 'value) {',
      indent,
    )
    if (py) add('global count', 1)
    add('output[count] = value' + end, indent + 1)
    add('count += 1' + end, indent + 1)
    if (!py) add('}', indent)
    if (p.body.includes('swap(')) {
      add(
        py
          ? 'def swap(i, j):'
          : (js ? 'function ' : stat + 'void ') + 'swap(' + (js ? 'i, j' : 'int i, int j') + ') {',
        indent,
      )
      if (run) add('exchange(i,j)')
      add((py ? '' : int) + 'temp = a[i]' + end, indent + 1)
      add('a[i] = a[j]' + end, indent + 1)
      add('a[j] = temp' + end, indent + 1)
      if (!py) add('}', indent)
    }
  }
  let depth = 0,
    serial = 0,
    previous,
    fn
  function close(level) {
    while (depth > level) {
      depth--
      if (run && depth === 0 && fn !== 'solve') add('}finally{leave()}')
      if (!flat) add('}', depth + indent)
    }
  }
  const instructions = p.body.split('\n')
  for (const [position, raw] of instructions.entries()) {
    const s = raw.trim(),
      d = (raw.length - s.length) / 2
    if (!s) continue
    close(d)
    if (s.startsWith('@')) {
      const [rawDescription, active = '', vars = '', view = 'a,n', done = '', mode = ''] = s
        .slice(1)
        .split('|')
      const [, condition, description] = rawDescription.match(/^(?:[?](.+?)[?])?(.*)$/)
      const operation = mode || description.match(/[a-z]+/i)?.[0].toLowerCase() || 'step'
      const key = p.slug + '-' + operation + '-' + ++serial
      const next = instructions[position + 1]?.trim()
      const beforeTest =
        mode === 'compare' &&
        next?.startsWith('if ') &&
        /^(while|if)\b/.test(lines[previous - 1]?.trim())
      map[key] = condition || beforeTest ? lines.length + 1 : previous
      if (run) {
        const [source, size = 'n', start = '0'] = view.split(',')
        const state = vars
          .split(',')
          .filter(Boolean)
          .map((v) => (v.includes(':') ? v : v + ':' + v))
          .join(',')
        const msg = description.replace(/\{([^}]+)\}/g, (_, x) => '${' + x + '}')
        add(
          (condition ? 'if (' + condition + ') ' : '') +
            'step("' +
            key +
            '",`' +
            msg +
            '`,[' +
            active +
            '],{' +
            state +
            '},' +
            (source || 'a') +
            '.slice(' +
            start +
            ',(' +
            start +
            ')+(' +
            size +
            ')),[' +
            done +
            '],"' +
            mode +
            '",output.slice(0,count),{' +
            p.buffers.join(',') +
            '});',
          depth,
        )
      }
      continue
    }
    if (s.startsWith('#')) {
      add(prefix + s.slice(1).trim(), d + indent)
      continue
    }
    let line = s
    if (s.startsWith('fn ')) {
      const [, name, ...args] = s.split(' ')
      fn = name
      add('', 0)
      const params = args.map((v) => (js || flat ? '' : 'int ') + v).join(', ')
      line =
        (py
          ? 'def '
          : pseudo
            ? 'procedure '
            : js
              ? 'function '
              : stat + (name === 'solve' ? 'void ' : 'int ')) +
        name +
        '(' +
        params +
        ')' +
        (flat ? ':' : ' {')
      depth++
    } else if (/^(if |while |else$)/.test(s)) {
      line = flat ? s + ':' : s === 'else' ? 'else {' : s.replace(' ', ' (') + ') {'
      depth++
    } else {
      line = s.replace(/^var /, flat ? '' : int) + end
    }
    if (js) line = line.replace(/(\w+) \/ (\w+)/g, 'Math.floor($1 / $2)')
    if (flat) line = line.replaceAll('&&', 'and').replaceAll('||', 'or').replaceAll(' / ', ' // ')
    if (pseudo) line = line.replace(' = ', ' ← ').replace('emit(', 'write(')
    add(line, d + indent)
    previous = lines.length
    if (s === 'fn solve') map.start = previous
    if (run && s.startsWith('fn ') && fn !== 'solve')
      add('enter("' + fn + '",Array.from(arguments));try{')
  }
  close(0)
  map.finish = previous
  if (run) add('solve();return output.slice(0,count)}')
  else if (!pseudo) {
    add('')
    if (c || cpp || j) add(j ? 'public static void main(String[] args) {' : 'int main(void) {', indent)
    const pad = indent + (py || js ? 0 : 1)
    add('solve()' + end, pad)
    map.finish = lines.length + 1
    if (py) add('print(*output[:count])')
    else if (js) add("console.log(output.slice(0, count).join(' '));")
    else {
      add('for (int i = 0; i < count; i++)', pad)
      add(
        j
          ? 'System.out.print(output[i] + " ");'
          : cpp
            ? 'std::cout << output[i] << " ";'
            : 'printf("%d ", output[i]);',
        pad + 1,
      )
      if (!j) add('return 0;', pad)
      add('}', indent)
      if (j) add('}')
    }
  }
  return { source: lines.join('\n'), map }
}
for (const file of readdirSync('src/algorithms').sort()) {
  const contents = readFileSync('src/algorithms/' + file, 'utf8')
  for (const block of contents.split(/^%% /m).slice(1)) {
    const [header, info, buffers, ...body] = block.trimEnd().split('\n')
    const [title, example, answer, time, space] = header.split('|')
    const [goal, idea, mistake, alternative] = info.split('|')
    const [a, k, b] = example.split(';')
    const nums = (s) => (s?.trim() ? s.split(',').map(Number) : [])
    const p = {
      id: lessons.length,
      title,
      slug: title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/-$/, ''),
      sample: [nums(a), Number(k || 0), nums(b)],
      expected: nums(answer),
      time,
      space,
      goal,
      idea,
      mistake,
      alternative,
      buffers: buffers
        .trim()
        .split(' ')
        .filter((x) => x && x !== '-'),
      body: body.join('\n'),
    }
    p.parameter = /\bk\b/.test(p.body)
    if (!idea || !space || !body.length) throw Error(title)
    p.code = Object.fromEntries(names.map((lang) => [lang, compile(p, lang)]))
    runners.push(compile(p, 'trace').source)
    delete p.body
    lessons.push(p)
  }
}
writeFileSync(
  dest + '/runners.js',
  runners.join('\n') + '\nexport default [' + lessons.map((p) => 'run' + p.id).join(',') + ']',
)
writeFileSync(dest + '/foundations.json', JSON.stringify(lessons.slice(0, 40)))
writeFileSync(dest + '/advanced.json', JSON.stringify(lessons.slice(40)))
writeFileSync(
  dest + '/runners.d.ts',
  "import type {Runner} from '../engine/trace';declare const runners:Runner[];export default runners",
)
console.log(lessons.length + ' simulations generated')
