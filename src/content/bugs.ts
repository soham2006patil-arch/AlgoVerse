// @ marks the one faulty statement in each trusted, local Python snippet.
function challenge(
  title: string,
  goal: string,
  source: string,
  fix: string,
  other: string[],
  call: string,
  actual: string,
  expected: string,
  third: string,
  hint: string,
  why: string,
) {
  const lines = source.split('\n')
  const fault = lines.findIndex((l) => l.includes('@'))
  lines[fault] = lines[fault].replace('@', '')
  const corrected = lines.map((line, i) => (i === fault ? line.replace(line.trim(), fix) : line))
  return { title, goal, lines, fault, fix, other, corrected, call, actual, expected, third, hint, why }
}
export const bugs = [
  challenge(
    'Maximum of negative values',
    'Return the largest value in a nonempty array.',
    `def maximum(a):
    @best = 0
    for x in a:
        if x > best:
            best = x
    return best`,
    'best = a[0]',
    ['best = abs(a[0])', 'best = len(a)'],
    'maximum([-8, -3, -9])',
    '0',
    '-3',
    '-9',
    'Does the initial best value have to occur in the array?',
    'Zero is larger than every negative input. Starting with a real element keeps the running maximum inside the array.',
  ),
  challenge(
    'The missing last candidate',
    'Find the index of the target in sorted input, or return −1.',
    `def search(a, target):
    low, high = 0, len(a) - 1
    @while low < high:
        mid = (low + high) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    'while low <= high:',
    ['while low > high:', 'while low + 1 < high:'],
    'search([2, 4, 6], 6)',
    '-1',
    '2',
    '1',
    'Both endpoints are included. How big is the interval when they are equal?',
    'After checking 4, low and high are both 2. The strict test skips index 2, the last possible match.',
  ),
  challenge(
    'A shortened bubble pass',
    'Sort all values in ascending order.',
    `def sort_values(a):
    for end in range(len(a)-1, 0, -1):
        @for i in range(end - 1):
            if a[i] > a[i+1]:
                a[i], a[i+1] = a[i+1], a[i]
    return a`,
    'for i in range(end):',
    ['for i in range(1, end):', 'for i in range(end // 2):'],
    'sort_values([3, 2, 1])',
    '[2, 3, 1]',
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Which pair contains the last unsorted slot?',
    'Python excludes the stop value. The comparison at end − 1 is needed to move the largest remaining value into slot end.',
  ),
  challenge(
    'Skipping the tail',
    'Count all nodes in an acyclic list. Index −1 marks the end.',
    `def length(links, head):
    size = 0
    @while head != -1 and links[head] != -1:
        size += 1
        head = links[head]
    return size`,
    'while head != -1:',
    ['while head > 0:', 'while head == -1:'],
    'length([1, 2, -1], 0)',
    '2',
    '3',
    '0',
    'Consider whether a node with a null next link still counts.',
    'The tail is a valid node. Stop only after moving past it to the null index.',
  ),
  challenge(
    'Which end is the top?',
    'Push values at the right end and remove the newest item.',
    `def latest():
    stack = []
    stack.append(4)
    stack.append(9)
    @return stack.pop(0)`,
    'return stack.pop()',
    ['return len(stack)', 'return stack[0]'],
    'latest()',
    '4',
    '9',
    '2',
    'Where does append put each new item?',
    'Removing index zero takes the oldest item. A stack pops from the same end it pushes to.',
  ),
  challenge(
    'Serving arrivals',
    'Return the first job to enter a queue.',
    `def first_job():
    queue = []
    queue.append(7)
    queue.append(3)
    @return queue.pop()`,
    'return queue.pop(0)',
    ['return queue[-1]', 'return len(queue)'],
    'first_job()',
    '3',
    '7',
    '2',
    'Which index represents the front of this list?',
    'A queue serves the oldest job first. Removing index zero works here. For large queues, deque.popleft() avoids shifting a list.',
  ),
  challenge(
    'A product that vanishes',
    'Compute factorial for a nonnegative integer.',
    `def factorial(n):
    if n == 0:
        @return 0
    return n * factorial(n - 1)`,
    'return 1',
    ['return n', 'return -1'],
    'factorial(4)',
    '0',
    '24',
    '-24',
    'What number leaves a product unchanged?',
    'Every multiplication inherits the base result. A base of zero makes every product zero, while 0! equals 1.',
  ),
  challenge(
    'Reusing a position',
    'Find whether two distinct indices in sorted input sum to k.',
    `def has_pair(a, k):
    l, r = 0, len(a) - 1
    @while l <= r:
        value = a[l] + a[r]
        if value == k:
            return True
        if value < k:
            l += 1
        else:
            r -= 1
    return False`,
    'while l < r:',
    ['while l == r:', 'while l < len(a):'],
    'has_pair([3], 6)',
    'True',
    'False',
    'IndexError',
    'Can both pointers refer to the same element?',
    'When l equals r, the algorithm adds one element to itself. Strict inequality keeps the two indices distinct.',
  ),
  challenge(
    'The outgoing value',
    'Find the maximum sum of exactly k consecutive values.',
    `def best_window(a, k):
    total = best = sum(a[:k])
    for i in range(k, len(a)):
        @total += a[i] - a[i-k+1]
        best = max(best, total)
    return best`,
    'total += a[i] - a[i-k]',
    ['total += a[i] - a[i]', 'total += a[i] + a[i-k]'],
    'best_window([1, 5, 7], 2)',
    '8',
    '12',
    '6',
    'Write the old window’s left index in terms of i and k.',
    'When 7 enters, 1 must leave. The incorrect index removes 5 and produces a pair that is not contiguous.',
  ),
  challenge(
    'Counting levels',
    'Return the height in nodes of a binary tree represented by nested lists. An empty list has height zero.',
    `def height(node):
    if not node:
        return 0
    left, right = node
    @return max(height(left), height(right))`,
    'return 1 + max(height(left), height(right))',
    ['return 1 + min(height(left), height(right))', 'return height(left) + height(right)'],
    'height([[[], []], []])',
    '0',
    '2',
    '1',
    'What should a leaf contribute?',
    'The longer child path excludes the current node. Add one at every nonempty node, including a leaf.',
  ),
  challenge(
    'Restoring a min heap',
    'After inserting one item into a nonempty min heap, return the smallest value.',
    `def insert(heap, x):
    heap.append(x)
    i = len(heap) - 1
    while i > 0:
        parent = (i - 1) // 2
        @if heap[parent] >= heap[i]:
            break
        heap[parent], heap[i] = heap[i], heap[parent]
        i = parent
    return heap[0]`,
    'if heap[parent] <= heap[i]:',
    ['if heap[parent] > heap[i]:', 'if i > parent:'],
    'insert([4, 8, 7], 1)',
    '4',
    '1',
    '8',
    'The loop should stop once the parent satisfies the min-heap rule.',
    'The larger parent must move down. The reversed condition prevents the new minimum from reaching the root.',
  ),
  challenge(
    'Breadth before depth',
    'Visit reachable vertices in BFS order, using the given neighbor order.',
    `def bfs(adj):
    queue, seen, order = [0], {0}, []
    while queue:
        @u = queue.pop()
        order.append(u)
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                queue.append(v)
    return order`,
    'u = queue.pop(0)',
    ['u = queue.pop(-1)', 'u = queue.pop(len(queue)-1)'],
    'bfs([[1, 2], [3], [4], [], []])',
    '[0, 2, 4, 1, 3]',
    '[0, 1, 2, 3, 4]',
    '[0, 1, 3, 2, 4]',
    'Which waiting vertex should leave first?',
    'Taking the newest arrival visits 4 before the closer vertex 1. FIFO removal preserves distance layers.',
  ),
  challenge(
    'Saving a decision path',
    'Return a separate one-item path for each candidate.',
    `def paths(values):
    answers, path = [], []
    for value in values:
        path.append(value)
        @answers.append(path)
        path.pop()
    return answers`,
    'answers.append(path.copy())',
    ['answers.append(path[0])', 'answers.append([])'],
    'paths([2, 5])',
    '[[], []]',
    '[[2], [5]]',
    '[2, 5]',
    'Are the saved lists independent of the working path?',
    'Both entries refer to the same list. Undoing a choice empties that shared list. Copy it when saving a solution.',
  ),
  challenge(
    'The wrong dependency',
    'Return the nth Fibonacci number for n ≥ 1.',
    `def fib(n):
    dp = [0] * (n + 1)
    dp[1] = 1
    for i in range(2, n + 1):
        @dp[i] = dp[i-1] + dp[i-1]
    return dp[n]`,
    'dp[i] = dp[i-1] + dp[i-2]',
    ['dp[i] = dp[i-2] * 2', 'dp[i] = dp[i-1] + 1'],
    'fib(5)',
    '16',
    '5',
    '8',
    'Fibonacci uses two different earlier states.',
    'Adding the same previous value twice doubles each term. The correct recurrence adds the previous two terms, giving 0, 1, 1, 2, 3, 5.',
  ),
]
