import type { Draft } from '../engine/input'
// Small independently worked cases. Expected values use the programs' numeric output format.
const cases = `-8,-3,-9|-3|All-negative readings still have a maximum.|Find the warmest day in a week below freezing.
5|5|A single value stays in the middle.|Reverse a timeline for a newest-first feed.
4,4;8|0,1|Two equal values can form a pair at distinct indices.|Match two expenses to a budget.
-4,-1,-2|-1|The best nonempty interval can contain one loss.|Find the most profitable continuous trading period.
3,0,3|3|Equal walls hold three units in the middle.|Estimate retention across a simplified terrain profile.
7,7;7|0|Stop on the first matching entry.|Scan a short unsorted guest list.
1,4,7;3|-1|An absent target leaves an empty interval.|Locate a timestamp in an ordered event log.
2,2,2;2|0,2|Identical values fill the entire range.|Find all transactions on a particular date.
4,5,1,2,3;3|4|The target lies in the ordered right half.|Search a circular log after its write position wraps.
;;3,6|3,6|One empty side leaves the other side’s central pair.|Combine latency samples from two sorted streams.
1,2,3|1,2,3|A sorted list needs one pass without exchanges.|Check an almost ordered list after small edits.
2,2,1|1,2,2|Equal keys may change relative order.|Order small records when writes are expensive.
-1,-3,2|-3,-1,2|A new smallest entry must reach index zero.|Maintain a sorted hand of cards.
4,1,4|1,4,4|Odd-length halves merge without losing the last entry.|Merge sorted chunks of an external log.
2,2,2|2,2,2|All equal keys give unbalanced partitions here.|Reorder in-memory measurements.
||An empty list has no visits.|Read the tracks in a playlist.
5;8|8|Replacing a one-node tail leaves only the new head.|Keep a fixed-length list of recent files.
6|6|A lone node becomes its own new head.|Reverse a sequence of navigation steps.
7,7;-1|0|Equal values alone do not imply a cycle.|Detect a loop in a chain of redirects.
1,2;3|1,2|A short final group remains untouched.|Reorder batches in a packet stream.
0,4,6,0;1|-1,-2,4|A failed operation leaves the size unchanged.|Limit an undo history to a fixed capacity.
([)]|0|Matching counts cannot repair crossing brackets.|Check nesting in a source editor.
2,2,0,0|2,2,2,-1|Popping one minimum leaves another equal minimum.|Track the cheapest price while undoing changes.
3,3,4|4,4,-1|Equal values are skipped.|Find the next warmer day.
2,2|4|Two equal bars form one wide rectangle.|Locate a large rectangular area in a layout.
0,5,0|-1,5|An empty removal leaves the next enqueue valid.|Schedule print requests.
4,0,7,0;1|4,7|Capacity one wraps to the same physical position.|Reuse slots in an audio buffer.
1,2,0,3,0|1,2|New arrivals wait behind outgoing entries.|Build FIFO service from LIFO storage.
2,0,1;3|-1|A gap prevents propagation.|Model a spreading change across neighboring cells.
4,2,2;1|4,2,2|At width one each entry is its own maximum.|Monitor the peak of a moving signal.
;0|1|Zero factors give an empty product of one.|Count the ways to order distinct tasks.
;1002|3|Zero digits contribute nothing.|Build a simple digit checksum.
3;5|-1|One failed comparison leaves an empty interval.|Divide an ordered range into smaller queries.
;1|13|A single disk moves directly to the destination.|Practice decomposing a constrained movement puzzle.
;1|40,41,0|Only one balanced pair exists.|Generate nested parser test inputs.
aZ|90,97|Case is preserved while positions change.|Read a short symbol sequence backward.
0,0,1|1,0,0|One nonzero entry fills the first slot.|Compact a sparse row of readings.
4,4;8|0,1|Two positions may carry the same value.|Find two sorted prices meeting a total.
0,0,0,0;0|0,0,0|Repeated keys produce one unique triple.|Group three adjustments that cancel.
1,1,1,1,1;4|1,1,1,1|Skip repeated quadruples.|Find four weights meeting a target.
-3,-2,-9;2|-5|The best valid sum may be negative.|Find the strongest two-day net change.
1,2;2|3,2|A full-length window has a single fractional result.|Compare moving average demand.
abba|2|A repeat outside the window cannot move left backward.|Find the longest sequence of distinct tokens.
ABBA;0|2|Without changes only consecutive equal letters count.|Find a steady interval in noisy categorical data.
AAB;;AA|65,65|Both copies of A are required.|Find a short document span covering repeated terms.
4,2,6;2|2,6,4|Postorder finishes at the root.|Process child folders before a parent.
|0|An empty tree contributes no levels.|Determine the nesting depth of a file hierarchy.
2,2,3|0|Duplicate keys violate strict ordering.|Validate a search index after edits.
5,3,7;;0,2|0|A requested node may already be the ancestor.|Find the nearest shared folder.
|-100|A null marker represents an empty tree.|Transmit a hierarchy with missing children.
;3|3|The first inserted item becomes the root.|Add an event to a scheduling queue.
5,5,2;2|5|Ranks include duplicates.|Track the cutoff for a shortlist.
3,2,1;2|1,2|The smaller keys win equal frequencies.|Report the most common request types.
1,3,2,2;2|1,2,2,3|Equal head values must both survive merging.|Combine sorted server logs.
-3,2|-6,-1|Two middle values can average to a negative fraction.|Estimate central latency after each arrival.
0,0,0,0;2|0|Disconnected vertices remain unvisited.|Explore nearby contacts by degree.
0,1,1,0;2|0,1|An edge back to the start cannot revisit it.|Walk a network of interlinked pages.
1,0,0,1;2|2|Diagonal land is disconnected.|Count distinct regions in a pixel mask.
0,0,0,0;2|0,-1|An unreachable vertex retains no finite distance.|Plan minimum-cost routes between stations.
0,0,0,0;2|-1|A disconnected network has no spanning tree.|Connect buildings with minimum total cable.
|-100|Even an empty set has one subset.|Enumerate optional features for a test run.
9|9|A single choice gives one ordering.|Explore task schedules.
2,4;3||No combination reaches an odd target.|Enumerate packages that fill a capacity.
AB;2;ABA|0|A path may not reuse the first cell.|Find a name in a letter grid.
;3|-1|No safe placement exists on three rows.|Practice constraint solving for timetables.
;0|0|The zero-indexed base value is zero.|Model a sequence defined by its previous two terms.
;0|1|Doing nothing is one valid route.|Count ways to compose an exact length.
-1,-4|0|Skipping every entry is valid.|Choose nonadjacent appointment slots.
2;3|-1|Only even amounts can be formed.|Minimize the number of tokens for a fare.
;;abc|3|An empty source needs three insertions.|Rank spelling suggestions.
;1|1|A base case requires no cache lookup.|Reuse values in a recursive calculation.
1,2;2;3|1,2,3|Appending needs no shifts.|Append a new sample.
8;0||Deleting the final element leaves an empty array.|Remove a cancelled event.
0;0;5|5|Updating the only slot preserves length.|Correct a sensor reading.
;0;4||The new root is also the only leaf, so deleting it restores the empty tree.|Keep a level-order tree densely packed.
1,2|1,2,1|The tail is visited just once before direction changes.|Step back and forth through a photo gallery.
9,4,7;4|9,4,7,4|An equal child can stay below its parent without a swap.|Keep the highest priority job ready to run.`
export const checks = cases.split('\n').map((line) => {
  const [raw, result, edge, use] = line.split('|')
  const [a, k = '', b = ''] = raw.split(';')
  return { draft: [a, k, b] as Draft, expected: result ? result.split(',').map(Number) : [], edge, use }
})
