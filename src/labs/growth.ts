export const curves = [
  {
    name: 'Constant',
    label: 'O(1)',
    color: '#64748b',
    example: 'Read an array slot',
    fn: (_n: number) => 1,
  },
  { name: 'Logarithmic', label: 'O(log n)', color: '#0891b2', example: 'Binary search', fn: Math.log2 },
  { name: 'Linear', label: 'O(n)', color: '#16a34a', example: 'Scan every value', fn: (n: number) => n },
  {
    name: 'Linearithmic',
    label: 'O(n log n)',
    color: '#2563eb',
    example: 'Merge sort',
    fn: (n: number) => n * Math.log2(n),
  },
  {
    name: 'Quadratic',
    label: 'O(n²)',
    color: '#9456df',
    example: 'Compare every ordered pair',
    fn: (n: number) => n * n,
  },
  {
    name: 'Cubic',
    label: 'O(n³)',
    color: '#dc8314',
    example: 'Visit every ordered triple',
    fn: (n: number) => n ** 3,
  },
  {
    name: 'Exponential',
    label: 'O(2ⁿ)',
    color: '#e0485d',
    example: 'Count nodes at depth n in a perfect binary tree',
    fn: (n: number) => 2 ** n,
  },
  {
    name: 'Factorial',
    label: 'O(n!)',
    color: '#be408a',
    example: 'Count permutations of n distinct items',
    fn: (n: number) => {
      let v = 1
      for (let i = 2; i <= n; i++) v *= i
      return v
    },
  },
]
export function concise(x: number) {
  return x >= 1e6
    ? x.toExponential(2).replace('e+', 'e')
    : x.toLocaleString('en-US', { maximumFractionDigits: 2 })
}
