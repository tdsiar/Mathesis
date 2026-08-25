import type { Plugin } from "@opencode-ai/plugin"
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, dirname } from "node:path"

const PHASES = ["probe", "plan", "teach", "done"]
const STATUSES = ["unknown", "shaky", "solid"]

function quizExists(subjectDir: string, nodeId: string): boolean {
  const qdir = join(subjectDir, "quizzes")
  if (!existsSync(qdir)) return false
  return readdirSync(qdir).some((f) => f.startsWith(`${nodeId}-`) && f.endsWith(".md"))
}

function visualExists(subjectDir: string, nodeId: string): boolean {
  const ldir = join(subjectDir, "lessons")
  if (!existsSync(ldir)) return false
  return readdirSync(ldir).some((f) => {
    if (!f.startsWith(`${nodeId}-`)) return false
    if (f.endsWith(".svg")) return true
    if (f.endsWith(".md")) {
      try {
        return readFileSync(join(ldir, f), "utf8").includes("```mermaid")
      } catch {
        return false
      }
    }
    return false
  })
}

function quizFileFor(subjectDir: string, nodeId: string): string | null {
  const qdir = join(subjectDir, "quizzes")
  if (!existsSync(qdir)) return null
  const f = readdirSync(qdir).find((f) => f.startsWith(`${nodeId}-`) && f.endsWith(".md"))
  return f ? `quizzes/${f}` : null
}

function doneNodesWithoutQuiz(content: string, subjectDir: string): string[] {
  const ids: string[] = []
  const re = /"id"\s*:\s*"([^"]+)"[\s\S]{0,120}?"status"\s*:\s*"done"/g
  let m: RegExpExecArray | null
  while ((m = re.exec(content)) !== null) {
    const id = m[1]
    if (id && !quizExists(subjectDir, id)) ids.push(id)
  }
  return ids
}

function evidenceProblems(areaId: string, evidence: any): string | null {
  if (!Array.isArray(evidence)) return null
  for (const e of evidence) {
    if (typeof e !== "object" || e === null || Array.isArray(e)) {
      return `Blocked: area "${areaId}" has malformed evidence (${JSON.stringify(e)}). Evidence must be objects: {date, kind: "probe"|"quiz", note}.`
    }
    if (!e.date || !["probe", "quiz"].includes(e.kind)) {
      return `Blocked: area "${areaId}" evidence needs date and kind ("probe"|"quiz"). Got: ${JSON.stringify(e)}`
    }
  }
  return null
}

export function guardStateWrite(root: string, filePath: string, nextContent: string): string | null {
  const m = filePath.match(/subjects\/([^/]+)\/state\.json$/)
  if (!m || !filePath.startsWith(root)) return null
  const subjectDir = dirname(filePath)

  let state: any
  try {
    state = JSON.parse(nextContent)
  } catch {
    const bad = doneNodesWithoutQuiz(nextContent, subjectDir)
    return bad.length
      ? `Blocked: nodes [${bad.join(", ")}] marked done without a quiz file. Write quizzes/<node>-<date>.md first.`
      : null
  }

  if (!PHASES.includes(state.phase)) {
    return `Blocked: phase "${state.phase}" invalid. Allowed: ${PHASES.join(", ")}.`
  }

  if (typeof state.anchor !== "string" || state.anchor.trim().length < 3) {
    return `Blocked: subject needs an "anchor" — the real project this feeds. Unanchored subjects get killed.`
  }
  if (typeof state.updated !== "string" || state.updated.length < 8) {
    return `Blocked: state.json needs an "updated" date (YYYY-MM-DD or ISO).`
  }

  if ((state.phase === "teach" || state.phase === "plan") && !(Array.isArray(state.nodes) && state.nodes.length > 0)) {
    return `Blocked: phase "${state.phase}" requires planned nodes. Build the Mermaid DAG in plan.mmd, get the learner's commitment, then write the node list.`
  }
  if (state.phase === "teach" && !existsSync(join(subjectDir, "plan.mmd"))) {
    return `Blocked: phase "teach" requires plan.mmd to exist. Draw the DAG first.`
  }

  for (const [id, area] of Object.entries<any>(state.areas ?? {})) {
    if (!STATUSES.includes(area.status)) {
      return `Blocked: area "${id}" has invalid status "${area.status}". Allowed: ${STATUSES.join(", ")}.`
    }
    const evErr = evidenceProblems(id, area.evidence)
    if (evErr) return evErr
    if (area.status !== "unknown") {
      if (!Array.isArray(area.evidence) || area.evidence.length === 0) {
        return `Blocked: area "${id}" is "${area.status}" with no evidence. Probe or quiz evidence required. No quiz, no progress.`
      }
    }
  }

  for (const node of state.nodes ?? []) {
    if (node.status === "done") {
      if (!quizExists(subjectDir, node.id)) {
        return `Blocked: node "${node.id}" marked done but quizzes/${node.id}-<date>.md does not exist. Quiz first.`
      }
      if (!visualExists(subjectDir, node.id)) {
        return `Blocked: node "${node.id}" marked done but lessons/${node.id}-<slug>.svg (or .md with mermaid) does not exist. Draw the concept first.`
      }
    }
  }
  return null
}

