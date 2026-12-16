import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { bugs } from '../src/content/bugs.ts'
// Run only the repository's fixed Python examples, never inputs from the website.
for (const b of bugs) {
  for (const [lines, expected] of [
    [b.lines, b.actual],
    [b.corrected, b.expected],
  ]) {
    const source = lines.join('\n') + '\nprint(' + b.call + ')'
    const result = execFileSync('python3', ['-I', '-c', source], {
      timeout: 2000,
      encoding: 'utf8',
    }).trim()
    assert.equal(result, expected, b.title)
  }
}
console.log(bugs.length * 2 + ' Python outputs verified')
