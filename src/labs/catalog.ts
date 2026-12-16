export const labs = [
  {
    slug: 'complexity',
    name: 'Complexity Visualizer',
    tab: 'Complexity',
    description: 'Change the input size and compare how quickly common Big O functions grow.',
  },
  {
    slug: 'predict',
    name: 'Predict the Next Step',
    tab: 'Predict',
    description:
      'Read the current state, choose what happens next, then check your answer against the algorithm.',
  },
  {
    slug: 'brute-force',
    name: 'Brute Force vs Optimized',
    tab: 'Brute force vs optimized',
    description:
      'Run two solutions on the same data. Each tick counts one operation of the kind shown for that problem.',
  },
  {
    slug: 'memory',
    name: 'Memory Visualization',
    tab: 'Memory',
    description:
      'Follow values, addresses and references as a program runs. This teaching model uses simulated addresses and sizes.',
  },
  {
    slug: 'debug',
    name: 'Find the Bug',
    tab: 'Find the bug',
    description:
      'Inspect a failing Python example. Select the faulty line, choose a repair and compare the results.',
  },
] as const
export const labRoutes = labs.map((lab) => ({
  name: lab.name,
  path: '/labs/' + lab.slug,
  type: 'Lab',
  module: { title: 'Learning labs' },
}))