const STATUS_MARK: Record<string, string> = { unknown: "[ ]", shaky: "[~]", solid: "[x]" }

export async function renderDashboard(root: string, subject: string): Promise<string> {
  const dir = join(root, "subjects", subject)
  const s: any = JSON.parse(readFileSync(join(dir, "state.json"), "utf8"))

  const nodes: any[] = s.nodes ?? []
  const done = nodes.filter((n) => n.status === "done").length
  const total = Math.max(nodes.length, 1)
  const filled = Math.round((done / total) * 10)
  const bar = "#".repeat(filled) + ".".repeat(10 - filled)

  const lines: string[] = []
  lines.push(`# ${s.subject}`)
  lines.push("")
  lines.push(`Phase: \`${s.phase}\`  Updated: ${s.updated ?? "unknown"}`)
  lines.push("")
  lines.push(`Progress: \`${bar}\` ${done}/${nodes.length || 0} nodes`)
  lines.push("")

  const planPath = join(dir, "plan.mmd")
  lines.push("## Path")
  lines.push("")
  if (existsSync(planPath)) {
    lines.push("```mermaid")
    lines.push(`%%{init: {"themeVariables": {"fontSize": "14px", "fontFamily": "-apple-system, sans-serif"}, "flowchart": {"curve": "basis"}}}%%`)
    const planText = readFileSync(planPath, "utf8").trim()
    lines.push(planText)
    const vaultName = root.split("/").pop() || "learning"
    const lessonDir = join(dir, "lessons")
    if (existsSync(lessonDir)) {
      const ids = [...planText.matchAll(/([A-Za-z0-9_]+)\s*\[/g)].map((m) => m[1])
      for (const id of new Set(ids)) {
        const l = readdirSync(lessonDir).find((f) => f.startsWith(`${id}-`) && f.endsWith(".md"))
        if (l) {
          lines.push(
            `click ${id} href "obsidian://open?vault=${vaultName}&file=${encodeURIComponent(`subjects/${subject}/lessons/${l.replace(/\.md$/, "")}`)}"`,
          )
        }
      }
    }
    lines.push("```")
  } else {
    lines.push("_No plan yet. Appears after the plan phase._")
  }
  lines.push("")

  lines.push("## Nodes")
  lines.push("")
  if (!nodes.length) lines.push("_No nodes yet._")
  for (const n of nodes) {
    const q = quizFileFor(dir, n.id)
    const qref = q ? ` ([quiz](${q}))` : ""
    lines.push(`- [${n.status === "done" ? "x" : " "}] ${n.title || n.id}${qref}`)
  }
  lines.push("")

  lines.push("## Mastery map")
  lines.push("")
  lines.push("| Area | Status | Evidence |")
  lines.push("|------|--------|----------|")
  for (const [id, area] of Object.entries<any>(s.areas ?? {})) {
    const ev = Array.isArray(area.evidence) ? `${area.evidence.length} entries` : "0 entries"
    lines.push(`| ${id} | ${STATUS_MARK[area.status] ?? area.status} ${area.status} | ${ev} |`)
  }
  lines.push("")

  lines.push(`Interactive path: [[subjects/${s.subject}/path.canvas|Open path canvas]]`)
  lines.push("")
  lines.push(`[[subject]] | [[probe-findings]] | [[notes]] | [[HOME]]`)
  lines.push("")
  return lines.join("\n")
}

const CANVAS_COLOR: Record<string, string | undefined> = {
  solid: "4",
  done: "4",
  shaky: "3",
  unknown: undefined,
  todo: undefined,
}

export function buildCanvas(root: string, subject: string, s: any): string {
  const dir = join(root, "subjects", subject)
  const items: any[] = s.nodes?.length
    ? s.nodes
    : Object.entries<any>(s.areas ?? {}).map(([id, a]: any) => ({ id, title: id, status: a.status ?? "unknown" }))

  const nodes: any[] = []
  const edges: any[] = []
  items.forEach((n: any, i: number) => {
    const q = quizFileFor(dir, n.id)
    const parts = [`**${n.title || n.id}**`, `\`${n.status ?? "?"}\``]
    if (q) parts.push(`[[subjects/${subject}/${q.replace(/\.md$/, "")}|quiz]]`)
    const lessonDir = join(dir, "lessons")
    if (existsSync(lessonDir)) {
      const l = readdirSync(lessonDir).find((f) => f.startsWith(`${n.id}-`) && f.endsWith(".md"))
      if (l) parts.push(`[[subjects/${subject}/lessons/${l.replace(/\.md$/, "")}|lesson]]`)
    }
    nodes.push({
      id: `n${i}`,
      type: "text",
      text: parts.join("\n"),
      x: i * 320,
      y: 0,
      width: 280,
      height: 100,
      color: CANVAS_COLOR[n.status],
    })
    if (i > 0) edges.push({ id: `e${i}`, fromNode: `n${i - 1}`, toNode: `n${i}` })
  })
  return JSON.stringify({ nodes, edges }, null, 2)
}

function subjectStates(root: string): { subject: string; state: any }[] {
  const sdir = join(root, "subjects")
  if (!existsSync(sdir)) return []
  return readdirSync(sdir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ subject: d.name, statePath: join(sdir, d.name, "state.json") }))
    .filter((x) => existsSync(x.statePath))
    .map((x) => ({ subject: x.subject, state: JSON.parse(readFileSync(x.statePath, "utf8")) }))
}

