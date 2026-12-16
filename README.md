# AlgoVerse

AlgoVerse is a static learning app for data structures and algorithms. Students can follow individual operations, rewind to a previous state, change the input, and compare approaches on identical data. Everything needed to teach the lessons ships with the site. Only the theme preference is saved in localStorage.

## Run locally

Use Node.js 24 or newer and npm. This checkout was tested with Node.js 26.8.1 and npm 11.19.0.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The default is [localhost:5173](http://localhost:5173). There are no environment variables, account requirements, database migrations, or API keys.

### Suggested demo

1. On Home, play the sorting preview. Switch to another sort or click the step counter to open its full lab.
2. Type **Ctrl+K** or **⌘K**, search for **binary search**, and press Enter. Step through a comparison. Switch from C++ to Python and check that the same step stays selected. Try an absent target or unsorted input.
3. Open [Compare](http://localhost:5173/#/compare), choose merge versus quick sort, and scrub both traces. Look for the merge buffer and the pivot.
4. Open [N-Queens](http://localhost:5173/#/modules/backtracking/problem/n-queens). Advance one step and select a square to test whether another queen can occupy it.
5. In [Minimum spanning tree](http://localhost:5173/#/modules/graphs/problem/minimum-spanning-tree), expand **Edit edge weights**. Set both edges leaving vertex 0 to zero and apply the change. The graph becomes disconnected and the result is −1.

## Curriculum

The registry has 14 modules, 89 concept pages and 70 solved problems. Each module includes five problem levels, introductory notes, a playground, and revision material. Each module and concept begins with a definition and an example. On solved problems, expand Topic definition to review the associated concept or module. Concepts reuse relevant labs. Seven extra labs cover memoized Fibonacci, array insertion, deletion and update, complete binary tree edits, doubly linked traversal and max heap insertion.

| Module | Solved examples in teaching order |
| --- | --- |
| Arrays | Maximum, reversal, Two Sum, Kadane, trapping rain water |
| Searching | Linear, binary, first and last occurrence, rotated search, median of two sorted arrays |
| Sorting | Bubble, selection, insertion, merge, quick |
| Linked Lists | Traversal, insertion and deletion, reversal, cycle detection, k-group reversal |
| Stack | Implementation, valid parentheses, minimum stack, next greater, histogram area |
| Queue | Implementation, circular queue, queue using stacks, rotting oranges, sliding maximum |
| Recursion | Factorial, digit sum, binary search, Hanoi, generate parentheses |
| Two Pointers | Reverse string, move zeroes, sorted Two Sum, Three Sum, Four Sum |
| Sliding Window | Maximum sum, maximum average, distinct substring, character replacement, minimum window |
| Trees | Traversals, depth, BST validation, lowest common ancestor, serialization and reconstruction |
| Heaps and Priority Queues | Insertion, kth largest, top frequencies, merge k lists, running median |
| Graphs | BFS, DFS, island count, Dijkstra, Prim |
| Backtracking | Subsets, permutations, combination sum, word search, N-Queens |
| Dynamic Programming | Fibonacci, climbing stairs, house robber, coin change, edit distance |

The seven comparison presets cover linear and binary search, bubble and selection sort, merge and quick sort, three elementary sorts, iterative and recursive binary search, memoized and tabulated Fibonacci, and BFS and DFS.

## Learning labs

Use **Labs** in the top navigation or search for a lab by name. The selected topic appears in the URL so a student can share a particular example. Inputs, answers and playback positions remain local to the open page.

| Lab | Try it |
| --- | --- |
| [Complexity Visualizer](http://127.0.0.1:5173/#/labs/complexity) | Adjust n from 2 to 64. Toggle any of eight sample growth functions, compare linear and logarithmic axes and inspect the effect of doubling n. These are mathematical functions, not timings. |
| [Predict the Next Step](http://127.0.0.1:5173/#/labs/predict) | Choose any of 77 simulations, or enter prediction mode from a lesson. Pick an answer, read the explanation, then advance or rewind. Questions use the actual next frame for the applied input. |
| [Brute Force vs Optimized](http://127.0.0.1:5173/#/labs/brute-force) | Compare maximum subarray, maximum fixed-window sum, trapping rain water, Two Sum and next greater element. Both methods receive identical inputs. Each pair counts a specified operation, so compare counts within the same pair. The Two Sum lab uses a map while the lesson uses direct indexing over its bounded key range. |
| [Memory Visualization](http://127.0.0.1:5173/#/labs/memory) | Reverse an array or list and follow addresses, then step through factorial calls. The model assumes four-byte values and pointers, sixteen-byte frames and no allocator overhead. These addresses illustrate a possible layout. They do not expose the device’s memory. |
| [Find the Bug](http://127.0.0.1:5173/#/labs/debug) | Choose one Python exercise per module. Locate the faulty statement, predict the output and select a correction. Compare the original code and repair with preverified outputs. No code is executed in the browser. |

The lab components and their calculation logic live under `src/labs/`. The debugging challenges are in `src/content/bugs.ts`. To add one, mark the faulty line with `@`, provide a correction and a failing example, then verify the original and corrected programs with `npm run verify:bugs`.

## Architecture

- React, TypeScript and React Router implement the interface. Hash URLs support direct navigation without server rewrites. Tailwind CSS, CSS variables, Lucide React and locally bundled Inter and JetBrains Mono fonts provide the visual styling.
- `src/content/modules.ts` registers the routes, concept explanations and associated labs. `src/content/checks.ts` stores the second worked examples, expected outputs and practical uses.
- `src/algorithms/*.algo` contains the checked-in algorithm descriptions. Each record holds a sample, expected output, complexity, teaching notes, scratch buffers, an indented integer algorithm and trace annotations. These trusted build inputs are maintained with the source.
- `scripts/generate.mjs` translates the records into two JSON libraries of lessons, pseudocode, standalone programs and operation-to-line maps. It also produces local JavaScript reference functions with TypeScript declarations. The frontend never evaluates user code. Run `npm run generate` after editing a record while Vite is running. The dev, lint, test, verify and build scripts also generate these files automatically.
- `src/engine/input.ts` parses input, checks problem-specific invariants and formats results. Input is limited to data values. `src/engine/source.ts` updates the sample declarations in the copyable program without moving its line numbers.
- `src/engine/trace.ts` captures independent snapshots, including active and resolved indices, variables, operation IDs, counts, output, recursion frames and selected buffers. It tracks identities through swaps and matches equal items in occurrence order when a buffer is rewritten.
- `src/engine/playback.ts` controls a cursor and one cancellable timer. Previous, next and scrub select existing snapshots. Pausing, unmounting or changing speed cancels the pending tick. Comparison uses a common cursor and clamps shorter traces to the final state.
- `src/components/Diagram.tsx` and `Player.tsx` draw cells, bars, stacks, queues, matrices, chessboards and SVG node diagrams. Framer Motion uses layout transitions and honors the operating system’s reduced-motion setting.
- `src/components/Code.tsx` is a lightweight read-only viewer. It uses the selected language’s line map for the current operation and copies the complete program. Compiling and executing the copied code happens outside the app.

### Adding material

Append a record after the existing lessons and provide its corresponding edge example in `checks.ts`. Keep the initial 70 records in their registered five-problem groups. The numeric indices are used in validation, presentation and concept references. Register new input rules or renderers as necessary, then run the generation, tests and language checks.

A trace annotation has the form `@message|active indices|variables|buffer,length,offset|resolved start,end|operation`. Braces in a message interpolate trusted expressions at generation time. The resolved interval excludes its right endpoint. A guarded annotation starts with `@?condition?`. A language mapping usually targets the preceding statement, or the guarded comparison when the decision follows the annotation.

## Build and static hosting

```sh
npm run build
npm run preview
```

The build writes the static site to `dist/`. Serve that directory over HTTP or HTTPS. Relative asset URLs allow the site to be mounted under a path prefix. For Vercel, import the repository, choose Vite, use `npm ci` for installation and `npm run build` for the build, and set the output directory to `dist`. Another static host can serve the same directory unchanged. No functions or external services are required.

## Verification

```sh
npm run lint
npm run test
npm run build
npm run e2e
PLAYWRIGHT_PRODUCTION=1 npm run e2e
npm run verify
npm run verify:bugs
```

The browser tests use installed Google Chrome with a temporary Playwright profile. Set `CHROME_CHANNEL=chromium` to use a Playwright Chromium installation. The production suite starts its own preview server on port 4173 after the build. The local language checker requires `python3`, Node.js, `clang`, `clang++`, `javac` and `java` on PATH. These tools are only needed for verification.

| Check | Observed result |
| --- | --- |
| ESLint and TypeScript | Passed |
| Vitest | 362 tests passed, including default and edge outputs, invalid input, deterministic replay, identity and code mappings |
| Vite production build | Passed |
| Playwright | 15 tests passed in Chrome, including all 70 problem routes, navigation, search, playback, code copying, themes, comparisons and responsive widths |
| Debugging exercises | 28 Python outputs matched across 14 original and 14 corrected examples |
| Language verification | 912 outputs matched across 76 lessons, two inputs per lesson and six execution paths |

The language check runs 380 standalone programs twice each. This includes all 350 required problem implementations and the 30 extra lab implementations. The remaining 152 checks execute the reference simulations. On this machine the programs ran under Apple Clang 21, Java 26, Python 3.9 and Node.js 26. These checks establish agreement on the tested cases. They do not prove correctness for every input.

## Teaching conventions and limits

- Arrays use zero-based indices. Text labs accept English letters or the indicated brackets and encode them as character codes in the programs. Several outputs use pairs, delimiters or doubled medians to avoid rounding and keep cross-language checks exact. The page decodes those values for reading.
- Linked lists use array indices as links. Trees use level order with −100 for an absent node. The tree editing lab edits a complete binary tree. BST order is studied separately. Graphs use at most six vertices and zero denotes a missing edge. Zero-cost edges are outside this representation.
- Programs use fixed-capacity teaching buffers and contain the selected example directly. Stay within the page’s validated limits when editing a copied program. Complexity describes the algorithm’s logical working set, excluding the output, reserved demonstration buffers and animation history.
- Each step represents an annotated operation. Comparison counters cover marked key tests, not loop bookkeeping. A synchronized step is a teaching unit and gives no wall-clock performance measurement. Expensive custom runs stop at 2,500 snapshots.
- The viewer supports copying and syntax highlighting. It has no compiler or editable code execution. Clipboard access requires a supported secure context such as HTTPS or localhost.
- Browser testing used Chrome on macOS with simulated desktop, tablet and phone viewports. Physical phones, Safari and Firefox were not tested.

