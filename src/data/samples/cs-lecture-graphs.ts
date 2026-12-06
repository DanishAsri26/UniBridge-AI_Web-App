import type { Sample } from "./types";

/**
 * CS lecture slides sample for the Lecture Decoder.
 *
 * Keep "CS2040" and "BFS" in the text: /api/decode matches them to serve the
 * cached answer in data/fallback/decoder.ts when DEMO_FALLBACK=1. The topics
 * (graphs, BFS, DFS, DFS uses, exam traps) match that cached answer, so don't
 * add new topics without re-capturing the fallback.
 *
 * public/samples/cs2040-week8-graph-traversal.pdf is the same text laid out as
 * 7 landscape slides (title + 6). Regenerate it if you edit the text.
 */
export const csLectureGraphs: Sample = {
  id: "cs-lecture-graphs",
  feature: "decoder",
  title: "CS2040 Data Structures – Week 8: Graph Traversal",
  subtitle: "Lecture slides · 7 pages",
  lang: "en",
  pdfUrl: "/samples/cs2040-week8-graph-traversal.pdf",
  text: `CS2040 Data Structures and Algorithms
Week 8: Graph Traversal Algorithms

Slide 1 – What is a graph?
- A graph G = (V, E) is a set of vertices V connected by edges E.
- Edges can be directed or undirected, weighted or unweighted.
- We store graphs as an adjacency list (each vertex keeps a list of its neighbours) or an adjacency matrix (V x V table).
- Traversal means visiting every vertex reachable from a start vertex exactly once.

Slide 2 – Breadth-First Search (BFS)
- BFS explores the graph level by level, starting from a source vertex.
- It uses a queue (first in, first out).
- Algorithm: mark the source as visited and enqueue it. While the queue is not empty, dequeue a vertex u, then enqueue every unvisited neighbour of u and mark it visited.
- Time complexity: O(V + E) with an adjacency list; O(V^2) with an adjacency matrix.

Slide 3 – Why BFS finds shortest paths
- BFS reaches vertices in order of increasing number of edges from the source.
- Therefore the first time BFS visits a vertex, it has found a shortest path to it.
- This is only true for UNWEIGHTED graphs. For weighted graphs, use Dijkstra's algorithm (Week 9).

Slide 4 – Depth-First Search (DFS)
- DFS goes as deep as possible along one branch before backtracking.
- It uses a stack, or recursion (which uses the call stack).
- Algorithm: visit u, mark it visited, then recursively visit each unvisited neighbour of u. When no unvisited neighbour is left, backtrack.
- Time complexity: O(V + E) with an adjacency list.

Slide 5 – What DFS is used for
- Cycle detection: meeting a vertex that is already on the current path means there is a cycle.
- Topological sorting of a directed acyclic graph (DAG), e.g. ordering tasks that depend on each other.
- Finding connected components: run DFS from each unvisited vertex; each run marks one component.

Slide 6 – Common exam traps
- Choosing BFS vs DFS: BFS for shortest path in unweighted graphs, DFS for cycles, topological order and components.
- Forgetting that BFS gives shortest paths only for unweighted graphs.
- Marking a vertex visited when it is dequeued instead of when it is enqueued, so it gets added to the queue twice.
- Off-by-one errors when tracking visited nodes or path length.
- Tutorial 8 (due Friday): trace BFS and DFS by hand on the graph in Question 2.`,
};
