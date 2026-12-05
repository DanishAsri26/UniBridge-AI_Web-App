import type { FallbackEntry } from "./index";

/**
 * Cached ILMU answer for the CS2040 graph-traversal sample (captured live
 * 2026-12-05, model ilmu-v3.1 reasoning_effort low).
 * Served by /api/decode when the live call errors or exceeds 20 s with
 * DEMO_FALLBACK=1 set.
 */
export const csLectureGraphsFallback: FallbackEntry = {
  sampleId: "cs-lecture-graphs",
  label: "CS2040 Week 8 graph traversal",
  content: `**Introduction to Graph Traversal**

Okay, budak-budak, jom kita decode benda alah ni sebab Week 8 CS2040 ni memang killer sikit. Bayangkan graph ni macam peta LRT KL — semua stesen tu adalah *vertex*, dan line LRT yang sambungkan stesen-stesen tu pulak adalah *edge*. So, kalau kita nak *traverse* maksudnya kita nak jalan satu-satu stesen dengan ikut line yang ada. Senang je, kan?

**Breadth-First Search (BFS)**

Cara BFS ni macam kau nak pergi satu-satu stesen LRT ikut kawasan. Kau mula kat stesen starting point kau, then kau check semua stesen yang satu henti je dulu (macam KL Sentral, Bangsar, Pasar Seni). Dah abes kawan semua stesen yang jarak satu henti, baru kau pergi stesen yang dua henti pulak. Kau guna satu *queue* — barisan orang yang tunggu roti canai kat mamak. Orang yang sampai dulu, dia dapat layan dulu. So, algorithm dia senang: masukkan stesen mula dalam *queue*, lepas tu keluarkan stesen depan, then main masukkan ("enqueue") semua jiran dia yang belum pernah kita lawat.

Salty part dia? BFS ni kalau kau nak cari *shortest path* (jalan paling singkat dengan bilangan henti paling kurang) dalam graph yang takde berat (unweighted), dia memang power. Sebab dia explore ikut jarak. O(V+E) time complexity dia untuk adjacency list, yang tu means dia laju gila kalau graph tak terlalu padat.

**Depth-First Search (DFS)**

DFS ni pulak totally opposite. Macam kau bawak kereta dalam kawasan taman perumahan yang kau tak pernah pergi. Kau masuk satu simpang, then kau terus je belok lagi, belok lagi, and again, sampai kau jumpa jalan mati (dead end). Baru kau patah balik (*backtrack*) ke simpang yang kau lalu tadi, then kau cuba simpang lain yang belum explore. Dia ni intense, macam nak habeskan satu jalan dulu sebelum consider jalan lain. So, dia guna *stack* (macam stack pinggan kat hostel) atau senang guna *recursion*, sebab recursion tu guna call stack. Time complexity dia sama jugak, O(V+E).

**Use Cases for DFS**

Banyak sangat benda boleh buat dengan DFS ni. Dia macam Swiss Army knife untuk graph problem.
Contoh, **cycle detection**. Kalau kau tengok therapy DFS tu, tetiba kau jumpa balik vertex yang kau dah lawat dalam *current path* tu, maknanya ada cycle, kau dok pusing-pusing kat situ je.
Kedua, **topological sorting** untuk yang type graph takde cycle (DAG - Directed Acyclic Graph). Bayangkan kau ada senarai group assignment yang ada dependencies (Task C kena siap sebelum Task A). DFS boleh susun ikut turutan yang betul.
Ketiga, nak cari **connected components**. Macamnak tahu berapa banyak puak yang wujud kat dalam satu social network graph tu. DFS boleh kira grup-grup tu semua.

=====EXAM_SUMMARY=====
*   **Explain BFS vs. DFS:** Provide a clear definition for each algorithm, including the core concept (level-by-level vs. going deep) and the data structure used (queue vs. stack/recursion) to implement it.
*   **Analyze Time Complexity:** State and explain the time complexity for both BFS and DFS (O(V+E)) when using an adjacency list.
*   **Identify the Correct Algorithm:** Be prepared to answer a question such as "Which algorithm (BFS or DFS) would you use to find the shortest path in an unweighted graph, and why?"
*   **Know the BFS Condition (Common Trap):** A direct question could be: "Does BFS find the shortest path in a weighted graph?" You must be able to say no, and explain that it only works for unweighted graphs.
*   **Apply DFS for Cycle Detection:** Explain how DFS can be used to detect a cycle in a graph.
*   **Apply DFS for Topological Sorting:** Describe how DFS can be used to perform topological sorting on a DAG.
*   **Apply DFS for Connected Components:** Explain how DFS can be used to find connected components within an undirected graph.
*   **Practical Implementation:** Face a question that presents a small graph and asks you to list the order of visited vertices when starting from a specific node using either BFS or DFS.`,
};
