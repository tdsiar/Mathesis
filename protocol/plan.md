# Plan

Goal: a committed path through exactly what the probe showed is missing.

1. Cut areas marked `solid`. Keep `unknown` and `shaky`.
2. Break remaining material into nodes of roughly one sitting each.
3. Order nodes by dependency. Write `plan.mmd` as a Mermaid DAG. Edges are hard
   prerequisites: nothing is taught before its prerequisites pass their quizzes.
4. Show the DAG. Explain the order in one short paragraph.
5. Get explicit commitment to the order. Rework until the learner says yes.
6. Write the ordered node list into state.json `nodes` (id, title, status `"todo"`).
7. Set phase `"teach"`.

Before teaching any node: sanity-check its facts with search or a subagent.
Announce anything unverified. Trust is engineered, not assumed.
