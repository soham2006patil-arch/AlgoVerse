import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import runners from '../src/generated/runners.js'
import { checks } from '../src/content/checks.ts'
import { sourceFor } from '../src/engine/source.ts'
const lessons = ['foundations', 'advanced'].flatMap((name) =>
  JSON.parse(readFileSync('src/generated/' + name + '.json')),
)
const cwd = mkdtempSync(join(tmpdir(), 'algoverse-'))
const run = (name, ...args) =>
  execFileSync(name, args, { cwd, timeout: 15000, encoding: 'utf8', stdio: 'pipe' })
const commands = {
  Python: ['py', 'python3', 'program.py'],
  JavaScript: ['mjs', process.execPath, 'program.mjs'],
  C: ['c', 'clang', 'program.c'],
  'C++': ['cpp', 'clang++', '-std=c++17', 'program.cpp'],
  Java: ['java', 'javac', 'program.java'],
}
let errors = 0,
  tests = 0
for (const lesson of lessons.slice(+process.argv[2] || 0)) {
  const example = checks[lesson.id]
  const decode = (s) =>
    !s
      ? []
      : /[a-zA-Z()[\]{}]/.test(s)
        ? Array.from(s, (c) => c.charCodeAt(0))
        : s.split(',').map(Number)
  const [a, k, b] = example.draft
  const edge = [decode(a), Number(k), decode(b)]
  for (const p of [
    lesson,
    { ...lesson, sample: edge, expected: example.expected, title: lesson.title + ' (edge)' },
  ]) {
    const check = (name, fn) => {
      tests++
      try {
        const result = fn().trim().replace(/\s+/g, ',')
        if (result !== p.expected.join(',')) throw Error(result + ' vs expected ' + p.expected)
      } catch (e) {
        console.log(p.id, p.title, name, e.message.slice(0, 500))
        errors++
      }
    }
    const noop = () => {}
    check('trace', () => runners[p.id](...structuredClone(p.sample), noop, noop, noop, noop).join(','))
    for (const [name, [ext, exe, ...args]] of Object.entries(commands)) {
      writeFileSync(join(cwd, 'program.' + ext), sourceFor(p, name, p.sample))
      check(name, () => {
        const result = run(exe, ...args)
        return exe === 'javac' ? run('java', 'Main') : exe.startsWith('clang') ? run('./a.out') : result
      })
    }
  }
}
console.log(tests, 'checks,', errors, 'errors')
if (errors) process.exitCode = 1
