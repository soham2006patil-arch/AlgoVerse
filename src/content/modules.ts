import { lessons } from '../engine/input'
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '')
export const levels = ['Beginner', 'Intermediate', 'Advanced']
export const difficulty = ['Easy', 'Easy to Medium', 'Medium', 'Hard', 'Advanced']
export const dsa = {
  definition:
    'DSA stands for Data Structures and Algorithms. A data structure organizes and stores information. An algorithm is a finite sequence of precise steps that uses information to solve a problem.',
  example:
    'An array can store a list of exam scores. A linear search checks the scores one by one to find the first 90. The array is the data structure and the search is the algorithm.',
}
type Explanation = typeof dsa
type Concept = Explanation & { name: string; id: number; cost: string }
function topic(
  title: string,
  explanation: Explanation,
  requires: string,
  trade: string,
  use: string,
  rows: Concept[],
) {
  const index = registry.length
  const concepts = rows.map((concept) => ({
    ...concept,
    path: '/modules/' + slug(title) + '/concept/' + slug(concept.name),
  }))
  registry.push({
    index,
    title,
    ...explanation,
    requires,
    trade,
    use,
    concepts,
    level: index < 6 ? 0 : index < 11 ? 1 : 2,
    path: '/modules/' + slug(title),
    problems: lessons.slice(index * 5, index * 5 + 5),
  })
}
type Module = Explanation & {
  index: number
  title: string
  requires: string
  trade: string
  use: string
  level: number
  path: string
  problems: typeof lessons
  concepts: (Concept & { path: string })[]
}
export const registry: Module[] = []
topic(
  'Arrays',
  {
    definition:
      'An array is a linear data structure that stores an ordered sequence of elements. Each element has a numbered position called an index, which lets you access it directly.',
    example:
      'If temperatures = [26, 29, 27], the reading at index 1 is 29 because the first index is 0.',
  },
  'Variables and loops',
  'Fast indexed reads. Inserting in the middle can shift a long suffix.',
  'Store daily temperatures and scan for the hottest day.',
  [
    {
      name: 'Array declaration',
      id: 0,
      definition:
        'An array declaration introduces a name for an array. Depending on the language, it can also specify the element type, the length and the initial values.',
      example: 'In C, int scores[] = {3, 8, 2} declares an array of three integers named scores.',
      cost: 'O(n) initialization',
    },
    {
      name: 'Indexing',
      id: 0,
      definition:
        'Indexing is the rule that assigns a number to each position in a sequence. With zero-based indexing, an array of length n has indices 0 through n − 1.',
      example: 'In [3, 8, 2], the indices are 0, 1 and 2. The value 8 occupies index 1.',
      cost: 'O(1)',
    },
    {
      name: 'Traversal',
      id: 0,
      definition:
        'Array traversal is the process of visiting each element in a chosen order to read or process it.',
      example: 'Scanning [3, 8, 2] from left to right gives a running maximum of 3, then 8, then 8.',
      cost: 'O(n)',
    },
    {
      name: 'Access',
      id: 2,
      definition: 'Array access is the operation of reading the element stored at a given index.',
      example: 'If a = [4, 7], reading a[1] gives 7 in one lookup.',
      cost: 'O(1)',
    },
    {
      name: 'Insertion',
      id: 71,
      definition:
        'Insertion adds a new element at a chosen index, increasing the number of elements by one. Preserving order requires moving later elements to the right.',
      example: 'Inserting 6 at index 1 changes [3, 8] to [3, 6, 8].',
      cost: 'O(n)',
    },
    {
      name: 'Deletion',
      id: 72,
      definition:
        'Deletion removes an element at a chosen index. In an ordered array, later elements shift left to close the gap.',
      example: 'Deleting index 1 from [3, 8, 2] leaves [3, 2].',
      cost: 'O(n)',
    },
    {
      name: 'Updating elements',
      id: 73,
      definition:
        'An update replaces the value at an existing index while keeping the length and all other positions unchanged.',
      example: 'Setting a[1] to 6 changes [3, 8, 2] to [3, 6, 2].',
      cost: 'O(1)',
    },
    {
      name: '1D and 2D arrays',
      id: 28,
      definition:
        'A one-dimensional array uses a single index to locate an element. A two-dimensional array uses two indices, usually a row and a column.',
      example: 'In the grid [[1, 2, 3], [4, 5, 6]], the element at row 1, column 2 is 6.',
      cost: 'O(1) access',
    },
  ],
)
topic(
  'Searching',
  {
    definition:
      'Searching is the process of finding an item that matches a target value or condition in a collection. A search can return the item, its position or an indication that no match exists.',
    example: 'Searching [7, 2, 9] for 2 returns index 1. Searching the same array for 5 finds no match.',
  },
  'Arrays',
  'Linear search works on any order. Halving a range requires a reliable ordering rule.',
  'Look up a page in a sorted directory.',
  [
    {
      name: 'Linear search',
      id: 5,
      definition:
        'Linear search examines elements one at a time until it finds a match or reaches the end. The elements can appear in any order.',
      example:
        'To find 2 in [7, 2, 9], compare with 7 first and then with 2. The search stops at index 1.',
      cost: 'O(n)',
    },
    {
      name: 'Binary search',
      id: 6,
      definition:
        'Binary search locates a target in a sorted sequence by comparing it with the middle element. Each unsuccessful comparison rules out about half of the remaining positions.',
      example:
        'To find 9 in [1, 3, 5, 7, 9], compare with 5. Since 9 is larger, only [7, 9] can contain it.',
      cost: 'O(log n)',
    },
    {
      name: 'Search space',
      id: 8,
      definition:
        'The search space is the set of candidates that could still be the answer given what the algorithm knows so far.',
      example:
        'In [5, 1, 3], the right half [1, 3] is sorted. For target 3, the search can eliminate 5 and 1 after examining the middle.',
      cost: 'O(log n) rotated search',
    },
    {
      name: 'Sorted array requirements',
      id: 6,
      definition:
        'An array is sorted when every adjacent pair follows the same ordering rule. Standard binary search relies on this rule to discard a whole region safely.',
      example:
        'In [8, 2, 6], a search for 8 could incorrectly discard the left side after seeing 2. The ascending order [2, 6, 8] prevents this.',
      cost: 'O(n) to check',
    },
    {
      name: 'Lower and upper bounds',
      id: 7,
      definition:
        'In ascending order, the lower bound is the first index whose value is at least the target. The upper bound is the first index whose value is greater. Either bound is n if no such index exists.',
      example:
        'For target 2 in [1, 2, 2, 4], the bounds are 1 and 3. Their difference, 2, counts the copies.',
      cost: 'O(log n)',
    },
  ],
)
topic(
  'Sorting',
  {
    definition:
      'Sorting is the process of rearranging the elements of a collection according to an ordering rule. The value used to decide an item’s position is called its key.',
    example:
      'Sorting [7, 2, 5, 2] in ascending order gives [2, 2, 5, 7]. Both copies of 2 are preserved.',
  },
  'Array traversal',
  'An in-place exchange saves memory. Some methods lose the original order of ties.',
  'Order a timetable by start time while keeping equal times together.',
  [
    {
      name: 'Comparisons',
      id: 10,
      definition: 'A comparison determines the relative order of two keys under a chosen rule.',
      example: 'For ascending order, the test 7 > 2 tells us that [7, 2] is out of order.',
      cost: 'O(1) for numbers',
    },
    {
      name: 'Swapping',
      id: 11,
      definition: 'A swap exchanges the values at two positions without changing any other element.',
      example: 'Swapping indices 0 and 2 changes [7, 4, 2] to [2, 4, 7].',
      cost: 'O(1)',
    },
    {
      name: 'Stable and unstable sorting',
      id: 11,
      definition:
        'A stable sort preserves the original relative order of records with equal keys. An unstable sort can change that order.',
      example:
        'In [2a, 2b, 1], the letters identify equal keys. A stable result is [1, 2a, 2b]. Swapping the first and last items gives [1, 2b, 2a].',
      cost: 'O(n²) selection',
    },
    {
      name: 'In-place sorting',
      id: 12,
      definition:
        'An in-place sort rearranges elements inside the original collection using only a small amount of extra storage. A strict constant-space definition also counts the call stack.',
      example:
        'Insertion sort can order [3, 1, 2] using the original three slots and a few temporary variables.',
      cost: 'O(1) extra space',
    },
    {
      name: 'Bubble sort',
      id: 10,
      definition:
        'Bubble sort repeatedly compares adjacent elements and swaps pairs that are out of order. Each forward pass puts a largest remaining element in its final position.',
      example: 'One pass changes [4, 2, 3] to [2, 4, 3] and then to [2, 3, 4].',
      cost: 'O(n²)',
    },
    {
      name: 'Selection sort',
      id: 11,
      definition:
        'Selection sort builds a sorted region one position at a time by finding the smallest remaining element and placing it next.',
      example: 'For [4, 3, 1, 2], the first pass selects 1 and swaps it with 4 to give [1, 3, 4, 2].',
      cost: 'O(n²)',
    },
    {
      name: 'Insertion sort',
      id: 12,
      definition:
        'Insertion sort grows a sorted prefix by taking the next element and inserting it into its correct position among the earlier elements.',
      example: 'If [2, 5] is already ordered, inserting the next value 3 gives [2, 3, 5].',
      cost: 'O(n²)',
    },
    {
      name: 'Merge sort',
      id: 13,
      definition:
        'Merge sort is a divide-and-conquer algorithm that splits a sequence into smaller parts, sorts each part and merges the sorted parts into one ordered sequence.',
      example:
        'Merging [1, 4] with [2, 3] takes the smaller available front value each time, giving [1, 2, 3, 4].',
      cost: 'O(n log n)',
    },
    {
      name: 'Quick sort',
      id: 14,
      definition:
        'Quicksort is a divide-and-conquer algorithm that partitions values around a chosen pivot and recursively sorts the resulting regions.',
      example: 'Using 4 as the pivot in [6, 1, 3, 4] places 1 and 3 to its left and 6 to its right.',
      cost: 'O(n log n) average',
    },
  ],
)
topic(
  'Linked Lists',
  {
    definition:
      'A linked list is a linear data structure made of nodes. Each node stores a value and a reference to the next node. The first node is called the head, and the last is the tail.',
    example:
      'In 5 → 8 → 2 → null, the head holds 5. Following two links reaches the tail, which holds 2.',
  },
  'Arrays and references',
  'A known predecessor makes edits cheap. Reaching an arbitrary position takes a walk.',
  'Connect tracks in a playlist. The examples use indices as links and −1 as null.',
  [
    {
      name: 'Nodes and pointers',
      id: 15,
      definition:
        'A node is a record that holds data and links. A pointer or reference identifies another node, while a null link means there is no node to follow.',
      example:
        'A node containing 5 can point to the node containing 8 even when they occupy distant memory locations.',
      cost: 'O(1) per link',
    },
    {
      name: 'Singly linked lists',
      id: 17,
      definition:
        'A singly linked list stores one forward link per node. Starting at the head, each link leads to the next node in sequence.',
      example:
        'In 3 → 6 → 9, node 6 leads to 9. Reaching 3 again requires starting from the head or keeping a separate reference.',
      cost: 'O(n) reversal',
    },
    {
      name: 'Doubly linked lists',
      id: 75,
      definition:
        'A doubly linked list stores two links per node, one to the previous node and one to the next. This supports traversal in either direction.',
      example: 'In A ↔ X ↔ B, the previous link of X leads to A and its next link leads to B.',
      cost: 'O(1) known position',
    },
    {
      name: 'Circular linked lists',
      id: 18,
      definition:
        'A circular linked list connects its tail back to its head, forming a loop through all its nodes.',
      example:
        'In A → B → C → A, three steps from A return to A. A traversal can stop when it reaches its starting node again.',
      cost: 'O(n) detection',
    },
    {
      name: 'Insertion, deletion and searching',
      id: 16,
      definition:
        'Insertion connects a new node to the list. Deletion redirects links around a node to remove it. Searching follows links to find a node that matches a condition.',
      example:
        'In A → B → C, search for B and redirect A to C to remove B. Linking A to X and X to C inserts X in its place.',
      cost: 'O(n) search',
    },
    {
      name: 'Traversal',
      id: 15,
      definition:
        'Linked-list traversal visits nodes by following their links from a starting node until a stopping condition is met.',
      example:
        'Starting at the head of 5 → 8 → 2 → null visits 5, 8 and 2 before the null link ends the walk.',
      cost: 'O(n)',
    },
  ],
)
topic(
  'Stack',
  {
    definition:
      'A stack is a linear data structure that follows the last-in, first-out (LIFO) rule. Insertion and removal both take place at the same end, called the top.',
    example: 'If you push 4 and then 9, the first pop returns 9. The value 4 remains on the stack.',
  },
  'Arrays',
  'Fast top operations, with no direct way to reach the bottom through the stack interface.',
  'Undo recent edits or match nested parentheses.',
  [
    {
      name: 'LIFO principle',
      id: 20,
      definition:
        'Last in, first out (LIFO) means the most recently added item still present is the next one removed.',
      example: 'If you type A, B and C, the first undo removes C. The next undo removes B.',
      cost: 'O(1) pop',
    },
    {
      name: 'Push',
      id: 20,
      definition: 'Push is the operation that adds an element to the top of a stack.',
      example: 'Pushing 9 onto [4, 7] gives [4, 7, 9], with 9 at the top.',
      cost: 'O(1)',
    },
    {
      name: 'Pop',
      id: 20,
      definition: 'Pop removes and returns the top element of a nonempty stack.',
      example: 'Popping [4, 7, 9] returns 9 and leaves [4, 7].',
      cost: 'O(1)',
    },
    {
      name: 'Peek',
      id: 22,
      definition: 'Peek reads the top element of a stack without changing its contents or size.',
      example: 'Peeking at [4, 7, 9] twice returns 9 both times. All three values remain.',
      cost: 'O(1)',
    },
    {
      name: 'Overflow and underflow',
      id: 20,
      definition:
        'Stack overflow occurs when a push exceeds the available capacity. Underflow occurs when an operation that requires an element, such as pop, is attempted on an empty stack.',
      example:
        'A stack with capacity 2 overflows on a third consecutive push. After two successful pops, another pop underflows.',
      cost: 'O(1) check',
    },
    {
      name: 'Array and linked-list implementations',
      id: 20,
      definition:
        'An array-backed stack stores entries in consecutive slots and tracks the top index. A linked stack stores entries in nodes and uses the head as its top.',
      example:
        'Pushing 8 writes to the next array slot or creates a new head that points to the previous head.',
      cost: 'O(1) per edit',
    },
  ],
)
topic(
  'Queue',
  {
    definition:
      'A queue is a linear data structure that follows the first-in, first-out (FIFO) rule. Items enter at the rear and leave from the front in the order they arrived.',
    example:
      'If print jobs A, B and C arrive in that order, the printer takes A first. B becomes the new front.',
  },
  'Arrays and stacks',
  'Efficient ordered service. Accessing a particular middle item is outside the queue interface.',
  'Process printer requests or explore nearby locations first.',
  [
    {
      name: 'FIFO principle',
      id: 25,
      definition:
        'First in, first out (FIFO) means the earliest item still waiting is the next one removed.',
      example: 'If 3 arrives before 7, the first removal returns 3.',
      cost: 'O(1) removal',
    },
    {
      name: 'Enqueue',
      id: 25,
      definition: 'Enqueue is the operation that adds an item at the rear of a queue.',
      example: 'Enqueuing 8 changes [3, 7] to [3, 7, 8]. The front remains 3.',
      cost: 'O(1)',
    },
    {
      name: 'Dequeue',
      id: 25,
      definition: 'Dequeue removes and returns the front item of a nonempty queue.',
      example: 'Dequeuing [3, 7, 8] returns 3 and leaves [7, 8].',
      cost: 'O(1)',
    },
    {
      name: 'Front and rear',
      id: 25,
      definition:
        'The front is the end where items leave a queue. The rear is the end where new items enter. Implementations can track these ends with indices.',
      example:
        'For [3, 7, 8], the front item is 3 and the rear item is 8. In this lab the rear index points to the next free slot.',
      cost: 'O(1)',
    },
    {
      name: 'Circular queue',
      id: 26,
      definition:
        'A circular queue is a queue stored in a buffer whose last position wraps around to its first. This lets new items reuse slots freed by earlier removals.',
      example: 'In a buffer with indices 0, 1 and 2, advancing from index 2 leads back to index 0.',
      cost: 'O(1) per command',
    },
    {
      name: 'Deque',
      id: 29,
      definition:
        'A deque, or double-ended queue, allows insertion and removal at both the front and the rear.',
      example: 'Starting with [3, 7], add 2 at the front and remove 7 from the rear to get [2, 3].',
      cost: 'O(1) amortized',
    },
  ],
)
topic(
  'Recursion',
  {
    definition:
      'Recursion is a technique in which a function calls itself, directly or indirectly, to solve smaller instances of a problem. A base case supplies an answer without another call.',
    example:
      'To calculate 3!, multiply 3 by 2!, then 2 by 1!. The base case 1! = 1 lets the calls return 2 and then 6.',
  },
  'Functions and stacks',
  'Short descriptions of nested work can use many pending calls.',
  'Walk folders and subfolders or evaluate nested expressions.',
  [
    {
      name: 'Recursive functions',
      id: 30,
      definition:
        'A recursive function is a function that calls itself directly or through other functions. Each call receives its own arguments and local variables.',
      example: 'factorial(4) calls factorial(3) and multiplies the returned value 6 by 4 to get 24.',
      cost: 'O(k)',
    },
    {
      name: 'Base case',
      id: 31,
      definition:
        'A base case is an input for which a recursive function returns a result immediately, ending that branch of the recursion.',
      example: 'For a digit sum, a single digit is its own sum. The call for 7 can return 7 directly.',
      cost: 'O(1) base',
    },
    {
      name: 'Recursive case',
      id: 32,
      definition:
        'A recursive case is the part of a function that solves a problem by calling itself on one or more smaller inputs and using their results.',
      example:
        'In binary search, if the target exceeds the middle value, the next call searches only the right half.',
      cost: 'O(log n)',
    },
    {
      name: 'Call stack',
      id: 30,
      definition:
        'The call stack is a last-in, first-out structure that keeps track of active function calls, their local state and where execution should resume when each call returns.',
      example:
        'While factorial(3) waits for factorial(2), the call for 2 sits above the call for 3 on the stack.',
      cost: 'O(k) space',
    },
    {
      name: 'Recursive execution',
      id: 33,
      definition:
        'Recursive execution is the sequence of calls made as a problem is broken down, followed by returns that pass results back to waiting callers.',
      example:
        'In the two-disk Tower of Hanoi, move the smaller disk aside, move the larger disk, then move the smaller disk onto it.',
      cost: 'O(2ᵏ)',
    },
    {
      name: 'Stack overflow',
      id: 30,
      definition:
        'A call stack overflow occurs when active function calls require more stack space than the runtime provides. Excessive recursion depth can cause it even if a base case exists.',
      example:
        'If factorial(3) mistakenly calls factorial(3) again, the calls accumulate without ever approaching zero.',
      cost: 'O(depth) space',
    },
  ],
)
topic(
  'Two Pointers',
  {
    definition:
      'Two pointers is a technique that tracks two positions in a sequence. A rule based on the current values determines which position moves next, so one move can eliminate many possibilities.',
    example:
      'To find a pair totaling 7 in [2, 5, 9], start with 2 and 9. Their sum is too large, so move the right pointer to 5. Now 2 + 5 = 7.',
  },
  'Arrays and sorting',
  'A single scan often replaces nested loops. The rule for discarding choices needs a proof.',
  'Compact blank entries in a data stream.',
  [
    {
      name: 'Opposite-direction pointers',
      id: 35,
      definition:
        'Opposite-direction pointers start at different ends of a range and move toward each other, reducing the part still to be processed.',
      example: 'To reverse CAT, exchange C and T. Both pointers then meet at A, giving TAC.',
      cost: 'O(n)',
    },
    {
      name: 'Same-direction pointers',
      id: 36,
      definition:
        'Same-direction pointers move through a sequence in the same direction, often at different speeds or with different responsibilities.',
      example:
        'To move zeroes in [0, 5, 2], a read pointer finds 5 and 2 while a write pointer places them at indices 0 and 1.',
      cost: 'O(n)',
    },
    {
      name: 'Pointer movement',
      id: 37,
      definition:
        'A pointer movement rule specifies which index to advance after a comparison and why the skipped positions cannot contain a needed answer.',
      example:
        'In [2, 5, 9], even the smallest value paired with 9 exceeds target 7. Moving the right pointer left safely rules out 9.',
      cost: 'O(n)',
    },
    {
      name: 'Sorted array techniques',
      id: 38,
      definition:
        'A sorted two-pointer scan uses the ordering of values to rule out groups of pairs. Moving the left index right cannot decrease the sum, and moving the right index left cannot increase it.',
      example:
        'For a triple totaling 10 in [1, 2, 4, 7], fix 1 and search the remaining suffix for a pair totaling 9. The pair is 2 and 7.',
      cost: 'O(n²)',
    },
  ],
)
topic(
  'Sliding Window',
  {
    definition:
      'The sliding window technique processes a contiguous part of a sequence, called a window. As its boundaries move, the algorithm updates information such as a sum or a frequency count using the elements that enter or leave.',
    example:
      'Moving a two-element window from [2, 3] to [3, 5] changes the sum from 5 to 8. Subtract 2 and add 5.',
  },
  'Two pointers and counts',
  'Reusing overlap saves work. Some conditions, such as sums with negative numbers, can break monotonicity.',
  'Compute a moving average over sensor readings.',
  [
    {
      name: 'Fixed-size windows',
      id: 40,
      definition:
        'A fixed-size window is a contiguous range that contains exactly k elements at each position where a result is calculated.',
      example: 'With k = 2, [2, 3, 5] has two windows, [2, 3] and [3, 5]. Their sums are 5 and 8.',
      cost: 'O(n)',
    },
    {
      name: 'Variable-size windows',
      id: 42,
      definition:
        'A variable-size window is a contiguous range whose length changes as its boundaries move to satisfy a condition.',
      example:
        'For the longest run of distinct letters in ABBC, adding the second B forces the left boundary past the first B. The window can then grow to BC.',
      cost: 'O(n)',
    },
    {
      name: 'Window expansion',
      id: 41,
      definition:
        'Window expansion moves a boundary outward to include another element and updates the information stored for the window.',
      example: 'Expanding [2, 3] to include 5 changes the sum from 5 to 10.',
      cost: 'O(1) per move',
    },
    {
      name: 'Window contraction',
      id: 44,
      definition:
        'Window contraction moves a boundary inward to remove an element and updates the information stored for the smaller range.',
      example:
        'If the required letters are A and B, the window AAB can shrink to AB while still covering both.',
      cost: 'O(n + m)',
    },
    {
      name: 'Frequency maps',
      id: 43,
      definition:
        'A frequency map associates each distinct value with its number of occurrences in the current window.',
      example:
        'In AABA, A occurs three times and B once. Removing the first A reduces its count to two.',
      cost: 'O(1) per update',
    },
  ],
)
topic(
  'Trees',
  {
    definition:
      'A tree is a connected set of nodes joined by edges with no cycles. In a rooted tree, one node is the root and every other node has exactly one parent. There is a unique path between any two nodes.',
    example:
      'If folder A contains folders B and C, A is the root of this three-node tree. The path from B to C goes through A.',
  },
  'Recursion and queues',
  'Balanced search trees support fast lookups. A chain of nodes can behave like a list.',
  'Represent nested folders or a document outline.',
  [
    {
      name: 'Root, parent, child and leaf',
      id: 46,
      definition:
        'The root is the node with no parent. A parent is directly above its children in a rooted tree. A leaf is a node with no children.',
      example:
        'If A has children B and C and neither has children, A is both the root and a parent. B and C are leaves.',
      cost: 'O(n) visit',
    },
    {
      name: 'Binary trees',
      id: 45,
      definition:
        'A binary tree is a rooted tree in which each node has at most two children, distinguished as left and right.',
      example:
        'A root 4 with left child 8 and right child 2 is a binary tree. The values need not be ordered.',
      cost: 'O(1) child lookup',
    },
    {
      name: 'Binary search trees',
      id: 47,
      definition:
        'A binary search tree (BST) is a binary tree with an ordering rule at every node. In a strict BST, all keys in a node’s left subtree are smaller than its key, and all keys in its right subtree are larger.',
      example: 'In a BST with root 5 and children 2 and 8, searching for 8 takes the right branch.',
      cost: 'O(h) search',
    },
    {
      name: 'Height and depth',
      id: 46,
      definition:
        'A node’s depth counts the edges from the root to that node. Height measures the longest downward path to a leaf. This lab counts nodes for height, so a leaf has height 1.',
      example:
        'In the chain A → B → C, C has depth 2. The tree rooted at A has height 3 using the lab’s convention.',
      cost: 'O(n) height',
    },
    {
      name: 'Inorder, preorder and postorder traversal',
      id: 45,
      definition:
        'These are depth-first traversals of a binary tree. Inorder visits a node between its left and right subtrees, preorder visits it before both, and postorder visits it after both.',
      example:
        'For root B with left child A and right child C, inorder gives ABC, preorder gives BAC and postorder gives ACB. Choose 1, 0 or 2 in the lab.',
      cost: 'O(n)',
    },
    {
      name: 'Level-order traversal',
      id: 45,
      definition:
        'Level-order traversal is a breadth-first visit to a tree that processes all nodes at one depth before moving to the next.',
      example:
        'If A has children B and C and B has child D, the visit order is A, B, C, D. Select order 3 in the lab.',
      cost: 'O(n)',
    },
    {
      name: 'Tree insertion and deletion',
      id: 74,
      definition:
        'Tree insertion adds a node and deletion removes one. Each operation must preserve the structural and ordering rules of the particular tree.',
      example:
        'In a complete tree stored as [5, 3, 7], inserting 8 fills the next slot. Deleting 3 then moves the last leaf into its place, giving [5, 8, 7].',
      cost: 'O(1) complete tree edit',
    },
  ],
)
topic(
  'Heaps and Priority Queues',
  {
    definition:
      'A priority queue is a data structure that removes the item with the highest assigned priority first. A binary heap implements this behavior with a complete binary tree whose parent values consistently rank ahead of or tie their children.',
    example:
      'If smaller numbers mean higher priority, tasks with priorities 4, 1 and 3 leave in the order 1, 3, 4. A min heap keeps 1 at its root.',
  },
  'Binary trees and arrays',
  'Reading the root is cheap. Arbitrary searches may touch every value.',
  'Dispatch urgent tasks or merge sorted event logs.',
  [
    {
      name: 'Min heap',
      id: 50,
      definition:
        'A binary min heap is a complete binary tree in which every parent value is less than or equal to each of its children. Its root holds a minimum value.',
      example:
        'The level order [2, 7, 4] is a min heap because 2 is no larger than either child. The siblings need no particular order.',
      cost: 'O(1) minimum',
    },
    {
      name: 'Max heap',
      id: 54,
      definition:
        'A binary max heap is a complete binary tree in which every parent value is greater than or equal to each of its children. Its root holds a maximum value.',
      example:
        'The level order [9, 4, 7] is a max heap. In the running median lab, the lower half uses a max heap.',
      cost: 'O(1) maximum',
    },
    {
      name: 'Complete binary tree',
      id: 50,
      definition:
        'A complete binary tree has every level full except possibly the last, which fills from left to right without gaps.',
      example: 'With four nodes, the fourth node must be the left child of the root’s left child.',
      cost: 'O(log n) height',
    },
    {
      name: 'Heapify',
      id: 51,
      definition:
        'Heapify restores the heap ordering rule. In a downward heapify operation, a misplaced node trades places with its higher-priority child until the subtree satisfies the rule.',
      example:
        'In a min heap, moving 9 above children 3 and 5 breaks the rule. Swapping 9 with 3 restores it in this three-node tree.',
      cost: 'O(log n)',
    },
    {
      name: 'Insertion and extraction',
      id: 51,
      definition:
        'Heap insertion adds a new item at the next open leaf and moves it upward as needed. Extraction removes the root, replaces it with the last leaf and restores heap order.',
      example:
        'Inserting 1 into the min heap [2, 7, 4] moves it above 7 and then 2. The next extraction returns 1.',
      cost: 'O(log n)',
    },
    {
      name: 'Priority queues',
      id: 52,
      definition:
        'A priority queue associates each item with a priority and provides operations to insert an item and retrieve or remove the highest-priority item.',
      example:
        'If priority is frequency, the value 3 in [3, 1, 3, 3, 1] is served first because it occurs most often.',
      cost: 'O(log n) removal',
    },
  ],
)
topic(
  'Graphs',
  {
    definition:
      'A graph is a data structure consisting of vertices, also called nodes, and edges that connect pairs of vertices. The vertices represent objects and the edges represent relationships between them.',
    example:
      'In a map of train stations, each station is a vertex. A direct rail connection is an edge, and its travel time can be the edge’s weight.',
  },
  'Queues, recursion and matrices',
  'Flexible relationships require careful visited tracking. A full matrix uses quadratic memory.',
  'Model travel costs and plan a route between stations.',
  [
    {
      name: 'Vertices and edges',
      id: 55,
      definition:
        'A vertex is an individual point in a graph. An edge is a connection between two vertices. Vertices connected by an edge are called adjacent.',
      example:
        'If a rail line connects stations A and B, those stations are adjacent vertices and the rail line is an edge.',
      cost: 'O(V + E) list space',
    },
    {
      name: 'Directed and undirected graphs',
      id: 56,
      definition:
        'A directed graph has edges that lead from a source vertex to a destination vertex. In an undirected graph, each edge can be followed in either direction.',
      example: 'A one-way street from A to B gives A → B. A two-way road gives A ↔ B.',
      cost: 'O(1) matrix lookup',
    },
    {
      name: 'Weighted and unweighted graphs',
      id: 58,
      definition:
        'A weighted graph assigns each edge a numerical value, such as distance or cost. An unweighted graph treats each edge as a single connection without a separate cost.',
      example:
        'A direct route costing 8 uses fewer edges than a two-edge route costing 2 + 3, but the second route costs less.',
      cost: 'O(V²) matrix search',
    },
    {
      name: 'Adjacency list',
      id: 55,
      definition:
        'An adjacency list represents a graph by storing a collection of neighbors for each vertex. In a weighted graph, each neighbor can be paired with its edge weight.',
      example:
        'A matrix row [0, 2, 0, 1] becomes the list [(1, 2), (3, 1)]. Each pair gives a neighbor and a weight.',
      cost: 'O(V + E) space',
    },
    {
      name: 'Adjacency matrix',
      id: 55,
      definition:
        'An adjacency matrix is a square table with one row and one column per vertex. The entry at row u and column v records whether an edge goes from u to v or gives its weight.',
      example:
        'In this lab, an entry of 4 at row 0, column 2 means an edge from 0 to 2 costs 4. Zero means no edge.',
      cost: 'O(V²) space',
    },
    {
      name: 'BFS',
      id: 55,
      definition:
        'Breadth-first search (BFS) is a graph traversal that visits reachable vertices in increasing order of the number of edges from a starting vertex. A queue holds the vertices waiting to be explored.',
      example: 'If A links to B and C, and B links to D, BFS from A visits both B and C before D.',
      cost: 'O(V²) matrix',
    },
    {
      name: 'DFS',
      id: 56,
      definition:
        'Depth-first search (DFS) is a traversal that follows an unvisited branch as far as possible before returning to explore another branch. It uses recursion or an explicit stack.',
      example:
        'If A links to B and C and B links to D, choosing B first gives the visit order A, B, D, C.',
      cost: 'O(V²) matrix',
    },
    {
      name: 'Shortest paths',
      id: 58,
      definition:
        'A shortest path is a route between two vertices with the smallest total edge weight. In an unweighted graph, it is a route with the fewest edges.',
      example:
        'If A → C costs 8 but A → B → C costs 2 + 3, the route through B is cheaper. Dijkstra’s algorithm finds shortest paths with nonnegative weights.',
      cost: 'O(V²) matrix',
    },
    {
      name: 'Minimum spanning trees',
      id: 59,
      definition:
        'A minimum spanning tree connects all vertices of a connected, weighted, undirected graph without cycles and has the lowest possible total edge weight.',
      example:
        'In a triangle with edge costs 2, 3 and 7, the edges costing 2 and 3 connect all three vertices for a minimum total of 5.',
      cost: 'O(V²) matrix',
    },
  ],
)
topic(
  'Backtracking',
  {
    definition:
      'Backtracking is a search technique that builds a candidate solution one choice at a time. When a choice cannot lead to a valid solution, the algorithm undoes it and tries another possibility.',
    example:
      'In N-Queens, if no column in the next row is safe, remove the previous queen and try a different column.',
  },
  'Recursion and arrays',
  'Pruning can save huge amounts of work, though the worst case may still be exponential.',
  'Place tasks into a timetable without conflicting assignments.',
  [
    {
      name: 'Decision trees',
      id: 60,
      definition:
        'A decision tree represents a search as a branching structure. Each node describes a partial solution and each outgoing edge represents a possible next choice.',
      example:
        'For the set {A, B}, choosing whether to include each item produces four leaves representing {}, {A}, {B} and {A, B}.',
      cost: 'O(2ⁿ) subsets',
    },
    {
      name: 'Choosing a candidate',
      id: 61,
      definition:
        'A candidate is a possible next choice that extends the current partial solution. The algorithm checks whether the choice satisfies the problem’s constraints.',
      example:
        'When building a permutation of A, B and C that begins with B, the next candidates are A and C.',
      cost: 'O(n!) leaves',
    },
    {
      name: 'Exploring possibilities',
      id: 62,
      definition:
        'Exploration is the process of following a candidate choice and checking the solutions that can be built from it.',
      example:
        'With target 7 and candidates 2 and 3, choosing 2 leaves 5. Choosing 2 again leaves 3, so [2, 2, 3] is a solution.',
      cost: 'Exponential worst case',
    },
    {
      name: 'Undoing decisions',
      id: 63,
      definition:
        'Undoing a decision restores the state that existed before the current choice. This allows another branch to start from the same conditions.',
      example:
        'In a word search, releasing a marked cell after a failed path lets a different path use that cell.',
      cost: 'O(1) undo',
    },
    {
      name: 'Pruning invalid possibilities',
      id: 64,
      definition:
        'Pruning skips an entire branch of a search when the partial solution already violates a constraint or cannot lead to a valid answer.',
      example:
        'In N-Queens, two queens in the same column already conflict. Placing more queens cannot fix that conflict, so the branch ends.',
      cost: 'O(k) per check',
    },
  ],
)
topic(
  'Dynamic Programming',
  {
    definition:
      'Dynamic programming (DP) solves a problem by combining answers to smaller, overlapping subproblems. It records each distinct answer so that later steps can reuse it instead of computing it again.',
    example:
      'To find the fifth Fibonacci number, add the fourth and third. The fourth also depends on the third, so saving the third value avoids repeated work.',
  },
  'Recursion and arrays',
  'Caching saves repeated work at a memory cost. States must capture everything that affects future decisions.',
  'Measure spelling differences or find a cheapest combination of resources.',
  [
    {
      name: 'Overlapping subproblems',
      id: 70,
      definition:
        'Subproblems overlap when different branches of a calculation ask for the answer to the same smaller problem.',
      example:
        'F(5) uses F(4) and F(3). Computing F(4) also requires F(3), so both branches can share one stored result.',
      cost: 'O(k) states',
    },
    {
      name: 'Optimal substructure',
      id: 67,
      definition:
        'A problem has optimal substructure when an optimal solution can be built from optimal solutions to smaller subproblems.',
      example:
        'When choosing nonadjacent houses, taking the last house leaves the best compatible choice among all houses before its immediate neighbor.',
      cost: 'O(n)',
    },
    {
      name: 'Memoization',
      id: 70,
      definition:
        'Memoization is a top-down technique that stores a function’s result for each input and reuses the stored result when that input appears again.',
      example: 'After computing F(3) = 2, a second request for F(3) returns 2 directly from the cache.',
      cost: 'O(k)',
    },
    {
      name: 'Tabulation',
      id: 65,
      definition:
        'Tabulation is a bottom-up technique that fills a table of answers in an order that ensures every required smaller result is already available.',
      example: 'Starting with F(0) = 0 and F(1) = 1, fill the next entries with 1, 2, 3 and 5.',
      cost: 'O(k)',
    },
    {
      name: 'State definition',
      id: 68,
      definition:
        'A DP state specifies exactly which subproblem a stored value answers. Its indices must capture all the information needed to compute that answer.',
      example:
        'In coin change, dp[6] can mean the fewest coins needed to make exactly 6. With coins 1 and 3, dp[6] equals 2.',
      cost: 'O(k) space',
    },
    {
      name: 'Transition equations',
      id: 66,
      definition:
        'A transition equation, also called a recurrence, describes how to compute one state using other states and the available choices.',
      example:
        'For stairs climbed one or two at a time, ways[i] = ways[i−1] + ways[i−2]. If the previous counts are 2 and 3, the next count is 5.',
      cost: 'O(k)',
    },
    {
      name: 'One-dimensional and two-dimensional DP',
      id: 69,
      definition:
        'One-dimensional DP identifies a state with one index. Two-dimensional DP uses a pair of indices, typically stored as a row and column in a table.',
      example:
        'Coin change uses one amount as its index. Edit distance uses two prefix lengths, so dp[2][3] compares the first two letters of one word with the first three of another.',
      cost: 'O(nm) cells',
    },
  ],
)
