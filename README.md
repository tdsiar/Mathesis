<div align="center">

# Mathesis

**A one-to-one AI tutor that lives in plain files.**

No app. No lock-in. No slash commands. Open a session in the repo —
the tutor reads the state and continues exactly where you left off.

`MIT` · works with opencode, Claude Code, any AGENTS.md harness · interface: Obsidian

</div>

---

Implementation of the teaching method from Eero Alvar's
[*How I Use AI to Learn Things*](https://youtu.be/kzcI5F4tGiU), with one
deliberate upgrade: **the enforcement lives in code, not in prompt rules.**

## The loop

### 1 — Probe

Diagnostic questions only. No lectures. The tutor climbs an
explain → predict → apply ladder per area, judges *how* you answer, and
records the exact edge of your understanding with evidence.

![probe](docs/probe.png)

### 2 — Plan

What you don't know becomes a Mermaid DAG of one-sitting nodes with hard
prerequisites. You commit to the path before any teaching starts. The graph
exists so the model cannot wing it.

![plan](docs/plan.png)

### 3 — Teach

One node at a time, at your edge. Facts get verified by a subagent, a diagram
gets drawn by a second agent that **renders and reviews its own work**, then
the mandatory quiz: recall, transfer, predict. No quiz, no progress — a gate
in code enforces it.

![teach](docs/teach.png)

Every concept gets a self-reviewed diagram:

![DNS diagram](docs/diagram.png)

## Progress cannot be faked

An opencode plugin (`.opencode/plugins/tutor.ts`) hard-gates the state
machine. These are tool-call blocks, not suggestions:

| Attempt | Result |
|---|---|
| Mark a node `done` with no quiz file | **blocked** |
| Change a mastery status with no recorded evidence | **blocked** |
| Enter `plan`/`teach` without a committed node list / DAG | **blocked** |
| Mark `done` without a diagram for the concept | **blocked** |
| Malformed evidence (must be `{date, kind, note}`) | **blocked** |
| Edit `state.json` through shell redirection | **blocked** |
| Hand-edit the generated dashboards | **blocked** |
| Context lost to compaction | state summary **auto-reinjected** |

The interface is machine-generated too: `HOME.md`, per-subject dashboards, and
a native Obsidian Canvas (`path.canvas`) where cards light up green as you
master them. The model never does UI housekeeping.

## Why files

- **Any harness.** opencode reads `AGENTS.md`, Claude Code reads the
  `CLAUDE.md` symlink. The repo is the tutor.
- **Obsidian is the screen.** Open the repo as a vault — dashboards, DAGs and
  quizzes render with zero extra tooling.
- **Your ledger persists.** Every session starts warm. Probe once, get taught
  at your edge forever after.

## Quickstart

```bash
git clone https://github.com/tdsiar/Mathesis.git
cd Mathesis
opencode          # or: claude
```

Type anything. The tutor reads `subjects/*/state.json`, sees the phase, and
starts. That is the entire onboarding.

**Requirements:** [opencode](https://opencode.ai) or any AGENTS.md harness ·
[Obsidian](https://obsidian.md) for the interface (optional) · nothing else

## Repo layout

```
AGENTS.md                     the tutor's constitution — loaded every session
protocol/
  probe.md                    how to map the edge
  plan.md                     how to build the committed DAG
  teach.md                    the teach → exercise → quiz loop
.opencode/plugins/tutor.ts    gates + dashboard/canvas generation
.opencode/agent/visual.md     self-reviewing diagram agent
subjects/backend-fundamentals/
  subject.md                  curriculum + scope decisions
  state.json                  phase + mastery ledger — single source of truth
  probe-findings.md           what the probe heard, with gaps
  plan.mmd                    the committed DAG
  lessons/  quizzes/          one artifact pair per node
.obsidian/snippets/tutor.css  clean typography + mermaid sizing
```

## Add your own subject

Copy `subjects/backend-fundamentals`, rewrite `subject.md` with your
curriculum, reset `state.json` to `phase: "probe"` with all areas `unknown`.
The next session probes you. That's it.

## Credits

- Method — [Eero Alvar, *How I Use AI to Learn Things*](https://youtu.be/kzcI5F4tGiU)
- Example curriculum — [Ritesh Roushan, backend from zero](https://x.com/devXritesh)

<div align="center">

MIT © 2026 — learn at your edge

</div>
