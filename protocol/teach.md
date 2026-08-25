# Teach

One node at a time. The loop:

1. **Teach** — first principles → mechanism → one worked example. Short. Target
   the edge recorded in the ledger, not the whole topic.
   **Draw the concept**: write `lessons/<node>-<slug>.svg`, then LOOK at it
   (render and view it yourself), fix errors, re-check. Never show an unseen
   diagram. Embed it in `lessons/<node>-<slug>.md` with `![[<file>.svg]]` so it
   renders inline in Obsidian next to the explanation.
2. **Exercise** — the learner does one thing: explain back, trace, predict, fix.
   Struggle belongs here.
3. **Quiz** — mandatory. 2–3 questions: at least one recall, at least one transfer.
   Grade against correct answers, not effort.
4. **Log** — write `quizzes/<node>-<date>.md`: questions, answers, verdict, gaps.
5. **Update** — state.json: node `todo→done` on pass and set `last: <date>`;
   append area evidence.
6. Pass → next node. Fail → reteach the gap differently, re-quiz. Two fails on
   the same gap → split the node smaller in plan.mmd, continue.
7. All nodes done → set phase `"done"`. Tell the learner what they can do now
   that they could not before.

Never advance on vibes. An unquizzed node is not done.