function daysSince(dateStr: string, today: Date): number {
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return -1
  return Math.floor((today.getTime() - d.getTime()) / 86400000)
}

export function dueReviews(s: any, today = new Date()): { label: string; kind: string; age: number }[] {
  const out: { label: string; kind: string; age: number }[] = []
  const newestEvidence = (e: any): number | null => {
    const dates = (Array.isArray(e) ? e : []).map((x: any) => x?.date).filter(Boolean).sort()
    return dates.length ? daysSince(dates[dates.length - 1], today) : null
  }
  for (const [id, area] of Object.entries<any>(s.areas ?? {})) {
    const age = newestEvidence(area.evidence)
    if (age === null || age < 0) continue
    if (area.status === "solid" && age >= 14) out.push({ label: id, kind: "solid re-check", age })
    else if (area.status === "shaky" && age >= 3) out.push({ label: id, kind: "shaky re-quiz", age })
    else if (area.status === "unknown" && Array.isArray(area.evidence) && area.evidence.length > 0 && age >= 5)
      out.push({ label: id, kind: "probe gap, never quizzed", age })
  }
  for (const n of s.nodes ?? []) {
    if (n.status === "done" && n.last) {
      const age = daysSince(n.last, today)
      if (age >= 14) out.push({ label: n.title || n.id, kind: "node decayed", age })
    }
  }
  return out.sort((a, b) => b.age - a.age)
}

export async function refreshDashboards(root: string): Promise<void> {
  const states = subjectStates(root)
  const subjects: string[] = []
  for (const { subject, state } of states) {
    subjects.push(subject)
    writeFileSync(join(root, "subjects", subject, "dashboard.md"), await renderDashboard(root, subject))
    writeFileSync(join(root, "subjects", subject, "path.canvas"), buildCanvas(root, subject, state))
  }
  const today = new Date()
  const home: string[] = ["# Learning", ""]
  const allDue = states.flatMap(({ subject, state }) => dueReviews(state, today).map((d) => ({ ...d, subject })))
  if (allDue.length) {
    home.push("## Due for review", "")
    home.push("_Old weak spots first. Clear these before new material._", "")
    for (const d of allDue.slice(0, 6)) {
      home.push(`- [ ] **${d.label}** (${d.subject}) — ${d.kind}, ${d.age}d old`)
    }
    home.push("")
  }
  home.push("| Subject | Phase | Progress |", "|---|---|---|")
  for (const subject of subjects) {
    const s: any = states.find((x) => x.subject === subject)!.state
    const nodes: any[] = s.nodes ?? []
    const done = nodes.filter((n) => n.status === "done").length
    const stale = daysSince(s.updated ?? "1970-01-01", today)
    const flag = stale >= 14 ? ` ⚠ untouched ${stale}d — anchor or kill` : ""
    home.push(`| [[${subject}/dashboard\\|${subject}]] | \`${s.phase}\` | ${done}/${nodes.length || 0} |${flag}`)
  }
  home.push("", "_Machine-generated by the tutor plugin. Do not edit._", "")
  writeFileSync(join(root, "HOME.md"), home.join("\n"))
}

export const TutorGate: Plugin = async ({ directory, worktree }) => {
  const root = worktree ?? directory
  return {
    "tool.execute.before": async (input, output) => {
      const tool = input.tool.toLowerCase()
      if (tool === "write" || tool === "edit") {
        const fp: string = output.args.filePath ?? ""
        if (/dashboard\.md$|\/HOME\.md$/.test(fp) && fp.startsWith(root)) {
          throw new Error("Blocked: dashboards are machine-generated from state.json. Update state.json instead.")
        }
        if (tool === "write") {
          const err = guardStateWrite(root, fp, output.args.content ?? "")
          if (err) throw new Error(err)
        } else {
          const m2 = fp.match(/subjects\/([^/]+)\/state\.json$/)
          if (m2 && fp.startsWith(root) && existsSync(fp)) {
            const current = readFileSync(fp, "utf8")
            const nextContent = current.replace(output.args.oldString ?? "", output.args.newString ?? "")
            const err = guardStateWrite(root, fp, nextContent)
            if (err) throw new Error(err)
          } else {
            const next = `${output.args.oldString ?? ""}\n${output.args.newString ?? ""}`
            const err = guardStateWrite(root, fp, next)
            if (err) throw new Error(err)
          }
        }
      }
      if (tool === "bash") {
        const cmd: string = output.args.command ?? ""
        if (/(>>?|\bsed\b[^|]*-i|\bperl\b[^|]*-i)\s*("?[^;"|&]*subjects\/[^;"|&]*state\.json|"?[^;"|&]*state\.json")/.test(cmd)) {
          throw new Error("Blocked: update state.json with the edit/write tools so the tutor gates can validate it.")
        }
      }
    },
    "tool.execute.after": async (input, output) => {
      const tool = String(input.tool ?? "").toLowerCase()
      if (tool === "write" || tool === "edit") {
        try {
          await refreshDashboards(root)
        } catch {}
      }
    },
    "experimental.session.compacting": async (input, output) => {
      try {
        const lines: string[] = []
        for (const { state: s } of subjectStates(root)) {
          const next = (s.nodes ?? []).find((n: any) => n.status !== "done")
          lines.push(
            `- Subject "${s.subject}": phase=${s.phase}${next ? `, next node=${next.id}` : ", all nodes done"}. Laws: quiz after every step; never record unquizzed progress.`,
          )
        }
        if (lines.length) output.context.push(`## Tutor state (must survive compaction)\n${lines.join("\n")}`)
      } catch {}
    },
  }
}
